/**
 * probe-field-map.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth: every Probe API section → Company model field.
 *
 * Derived from: Probe-CompanyfieldMapping.xlsx
 *
 * HOW TO ADD A NEW FIELD:
 *   1. Find the Probe API section from the Excel ("Probe API Section" column).
 *   2. Find the exact JSON key from probe response ("Probe API Field(s)" column).
 *   3. Add or edit the mapping function below in the relevant section.
 *   4. No other file needs to change.
 *
 * SECTIONS (from Excel):
 *   1A  Identity Bar          → name, cin, website, status
 *   1B  Business Summary      → description, sector, subSector, directors, keyIndicators
 *   2B  Issue & Governance    → auditorName, boardStructure
 *   2C  IPO Readiness Meter   → scores (governance, cap, compliance)
 *   3A  Financials            → financials.pnl, financials.balanceSheet, financials.cashFlow, financials.ratios
 *   3B  Related Party         → relatedParties (stored in financials for now)
 *   4A  Peer Comparison       → marketPeers
 *   6A  Cap Table             → shareholders (shareholdings)
 *   6B  Cap Table             → shareholders (>5% holders, marquee investors)
 *   6C  Cap Table             → fundingRounds (stored in ipoDetails for now)
 *   8A  MCA Docs              → documents metadata
 *   Ops metadata              → registeredAddress, roc, authorizedCapital, pan, foundedYear, paidUpCapital
 */

// ─────────────────────────────────────────────
// Utility
// ─────────────────────────────────────────────

/** Safely get a nested path from an object, e.g. get(obj, 'a.b.c') */
export function get(obj: any, path: string, fallback: any = null): any {
    return path.split('.').reduce((cur, key) => cur?.[key], obj) ?? fallback;
}

/** Clean a number string (remove commas) and parse to number */
export function cleanNum(val: any): number {
    if (val == null || val === '') return 0;
    if (typeof val === 'number') return val;
    // Strip commas and any non-numeric chars except . and -
    const s = String(val).replace(/[^\d.-]/g, '');
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
}

/** Convert raw rupee value (units) to Crores — full precision, no rounding */
export function toCr(val: any): number | '' {
    if (val == null || val === '') return '';
    const raw = cleanNum(val);
    if (isNaN(raw)) return '';
    const n = raw / 10_000_000;
    return isNaN(n) ? '' : n;
}

/** Convert raw rupee value to Lakhs — full precision, no rounding */
export function toLakh(val: any): number | '' {
    if (val == null || val === '' || isNaN(Number(val))) return '';
    const n = Number(val) / 100_000;
    return isNaN(n) ? '' : n;
}

/** Normalise a string field — trim + empty → null */
export function str(val: any): string | null {
    const s = String(val ?? '').trim();
    return s.length > 0 ? s : null;
}

/** Clean a multiline value from Excel into an array */
export function splitLines(val: string): string[] {
    return val.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1A — Identity Bar
// Excel rows 1-3 (Probe section: company)
// ─────────────────────────────────────────────────────────────────────────────
export function mapIdentity(company: any) {
    return {
        name: str(company.legal_name),
        cin:  str(company.cin),
        pan:  str(company.pan),

        // Ops metadata from company section
        registeredAddress: (() => {
            const a = company.registered_address || {};
            // Prefer the pre-built full string from Probe; fall back to joining parts
            if (a.full_address) return str(a.full_address);
            const parts = [a.address, a.city, a.state, a.pincode].filter(Boolean);
            return parts.length > 0 ? parts.join(', ') : null;
        })(),

        city:  str(company.registered_address?.city),
        state: str(company.registered_address?.state),
        roc:   str(company.roc_code),

        // probe: authorized_capital (units → Cr string for the Column type)
        authorizedCapital: company.authorized_capital
            ? String(toCr(company.authorized_capital)) + ' Cr'
            : null,

        paidUpCapital: company.paid_up_capital
            ? toCr(company.paid_up_capital)
            : null,

        foundedYear: company.incorporation_date
            ? parseInt(String(company.incorporation_date).split('-')[0], 10) || null
            : null,

        website: str(company.website),

        // 1A · Status Badge = efiling_status + classification (both plain strings in Probe)
        // e.g. "Active · Public Limited Indian Non-Government Company"
        statusBadge: (() => {
            const parts = [
                str(company.efiling_status),        // e.g. "Active"
                str(company.classification),        // e.g. "Public Limited Indian Non-Government Company"
            ].filter(Boolean);
            return parts.length > 0 ? parts.join(' · ') : null;
        })(),

        // From Excel row 10: sector / subSector come from industry_segments array (mapped in mapIndustrySectors)
        // These are fallback values from the company object's classification string if segments not available
        sector:    null,   // populated by mapIndustrySectors in ProbeService
        subSector: null,   // populated by mapIndustrySectors in ProbeService

        // Compliance score signals (row 21)
        activeCompliance: company.active_compliance ?? null,
        efilingStatus:    company.efiling_status ?? null,
    };
}




// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1B — Business Summary
// Excel rows 7-10 (Probe sections: description, key_indicators, authorized_signatories, industry_segments)
// ─────────────────────────────────────────────────────────────────────────────
export function mapDescription(description: any): string {
    // Row 7: desc_thousand_char → description
    return str(description?.desc_thousand_char) || str(description?.description_short) || '';
}

export function mapDirectors(authorizedSignatories: any[]): any[] {
    if (!Array.isArray(authorizedSignatories)) return [];
    return authorizedSignatories.map((s: any) => ({
        name:              str(s.name),
        din:               str(s.din),
        pan:               str(s.pan),
        designation:       str(s.designation),
        dinStatus:         str(s.din_status),
        dateOfAppointment: str(s.date_of_appointment),
        dateOfCessation:   str(s.date_of_cessation),
        nationality:       str(s.nationality),
        gender:            str(s.gender),
        age:               s.age ?? null,
        // Detailed address for signatories if needed
        address: s.address ? {
            city:    str(s.address.city),
            state:   str(s.address.state),
            country: str(s.address.country)
        } : null,
        // Association history
        associationHistory: Array.isArray(s.association_history)
            ? s.association_history.map((h: any) => ({
                eventDate: str(h.event_date),
                event:     str(h.event),
                designationAfterEvent: str(h.designation_after_event)
              }))
            : [],
    }));
}

export function mapKeyIndicators(keyIndicators: any, financialScore?: any): object | null {
    // Row 8: revenue, profit, employee_count, pending_cases, bureau_defaults, gst_filing_delay, epf_payment_delay
    // + probe_financial_score: overall, growth, profitability, liquidity, solvency, efficiency
    if (!keyIndicators && !financialScore) return null;
    return {
        // Business health signals
        revenue:          keyIndicators?.revenue                                    ?? null,
        profit:           keyIndicators?.profit                                     ?? null,
        employeeCount:    keyIndicators?.employee_count                             ?? null,
        pendingCases:     keyIndicators?.pending_cases_filed_against_this_corporate ?? keyIndicators?.pending_cases ?? null,
        bureauDefaults:   keyIndicators?.bureau_default                             ?? keyIndicators?.bureau_defaults ?? null,
        gstFilingDelay:   keyIndicators?.gst_filing_delay                           ?? null,
        epfPaymentDelay:  keyIndicators?.epf_payment_delay                          ?? null,
        // Probe Financial Scores (probe_financial_score section)
        overallScore:       financialScore?.overall_financial_score ?? null,
        growthScore:        financialScore?.growth_score            ?? null,
        profitabilityScore: financialScore?.profitability_score     ?? null,
        liquidityScore:     financialScore?.liquidity_score         ?? null,
        solvencyScore:      financialScore?.solvency_score          ?? null,
        efficiencyScore:    financialScore?.efficiency_score        ?? null,
    };
}

export function mapAuditors(financials: any[]): any[] {
    if (!Array.isArray(financials) || financials.length === 0) return [];

    const history: any[] = [];
    
    // Sort financials by year descending to process chronologically if needed, but here we just collect all
    const sorted = [...financials].sort((a, b) =>
        String(b.year || '').localeCompare(String(a.year || ''))
    );

    for (const fin of sorted) {
        const fy = fin.year ? `Mar-${String(fin.year).split('-')[0].slice(2)}` : 'Unknown';
        
        // Primary Auditor
        if (fin.auditor?.auditor_name) {
            history.push({
                fy,
                name: str(fin.auditor.auditor_name),
                firm: str(fin.auditor.auditor_firm_name),
                membershipNo: str(fin.auditor.membership_number),
                frn: str(fin.auditor.firm_registration_number),
                isJoint: false
            });
        }

        // Additional / Joint Auditors
        if (Array.isArray(fin.auditor_additional)) {
            fin.auditor_additional.forEach((adj: any) => {
                if (adj.auditor_firm_name || adj.auditor_name) {
                    history.push({
                        fy,
                        name: str(adj.auditor_name),
                        firm: str(adj.auditor_firm_name),
                        membershipNo: str(adj.membership_number),
                        frn: str(adj.firm_registration_number),
                        isJoint: true
                    });
                }
            });
        }
    }
    return history;
}

export function mapAuditorString(financials: any[]): string | null {
    const list = mapAuditors(financials);
    if (list.length === 0) return null;
    // Return newest one as a string for backward compatibility
    const newest = list[0];
    return newest.firm ? `${newest.firm} (${newest.name})` : newest.name;
}

export function mapIndustrySectors(company: any, industrySections: any[]): { sector: string | null, subSector: string | null, categorization: string | null } {
    // Row 10: company.classification is a plain string (e.g. "Public Limited Indian Non-Government Company")
    //         industry_segments[].industry and industry_segments[].segment for sector / sub-sector
    const categorization = str(company.classification);  // full classification string from MCA

    // Prefer industry_segments array for sector/subSector
    const seg = Array.isArray(industrySections) ? industrySections[0] : null;
    const sector    = str(seg?.industry)  || null;
    const subSector = str(seg?.segment)   || str(seg?.segments) || null;

    return { sector, subSector, categorization };
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2B — Issue & Governance
// Excel rows 14-15 (Probe section: financials[auditor], authorized_signatories)
// ─────────────────────────────────────────────────────────────────────────────
export function mapAuditor(financials: any[]): string | null {
    // Row 14: auditor_name, membership_number from financials[auditor]
    // Use most recent year's auditor
    if (!Array.isArray(financials) || financials.length === 0) return null;

    const sorted = [...financials].sort((a, b) =>
        String(b.year || '').localeCompare(String(a.year || ''))
    );

    for (const fin of sorted) {
        const auditor = fin.auditor;
        if (auditor?.auditor_name) {
            const name = str(auditor.auditor_name);
            const reg  = str(auditor.firm_registration_number || auditor.membership_number);
            return reg ? `${name} (${reg})` : name;
        }
        // auditor_additional (joint auditors)
        if (Array.isArray(fin.auditor_additional) && fin.auditor_additional.length > 0) {
            const names = fin.auditor_additional
                .map((a: any) => str(a.auditor_firm_name))
                .filter(Boolean);
            if (names.length > 0) return names.join(' / ');
        }
    }
    return null;
}

export function mapBoardStructure(authorizedSignatories: any[]): string | null {
    // Row 15: name, din, din_status, designation, date_of_appointment, nationality, gender, age
    if (!Array.isArray(authorizedSignatories) || authorizedSignatories.length === 0) return null;

    const members = authorizedSignatories
        .filter((s: any) => s.name)
        .map((s: any) => {
            const parts = [str(s.name), str(s.designation)].filter(Boolean);
            if (s.nationality) parts.push(str(s.nationality)!);
            return parts.join(' — ');
        });

    return members.length > 0 ? members.join('\n') : null;
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2C — IPO Readiness Scores
// Excel rows 19-21 (Probe sections: authorized_signatories, shareholdings_summary, company)
// ─────────────────────────────────────────────────────────────────────────────
export function mapScores(company: any, authorizedSignatories: any[], shareholdingsSummary: any[]): object {
    // Row 19: Governance → din_status checks on board
    const activeDirectors = (authorizedSignatories || []).filter(
        (s: any) => s.din_status === 'APPROVED' && !s.date_of_cessation
    ).length;
    const totalDirectors = (authorizedSignatories || []).length;
    const governanceScore = totalDirectors > 0
        ? Math.round((activeDirectors / totalDirectors) * 100)
        : null;

    // Row 21: Compliance → active_compliance, efiling_status
    const complianceScore = company.active_compliance === true
        ? (company.efiling_status === 'ACTIVE' ? 'HIGH' : 'MEDIUM')
        : 'LOW';

    return {
        governance:  governanceScore !== null ? String(governanceScore) + '%' : null,
        compliance:  complianceScore,
        cap:         null,  // Requires share structure calculation — set manually
        health:      null,  // Requires financial ratio computation — set manually
        target:      null,
    };
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3A — Financials  (P&L, Balance Sheet, Cash Flow, Ratios)
// Excel rows 22-24, 28 (Probe section: financials[pnl/bs/cash_flow/ratios])
// ─────────────────────────────────────────────────────────────────────────────

/** Fiscal year labels we want, newest first */
const FINANCIAL_YEARS = ['Mar-25', 'Mar-24', 'Mar-23', 'Mar-22', 'Mar-21'];

function fyYearPrefix(fy: string): string {
    // 'Mar-25' → '2025', 'Mar-24' → '2024' etc.
    return '20' + fy.split('-')[1];
}

function findFinRecord(financials: any[], fy: string, nature?: 'standalone' | 'consolidated'): any | null {
    const prefix = fyYearPrefix(fy);
    return financials.find((f: any) => {
        const yearMatch = f.year && String(f.year).startsWith(prefix);
        if (!nature) return yearMatch;
        return yearMatch && f.nature?.toLowerCase() === nature.toLowerCase();
    }) ?? null;
}

export function mapPnL(financials: any[]): any[] {
    if (!Array.isArray(financials)) return [];

    return financials.map(fin => {
        const pnl = fin.pnl?.lineItems || {};
        const sub = fin.pnl?.subTotals || {};
        const key = fin.pnl?.pnl_key_schedule || {};
        
        const yearNum = String(fin.year || '').split('-')[0];
        const fy = yearNum ? `Mar-${yearNum.slice(2)}` : 'Unknown';

        return {
            fy,
            nature: (fin.nature || 'Standalone').toLowerCase(),
            filingType:     str(fin.filing_type)     ?? '',
            filingStandard: str(fin.filling_standard ?? fin.filing_standard) ?? '',
            // Revenue
            netRevenue: toCr(pnl.net_revenue ?? fin.pnl?.revenue_breakup?.revenue_from_operations),
            // Direct Expenses
            costOfMaterials: toCr(pnl.total_cost_of_materials_consumed),
            purchasesOfStock: toCr(pnl.total_purchases_of_stock_in_trade),
            inventoryChanges: toCr(pnl.total_changes_in_inventories_or_finished_goods),
            // Operating Expenses
            employeeBenefits: toCr(pnl.total_employee_benefit_expense),
            otherExpenses: toCr(pnl.total_other_expenses),
            totalOperatingCost: toCr(sub.total_operating_cost),
            // Earnings
            operatingProfit: toCr(pnl.operating_profit),
            otherIncome: toCr(pnl.other_income),
            depreciation: toCr(fin.pnl?.depreciation_breakup?.depreciation ?? pnl.depreciation),
            pbit: toCr(pnl.profit_before_interest_and_tax),
            interest: toCr(pnl.interest),
            // Profit
            pbt: toCr(pnl.profit_before_tax),
            incomeTax: toCr(pnl.income_tax),
            netProfit: toCr(pnl.profit_after_tax),
            // Key Schedules
            managerialRemuneration: toCr(key.managerial_remuneration),
            auditorPayment: toCr(key.payment_to_auditors),
        };
    });
}

export function mapBalanceSheet(financials: any[]): any[] {
    if (!Array.isArray(financials)) return [];

    return financials.map(fin => {
        const liab   = fin.bs?.liabilities || {};
        const sub    = fin.bs?.subTotals   || {};
        const assets = fin.bs?.assets      || {};

        const yearNum = String(fin.year || '').split('-')[0];
        const fy = yearNum ? `Mar-${yearNum.slice(2)}` : 'Unknown';

        return {
            fy,
            nature: (fin.nature || 'Standalone').toLowerCase(),
            filingType:     str(fin.filing_type)     ?? '',
            filingStandard: str(fin.filling_standard ?? fin.filing_standard) ?? '',
            // ── EQUITY ──────────────────────────────────────────────────────
            equityCapital:              toCr(liab.share_capital),
            reserves:                   toCr(liab.reserves_and_surplus),
            totalEquity:                toCr(sub.total_equity ?? liab.total_equity),
            // ── NON-CURRENT LIABILITIES ──────────────────────────────────────
            longTermBorrowings:         toCr(liab.long_term_borrowings),
            totalNonCurrentLiabilities: toCr(sub.total_non_current_liabilities),
            // ── CURRENT LIABILITIES ──────────────────────────────────────────
            shortTermBorrowings:        toCr(liab.short_term_borrowings),
            tradePayables:              toCr(liab.trade_payables),
            otherCurrentLiabilities:    toCr(liab.other_current_liabilities),
            totalCurrentLiabilities:    toCr(sub.total_current_liabilities),
            // ── TOTAL LIABILITIES ────────────────────────────────────────────
            totalLiabilities:           toCr(liab.given_liabilities_total),
            // ── NON-CURRENT ASSETS ───────────────────────────────────────────
            tangibleAssets:             toCr(assets.tangible_assets),
            intangibleAssets:           toCr(assets.intangible_assets),
            netFixedAssets:             toCr(assets.net_fixed_assets),
            noncurrentInvestments:      toCr(assets.noncurrent_investments),
            totalOtherNonCurrentAssets: toCr(sub.total_other_non_current_assets ?? assets.other_noncurrent_assets),
            // ── CURRENT ASSETS ───────────────────────────────────────────────
            currentInvestments:         toCr(assets.current_investments),
            inventories:                toCr(assets.inventories),
            tradeReceivables:           toCr(assets.trade_receivables),
            cashAndBank:                toCr(assets.cash_and_bank_balances),
            totalCurrentAssets:         toCr(sub.total_current_assets),
            // ── TOTAL ASSETS ─────────────────────────────────────────────────
            totalAssets:                toCr(assets.given_assets_total),
        };
    });
}

export function mapCashFlow(financials: any[]): any[] {
    if (!Array.isArray(financials)) return [];

    return financials.map(fin => {
        const cf = fin.cash_flow || {};
        const yearNum = String(fin.year || '').split('-')[0];
        const fy = yearNum ? `Mar-${yearNum.slice(2)}` : 'Unknown';

        return {
            fy,
            nature: (fin.nature || 'Standalone').toLowerCase(),
            filingType:     str(fin.filing_type)     ?? '',
            filingStandard: str(fin.filling_standard ?? fin.filing_standard) ?? '',
            // ── OPERATING ────────────────────────────────────────────────────
            profitBeforeTax:          toCr(cf.profit_before_tax),
            adjFinanceCostDeprn:      toCr(cf.adjustment_for_finance_cost_and_depreciation),
            adjCurrentNonCurrentAssets: toCr(cf.adjustment_for_current_and_non_current_assets),
            adjCurrentNonCurrentLiab:   toCr(cf.adjustment_for_current_and_non_current_liabilities),
            operating:                toCr(cf.cash_flows_from_used_in_operating_activities),
            // ── INVESTING ────────────────────────────────────────────────────
            purchaseOfAssets:         toCr(cf.cash_outflow_from_purchase_of_assets),
            saleOfAssets:             toCr(cf.cash_inflow_from_sale_of_assets),
            investing:                toCr(cf.cash_flows_from_used_in_investing_activities),
            // ── FINANCING ────────────────────────────────────────────────────
            repaymentOfCapital:       toCr(cf.cash_outflow_from_repayment_of_capital_and_borrowings),
            raisingCapital:           toCr(cf.cash_inflow_from_raisng_capital_and_borrowings),
            interestDividends:        toCr(cf.interest_and_dividends_paid),
            financing:                toCr(cf.cash_flows_from_used_in_financing_activities),
            // ── SUMMARY ──────────────────────────────────────────────────────
            netCashFlow:              toCr(cf.incr_decr_in_cash_cash_equv),
            closingCash:              toCr(cf.cash_flow_statement_at_end_of_period),
        };
    });
}

export function mapRatios(financials: any[]): any[] {
    // Excel row 28 fields: revenue_growth, ebitda_margin, net_margin, return_on_equity,
    // return_on_capital_employed, debt_ratio, debt_by_equity, interest_coverage_ratio,
    // current_ratio, quick_ratio, inventory_by_sales_days, debtors_by_sales_days,
    // payables_by_sales_days, cash_conversion_cycle, sales_by_net_fixed_assets
    return FINANCIAL_YEARS.map(fy => {
        const fin     = findFinRecord(financials, fy);
        const ratios  = fin?.ratios || {};
        const rnd = (v: any) => v != null && !isNaN(Number(v)) ? Number(Number(v).toFixed(2)) : '';
        return {
            fy,
            revenueGrowth:            rnd(ratios.revenue_growth),
            grossProfitMargin:        rnd(ratios.gross_profit_margin),
            ebitdaMargin:             rnd(ratios.ebitda_margin),
            netMargin:                rnd(ratios.net_margin),
            returnOnEquity:           rnd(ratios.return_on_equity),
            returnOnCapitalEmployed:  rnd(ratios.return_on_capital_employed),
            debtRatio:                rnd(ratios.debt_ratio),
            debtToEquity:             rnd(ratios.debt_by_equity),
            interestCoverageRatio:    rnd(ratios.interest_coverage_ratio),
            currentRatio:             rnd(ratios.current_ratio),
            quickRatio:               rnd(ratios.quick_ratio),
            inventoryDays:            rnd(ratios.inventory_by_sales_days),
            debtorDays:               rnd(ratios.debtors_by_sales_days),
            payableDays:              rnd(ratios.payables_by_sales_days),
            cashConversionCycle:      rnd(ratios.cash_conversion_cycle),
            salesByNetFixedAssets:    rnd(ratios.sales_by_net_fixed_assets),
        };
    });
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3B — Related Party Transactions
// Excel rows 25-27 (Probe section: related_party_transactions, financial_parameters)
// ─────────────────────────────────────────────────────────────────────────────
export function mapRelatedParties(rpt: any): any[] {
    // Probe structure: array of year-objects, each with sub-arrays by party type
    // { financial_year, company: [...], llp: [...], individual: [...], others: [...], partnership: [...] }
    if (!Array.isArray(rpt)) return [];

    const PARTY_TYPES = ['company', 'llp', 'individual', 'others', 'partnership'];
    const all: any[] = [];

    rpt.forEach((yearObj: any) => {
        const fy = str(yearObj.financial_year) ?? '';

        PARTY_TYPES.forEach(partyType => {
            const entries = Array.isArray(yearObj[partyType]) ? yearObj[partyType] : [];
            entries.forEach((t: any) => {
                all.push({
                    // UI-facing keys (used in RPTTable cols array)
                    financial_year:      fy,
                    partyType,
                    name:                str(t.name ?? t.legal_name) ?? '',
                    legal_name:          str(t.legal_name ?? t.name) ?? '',
                    cin:                 str(t.cin ?? t.llpin)       ?? '',
                    din:                 str(t.din)                  ?? '',
                    relationship:        str(t.relationship)         ?? '',
                    type_of_transaction: str(t.type_of_transaction)  ?? '',
                    amount:              t.amount != null && !isNaN(Number(t.amount))
                                            ? Number(t.amount) / 1_00_00_000   // raw rupees → Cr
                                            : null,
                });
            });
        });
    });

    return all;
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3B — Financial Parameters (Remuneration, Headcount, AS-18 RPT)
// Probe section: financial_parameters[]
// ─────────────────────────────────────────────────────────────────────────────
export function mapFinancialParams(params: any[]): any[] {
    if (!Array.isArray(params)) return [];
    return params.map((p: any) => ({
        year:                          str(p.year) ?? '',          // "2024", "2023" …
        nature:                        str(p.nature) ?? '',        // "STANDALONE" | "CONSOLIDATED"
        employeeBenefitExpense:        toCr(p.employee_benefit_expense),
        numberOfEmployees:             p.number_of_employees != null && !isNaN(Number(p.number_of_employees))
                                           ? Number(p.number_of_employees) : null,
        transactionRelatedPartiesAs18: toCr(p.transaction_related_parties_as_18),
        grossFixedAssets:              toCr(p.gross_fixed_assets),
        tradeReceivableExceedingSixMonths: toCr(p.trade_receivable_exceeding_six_months),
    }));
}




// ─────────────────────────────────────────────────────────────────────────────
// SECTION 4A — Peer Comparison
// Excel rows 29 (Probe section: peer_comparison)
// ─────────────────────────────────────────────────────────────────────────────
export function mapPeerComparison(peerComparison: any): object | null {
    if (!peerComparison) return null;
    return {
        industry:  str(peerComparison.bizIndustry),
        segment:   str(peerComparison.bizSegment),
        refYear:   str(peerComparison.refYear),
        peers:     (peerComparison.peers || []).map((p: any) => ({
            cin:           str(p.cin),
            name:          str(p.legalName),
            city:          str(p.city),
            revenue:       toCr(p.revenue),
        })),
        benchmarks: (peerComparison.benchMarks || []).map((b: any) => ({
            revenueGrowth:  b.revenue_growth,
            ebitdaMargin:   b.ebitda_margin,
            netMargin:      b.net_margin,
            roe:            b.return_on_equity,
        })),
    };
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6A & 6B — Cap Table / Shareholding
// Excel rows 30-31 (Probe sections: shareholdings, shareholdings_summary, shareholdings_more_than_five_percent)
// ─────────────────────────────────────────────────────────────────────────────
export function mapShareholdings(shareholdings: any[], shareholdingsSummary: any[], moreThanFivePct: any): any {
    // Row 30: full shareholding breakdown by category
    const byYear = (shareholdings || []).map((s: any) => ({
        financialYear:                                     str(s.financial_year),
        shareholders:                                      str(s.shareholders),
        category:                                          str(s.category),
        indian_held_no_of_shares:                          s.indian_held_no_of_shares ?? null,
        nri_held_no_of_shares:                             s.nri_held_no_of_shares ?? null,
        foreign_held_other_than_nri_no_of_shares:          s.foreign_held_other_than_nri_no_of_shares ?? null,
        central_government_held_no_of_shares:              s.central_government_held_no_of_shares ?? null,
        state_government_held_no_of_shares:                s.state_government_held_no_of_shares ?? null,
        insurance_company_held_no_of_shares:               s.insurance_company_held_no_of_shares ?? null,
        bank_held_no_of_shares:                            s.bank_held_no_of_shares ?? null,
        mutual_funds_held_no_of_shares:                    s.mutual_funds_held_no_of_shares ?? null,
        venture_capital_held_no_of_shares:                 s.venture_capital_held_no_of_shares ?? null,
        body_corporate_held_no_of_shares:                  s.body_corporate_held_no_of_shares ?? null,
        others_held_no_of_shares:                          s.others_held_no_of_shares ?? null,
        total_no_of_shares:                                s.total_no_of_shares ?? null,
        indian_held_percentage_of_share:                   s.indian_held_percentage_of_shares ?? s.indian_held_percentage_of_share ?? null,
        nri_held_percentage_of_share:                      s.nri_held_percentage_of_shares ?? s.nri_held_percentage_of_share ?? null,
        foreign_held_other_than_nri_percentage_of_shares:  s.foreign_held_other_than_nri_percentage_of_shares ?? null,
        central_government_held_percentage_of_shares:      s.central_government_held_percentage_of_shares ?? null,
        state_government_held_percentage_of_shares:        s.state_government_held_percentage_of_shares ?? null,
        insurance_company_held_percentage_of_shares:       s.insurance_company_held_percentage_of_shares ?? null,
        bank_held_percentage_of_shares:                   s.bank_held_percentage_of_shares ?? null,
        mutual_funds_held_percentage_of_shares:            s.mutual_funds_held_percentage_of_shares ?? null,
        venture_capital_held_percentage_of_shares:         s.venture_capital_held_percentage_of_shares ?? null,
        body_corporate_held_percentage_of_shares:          s.body_corporate_held_percentage_of_shares ?? null,
        others_held_percentage_of_shares:                  s.others_held_percentage_of_shares ?? null,
        total_percentage_of_shares:                       s.total_percentage_of_shares ?? null,
    }));

    // Row 31: >5% holders (marquee investors)
    const sources = ['company', 'individual', 'llp', 'others'];
    const marqueeHolders: any[] = [];
    if (moreThanFivePct) {
        sources.forEach(src => {
            const arr = Array.isArray(moreThanFivePct[src]) ? moreThanFivePct[src] : [];
            arr.forEach((h: any) => {
                marqueeHolders.push({
                    name:       str(h.name ?? h.legal_name),
                    noOfShares: h.no_of_shares  ?? null,
                    pct:        h.shareholding_percentage ?? null,
                    type:       src,
                });
            });
        });
    }

    return {
        byYear,
        marqueeHolders,
        summary: (shareholdingsSummary || []).map((s: any) => ({
            financialYear:          str(s.financial_year),
            total_equity_shares:    s.total_equity_shares ?? null,
            total_preference_shares: s.total_preference_shares ?? null,
            promoter:               s.promoter ?? null,
            public:                 s.public ?? null,
            total:                  s.total ?? null,
        })),
    };
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6C — Funding Rounds
// Excel row 32 (Probe section: securities_allotment)
// ─────────────────────────────────────────────────────────────────────────────
export function mapFundingRounds(securitiesAllotment: any[]): any[] {
    // Row 32: allotment_type, allotment_date, total_amount_raised, number_of_securities_allotted, premium_amount_per_security
    if (!Array.isArray(securitiesAllotment)) return [];
    return securitiesAllotment.map((a: any) => ({
        allotmentType:    str(a.allotment_type),
        allotmentDate:    str(a.allotment_date),
        totalAmountRaisedCr: toCr(a.total_amount_raised),
        securitiesAllotted:  a.number_of_securities_allotted ?? null,
        premiumPerSecurity:  a.premium_amount_per_security ?? null,
    }));
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 8A — MCA Documents
// Excel row 33 (Probe sections: filing_dates[aoc_4], filing_dates[mgt_7], charge_sequence)
// ─────────────────────────────────────────────────────────────────────────────
export function mapDocuments(filingDates: any, chargeSequence: any[], financials: any[] = []): any[] {
    const docs: any[] = [];

    /** Probe filing_dates sub-keys can be arrays OR objects with entries. Normalise to array. */
    const toArr = (val: any): any[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        // Sometimes Probe returns an object keyed by year e.g. { "2024": {...}, "2023": {...} }
        if (typeof val === 'object') return Object.values(val);
        return [];
    };

    /** Find the matching financial record by year prefix and return filing_type / filing_standard */
    const getFilingMeta = (yearStr: string | null): { filingType: string | null; filingStandard: string | null } => {
        if (!yearStr) return { filingType: null, filingStandard: null };
        const yearPrefix = yearStr.split('-')[0]; // "2024-03-31" → "2024"
        const match = financials.find((f: any) => String(f.year || '').startsWith(yearPrefix));
        return {
            filingType:     str(match?.filing_type)     ?? null,
            filingStandard: str(match?.filling_standard ?? match?.filing_standard) ?? null,
        };
    };

    // AOC-4 filings
    toArr(filingDates?.aoc_4).forEach((f: any) => {
        const meta = getFilingMeta(f.financial_year);
        docs.push({
            type:           'AOC-4',
            name:           `Annual Return ${f.financial_year || ''}`,
            financialYear:  str(f.financial_year),
            filingDate:     str(f.filing_date),
            filingType:     meta.filingType,
            filingStandard: meta.filingStandard,
        });
    });

    // MGT-7 filings
    toArr(filingDates?.mgt_7).forEach((f: any) => {
        const meta = getFilingMeta(f.financial_year);
        docs.push({
            type:          'MGT-7',
            name:          `Annual Report ${f.financial_year || ''}`,
            financialYear: str(f.financial_year),
            filingDate:    str(f.filing_date),
            filingType:    meta.filingType,
            filingStandard: meta.filingStandard,
        });
    });

    // Charge documents (CHG-1)
    toArr(chargeSequence).forEach((c: any) => {
        docs.push({
            type:      'CHG-1',
            name:      `Charge ${c.charge_id || ''}`,
            chargeId:  str(c.charge_id),
            status:    str(c.status),
            amount:    toCr(c.amount),
            holderName: str(c.holder_name),
            date:       str(c.creation_date ?? c.date),
        });
    });

    return docs;
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1C — Charts
// Price Chart, OCF/PAT Ratio, MCAP/EBITDA
// ─────────────────────────────────────────────────────────────────────────────

export function mapTotalShares(shareholdingsSummary: any[]): number | null {
    if (!Array.isArray(shareholdingsSummary) || shareholdingsSummary.length === 0) return null;
    // Get newest FY
    const sorted = [...shareholdingsSummary].sort((a, b) =>
        String(b.financial_year || '').localeCompare(String(a.financial_year || ''))
    );
    return sorted[0].total_equity_shares ?? sorted[0].total ?? null;
}

export function mapChartData(d: any): any {
    const priceHistory: any[] = [];
    const ocfPatHistory: any[] = [];
    const financials = d.financials || [];

    // DEBUG: log all distinct nature values present in raw Probe financials
    const natures = [...new Set(financials.map((f: any) => f.nature))];
    console.log('[mapChartData] financials count:', financials.length, 'distinct natures:', natures);

    // 1. Price History from securities_allotment
    if (Array.isArray(d.securities_allotment)) {
        d.securities_allotment.forEach((a: any) => {
            if (a.allotment_date) {
                const face = a.nominal_amount_per_security || a.face_value || 10;
                const premium = a.premium_amount_per_security || 0;
                priceHistory.push({
                    date:           str(a.allotment_date),
                    price:          Number(face) + Number(premium),
                    faceValue:      Number(face),
                    premiumAmount:  Number(premium),
                    label:          str(a.instrument) || str(a.allotment_type) || 'Allotment'
                });
            }
        });
    }

    // 2. OCF/PAT History — dynamic per-nature, last 5 available years
    // Root cause of consolidated missing: FINANCIAL_YEARS was 2021–2025, but consolidated
    // data may only exist for 2014–2016. Fix: detect years dynamically per nature.
    const NATURE_KEYS = ['STANDALONE', 'CONSOLIDATED'];
    NATURE_KEYS.forEach(natureKey => {
        // Filter records for this nature (case-insensitive)
        const group = financials
            .filter((f: any) => f.nature?.toUpperCase() === natureKey)
            // Sort by year descending (newest first)
            .sort((a: any, b: any) => String(b.year || '').localeCompare(String(a.year || '')))
            // Take the 5 most recent
            .slice(0, 5);

        // Push in chronological order (oldest to newest for chart rendering)
        group.reverse().forEach((fin: any) => {
            // Convert raw year string "2016-03-31" → "Mar-16" label for display
            const yearStr = String(fin.year || '');
            const yearNum = yearStr.split('-')[0]; // "2016"
            const fy = `Mar-${yearNum.slice(2)}`; // "Mar-16"

            const pat = cleanNum(fin.pnl?.lineItems?.profit_after_tax ?? fin.pnl?.profit_after_tax);
            const ocf = cleanNum(fin.cash_flow?.cash_flows_from_used_in_operating_activities);
            const ratio = pat !== 0 ? Number((ocf / pat).toFixed(2)) : 0;

            ocfPatHistory.push({
                fy,
                pat: toCr(pat),
                ocf: toCr(ocf),
                ratio,
                nature: natureKey.toLowerCase()   // store as lowercase ('standalone'/'consolidated')
            });
        });
    });

    // 3. EV/EBITDA History — dynamic per-nature, last 5 available years
    // Backend stores EBITDA, Debt, Cash from Probe (raw Cr values).
    // EV and ratio are computed live on frontend using admin CMP override.
    const evEbitdaHistory: any[] = [];
    NATURE_KEYS.forEach(natureKey => {
        const group = financials
            .filter((f: any) => f.nature?.toUpperCase() === natureKey)
            .sort((a: any, b: any) => String(b.year || '').localeCompare(String(a.year || '')))
            .slice(0, 5);

        group.reverse().forEach((fin: any) => {
            const yearStr = String(fin.year || '');
            const yearNum = yearStr.split('-')[0];
            const fy = `Mar-${yearNum.slice(2)}`;

            // EBITDA = operating_profit (pnl.lineItems confirmed by mapPnL)
            const ebitda = cleanNum(fin.pnl?.lineItems?.operating_profit);
            // Debt = LT + ST borrowings (bs.liabilities confirmed by mapBalanceSheet)
            const debt   = cleanNum(fin.bs?.liabilities?.long_term_borrowings)
                         + cleanNum(fin.bs?.liabilities?.short_term_borrowings);
            // Cash = cash_and_bank_balances (bs.assets)
            const cash   = cleanNum(fin.bs?.assets?.cash_and_bank_balances);

            evEbitdaHistory.push({
                fy,
                ebitda: toCr(ebitda),
                debt:   toCr(debt),
                cash:   toCr(cash),
                nature: natureKey.toLowerCase(),
            });
        });
    });

    return {
        priceHistory: priceHistory.sort((a,b) => a.date.localeCompare(b.date)),
        ocfPatHistory,
        evEbitdaHistory,
    };
}

