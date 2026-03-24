"use client";

import React, { useState, useEffect } from "react";
import {
    ChevronRight, Save, CheckCircle2, Building2, Globe, FileText,
    BarChart3, Users, Info, Plus, Trash2, Upload, AlertCircle, X, ShieldCheck, TrendingUp, Briefcase, Loader2, FileUp
} from "lucide-react";
import { adminApi } from "@/lib/apiClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { companyApi } from "@/lib/apiClient";

interface Props {
    companyId?: string;
    onSuccess: () => void;
}

export function OpsManualEntry({ companyId, onSuccess }: Props) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<string>("identity");
    const [uploading, setUploading] = useState<string | null>(null);
    const [saveMsg, setSaveMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const DOC_CATEGORIES = [
        { id: "MCA_FILINGS", label: "MCA Filings (COI, MOA, AOA)", icon: ShieldCheck },
        { id: "IPO_DOCS", label: "IPO Documents (DRHP, RHP)", icon: TrendingUp },
        { id: "ANNUAL_REPORTS", label: "Financial & Annual Reports", icon: BarChart3 },
        { id: "RESEARCH", label: "Research & Analyst Reports", icon: FileText },
        { id: "OTHER", label: "Other Documents", icon: Briefcase },
    ] as const;

    // Form State following sections A-I
    const [form, setForm] = useState<any>({
        // identity
        name: "",
        cin: "",
        website: "",
        sector: "",
        subSector: "",
        stage: "",
        city: "",
        state: "",
        foundedYear: "",
        logoUrl: "",
        bannerUrl: "",
        registeredAddress: "",
        roc: "",
        authorizedCapital: "",

        // market
        ltp: "",
        faceValue: "",
        valuationInr: "",
        paidUpCapital: "",

        // narrative
        description: "",
        highlights: "",
        managementTeam: "",
        boardStructure: "",
        auditorName: "",

        // ipo
        ipoTimeline: "",
        brlm: "",
        ipoDetails: "",
        gmp: "",

        // scores
        scoreHealth: "",
        scoreGovernance: "",
        scoreCap: "",
        scoreCompliance: "",
        scoreTarget: "",
        statusBadge: "Pre-IPO",

        // financials
        financials: [{ fy: "", revenue: "", ebitda: "", pat: "", ocf: "", netWorth: "", status: "Unverified", rpt: "" }],

        // ownership
        shareholders: [{ category: "", percentage: "" }],
        directors: [{ name: "", designation: "" }],
        marqueeInvestors: "",
        unlistedPeers: "",
        listedIndustryAvg: "",
        globalIndustryAvg: "",
        status: "DRAFT",

        // news
        news: "", // Changed from array to string
        faqs: "", // Changed from array to string
        articles: "", // Added articles

        // documents
        documents: []
    });

    useEffect(() => {
        if (companyId) {
            loadCompany(companyId);
        }
    }, [companyId]);

    async function loadCompany(id: string) {
        setLoading(true);
        try {
            const res = await companyApi.getById(id);
            const c = res.company;
            setForm((prev: any) => ({
                ...prev,
                name: c.name || "",
                cin: c.cin || "",
                website: c.website || "",
                sector: c.sector || "",
                subSector: c.subSector || "",
                stage: c.stage || "",
                city: c.city || "",
                state: c.state || "",
                foundedYear: c.foundedYear || "",
                logoUrl: c.logoUrl || "",
                bannerUrl: c.bannerUrl || "",
                registeredAddress: c.registeredAddress || "",
                roc: c.roc || "",
                authorizedCapital: c.authorizedCapital || "",
                ltp: c.ltp || "",
                faceValue: c.faceValue || "",
                valuationInr: c.valuationInr || "",
                paidUpCapital: c.paidUpCapital || "",
                description: c.description || "",
                highlights: c.highlights || "",
                managementTeam: c.managementTeam || "",
                boardStructure: c.boardStructure || "",
                auditorName: c.auditorName || "",
                ipoTimeline: c.ipoDetails?.timeline || "",
                brlm: c.ipoDetails?.brlm || "",
                ipoDetails: c.ipoDetails?.details || "",
                gmp: c.ipoDetails?.gmp || "",
                scoreHealth: c.scores?.health || "",
                scoreGovernance: c.scores?.governance || "",
                scoreCap: c.scores?.cap || "",
                scoreCompliance: c.scores?.compliance || "",
                scoreTarget: c.scores?.target || "",
                statusBadge: c.statusBadge || "Pre-IPO",
                status: c.status || "DRAFT",
                unlistedPeers: c.marketPeers?.unlisted || "",
                listedIndustryAvg: c.marketPeers?.listedAvg || "",
                globalIndustryAvg: c.marketPeers?.globalAvg || "",
                news: c.news || "",
                faqs: c.faqs || "",
                articles: c.articles || "",
                financials: Array.isArray(c.financials) && c.financials.length > 0 ? c.financials : [{ fy: "", revenue: "", ebitda: "", pat: "", ocf: "", netWorth: "", status: "Unverified", rpt: "" }],
                shareholders: Array.isArray(c.shareholders) && c.shareholders.length > 0 ? c.shareholders : [{ category: "", percentage: "" }],
                directors: Array.isArray(c.directors) && c.directors.length > 0 ? c.directors : [{ name: "", designation: "" }],
                documents: Array.isArray(c.documents) ? c.documents : [],
            }));
        } catch (err) {
            console.error("Failed to load company", err);
        } finally {
            setLoading(false);
        }
    }

    const updateField = (field: string, value: any) => {
        setForm((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(field);
        try {
            const res = await adminApi.uploadFile(file);
            updateField(field, res.url);
        } catch (err: any) {
            setSaveMsg({ type: 'error', text: `Upload failed: ${err.message}` });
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
            updateField("documents", [...form.documents, {
                name: file.name,
                url: res.url,
                type: file.type,
                category: categoryId,
                uploadedAt: new Date()
            }]);
        } catch (err: any) {
            setSaveMsg({ type: 'error', text: `Upload failed: ${err.message}` });
        } finally {
            setUploading(null);
        }
    };

    const renderField = (label: string, field: string, opts?: { type?: string; placeholder?: string; textarea?: boolean; rows?: number }) => (
        <div key={field}>
            <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-widest">{label}</label>
            {opts?.textarea ? (
                <Textarea
                    value={(form as any)[field]}
                    onChange={e => updateField(field, e.target.value)}
                    placeholder={opts.placeholder || label}
                    rows={opts.rows || 3}
                    className="text-sm font-medium border-gray-200 rounded-xl"
                />
            ) : (
                <Input
                    type={opts?.type || "text"}
                    value={(form as any)[field]}
                    onChange={e => updateField(field, e.target.value)}
                    placeholder={opts?.placeholder || label}
                    className="h-10 text-sm font-medium border-gray-200 rounded-xl"
                />
            )}
        </div>
    );

    const renderImageUpload = (label: string, field: string) => (
        <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest">{label}</label>
            <div className="flex items-center gap-4">
                {(form as any)[field] ? (
                    <div className="relative group w-20 h-20 bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                        <img src={`http://localhost:3000${(form as any)[field]}`} alt={label} className="w-full h-full object-cover" />
                        <button onClick={() => updateField(field, "")} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <X className="h-5 w-5 text-white" />
                        </button>
                    </div>
                ) : (
                    <label className="w-20 h-20 flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                        {uploading === field ? <Loader2 className="h-5 w-5 text-gray-400 animate-spin" /> : <Upload className="h-5 w-5 text-gray-400" />}
                        <span className="text-[10px] text-gray-500 font-bold mt-1">Upload</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, field)} />
                    </label>
                )}
            </div>
        </div>
    );

    const handleSave = async (isPublish: boolean = false) => {
        if (!form.name || !form.cin) {
            setSaveMsg({ type: 'error', text: "Company Name and CIN are mandatory." });
            return;
        }

        setSaving(true);
        setSaveMsg(null);
        try {
            const payload = {
                name: form.name,
                cin: form.cin,
                website: form.website,
                sector: form.sector,
                subSector: form.subSector, // Added
                stage: form.stage, // Added
                city: form.city,
                state: form.state,
                foundedYear: form.foundedYear, // Added
                logoUrl: form.logoUrl, // Added
                bannerUrl: form.bannerUrl, // Added
                registeredAddress: form.registeredAddress, // Added
                roc: form.roc, // Added
                authorizedCapital: form.authorizedCapital, // Added
                ltp: form.ltp, // Added
                faceValue: form.faceValue, // Added
                valuationInr: Number(form.valuationInr) || undefined, // Changed from cmp to valuationInr
                paidUpCapital: form.paidUpCapital, // Added
                description: form.description,
                statusBadge: form.statusBadge,
                highlights: form.highlights,
                managementTeam: form.managementTeam,
                boardStructure: form.boardStructure,
                auditorName: form.auditorName,
                ipoDetails: {
                    timeline: form.ipoTimeline,
                    brlm: form.brlm,
                    details: form.ipoDetails,
                    gmp: form.gmp
                },
                scores: {
                    health: form.scoreHealth,
                    governance: form.scoreGovernance,
                    cap: form.scoreCap,
                    compliance: form.scoreCompliance,
                    target: form.scoreTarget
                },
                marketPeers: {
                    unlisted: form.unlistedPeers,
                    listedAvg: form.listedIndustryAvg,
                    globalAvg: form.globalIndustryAvg
                },
                news: form.news,
                faqs: form.faqs,
                articles: form.articles,
                financials: form.financials.filter((f: any) => f.fy),
                shareholders: form.shareholders.filter((s: any) => s.category),
                directors: form.directors.filter((d: any) => d.name),
                status: isPublish ? "PENDING_VERIFY" : "DRAFT"
            };

            let res;
            if (companyId) {
                res = await companyApi.update(companyId, payload);
            } else {
                res = await companyApi.create(payload);
            }

            setSaveMsg({
                type: 'success',
                text: res.message || (isPublish ? "Company sent for verification!" : "Progress saved as draft.")
            });

            if (isPublish) {
                setTimeout(onSuccess, 1500);
            }
        } catch (err: any) {
            setSaveMsg({ type: 'error', text: err.message || "Failed to save." });
        } finally {
            setSaving(false);
        }
    };

    const sections = [
        { id: "identity", label: "Identity", icon: Building2 },
        { id: "market", label: "Market", icon: BarChart3 },
        { id: "narrative", label: "Narrative", icon: FileText },
        { id: "ipo", label: "IPO", icon: CheckCircle2 },
        { id: "scores", label: "Scores", icon: Info },
        { id: "financials", label: "Financials", icon: BarChart3 },
        { id: "ownership", label: "Ownership", icon: Users },
        { id: "news", label: "News & FAQs", icon: FileText },
        { id: "documents", label: "Documents", icon: Upload },
    ];

    if (loading) return <div className="p-12 text-center text-gray-500">Loading company data...</div>;

    return (
        <div className="flex flex-col h-full gap-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onSuccess} className="rounded-full">
                        <X className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{companyId ? "Edit Company" : "Create New Company"}</h1>
                        <p className="text-sm text-gray-500 mt-0.5">Manual data entry following strictly the Ops Journey.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => handleSave(false)} disabled={saving} className="h-10 border-gray-200">
                        {saving ? "Saving..." : "Save Draft"}
                    </Button>
                    <Button onClick={() => handleSave(true)} disabled={saving} className="h-10 bg-[#721B65] hover:bg-[#5a1550] text-white px-6">
                        Send for Verification
                    </Button>
                </div>
            </div>

            {saveMsg && (
                <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${saveMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
                    }`}>
                    {saveMsg.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    {saveMsg.text}
                </div>
            )}

            <div className="flex gap-8 flex-1 min-h-0">
                {/* Navigation Tabs */}
                <div className="w-48 shrink-0 flex flex-col gap-1">
                    {sections.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setActiveTab(s.id)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${activeTab === s.id ? "bg-[#721B65] text-white shadow-md shadow-[#721B6530]" : "text-gray-500 hover:bg-white hover:text-[#721B65]"
                                }`}
                        >
                            <s.icon className="h-4 w-4 shrink-0" />
                            {s.label}
                        </button>
                    ))}
                </div>

                {/* Form Content */}
                <div className="flex-1 bg-white rounded-3xl border border-gray-200 shadow-sm p-8 overflow-y-auto">
                    {activeTab === "identity" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2">
                            <div className="space-y-6">
                                {renderField("Company Name *", "name")}
                                {renderField("CIN *", "cin")}
                                {renderField("Website", "website")}
                                <div className="grid grid-cols-2 gap-4">
                                    {renderField("City", "city")}
                                    {renderField("State", "state")}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    {renderField("Sector", "sector")}
                                    {renderField("Sub-Sector", "subSector")}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-widest">Stage</label>
                                        <select value={form.stage} onChange={e => updateField("stage", e.target.value)}
                                            className="w-full h-10 px-3 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-1 focus:ring-[#721B65]">
                                            <option value="">Select stage</option>
                                            <option value="SEED">Seed</option>
                                            <option value="GROWTH">Growth</option>
                                            <option value="PRE_IPO">Pre-IPO</option>
                                        </select>
                                    </div>
                                    {renderField("Founded Year", "foundedYear", { type: "number" })}
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    {renderImageUpload("Logo", "logoUrl")}
                                    {renderImageUpload("Banner", "bannerUrl")}
                                </div>
                                {renderField("Registered Address", "registeredAddress", { textarea: true, rows: 4 })}
                                <div className="grid grid-cols-2 gap-4">
                                    {renderField("ROC", "roc")}
                                    {renderField("Authorized Capital", "authorizedCapital")}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "market" && (
                        <div className="grid grid-cols-2 gap-8 animate-in fade-in">
                            {renderField("CMP / LTP (₹)", "ltp", { type: "number" })}
                            {renderField("Face Value (₹)", "faceValue", { type: "number" })}
                            {renderField("Valuation (₹)", "valuationInr", { type: "number" })}
                            {renderField("Paid-up Capital (₹)", "paidUpCapital", { type: "number" })}
                        </div>
                    )}

                    {activeTab === "narrative" && (
                        <div className="space-y-6 animate-in fade-in">
                            <div className="grid grid-cols-2 gap-6">
                                {renderField("Status Badge", "statusBadge", { placeholder: "e.g. Pre-IPO" })}
                                {renderField("Auditor", "auditorName")}
                            </div>
                            {renderField("Business Description", "description", { textarea: true, rows: 5 })}
                            {renderField("Highlights", "highlights", { textarea: true })}
                            <div className="grid grid-cols-2 gap-6">
                                {renderField("Management Team", "managementTeam", { textarea: true })}
                                {renderField("Board Structure", "boardStructure", { textarea: true })}
                            </div>
                        </div>
                    )}

                    {activeTab === "financials" && (
                        <div className="space-y-6 animate-in fade-in">
                            <div className="flex justify-between items-center">
                                <h3 className="text-sm font-bold">Financial Performance</h3>
                                <Button variant="outline" size="sm" onClick={() => updateField("financials", [...form.financials, { fy: "", revenue: "", ebitda: "", pat: "", netWorth: "" }])}>
                                    <Plus className="h-4 w-4 mr-1" /> Add FY
                                </Button>
                            </div>
                            <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="p-4 font-bold uppercase tracking-widest text-gray-400">FY</th>
                                            <th className="p-4 font-bold uppercase tracking-widest text-gray-400">Revenue</th>
                                            <th className="p-4 font-bold uppercase tracking-widest text-gray-400">EBITDA</th>
                                            <th className="p-4 font-bold uppercase tracking-widest text-gray-400">PAT</th>
                                            <th className="p-4 font-bold uppercase tracking-widest text-gray-400">Net Worth</th>
                                            <th className="w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {form.financials.map((f: any, i: number) => (
                                            <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="p-3"><Input value={f.fy} className="h-9 border-gray-100" onChange={e => {
                                                    const next = [...form.financials]; next[i].fy = e.target.value; updateField("financials", next);
                                                }} /></td>
                                                <td className="p-3"><Input type="number" value={f.revenue} className="h-9 border-gray-100" onChange={e => {
                                                    const next = [...form.financials]; next[i].revenue = e.target.value; updateField("financials", next);
                                                }} /></td>
                                                <td className="p-3"><Input type="number" value={f.ebitda} className="h-9 border-gray-100" onChange={e => {
                                                    const next = [...form.financials]; next[i].ebitda = e.target.value; updateField("financials", next);
                                                }} /></td>
                                                <td className="p-3"><Input type="number" value={f.pat} className="h-9 border-gray-100" onChange={e => {
                                                    const next = [...form.financials]; next[i].pat = e.target.value; updateField("financials", next);
                                                }} /></td>
                                                <td className="p-3"><Input type="number" value={f.netWorth} className="h-9 border-gray-100" onChange={e => {
                                                    const next = [...form.financials]; next[i].netWorth = e.target.value; updateField("financials", next);
                                                }} /></td>
                                                <td className="p-3 text-center">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-500 hover:bg-red-50" onClick={() => updateField("financials", form.financials.filter((_: any, idx: number) => idx !== i))}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ... (D-E, G-I added as simple text areas or grid fields for MVP) ... */}
                    {activeTab === "ipo" && (
                        <div className="grid grid-cols-2 gap-8 animate-in fade-in">
                            {renderField("IPO Timeline", "ipoTimeline")}
                            {renderField("BRLM", "brlm")}
                            {renderField("GMP", "gmp")}
                            <div className="col-span-2">{renderField("IPO Details", "ipoDetails", { textarea: true, rows: 4 })}</div>
                        </div>
                    )}

                    {activeTab === "scores" && (
                        <div className="space-y-8 animate-in fade-in">
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
                                {renderField("Health Score", "scoreHealth")}
                                {renderField("Governance", "scoreGovernance")}
                                {renderField("Cap Structure", "scoreCap")}
                                {renderField("Compliance", "scoreCompliance")}
                                {renderField("Target Insight", "scoreTarget")}
                                {renderField("Status Badge", "statusBadge", { placeholder: "e.g. Pre-IPO" })}
                            </div>
                        </div>
                    )}

                    {activeTab === "ownership" && (
                        <div className="grid grid-cols-2 gap-12 animate-in fade-in">
                            <div className="space-y-6">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Shareholding Pattern</h3>
                                    <Button variant="outline" size="sm" onClick={() => updateField("shareholders", [...form.shareholders, { category: "", percentage: "" }])}>
                                        <Plus className="h-4 w-4 mr-1" /> Add
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {form.shareholders.map((s: any, i: number) => (
                                        <div key={i} className="flex gap-2">
                                            <Input value={s.category} placeholder="Category" className="flex-1 h-10 border-gray-100 rounded-xl" onChange={e => {
                                                const next = [...form.shareholders]; next[i].category = e.target.value; updateField("shareholders", next);
                                            }} />
                                            <Input type="number" value={s.percentage} placeholder="%" className="w-20 h-10 border-gray-100 rounded-xl" onChange={e => {
                                                const next = [...form.shareholders]; next[i].percentage = e.target.value; updateField("shareholders", next);
                                            }} />
                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-red-400 hover:bg-red-50" onClick={() => updateField("shareholders", form.shareholders.filter((_: any, idx: number) => idx !== i))}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-6 border-t border-gray-100 space-y-6">
                                    {renderField("Unlisted Peers", "unlistedPeers")}
                                    {renderField("Listed Industry Avg", "listedIndustryAvg")}
                                    {renderField("Global Industry Avg", "globalIndustryAvg")}
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Directors</h3>
                                    <Button variant="outline" size="sm" onClick={() => updateField("directors", [...form.directors, { name: "", designation: "" }])}>
                                        <Plus className="h-4 w-4 mr-1" /> Add
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {form.directors.map((d: any, i: number) => (
                                        <div key={i} className="flex gap-2">
                                            <Input value={d.name} placeholder="Name" className="flex-1 h-10 border-gray-100 rounded-xl" onChange={e => {
                                                const next = [...form.directors]; next[i].name = e.target.value; updateField("directors", next);
                                            }} />
                                            <Input value={d.designation} placeholder="Designation" className="flex-1 h-10 border-gray-100 rounded-xl" onChange={e => {
                                                const next = [...form.directors]; next[i].designation = e.target.value; updateField("directors", next);
                                            }} />
                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-red-400 hover:bg-red-50" onClick={() => updateField("directors", form.directors.filter((_: any, idx: number) => idx !== i))}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-6 border-t border-gray-100">
                                    {renderField("Marquee Investors", "marqueeInvestors", { textarea: true, rows: 2 })}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "news" && (
                        <div className="space-y-6 animate-in fade-in">
                            <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-8 space-y-6 shadow-sm">
                                <h3 className="text-sm font-bold text-blue-900 uppercase tracking-widest">Platform Content & FAQ</h3>
                                {renderField("Latest News Articles", "news", { textarea: true, rows: 4 })}
                                {renderField("Frequently Asked Questions", "faqs", { textarea: true, rows: 4 })}
                                {renderField("Deep-dive Articles", "articles", { textarea: true, rows: 4 })}
                            </div>
                        </div>
                    )}

                    {activeTab === "documents" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in">
                            {DOC_CATEGORIES.map(cat => (
                                <div key={cat.id} className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm transition-all hover:shadow-md">
                                    <div className="px-5 py-3.5 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <cat.icon className="h-4 w-4 text-[#721B65]" />
                                            <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">{cat.label}</span>
                                        </div>
                                        <label className="cursor-pointer group">
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#721B65] text-white text-[10px] font-bold transition-all group-hover:bg-[#5a1550]">
                                                {uploading === cat.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
                                                UPLOAD
                                            </div>
                                            <input type="file" className="hidden" onChange={(e) => handleCategoryUpload(e, cat.id)} />
                                        </label>
                                    </div>
                                    <div className="p-3 space-y-1.5 min-h-[60px]">
                                        {form.documents.filter((d: any) => d.category === cat.id).length === 0 ? (
                                            <p className="text-[10px] text-gray-400 italic text-center py-4">No documents uploaded yet</p>
                                        ) : (
                                            form.documents.filter((d: any) => d.category === cat.id).map((doc: any, i: number) => (
                                                <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 border border-transparent group transition-colors">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <FileText className="h-3.5 w-3.5 text-gray-400" />
                                                        <p className="text-[11px] font-medium text-gray-700 truncate">{doc.name}</p>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => updateField("documents", form.documents.filter((d: any) => d.url !== doc.url))}>
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

