import axios from 'axios';
import {
    mapIdentity,
    mapDescription,
    mapDirectors,
    mapKeyIndicators,
    mapIndustrySectors,
    mapAuditors,
    mapAuditorString,
    mapBoardStructure,
    mapScores,
    mapPnL,
    mapBalanceSheet,
    mapCashFlow,
    mapRatios,
    mapRelatedParties,
    mapFinancialParams,
    mapPeerComparison,
    mapShareholdings,
    mapFundingRounds,
    mapDocuments,
    mapTotalShares,
    mapChartData,
} from './probe-field-map';

/**
 * ProbeService
 * ──────────────────────────────────────────────────────────────────────────
 * Fetches raw data from Probe42 API and maps it to the Company model schema.
 *
 * ALL field mapping logic lives in probe-field-map.ts (one source of truth).
 * To add/change a mapping: edit probe-field-map.ts only.
 */
class ProbeService {
    private readonly baseUrl:     string;
    private readonly apiKey:      string;
    private readonly apiVersion:  string;

    constructor() {
        this.baseUrl    = process.env.PROBE_API_URL     || 'https://api.probe42.in';
        this.apiKey     = process.env.PROBE_API_KEY     || 'mRJtOUZZ8c5QODn4hZ1Eo76135ANVcxE2wEfegyn';
        this.apiVersion = process.env.PROBE_API_VERSION || '1.3';
    }

    /** Fetch from Probe API and immediately return mapped Company schema */
    async fetchCompanyData(cin: string): Promise<any> {
        const response = await axios.get(
            `${this.baseUrl}/probe_pro_sandbox/companies/${cin}/comprehensive-details`,
            {
                headers: {
                    'x-api-key':     this.apiKey,
                    'x-api-version': this.apiVersion,
                    'Accept':        'application/json',
                },
                timeout: 15000,
            }
        );
        return this.mapRawToCompanySchema(response.data);
    }

    /**
     * Map the raw Probe API response → Company model.
     *
     * This method is PUBLIC so the BullMQ worker can re-run it on stored
     * raw payloads without calling the API again.
     *
     * Input structure (from Probe comprehensive-details):
     *   response.data.company                      → Identity, Ops metadata
     *   response.data.description                  → Business description
     *   response.data.authorized_signatories[]     → Directors + Board
     *   response.data.financials[]                 → P&L, BS, CF, Ratios, Auditor
     *   response.data.key_indicators               → Key highlights
     *   response.data.industry_segments[]          → Sector/SubSector
     *   response.data.shareholdings[]              → Cap table
     *   response.data.shareholdings_summary[]      → Cap table summary
     *   response.data.shareholdings_more_than_five_percent → Marquee investors
     *   response.data.related_party_transactions   → RPT
     *   response.data.peer_comparison              → Peer ratios
     *   response.data.securities_allotment[]       → Funding rounds
     *   response.data.filing_dates                 → MCA doc metadata
     *   response.data.charge_sequence[]            → CHG-1 docs
     */
    mapRawToCompanySchema(probeResponse: any): any {
        if (!probeResponse?.data?.company) {
            throw new Error('Invalid Probe API response: missing data.company');
        }

        const d    = probeResponse.data;
        const comp = d.company;

        // ── 1A: Identity + Ops fields (probe-field-map.ts: mapIdentity) ──────
        const identity = mapIdentity(comp);

        // ── 1B: Business Summary ──────────────────────────────────────────────
        const description = mapDescription(d.description);
        const directors   = mapDirectors(d.authorized_signatories || []);
        const sectorData  = mapIndustrySectors(comp, d.industry_segments || []);

        // ── 2B: Issue & Governance ────────────────────────────────────────────
        const auditors       = mapAuditors(d.financials || []);
        const auditorName    = mapAuditorString(d.financials || []);
        const boardStructure = mapBoardStructure(d.authorized_signatories || []);

        // ── 2C: IPO Readiness Scores ──────────────────────────────────────────
        const scores = mapScores(comp, d.authorized_signatories || [], d.shareholdings_summary || []);

        // ── 3A: Financials ────────────────────────────────────────────────────
        const pnl          = mapPnL(d.financials          || []);
        const balanceSheet = mapBalanceSheet(d.financials  || []);
        const cashFlow     = mapCashFlow(d.financials      || []);
        const ratios       = mapRatios(d.financials        || []);

        // ── 3B: Related Party Transactions ────────────────────────────────────
        const relatedParties   = mapRelatedParties(d.related_party_transactions);
        const financialParams  = mapFinancialParams(d.financial_parameters || []);

        // ── 4A: Peer Comparison ───────────────────────────────────────────────
        const peerComparison = mapPeerComparison(d.peer_comparison);

        // ── 6A/6B: Cap Table ──────────────────────────────────────────────────
        const shareholdings = mapShareholdings(
            d.shareholdings                         || [],
            d.shareholdings_summary                 || [],
            d.shareholdings_more_than_five_percent  || null,
        );

        // ── 6C: Funding Rounds ────────────────────────────────────────────────
        const fundingRounds = mapFundingRounds(d.securities_allotment || []);

        // ── 8A: MCA Documents ─────────────────────────────────────────────────
        const documents = mapDocuments(d.filing_dates, d.charge_sequence || [], d.financials || []);

        // ── Assemble final Company schema object ──────────────────────────────
        return {
            // Identity (1A)
            name:               identity.name,
            cin:                identity.cin,
            pan:                identity.pan,
            website:            identity.website,
            statusBadge:        identity.statusBadge,   // efiling_status + classification (plain string)

            // Ops metadata
            city:               identity.city,
            state:              identity.state,
            registeredAddress:  identity.registeredAddress,
            roc:                identity.roc,
            authorizedCapital:  identity.authorizedCapital,
            paidUpCapital:      identity.paidUpCapital,
            faceValue:          10,
            foundedYear:        identity.foundedYear,

            // Business (1B)
            description,
            sector:             sectorData.sector    || null,
            subSector:          sectorData.subSector || null,
            categorization:     sectorData.categorization,        // raw company.classification string
            industrySections:   d.industry_segments || [],        // full array for display
            directors,

            // Governance (2B)
            auditorName,
            auditors,
            boardStructure,

            // Scores (2C)
            scores,

            // Financials (3A)
            financials: {
                pnl,
                balanceSheet,
                cashFlow,
                ratios,
                relatedParties,        // 3B RPT
                financialParams,       // 3B Remuneration / headcount / AS-18
            },

            // Cap Table (6A/6B)
            shareholders: shareholdings,

            // IPO Details — funding rounds stored under ipoDetails.fundingRounds
            ipoDetails: {
                fundingRounds,          // 6C
            },

            // Charts (1C)
            totalShares:        mapTotalShares(d.shareholdings_summary || []),
            chartData:          mapChartData(d),

            // MCA Docs (8A)
            documents,

            // Probe-specific extras
            peerComparison,
            keyIndicators: mapKeyIndicators(d.key_indicators, d.probe_financial_score),
        };
    }
}

export default new ProbeService();
