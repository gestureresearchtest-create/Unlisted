"use client";

import React, { useState, useCallback, lazy, Suspense } from "react";
import {
    X, Save, Building2, TrendingUp, BarChart3, ShieldCheck, AlertCircle,
    FileText, Users2 as IconUsers2, Briefcase, Loader2, Plus, Trash2, Upload,
    LineChart as IconLineChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/lib/apiClient";
import type { TabProps } from "./tabs/TabProps";
const FinancialsTab = lazy(() => import("./tabs/FinancialsTab").then(m => ({ default: m.FinancialsTab })));
const RelatedPartyTab = lazy(() => import("./tabs/RelatedPartyTab").then(m => ({ default: m.RelatedPartyTab })));

const IdentityTab = lazy(() => import("./tabs/IdentityTab").then(m => ({ default: m.IdentityTab })));
const NarrativeTab = lazy(() => import("./tabs/NarrativeTab").then(m => ({ default: m.NarrativeTab })));
const ChartsTab = lazy(() => import("./tabs/ChartsTab").then(m => ({ default: m.ChartsTab })));
const CapTableTab = lazy(() => import("./tabs/CapTableTab").then(m => ({ default: m.CapTableTab })));
const GovernanceTab = lazy(() => import("./tabs/GovernanceTab").then(m => ({ default: m.GovernanceTab })));
const NewsTab = lazy(() => import("./tabs/NewsTab").then(m => ({ default: m.NewsTab })));
const DocumentsTab = lazy(() => import("./tabs/DocumentsTab").then(m => ({ default: m.DocumentsTab })));

const TabFallback = () => <div className="flex items-center justify-center h-40"><Loader2 className="h-5 w-5 animate-spin text-gray-300" /></div>;

class TabErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: string | null }> {
    constructor(props: any) {
        super(props);
        this.state = { error: null };
    }
    static getDerivedStateFromError(err: any) {
        return { error: err?.message || String(err) };
    }
    render() {
        if (this.state.error) {
            return (
                <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 space-y-2">
                    <p className="font-bold">Tab render error — please report this:</p>
                    <pre className="text-xs whitespace-pre-wrap break-all">{this.state.error}</pre>
                </div>
            );
        }
        return this.props.children;
    }
}


interface AdminCompanyFormProps {
    company?: any;
    onClose: () => void;
    onSave: () => void;
}

const TABS = [
    { id: "identity", label: "Identity", icon: Building2 },
    { id: "narrative", label: "Narrative", icon: FileText },
    { id: "charts", label: "Charts", icon: IconLineChart },
    { id: "financials", label: "Financials", icon: BarChart3 },
    { id: "relatedParty", label: "Related Party", icon: AlertCircle },
    { id: "capTable", label: "Cap Table", icon: IconUsers2 },
    { id: "governance", label: "Governance", icon: ShieldCheck },
    { id: "news", label: "News & FAQs", icon: Briefcase },
    { id: "documents", label: "Documents", icon: Upload },
] as const;

type TabId = typeof TABS[number]["id"];

export function AdminCompanyForm({ company, onClose, onSave }: AdminCompanyFormProps) {
    const isEdit = !!company;
    const [activeTab, setActiveTab] = useState<TabId>("identity");
    const [saving, setSaving] = useState(false);
    const [fetchingProbe, setFetchingProbe] = useState(false);
    const [probeMode, setProbeMode] = useState<'fill' | 'overwrite'>('fill');
    const [lastSynced, setLastSynced] = useState<string | null>(null);
    const [uploading, setUploading] = useState<string | null>(null);
    const [natureFilter, setNatureFilter] = useState<'standalone' | 'consolidated'>('standalone');
    const [evNature, setEvNature] = useState<'standalone' | 'consolidated'>('standalone');
    const [error, setError] = useState("");

    // Form state
    const [form, setForm] = useState({
        // Identity
        name: company?.name || "",
        cin: company?.cin || "",
        website: company?.website || "",
        sector: company?.sector || "",
        subSector: company?.subSector || "",
        stage: company?.stage || "",
        city: company?.city || "",
        state: company?.state || "",
        foundedYear: company?.foundedYear || "",
        logoUrl: company?.logoUrl || "",
        bannerUrl: company?.bannerUrl || "",

        // Market Snapshot
        ltp: company?.ltp || "",
        faceValue: company?.faceValue || "",
        valuationInr: company?.valuationInr || "",
        paidUpCapital: company?.paidUpCapital || "",

        // Narrative
        description: company?.description || "",
        highlights: company?.highlights || "",
        statusBadge: company?.statusBadge || "",
        managementTeam: company?.managementTeam || "",
        boardStructure: company?.boardStructure || "",
        auditorName: company?.auditorName || "",

        // IPO & Regulatory — ipoDetails is an object with expanded fields
        ipoTimeline: company?.ipoTimeline || company?.ipoDetails?.timeline || "",
        brlm: company?.brlm || company?.ipoDetails?.brlm || "",
        gmp: company?.gmp || company?.ipoDetails?.gmp || "",

        // Financials — three statements, 5 FY columns (Mar-21 → Mar-25)
        pnl: (() => {
            const rows = Array.isArray(company?.financials?.pnl) ? company.financials.pnl : [
                { fy: 'Mar-25', nature: 'standalone', netRevenue: '', costOfMaterials: '', purchasesOfStock: '', inventoryChanges: '', employeeBenefits: '', otherExpenses: '', totalOperatingCost: '', operatingProfit: '', otherIncome: '', depreciation: '', pbit: '', interest: '', pbt: '', incomeTax: '', netProfit: '', managerialRemuneration: '', auditorPayment: '' },
                { fy: 'Mar-24', nature: 'standalone', netRevenue: '', costOfMaterials: '', purchasesOfStock: '', inventoryChanges: '', employeeBenefits: '', otherExpenses: '', totalOperatingCost: '', operatingProfit: '', otherIncome: '', depreciation: '', pbit: '', interest: '', pbt: '', incomeTax: '', netProfit: '', managerialRemuneration: '', auditorPayment: '' },
                { fy: 'Mar-23', nature: 'standalone', netRevenue: '', costOfMaterials: '', purchasesOfStock: '', inventoryChanges: '', employeeBenefits: '', otherExpenses: '', totalOperatingCost: '', operatingProfit: '', otherIncome: '', depreciation: '', pbit: '', interest: '', pbt: '', incomeTax: '', netProfit: '', managerialRemuneration: '', auditorPayment: '' },
                { fy: 'Mar-22', nature: 'standalone', netRevenue: '', costOfMaterials: '', purchasesOfStock: '', inventoryChanges: '', employeeBenefits: '', otherExpenses: '', totalOperatingCost: '', operatingProfit: '', otherIncome: '', depreciation: '', pbit: '', interest: '', pbt: '', incomeTax: '', netProfit: '', managerialRemuneration: '', auditorPayment: '' },
                { fy: 'Mar-21', nature: 'standalone', netRevenue: '', costOfMaterials: '', purchasesOfStock: '', inventoryChanges: '', employeeBenefits: '', otherExpenses: '', totalOperatingCost: '', operatingProfit: '', otherIncome: '', depreciation: '', pbit: '', interest: '', pbt: '', incomeTax: '', netProfit: '', managerialRemuneration: '', auditorPayment: '' },
            ];
            // Normalize: ensure every row has a nature field
            return rows.map((r: any) => ({ ...r, nature: r.nature || 'standalone' }));
        })(),
        balanceSheet: (() => {
            const bsDefault = { fy: '', nature: 'standalone', filingType: '', filingStandard: '', equityCapital: '', reserves: '', totalEquity: '', longTermBorrowings: '', totalNonCurrentLiabilities: '', shortTermBorrowings: '', tradePayables: '', otherCurrentLiabilities: '', totalCurrentLiabilities: '', totalLiabilities: '', tangibleAssets: '', intangibleAssets: '', netFixedAssets: '', noncurrentInvestments: '', totalOtherNonCurrentAssets: '', currentInvestments: '', inventories: '', tradeReceivables: '', cashAndBank: '', totalCurrentAssets: '', totalAssets: '' };
            const rows = Array.isArray(company?.financials?.balanceSheet) ? company.financials.balanceSheet : [
                { ...bsDefault, fy: 'Mar-25' },
                { ...bsDefault, fy: 'Mar-24' },
                { ...bsDefault, fy: 'Mar-23' },
                { ...bsDefault, fy: 'Mar-22' },
                { ...bsDefault, fy: 'Mar-21' },
            ];
            return rows.map((r: any) => ({ ...r, nature: r.nature || 'standalone' }));
        })(),
        cashFlow: (() => {
            const cfDefault = { fy: '', nature: 'standalone', filingType: '', filingStandard: '', profitBeforeTax: '', adjFinanceCostDeprn: '', adjCurrentNonCurrentAssets: '', adjCurrentNonCurrentLiab: '', operating: '', purchaseOfAssets: '', saleOfAssets: '', investing: '', repaymentOfCapital: '', raisingCapital: '', interestDividends: '', financing: '', netCashFlow: '', closingCash: '' };
            const rows = Array.isArray(company?.financials?.cashFlow) ? company.financials.cashFlow : [
                { ...cfDefault, fy: 'Mar-25' },
                { ...cfDefault, fy: 'Mar-24' },
                { ...cfDefault, fy: 'Mar-23' },
                { ...cfDefault, fy: 'Mar-22' },
                { ...cfDefault, fy: 'Mar-21' },
            ];
            return rows.map((r: any) => ({ ...r, nature: r.nature || 'standalone' }));
        })(),
        // Ratios (from Probe: financials[ratios]) — 5-year table
        ratios: Array.isArray(company?.financials?.ratios) ? company.financials.ratios : [
            { fy: 'Mar-25', ebitdaMargin: '', netMargin: '', roe: '', roce: '', debtToEquity: '', currentRatio: '', revenueGrowth: '' },
            { fy: 'Mar-24', ebitdaMargin: '', netMargin: '', roe: '', roce: '', debtToEquity: '', currentRatio: '', revenueGrowth: '' },
            { fy: 'Mar-23', ebitdaMargin: '', netMargin: '', roe: '', roce: '', debtToEquity: '', currentRatio: '', revenueGrowth: '' },
            { fy: 'Mar-22', ebitdaMargin: '', netMargin: '', roe: '', roce: '', debtToEquity: '', currentRatio: '', revenueGrowth: '' },
            { fy: 'Mar-21', ebitdaMargin: '', netMargin: '', roe: '', roce: '', debtToEquity: '', currentRatio: '', revenueGrowth: '' },
        ],

        // Legacy flat financials kept for backward compatibility
        financials: Array.isArray(company?.financials) && !company?.financials?.pnl ? company.financials : [],

        // Cap Table — always normalise to a flat array
        // Probe returns { byYear: [...], summary: [...] }
        capTable: {
            rows: Array.isArray(company?.shareholders?.byYear) ? company.shareholders.byYear : [],
            summary: Array.isArray(company?.shareholders?.summary) ? company.shareholders.summary : [],
        },
        shareholders: (() => {
            const s = company?.shareholders;
            if (!s) return [{ category: '', percentage: '' }];
            // Probe byYear array → default to it or empty
            if (Array.isArray(s.byYear)) return s.byYear;
            if (Array.isArray(s)) return s;
            return [{ category: '', percentage: '' }];
        })(),

        // Directors — expanded Probe fields
        directors: Array.isArray(company?.directors) ? company.directors : [{ name: "", designation: "", din: "", dinStatus: "", dateOfAppointment: "", nationality: "", gender: "" }],

        // Funding Rounds
        fundingRounds: Array.isArray(company?.fundingRounds)
            ? company.fundingRounds
            : Array.isArray(company?.ipoDetails?.fundingRounds)
                ? company.ipoDetails.fundingRounds
                : [],

        // Key Indicators (1B: from key_indicators)
        keyIndicators: company?.keyIndicators || null,

        // Related Party Transactions (3B)
        relatedParties: Array.isArray(company?.financials?.relatedParties) ? company.financials.relatedParties : [],

        // Financial Parameters (3B: employee cost, headcount, AS-18 RPT totals)
        financialParams: Array.isArray(company?.financials?.financialParams) ? company.financials.financialParams : [],


        // Probe-sourced MCA docs (read-only badges) + user-uploaded docs
        documents: Array.isArray(company?.documents) ? company.documents : [],
        probeDocuments: Array.isArray(company?.documents)
            ? company.documents.filter((d: any) => ['AOC-4', 'MGT-7', 'CHG-1'].includes(d.type))
            : [],
        // IPO Details — expanded
        ipoDetails: {
            fundingRounds: Array.isArray(company?.ipoDetails?.fundingRounds) ? company.ipoDetails.fundingRounds : [],
            priceBand: company?.ipoDetails?.priceBand || { min: '', max: '' },
            lotSize: company?.ipoDetails?.lotSize || '',
            isIpoDeclared: company?.ipoDetails?.isIpoDeclared || false,
            brlm: company?.ipoDetails?.brlm || "",
            timeline: company?.ipoDetails?.timeline || "",
            details: company?.ipoDetails?.details || "",
            gmp: company?.ipoDetails?.gmp || ""
        },

        // Governance
        auditors: Array.isArray(company?.auditors) ? company.auditors : [],

        // Content
        news: company?.news || "",
        faqs: company?.faqs || "",
        articles: company?.articles || "",

        // Scores (auto from Probe, overridable)
        scoreHealth: company?.scores?.health || "",
        scoreGovernance: company?.scores?.governance || "",
        scoreCap: company?.scores?.cap || "",
        scoreCompliance: company?.scores?.compliance || "",
        scoreTarget: company?.scores?.target || "",

        // Market Peers
        unlistedPeers: company?.marketPeers?.unlisted || "",
        listedIndustryAvg: company?.marketPeers?.listedAvg || "",
        globalIndustryAvg: company?.marketPeers?.globalAvg || "",

        // Ops
        registeredAddress: company?.registeredAddress || "",
        roc: company?.roc || "",
        authorizedCapital: company?.authorizedCapital || "",
        status: company?.status || "DRAFT",

        // Charts (1C)
        totalShares: company?.totalShares || "",
        chartData: company?.chartData || {
            priceHistory: [],
            ocfPatHistory: [],
            valuationMetrics: { ebitda: '', debt: '', cash: '' }
        },

        // Marquee Investors
        marqueeInvestors: Array.isArray(company?.marqueeInvestors) ? company.marqueeInvestors : [],
    });

    const update = useCallback((field: string, value: any) => {
        setForm(prev => ({ ...prev, [field]: value }));
    }, []);

    // Stable no-op for tabs that don't need file upload
    const noop = useCallback(async () => { }, []);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(field);
        try {
            const res = await adminApi.uploadFile(file);
            update(field, res.url);
        } catch (err: any) {
            setError(`Upload failed: ${err.message}`);
        } finally {
            setUploading(null);
        }
    };

    const handleCategoryUpload = async (e: React.ChangeEvent<HTMLInputElement>, categoryId: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(categoryId);
        try {
            const res = await adminApi.uploadFile(file);
            update("documents", [...form.documents, {
                name: file.name,
                url: res.url,
                type: file.type,
                category: categoryId,
                uploadedAt: new Date()
            }]);
        } catch (err: any) {
            setError(`Upload failed: ${err.message}`);
        } finally {
            setUploading(null);
        }
    };

    const handleSave = async (intent: 'draft' | 'submit') => {
        setError('');
        if (!form.name?.trim() || !form.cin?.trim()) {
            setError('Company Name and CIN are required.');
            return;
        }

        setSaving(true);
        try {
            const payload: any = { ...form };

            // Cap Table — UI edits form.capTable.rows / form.capTable.summary
            // Backend stores this as company.shareholders = { byYear: [...], summary: [...] }
            payload.shareholders = {
                byYear: Array.isArray(form.capTable?.rows) ? form.capTable.rows : [],
                summary: Array.isArray(form.capTable?.summary) ? form.capTable.summary : [],
            };
            // Also keep capTable on the payload for any field that reads it directly
            payload.capTable = form.capTable;

            payload.directors = Array.isArray(form.directors)
                ? form.directors.filter((d: any) => d.name)
                : [];

            // Structured financials — nested JSONB (3A + 3B)
            const filterRows = (arr: any[]) =>
                Array.isArray(arr)
                    ? arr.filter((r: any) => Object.values(r).some((v: any) => v !== '' && v !== r.fy))
                    : [];

            payload.financials = {
                pnl: filterRows(form.pnl),
                balanceSheet: filterRows(form.balanceSheet),
                cashFlow: filterRows(form.cashFlow),
                ratios: filterRows(form.ratios),
                relatedParties: Array.isArray(form.relatedParties) ? form.relatedParties : [],
                financialParams: Array.isArray(form.financialParams) ? form.financialParams : [],
            };


            // Governance & Auditors
            payload.auditors = form.auditors;
            payload.directors = form.directors; // signage

            // IPO details (expanded structure)
            payload.ipoDetails = {
                ...form.ipoDetails,
                timeline: form.ipoTimeline,
                brlm: form.brlm,
                gmp: form.gmp,
                fundingRounds: form.fundingRounds
            };

            // Platform Content
            payload.news = form.news;
            payload.faqs = form.faqs;
            payload.articles = form.articles;

            // Marquee Investors & Funding Rounds
            payload.marqueeInvestors = form.marqueeInvestors;
            payload.fundingRounds = form.fundingRounds;

            payload.scores = {
                health: form.scoreHealth,
                governance: form.scoreGovernance,
                cap: form.scoreCap,
                compliance: form.scoreCompliance,
                target: form.scoreTarget,
            };
            payload.marketPeers = {
                unlisted: form.unlistedPeers,
                listedAvg: form.listedIndustryAvg,
                globalAvg: form.globalIndustryAvg,
            };

            if (payload.ltp) payload.ltp = parseFloat(payload.ltp) || null;
            if (payload.faceValue) payload.faceValue = parseFloat(payload.faceValue) || null;
            if (payload.valuationInr) payload.valuationInr = parseFloat(payload.valuationInr) || null;
            if (payload.paidUpCapital) payload.paidUpCapital = parseFloat(payload.paidUpCapital) || null;

            // New Charts fields
            payload.totalShares = form.totalShares ? parseFloat(form.totalShares) : null;
            payload.chartData = form.chartData;
            if (payload.foundedYear) payload.foundedYear = parseInt(payload.foundedYear) || null;

            /**
             * Status rules:
             *   • "submit"  → always PENDING_VERIFY (regardless of current status)
             *   • "draft"   → for NEW companies: DRAFT
             *                 for EXISTING companies: omit status from payload
             *                 — backend detects wasPublished → PENDING_VERIFY itself
             */
            if (intent === 'submit') {
                payload.status = 'PENDING_VERIFY';
            } else {
                if (!isEdit) {
                    payload.status = 'DRAFT';
                } else {
                    delete payload.status;
                }
            }

            console.log('[handleSave] intent:', intent, '| isEdit:', isEdit, '| payload.status:', payload.status);

            if (isEdit) {
                const result = await adminApi.updateCompany(company.id, payload);
                console.log('[handleSave] update result:', result);
            } else {
                const result = await adminApi.createCompany(payload);
                console.log('[handleSave] create result:', result);
            }
            onSave();
        } catch (err: any) {
            console.error('[handleSave] ERROR:', err);
            setError(err.message || 'Failed to save company');
        } finally {
            setSaving(false);
        }
    };


    const handleProbeFetch = async (forceOverwrite = false) => {
        if (!form.cin?.trim()) {
            setError("Please enter a valid CIN to fetch data.");
            return;
        }
        setFetchingProbe(true);
        setError("");
        try {
            const res = await adminApi.fetchCompanyFromProbe(form.cin.trim());

            if (res.data) {
                setForm(prev => {
                    const next = { ...prev };

                    // Always return a string — prevents controlled→uncontrolled React error
                    const safeStr = (v: any): string => (v == null ? '' : String(v));

                    // fill: only populate empty fields; overwrite: always take Probe value
                    const fill = (cur: any, inc: any): string => {
                        if (forceOverwrite) return safeStr(inc ?? cur);
                        return (!cur || cur === '') ? safeStr(inc) : safeStr(cur);
                    };

                    // 1A Identity
                    next.name = fill(next.name, res.data.name);
                    next.statusBadge = fill(next.statusBadge, res.data.statusBadge);
                    next.website = fill(next.website, res.data.website);
                    next.city = fill(next.city, res.data.city);
                    next.state = fill(next.state, res.data.state);
                    // Ops metadata
                    next.registeredAddress = fill(next.registeredAddress, res.data.registeredAddress);
                    next.roc = fill(next.roc, res.data.roc);
                    next.authorizedCapital = fill(next.authorizedCapital, res.data.authorizedCapital);
                    next.foundedYear = fill(next.foundedYear, res.data.foundedYear);
                    next.paidUpCapital = fill(next.paidUpCapital, res.data.paidUpCapital);
                    next.faceValue = fill(next.faceValue, res.data.faceValue);
                    // 1B Business
                    next.description = fill(next.description, res.data.description);
                    next.sector = fill(next.sector, res.data.sector);
                    next.subSector = fill(next.subSector, res.data.subSector);
                    // Categorization (company.classification plain string)
                    (next as any).categorization = fill((next as any).categorization, res.data.categorization);
                    // All industry segments array (always take latest from Probe)
                    if (res.data.industrySections?.length > 0) (next as any).industrySections = res.data.industrySections;
                    // Key Indicators + Financial Scores — always overwrite (Probe is source of truth)
                    if (res.data.keyIndicators) next.keyIndicators = res.data.keyIndicators;

                    // 2B Governance
                    next.auditors = res.data.auditors || next.auditors;
                    next.auditorName = fill(next.auditorName, res.data.auditorName);
                    next.boardStructure = fill(next.boardStructure, res.data.boardStructure);
                    // Directors — always take Probe's fresh list
                    if (res.data.directors?.length > 0) next.directors = res.data.directors;
                    // 2C Scores
                    if (res.data.scores) {
                        next.scoreGovernance = fill(next.scoreGovernance, res.data.scores.governance);
                        next.scoreCompliance = fill(next.scoreCompliance, res.data.scores.compliance);
                    }
                    // 3A Financials
                    if (res.data.financials) {
                        const { pnl, balanceSheet, cashFlow, ratios, relatedParties, financialParams } = res.data.financials;
                        if (pnl?.length) next.pnl = pnl;
                        if (balanceSheet?.length) next.balanceSheet = balanceSheet;
                        if (cashFlow?.length) next.cashFlow = cashFlow;
                        if (ratios?.length) next.ratios = ratios.map((r: any) => ({
                            fy: r.fy || '',
                            ebitdaMargin: safeStr(r.ebitdaMargin),
                            netMargin: safeStr(r.netMargin),
                            roe: safeStr(r.returnOnEquity ?? r.roe),
                            roce: safeStr(r.returnOnCapitalEmployed ?? r.roce),
                            debtToEquity: safeStr(r.debtToEquity),
                            currentRatio: safeStr(r.currentRatio),
                            revenueGrowth: safeStr(r.revenueGrowth),
                        }));
                        if (relatedParties?.length) next.relatedParties = relatedParties;
                        // Financial params (employee cost, headcount, AS-18 RPT) — always take latest from Probe
                        if (financialParams?.length) next.financialParams = financialParams;
                    }

                    // 6A/6B Shareholders
                    if (res.data.shareholders) {
                        next.shareholders = res.data.shareholders.byYear || next.shareholders;
                        next.capTable = {
                            rows: Array.isArray(res.data.shareholders.byYear) ? res.data.shareholders.byYear : (Array.isArray(res.data.shareholders.rows) ? res.data.shareholders.rows : []),
                            summary: Array.isArray(res.data.shareholders.summary) ? res.data.shareholders.summary : []
                        };
                    }

                    // 1C Charts & Valuation
                    if (res.data.totalShares) next.totalShares = fill(next.totalShares, res.data.totalShares);
                    if (res.data.chartData) {
                        next.chartData = next.chartData || { priceHistory: [], ocfPatHistory: [], valuationMetrics: null };

                        // Overwrite or Merge Chart Data
                        if (forceOverwrite) {
                            next.chartData = res.data.chartData;
                        } else {
                            // Smarter merge: If current history is empty or only contains 'New Round' placeholder, take Probe's history
                            const hasRealHistory = (next.chartData.priceHistory || []).some((p: any) => p.label !== 'New Round' && p.label !== 'Allotment' && p.label !== '');
                            if (!hasRealHistory && res.data.chartData.priceHistory?.length) {
                                next.chartData.priceHistory = res.data.chartData.priceHistory;
                            }

                            // For OCF/PAT, if all PAT/OCF are 0, take Probe data
                            const hasRealOcf = (next.chartData.ocfPatHistory || []).some((o: any) => Number(o.pat) !== 0 || Number(o.ocf) !== 0);
                            if (!hasRealOcf && res.data.chartData.ocfPatHistory?.length) {
                                next.chartData.ocfPatHistory = res.data.chartData.ocfPatHistory;
                            }

                            if (!next.chartData.valuationMetrics && res.data.chartData.valuationMetrics) {
                                next.chartData.valuationMetrics = res.data.chartData.valuationMetrics;
                            }
                        }
                    }

                    // Key Indicators
                    if (res.data.keyIndicators) next.keyIndicators = res.data.keyIndicators;
                    // 8A MCA docs
                    if (res.data.documents?.length) next.probeDocuments = res.data.documents;

                    // Marquee Investors
                    const holders5 = Array.isArray(res.data.shareholdings_more_than_five_percent) ? res.data.shareholdings_more_than_five_percent : [];
                    const directors = Array.isArray(res.data.director_shareholdings) ? res.data.director_shareholdings : [];
                    const allotments = Array.isArray(res.data.securities_allotment) ? res.data.securities_allotment : [];

                    const classify = (name: string) => {
                        const n = name.toLowerCase();
                        if (n.includes('ventures') || n.includes('capital') || n.includes('partners') || n.includes('pe ') || n.includes('vc ')) return 'PE/VC';
                        if (n.includes('family') || n.includes('office') || n.includes('trust')) return 'Family Office';
                        if (n.includes('pvt ltd') || n.includes('private limited') || n.includes('llp')) return 'PE/VC'; // Default corporate to PE/VC if they have >5%? Or just Corporate.
                        return 'Individual';
                    };

                    const findEntryPrice = (name: string) => {
                        const match = allotments.find((a: any) => a.subscriber_name?.toLowerCase().includes(name.toLowerCase()));
                        return match?.price_per_share || 0;
                    };

                    const marquee = [...holders5, ...directors].map((h: any) => {
                        const entryPrice = findEntryPrice(h.name || h.holder_name);
                        const cmp = parseFloat(next.ltp) || 0;
                        const shares = parseFloat(h.no_of_shares) || 0;
                        const entryValue = entryPrice * shares;
                        const currentValue = cmp * shares;

                        return {
                            name: h.name || h.holder_name || h.director_name,
                            type: classify(h.name || h.holder_name || h.director_name || ''),
                            shares: shares,
                            percentage: parseFloat(h.shareholding_percentage) || 0,
                            entryPrice: entryPrice,
                            cmp: cmp,
                            unrealizedGainLoss: (entryValue > 0) ? (currentValue - entryValue) : 0
                        };
                    });

                    // Deduplicate by name
                    const uniqueMarquee = marquee.filter((v, i, a) => a.findIndex(t => (t.name === v.name)) === i);
                    if (forceOverwrite || !next.marqueeInvestors || next.marqueeInvestors.length === 0) {
                        next.marqueeInvestors = uniqueMarquee;
                    }

                    // ── 6C: Funding Rounds ────────────────────────────────────────────────
                    // Backend (ProbeService.ts) stores these under res.data.ipoDetails.fundingRounds
                    // with CAMELCASE keys (allotmentType, allotmentDate, totalAmountRaisedCr,
                    // securitiesAllotted, premiumPerSecurity) — NOT snake_case.
                    const rawRounds = Array.isArray(res.data.ipoDetails?.fundingRounds)
                        ? res.data.ipoDetails.fundingRounds
                        : [];

                    const parsedRounds = rawRounds.map((a: any) => ({
                        type: a.allotmentType || 'Equity',
                        date: a.allotmentDate || '',
                        amount: a.totalAmountRaisedCr ?? 0,   // already in Cr from backend
                        securities: a.securitiesAllotted ?? 0,
                        premium: a.premiumPerSecurity ?? 0,
                    }))
                        .sort((a: any, b: any) => b.date.localeCompare(a.date));

                    if (forceOverwrite || !next.fundingRounds || next.fundingRounds.length === 0) {
                        next.fundingRounds = parsedRounds;
                    }

                    return next;
                });

                setLastSynced(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
            }
        } catch (err: any) {
            setError(err.message || "Failed to fetch from Probe API");
        } finally {
            setFetchingProbe(false);
        }
    };


    const renderField = (label: string, field: string, opts?: { type?: string; placeholder?: string; textarea?: boolean; rows?: number }) => (
        <div key={field}>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">{label}</label>
            {opts?.textarea ? (
                <Textarea
                    value={(form as any)[field]}
                    onChange={e => update(field, e.target.value)}
                    placeholder={opts.placeholder || label}
                    rows={opts.rows || 3}
                    className="text-sm font-medium border-gray-200"
                />
            ) : (
                <Input
                    type={opts?.type || "text"}
                    value={(form as any)[field]}
                    onChange={e => update(field, e.target.value)}
                    placeholder={opts?.placeholder || label}
                    className="text-sm font-medium border-gray-200"
                />
            )}
        </div>
    );

    const renderImageUpload = (label: string, field: string) => (
        <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-600">{label}</label>
            <div className="flex items-center gap-4">
                {(form as any)[field] ? (
                    <div className="relative group w-20 h-20 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                        <img src={`http://localhost:3000${(form as any)[field]}`} alt={label} className="w-full h-full object-cover" />
                        <button onClick={() => update(field, "")} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <X className="h-5 w-5 text-white" />
                        </button>
                    </div>
                ) : (
                    <label className="w-20 h-20 flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                        <Upload className="h-5 w-5 text-gray-400" />
                        <span className="text-[10px] text-gray-500 font-bold mt-1">Upload</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, field)} />
                    </label>
                )}
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in-0">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] max-h-[900px] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">{isEdit ? "Edit Company" : "Add New Company"}</h2>
                        {isEdit && <Badge className="bg-[#721B6510] text-[#721B65] text-[9px] font-bold border-0 mt-1">{company.status}</Badge>}
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
                </div>

                {/* Tabs */}
                <div className="px-6 py-3 border-b border-gray-100 flex gap-1 overflow-x-auto shrink-0">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setActiveTab(t.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === t.id ? "bg-[#721B65] text-white" : "text-gray-500 hover:bg-gray-100"}`}>
                            <t.icon className="h-3.5 w-3.5" />
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ── Probe Sync Bar — visible whenever CIN is set ── */}
                {form.cin && (
                    <div className="px-6 py-2.5 border-b border-purple-100 bg-gradient-to-r from-[#721B65]/5 to-purple-50/40 flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="h-1.5 w-1.5 rounded-full bg-[#721B65] shrink-0" />
                            <span className="text-[10px] font-bold text-[#721B65] truncate">
                                Probe42 · {form.cin}
                            </span>
                            {lastSynced && (
                                <span className="text-[9px] text-gray-400 shrink-0">Last synced {lastSynced}</span>
                            )}
                        </div>

                        {/* Mode toggle */}
                        <div className="flex items-center gap-0.5 bg-white border border-gray-200 rounded-lg p-0.5 shrink-0">
                            <button
                                onClick={() => setProbeMode('fill')}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${probeMode === 'fill'
                                    ? 'bg-[#721B65] text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}>
                                Fill empty
                            </button>
                            <button
                                onClick={() => setProbeMode('overwrite')}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${probeMode === 'overwrite'
                                    ? 'bg-amber-500 text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}>
                                Force overwrite
                            </button>
                        </div>

                        {/* Sync button */}
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => handleProbeFetch(probeMode === 'overwrite')}
                            disabled={fetchingProbe}
                            className={`text-[10px] font-bold px-3 h-7 shrink-0 ${probeMode === 'overwrite'
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'bg-[#721B65] hover:bg-[#5a1550] text-white'
                                }`}>
                            {fetchingProbe
                                ? <><Loader2 className="h-3 w-3 animate-spin mr-1.5" />Syncing…</>
                                : <><Save className="h-3 w-3 mr-1.5" />Sync from Probe</>}
                        </Button>
                    </div>
                )}

                {/* Form Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {error && <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">{error}</div>}

                    {activeTab === "identity" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <IdentityTab form={form} update={update} handleFileUpload={handleFileUpload} renderField={renderField} renderImageUpload={renderImageUpload} natureFilter={natureFilter} setNatureFilter={setNatureFilter} evNature={evNature} setEvNature={setEvNature} uploading={uploading} handleCategoryUpload={handleCategoryUpload} />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "narrative" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <NarrativeTab form={form} update={update} handleFileUpload={handleFileUpload} renderField={renderField} renderImageUpload={renderImageUpload} natureFilter={natureFilter} setNatureFilter={setNatureFilter} evNature={evNature} setEvNature={setEvNature} uploading={uploading} handleCategoryUpload={handleCategoryUpload} />
                        </Suspense></TabErrorBoundary>
                    )}


                    {activeTab === 'financials' && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <FinancialsTab
                                form={form}
                                update={update}
                                natureFilter={natureFilter}
                                setNatureFilter={setNatureFilter}
                                evNature={evNature}
                                setEvNature={setEvNature}
                                uploading={uploading}
                                handleFileUpload={handleFileUpload}
                                handleCategoryUpload={handleCategoryUpload}
                                renderField={renderField}
                                renderImageUpload={renderImageUpload}
                            />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === 'relatedParty' && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <RelatedPartyTab
                                form={form}
                                update={update}
                                natureFilter={natureFilter}
                                setNatureFilter={setNatureFilter}
                                evNature={evNature}
                                setEvNature={setEvNature}
                                uploading={uploading}
                                handleFileUpload={handleFileUpload}
                                handleCategoryUpload={handleCategoryUpload}
                                renderField={renderField}
                                renderImageUpload={renderImageUpload}
                            />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "charts" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <ChartsTab
                                form={form}
                                update={update}
                                natureFilter={natureFilter}
                                setNatureFilter={setNatureFilter}
                                evNature={evNature}
                                setEvNature={setEvNature}
                                uploading={null}
                                handleFileUpload={noop}
                                handleCategoryUpload={noop}
                                renderField={renderField}
                                renderImageUpload={renderImageUpload}
                            />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "governance" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <GovernanceTab
                                form={form}
                                update={update}
                                natureFilter={natureFilter}
                                setNatureFilter={setNatureFilter}
                                evNature={evNature}
                                setEvNature={setEvNature}
                                uploading={null}
                                handleFileUpload={noop}
                                handleCategoryUpload={noop}
                                renderField={renderField}
                                renderImageUpload={renderImageUpload}
                            />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "capTable" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <CapTableTab form={form} update={update} handleFileUpload={handleFileUpload} renderField={renderField} renderImageUpload={renderImageUpload} natureFilter={natureFilter} setNatureFilter={setNatureFilter} evNature={evNature} setEvNature={setEvNature} uploading={uploading} handleCategoryUpload={handleCategoryUpload} />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "news" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <NewsTab form={form} update={update} handleFileUpload={handleFileUpload} renderField={renderField} renderImageUpload={renderImageUpload} natureFilter={natureFilter} setNatureFilter={setNatureFilter} evNature={evNature} setEvNature={setEvNature} uploading={uploading} handleCategoryUpload={handleCategoryUpload} />
                        </Suspense></TabErrorBoundary>
                    )}

                    {activeTab === "documents" && (
                        <TabErrorBoundary><Suspense fallback={<TabFallback />}>
                            <DocumentsTab form={form} update={update} handleFileUpload={handleFileUpload} renderField={renderField} renderImageUpload={renderImageUpload} natureFilter={natureFilter} setNatureFilter={setNatureFilter} evNature={evNature} setEvNature={setEvNature} uploading={uploading} handleCategoryUpload={handleCategoryUpload} />
                        </Suspense></TabErrorBoundary>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        {/* Current status chip */}
                        {isEdit && (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${form.status === 'PUBLISHED' ? 'bg-green-50  text-green-700  border-green-200' :
                                form.status === 'PENDING_VERIFY' ? 'bg-amber-50  text-amber-700  border-amber-200' :
                                    form.status === 'REJECTED' ? 'bg-red-50    text-red-700    border-red-200' :
                                        'bg-gray-100  text-gray-600   border-gray-200'
                                }`}>{form.status}</span>
                        )}
                        {/* Published-edit warning */}
                        {isEdit && form.status === 'PUBLISHED' && (
                            <span className="text-[10px] text-amber-600 font-medium">
                                ⚠ Editing a published company — saving will move it back to verification
                            </span>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => handleSave('draft')}
                            disabled={saving}
                            className="border-gray-200">
                            {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />Saving…</> : 'Save Draft'}
                        </Button>
                        <Button
                            onClick={() => handleSave('submit')}
                            disabled={saving}
                            className="bg-[#721B65] hover:bg-[#5a1550] text-white px-6 font-bold">
                            {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />Saving…</> : 'Send for Verification'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
