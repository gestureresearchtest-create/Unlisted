"use client";

import React, { useState } from "react";
import { companyApi, adminApi } from "@/lib/apiClient";
import {
    UploadCloud, Database, Plus, Search, ChevronRight,
    CheckCircle2, AlertCircle, Clock, RefreshCw, FileText,
    X, Layers, ClipboardEdit, Building2, MapPin, DollarSign,
    Users, BarChart3, ShieldCheck, Save, ChevronDown, ChevronUp, Info
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/* ─────────── Types ─────────── */
type BatchStatus = "QUEUED" | "IN_PROGRESS" | "PARTIAL" | "COMPLETED" | "FAILED";
type ItemStatus = "PENDING" | "PROBE_FETCHED" | "OCR_DONE" | "CONSOLIDATED" | "REVIEW" | "PUBLISHED" | "FAILED";

interface Batch { id: string; ref: string; status: BatchStatus; company_count: number; processed_count: number; failed_count: number; notes: string; created_at: string; }
interface BatchItem { company: string; cin: string; status: ItemStatus; }

const STEP_ORDER: ItemStatus[] = ["PENDING", "PROBE_FETCHED", "OCR_DONE", "CONSOLIDATED", "REVIEW", "PUBLISHED"];

const mockBatches: Batch[] = [
    { id: "1", ref: "BATCH-2026-0220-003", status: "IN_PROGRESS", company_count: 8, processed_count: 5, failed_count: 0, notes: "Weekly refresh — Fintech sector", created_at: "Today, 8:14 AM" },
    { id: "2", ref: "BATCH-2026-0220-002", status: "COMPLETED", company_count: 12, processed_count: 12, failed_count: 1, notes: "New listings — SaaS", created_at: "Today, 6:00 AM" },
    { id: "3", ref: "BATCH-2026-0219-001", status: "PARTIAL", company_count: 5, processed_count: 3, failed_count: 1, notes: "Manual re-verification requested", created_at: "Yesterday" },
];

const mockItems: BatchItem[] = [
    { company: "Swiggy Limited", cin: "U74999KA2010PTC053131", status: "PUBLISHED" },
    { company: "Ola Electric", cin: "U31100MH2017PTC295481", status: "REVIEW" },
    { company: "Byju's", cin: "U80903KA2010PTC053456", status: "CONSOLIDATED" },
    { company: "Zepto", cin: "U74999MH2021PTC352890", status: "OCR_DONE" },
    { company: "Fractal Analytics", cin: "U72200MH2000PTC123456", status: "PROBE_FETCHED" },
];

const batchStatusCls: Record<BatchStatus, string> = {
    QUEUED: "text-blue-600 bg-blue-50 border-blue-100",
    IN_PROGRESS: "text-amber-600 bg-amber-50 border-amber-100",
    PARTIAL: "text-orange-600 bg-orange-50 border-orange-100",
    COMPLETED: "text-green-600 bg-green-50 border-green-100",
    FAILED: "text-red-600 bg-red-50 border-red-100",
};

/* ─────────── Manual Entry form shape ─────────── */
interface ManualForm {
    // Identity
    company_name: string; cin: string; pan: string; gstin: string; llpin: string; incorporated_on: string;
    company_type: string; registered_office: string; city: string; state: string; pincode: string;
    // Sector
    sector: string; sub_sector: string; description: string;
    // Financials — FY1
    fy_year: string;
    revenue: string; ebitda: string; ebitda_pct: string; pat: string; pat_margin: string;
    net_worth: string; total_assets: string; total_liabilities: string; debt: string; cash: string;
    // Valuation
    last_valuation: string; valuation_date: string; pe_ratio: string; ev_ebitda: string;
    // Shareholding
    promoter_holding: string; fii_holding: string; dii_holding: string; public_holding: string;
    // Directors (simple list)
    directors: string;
    // KPIs
    employees: string; customers: string; operating_cf: string; capex: string;
    // Ops metadata
    geo_ready: string; source_notes: string;
}

const EMPTY_FORM: ManualForm = {
    company_name: "", cin: "", pan: "", gstin: "", llpin: "", incorporated_on: "",
    company_type: "", registered_office: "", city: "", state: "", pincode: "",
    sector: "", sub_sector: "", description: "",
    fy_year: "FY 2023-24",
    revenue: "", ebitda: "", ebitda_pct: "", pat: "", pat_margin: "",
    net_worth: "", total_assets: "", total_liabilities: "", debt: "", cash: "",
    last_valuation: "", valuation_date: "", pe_ratio: "", ev_ebitda: "",
    promoter_holding: "", fii_holding: "", dii_holding: "", public_holding: "",
    directors: "",
    employees: "", customers: "", operating_cf: "", capex: "",
    geo_ready: "NO", source_notes: "",
};

/* ─────────── Section accordion ─────────── */
function Section({ title, icon: Icon, color, children, defaultOpen = false }: {
    title: string; icon: React.ElementType; color: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <button onClick={() => setOpen(o => !o)}
                className={`w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors`}>
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${color}`}>
                        <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold text-gray-900">{title}</span>
                </div>
                {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
            </button>
            {open && <div className="px-5 pb-5 border-t border-gray-100">{children}</div>}
        </div>
    );
}

/* ─────────── Field component ─────────── */
function Field({ label, name, value, onChange, placeholder = "", type = "text", required = false, hint }: {
    label: string; name: keyof ManualForm; value: string; onChange: (n: keyof ManualForm, v: string) => void;
    placeholder?: string; type?: string; required?: boolean; hint?: string;
}) {
    return (
        <div>
            <label className="flex items-center gap-1 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                {label}{required && <span className="text-[#721B65]">*</span>}
                {hint && <span title={hint} className="cursor-help"><Info className="h-3 w-3 text-gray-300 ml-0.5" /></span>}
            </label>
            <Input type={type} value={value} onChange={e => onChange(name, e.target.value)}
                placeholder={placeholder}
                className="h-10 border-gray-200 bg-gray-50 text-sm focus-visible:ring-1 focus-visible:ring-[#721B65] focus-visible:bg-white transition-colors" />
        </div>
    );
}

/* ─────────── Select component ─────────── */
function SelectField({ label, name, value, onChange, options, required = false }: {
    label: string; name: keyof ManualForm; value: string; onChange: (n: keyof ManualForm, v: string) => void;
    options: string[]; required?: boolean;
}) {
    return (
        <div>
            <label className="flex items-center gap-1 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                {label}{required && <span className="text-[#721B65]">*</span>}
            </label>
            <select value={value} onChange={e => onChange(name, e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#721B65] focus:bg-white transition-colors">
                <option value="">Select…</option>
                {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
        </div>
    );
}

/* ─────────── Main component ─────────── */
export function OpsCompanyIngestion() {
    const [tab, setTab] = useState<"batch" | "probe" | "mca" | "manual">("batch");
    const [showNew, setShowNew] = useState(false);
    const [cinInput, setCinInput] = useState("");
    const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadPct, setUploadPct] = useState(0);
    const [form, setForm] = useState<ManualForm>(EMPTY_FORM);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [savedCompanyId, setSavedCompanyId] = useState<string | null>(null);

    const setField = (name: keyof ManualForm, value: string) => {
        setSaved(false);
        setSaveMsg(null);
        setForm(f => ({ ...f, [name]: value }));
    };

    const handleSave = async (asDraft: boolean) => {
        if (!form.company_name || !form.cin) {
            setSaveMsg({ type: 'error', text: 'Company Name and CIN are required.' });
            return;
        }
        setSaving(true);
        setSaveMsg(null);
        try {
            // Map form fields to Company model fields
            const payload: Record<string, any> = {
                name: form.company_name,
                cin: form.cin,
                sector: form.sector,
                subSector: form.sub_sector,
                description: form.description,
                city: form.city,
                state: form.state,
                registeredAddress: form.registered_office,
                website: '',
                financials: form.revenue ? [{
                    fy: form.fy_year,
                    revenue: Number(form.revenue) || 0,
                    ebitda: Number(form.ebitda) || 0,
                    pat: Number(form.pat) || 0,
                    netWorth: Number(form.net_worth) || 0,
                    totalAssets: Number(form.total_assets) || 0,
                    debt: Number(form.debt) || 0,
                }] : [],
                valuationInr: Number(form.last_valuation) || undefined,
            };

            let id = savedCompanyId;
            if (!id) {
                // First save — create the company
                const result = await companyApi.create(payload);
                id = result.company.id;
                setSavedCompanyId(id);
            } else {
                // Subsequent saves — update
                await companyApi.update(id, payload);
            }

            if (!asDraft && id) {
                await companyApi.submitForVerification(id);
                setSaveMsg({ type: 'success', text: `✅ "${form.company_name}" submitted to verification queue. ID: ${id}` });
            } else {
                setSaveMsg({ type: 'success', text: `✅ Draft saved. Company ID: ${id}` });
            }
            setSaved(true);
        } catch (err: any) {
            setSaveMsg({ type: 'error', text: err.message || 'Save failed. Is the API gateway running?' });
        } finally {
            setSaving(false);
        }
    };

    const [batches, setBatches] = useState<Batch[]>(mockBatches);
    const [items, setItems] = useState<BatchItem[]>(mockItems);
    const [loadingBatches, setLoadingBatches] = useState(false);

    const startUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setUploadPct(10);
        try {
            const result = await adminApi.uploadFile(file);
            setUploadPct(100);
            setSaveMsg({ type: 'success', text: `✅ File uploaded: ${result.originalName}. OCR stream initiated (Mock).` });
            // In a real app, we'd trigger OCR on the backend URL here
        } catch (err: any) {
            setSaveMsg({ type: 'error', text: err.message || 'Upload failed' });
        } finally {
            setTimeout(() => {
                setUploading(false);
                setUploadPct(0);
            }, 800);
        }
    };

    const fetchItemsByCin = async () => {
        if (!cinInput) return;
        setLoadingBatches(true);
        try {
            // Re-using listAll as a search/list mechanism
            const result = await companyApi.listAll();
            const found = result.companies.filter(c => c.cin.includes(cinInput));
            setItems(found.map(c => ({ company: c.name, cin: c.cin, status: c.status as any })));
        } catch (err) {
            console.error("Fetch failed", err);
        } finally {
            setLoadingBatches(false);
        }
    };

    const tabs = [
        { id: "batch", label: "Batch Manager", icon: Layers },
        { id: "probe", label: "Probe API Fetch", icon: Database },
        { id: "mca", label: "MCA Document Upload", icon: UploadCloud },
        { id: "manual", label: "Manual Entry", icon: ClipboardEdit },
    ] as const;

    const SECTORS = ["Fintech", "SaaS / Technology", "E-Commerce", "Logistics", "Healthcare", "EdTech", "Consumer Brands", "Real Estate", "Manufacturing", "BFSI", "Media & Entertainment", "Other"];
    const COMPANY_TYPES = ["Private Limited", "Public Limited", "LLP", "One Person Company", "Section 8 Company"];
    const STATES = ["Maharashtra", "Karnataka", "Delhi", "Telangana", "Tamil Nadu", "Gujarat", "West Bengal", "Rajasthan", "Uttar Pradesh", "Haryana", "Other"];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Company Ingestion</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage batches, fetch data via Probe API, upload MCA docs, or manually enter all company fields.</p>
                </div>
                <Button onClick={() => setShowNew(true)} className="bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold gap-2 h-10">
                    <Plus className="h-4 w-4" /> New Batch
                </Button>
            </div>

            {/* Tab Bar */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? "bg-white text-[#721B65] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                        <t.icon className="h-4 w-4" /> {t.label}
                    </button>
                ))}
            </div>

            {/* ── Batch Manager ── */}
            {tab === "batch" && (
                <div className="space-y-4">
                    {selectedBatch ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <Button variant="ghost" onClick={() => setSelectedBatch(null)} className="h-9 gap-1 text-gray-500 font-semibold px-3">
                                    <ChevronRight className="h-4 w-4 rotate-180" /> Back
                                </Button>
                                <div>
                                    <span className="text-sm font-bold text-gray-900">{selectedBatch.ref}</span>
                                    <Badge variant="outline" className={`ml-3 text-[9px] font-bold ${batchStatusCls[selectedBatch.status]}`}>{selectedBatch.status}</Badge>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest grid grid-cols-12 gap-4">
                                    <span className="col-span-4">Company</span><span className="col-span-3">CIN</span><span className="col-span-4">Pipeline Stage</span><span className="col-span-1"></span>
                                </div>
                                {items.map((item, idx) => {
                                    const stepIdx = STEP_ORDER.indexOf(item.status);
                                    return (
                                        <div key={idx} className="grid grid-cols-12 gap-4 items-center px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                            <div className="col-span-4 text-sm font-semibold text-gray-900">{item.company}</div>
                                            <div className="col-span-3 text-[11px] font-mono text-gray-400 truncate">{item.cin}</div>
                                            <div className="col-span-4 flex items-center gap-1">
                                                {STEP_ORDER.map((s, i) => (
                                                    <div key={s} className={`h-1.5 rounded-full flex-1 ${i <= stepIdx ? "bg-[#721B65]" : "bg-gray-200"}`}></div>
                                                ))}
                                                <span className="text-[9px] font-bold text-gray-500 ml-1 whitespace-nowrap">{item.status.replace("_", " ")}</span>
                                            </div>
                                            <div className="col-span-1 text-right">
                                                {item.status === ("FAILED" as any) && <AlertCircle className="h-4 w-4 text-red-400 ml-auto" />}
                                                {item.status === ("PUBLISHED" as any) && <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : batches.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden text-center py-12">
                            <Layers className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-sm text-gray-400">No active batches found. Create a new batch to start scraping.</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50">
                                        {["Batch Ref", "Status", "Companies", "Processed", "Failed", "Notes", "Created", ""].map(h => (
                                            <th key={h} className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {batches.map(b => (
                                        <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-5 py-4 text-xs font-bold text-[#721B65] font-mono">{b.ref}</td>
                                            <td className="px-5 py-4"><Badge variant="outline" className={`text-[9px] font-bold ${batchStatusCls[b.status]}`}>{b.status}</Badge></td>
                                            <td className="px-5 py-4 text-sm font-bold text-gray-700 text-center">{b.company_count}</td>
                                            <td className="px-5 py-4 text-sm text-green-600 font-bold text-center">{b.processed_count}</td>
                                            <td className="px-5 py-4 text-sm text-center">
                                                {b.failed_count > 0 ? <span className="text-red-500 font-bold">{b.failed_count}</span> : <span className="text-gray-300">—</span>}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-gray-500 max-w-[160px] truncate">{b.notes}</td>
                                            <td className="px-5 py-4 text-[11px] text-gray-400 font-medium whitespace-nowrap">{b.created_at}</td>
                                            <td className="px-5 py-4">
                                                <Button size="sm" variant="ghost" onClick={() => setSelectedBatch(b)}
                                                    className="text-[#721B65] hover:bg-[#721B6510] font-semibold gap-1 h-8 text-xs">
                                                    Drill-down <ChevronRight className="h-3.5 w-3.5" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ── Probe API Fetch Monitor ── */}
            {tab === "probe" && (
                <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input value={cinInput} onChange={e => setCinInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && fetchItemsByCin()}
                                    placeholder="Enter CIN (e.g. U72200KA2010PTC053531)…"
                                    className="pl-10 h-11 bg-gray-50 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                            <Button onClick={fetchItemsByCin} disabled={loadingBatches}
                                className="h-11 px-6 bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold">
                                {loadingBatches ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Fetch"}
                            </Button>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Live Fetch Status</span>
                            <Button variant="ghost" size="sm" onClick={fetchItemsByCin} className="h-7 gap-1 text-gray-400 text-xs"><RefreshCw className="h-3.5 w-3.5" /> Refresh</Button>
                        </div>
                        {items.length === 0 ? (
                            <div className="p-10 text-center text-gray-400 text-xs italic">Enter a CIN to see status</div>
                        ) : items.map((item, idx) => {
                            const done = ["PROBE_FETCHED", "OCR_DONE", "CONSOLIDATED", "REVIEW", "PUBLISHED"].includes(item.status);
                            const failed = item.status === "FAILED";
                            return (
                                <div key={idx} className="flex items-center gap-4 px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-green-50" : failed ? "bg-red-50" : "bg-amber-50"}`}>
                                        {done ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : failed ? <X className="h-4 w-4 text-red-400" /> : <Clock className="h-4 w-4 text-amber-400" />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-sm font-semibold text-gray-900">{item.company}</div>
                                        <div className="text-[11px] font-mono text-gray-400">{item.cin}</div>
                                    </div>
                                    <Badge variant="outline" className={`text-[9px] font-bold ${done ? "text-green-600 border-green-100 bg-green-50" : failed ? "text-red-600 border-red-100 bg-red-50" : "text-amber-600 border-amber-100 bg-amber-50"}`}>
                                        {done ? "FETCHED" : failed ? "FAILED" : "PENDING"}
                                    </Badge>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── MCA Upload ── */}
            {tab === "mca" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <div className={`bg-white rounded-2xl border-2 border-dashed transition-colors p-10 text-center relative group cursor-pointer ${uploading ? "border-[#721B65]" : "border-gray-200 hover:border-[#721B65]"}`}>
                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={startUpload} disabled={uploading} />
                            {!uploading ? (
                                <div className="space-y-3">
                                    <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto group-hover:border-[#721B65]/20 group-hover:bg-[#721B6508] transition-all">
                                        <UploadCloud className="h-7 w-7 text-gray-400 group-hover:text-[#721B65] transition-colors" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-gray-800">Drop MCA Document Here</h3>
                                        <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1">Balance Sheet, P&L, MGT-7 (PDF). OCR extracts fields with confidence scoring. Low-confidence pages flagged for review.</p>
                                    </div>
                                    <Button variant="outline" className="h-9 border-gray-200 text-gray-600 font-semibold hover:border-[#721B65] hover:text-[#721B65]">Browse Files</Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex justify-center gap-1.5">
                                        {[0, 1, 2].map(i => <div key={i} className="w-2 h-2 bg-[#721B65] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>)}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">Running OCR… {uploadPct}%</div>
                                        <div className="text-xs text-gray-400 mt-1">Extracting fields · Computing confidence scores</div>
                                    </div>
                                    <div className="max-w-xs mx-auto h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#721B65] rounded-full transition-all duration-300" style={{ width: `${uploadPct}%` }}></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-100"><span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recent Uploads</span></div>
                            {[
                                { name: "Swiggy_BS_FY24.pdf", confidence: 94, pages: 12 },
                                { name: "OlaElec_PL_FY24.pdf", confidence: 78, pages: 8 },
                                { name: "Byju_MGT7_FY23.pdf", confidence: 61, pages: 24 },
                            ].map((d, i) => (
                                <div key={i} className="flex items-center gap-3 px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                                        <FileText className="h-4 w-4 text-red-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold text-gray-900 truncate">{d.name}</div>
                                        <div className="text-[10px] text-gray-400">{d.pages} pages</div>
                                    </div>
                                    <div className={`text-[11px] font-black ${d.confidence >= 85 ? "text-green-500" : d.confidence >= 70 ? "text-amber-500" : "text-red-500"}`}>{d.confidence}%</div>
                                </div>
                            ))}
                        </div>
                        <div className="bg-[#721B65] rounded-2xl p-5 text-white">
                            <div className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-2">Extraction Accuracy</div>
                            <div className="text-3xl font-black mb-1">99.2%</div>
                            <div className="text-xs text-white/70">Across 1,240 documents this month</div>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════ Manual Entry ══════════════ */}
            {tab === "manual" && (
                <div className="space-y-5">
                    {/* Banner */}
                    <div className="flex items-start gap-3 px-5 py-4 bg-[#721B6508] border border-[#721B6520] rounded-2xl">
                        <ClipboardEdit className="h-5 w-5 text-[#721B65] mt-0.5 shrink-0" />
                        <div className="text-sm text-[#721B65]">
                            <span className="font-bold">Manual Entry Mode</span> — fill in all company fields directly. Data will be saved as a draft and routed to the Verification Queue upon submission. Fields marked <span className="text-[#721B65] font-bold">*</span> are mandatory.
                        </div>
                    </div>

                    {/* ── 1. Identity & Registration ── */}
                    <Section title="Identity & Registration" icon={Building2} color="bg-[#721B6510] text-[#721B65]" defaultOpen>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                            <div className="lg:col-span-2"><Field label="Company Name" name="company_name" value={form.company_name} onChange={setField} placeholder="e.g. Swiggy Limited" required /></div>
                            <SelectField label="Company Type" name="company_type" value={form.company_type} onChange={setField} options={COMPANY_TYPES} required />
                            <Field label="CIN" name="cin" value={form.cin} onChange={setField} placeholder="U74999KA2010PTC053131" required hint="21-character Corporate Identification Number from MCA" />
                            <Field label="PAN" name="pan" value={form.pan} onChange={setField} placeholder="AABCS1429B" />
                            <Field label="GSTIN" name="gstin" value={form.gstin} onChange={setField} placeholder="29AABCS1429B1ZB" />
                            <Field label="LLPIN (if LLP)" name="llpin" value={form.llpin} onChange={setField} placeholder="AAB-1234" />
                            <Field label="Date of Incorporation" name="incorporated_on" value={form.incorporated_on} onChange={setField} type="date" required />
                        </div>
                    </Section>

                    {/* ── 2. Registered Address ── */}
                    <Section title="Registered Address" icon={MapPin} color="bg-blue-50 text-blue-600">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                            <div className="lg:col-span-3">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Registered Office Address</label>
                                <Textarea value={form.registered_office} onChange={e => setField("registered_office", e.target.value)}
                                    placeholder="Full registered office address as per MCA records"
                                    className="min-h-[80px] resize-none text-sm border-gray-200 bg-gray-50 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                            <Field label="City" name="city" value={form.city} onChange={setField} placeholder="e.g. Bengaluru" required />
                            <SelectField label="State" name="state" value={form.state} onChange={setField} options={STATES} required />
                            <Field label="PIN Code" name="pincode" value={form.pincode} onChange={setField} placeholder="560001" />
                        </div>
                    </Section>

                    {/* ── 3. Sector & Overview ── */}
                    <Section title="Sector & Business Overview" icon={BarChart3} color="bg-indigo-50 text-indigo-600">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                            <SelectField label="Primary Sector" name="sector" value={form.sector} onChange={setField} options={SECTORS} required />
                            <Field label="Sub-Sector / Domain" name="sub_sector" value={form.sub_sector} onChange={setField} placeholder="e.g. Quick Commerce, Lending, SaaS-HR" />
                            <div className="col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Company Description (shown to investors) <span className="text-[#721B65]">*</span></label>
                                <Textarea value={form.description} onChange={e => setField("description", e.target.value)}
                                    placeholder="Write a clear, factual business description for the investor interface. 3–5 sentences recommended."
                                    className="min-h-[100px] resize-none text-sm border-gray-200 bg-gray-50 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                        </div>
                    </Section>

                    {/* ── 4. Financials ── */}
                    <Section title="Financial Data" icon={DollarSign} color="bg-green-50 text-green-600">
                        <div className="pt-4 space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Financial Year</span>
                                <SelectField label="" name="fy_year" value={form.fy_year} onChange={setField}
                                    options={["FY 2023-24", "FY 2022-23", "FY 2021-22", "FY 2020-21"]} />
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Income Statement  <span className="font-normal text-gray-400">(₹ in Crores)</span></div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                <Field label="Revenue" name="revenue" value={form.revenue} onChange={setField} placeholder="e.g. 11247" required hint="Total operating revenue in ₹ Cr" />
                                <Field label="EBITDA" name="ebitda" value={form.ebitda} onChange={setField} placeholder="e.g. 892" />
                                <Field label="EBITDA %" name="ebitda_pct" value={form.ebitda_pct} onChange={setField} placeholder="e.g. 7.9" />
                                <Field label="PAT" name="pat" value={form.pat} onChange={setField} placeholder="e.g. -2350" />
                                <Field label="PAT Margin %" name="pat_margin" value={form.pat_margin} onChange={setField} placeholder="e.g. -20.9" />
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pt-2">Balance Sheet  <span className="font-normal text-gray-400">(₹ in Crores)</span></div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                <Field label="Net Worth" name="net_worth" value={form.net_worth} onChange={setField} placeholder="e.g. 4200" />
                                <Field label="Total Assets" name="total_assets" value={form.total_assets} onChange={setField} placeholder="e.g. 8900" />
                                <Field label="Total Liabilities" name="total_liabilities" value={form.total_liabilities} onChange={setField} placeholder="e.g. 4700" />
                                <Field label="Total Debt" name="debt" value={form.debt} onChange={setField} placeholder="e.g. 1200" />
                                <Field label="Cash & Equivalents" name="cash" value={form.cash} onChange={setField} placeholder="e.g. 3140" />
                            </div>
                        </div>
                    </Section>

                    {/* ── 5. Valuation ── */}
                    <Section title="Valuation" icon={BarChart3} color="bg-amber-50 text-amber-600">
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                            <Field label="Last Valuation (₹ Cr)" name="last_valuation" value={form.last_valuation} onChange={setField} placeholder="e.g. 85000" hint="Private market valuation in ₹ Cr" />
                            <Field label="Valuation Date" name="valuation_date" value={form.valuation_date} onChange={setField} type="date" />
                            <Field label="P/E Ratio" name="pe_ratio" value={form.pe_ratio} onChange={setField} placeholder="e.g. 32.4" />
                            <Field label="EV / EBITDA" name="ev_ebitda" value={form.ev_ebitda} onChange={setField} placeholder="e.g. 18.7" />
                        </div>
                    </Section>

                    {/* ── 6. Shareholding Pattern ── */}
                    <Section title="Shareholding Pattern (%)" icon={Users} color="bg-orange-50 text-orange-600">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                            <Field label="Promoter Holding %" name="promoter_holding" value={form.promoter_holding} onChange={setField} placeholder="e.g. 52.3" />
                            <Field label="FII / Foreign %" name="fii_holding" value={form.fii_holding} onChange={setField} placeholder="e.g. 18.6" />
                            <Field label="DII / Institutional %" name="dii_holding" value={form.dii_holding} onChange={setField} placeholder="e.g. 14.1" />
                            <Field label="Public / Others %" name="public_holding" value={form.public_holding} onChange={setField} placeholder="e.g. 15.0" />
                        </div>
                    </Section>

                    {/* ── 7. Directors ── */}
                    <Section title="Directors & Key Persons" icon={Users} color="bg-purple-50 text-purple-600">
                        <div className="pt-4">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">
                                Director names (one per line — Name, DIN, Designation)
                            </label>
                            <Textarea value={form.directors} onChange={e => setField("directors", e.target.value)}
                                placeholder={"Sriharsha Majety, DIN 01234567, MD & CEO\nPhani Kishan Addepalli, DIN 07654321, Co-Founder"}
                                className="min-h-[110px] font-mono text-xs border-gray-200 bg-gray-50 resize-none focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                        </div>
                    </Section>

                    {/* ── 8. Key Performance Indicators ── */}
                    <Section title="Key Performance Indicators" icon={BarChart3} color="bg-teal-50 text-teal-600">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                            <Field label="Employees" name="employees" value={form.employees} onChange={setField} placeholder="e.g. 5200" />
                            <Field label="Active Customers" name="customers" value={form.customers} onChange={setField} placeholder="e.g. 1.2M" />
                            <Field label="Operating Cash Flow (₹ Cr)" name="operating_cf" value={form.operating_cf} onChange={setField} placeholder="e.g. 480" />
                            <Field label="CapEx (₹ Cr)" name="capex" value={form.capex} onChange={setField} placeholder="e.g. 210" />
                        </div>
                    </Section>

                    {/* ── 9. Ops Metadata ── */}
                    <Section title="Ops Metadata" icon={ShieldCheck} color="bg-gray-100 text-gray-600">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">
                                    GEO-First Ready? <span title="Is this company cleared for GEO-targeted publishing?" className="cursor-help"><Info className="inline h-3 w-3 text-gray-300 ml-0.5" /></span>
                                </label>
                                <div className="flex gap-2">
                                    {["YES", "NO"].map(v => (
                                        <button key={v} onClick={() => setField("geo_ready", v)}
                                            className={`flex-1 h-10 rounded-lg border text-xs font-bold transition-all ${form.geo_ready === v ? (v === "YES" ? "bg-green-600 text-white border-green-600" : "bg-red-500 text-white border-red-500") : "border-gray-200 text-gray-500 hover:border-gray-400"}`}>
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Source & Data Collection Notes</label>
                                <Textarea value={form.source_notes} onChange={e => setField("source_notes", e.target.value)}
                                    placeholder="e.g. Financials from MCA Annual Return FY24, Valuation from press release dated 12-Feb-2026"
                                    className="min-h-[80px] resize-none text-sm border-gray-200 bg-gray-50 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                        </div>
                    </Section>

                    {/* ── Submit Bar ── */}
                    <div className="sticky bottom-0 bg-white/90 backdrop-blur-sm border-t border-gray-200 px-0 py-4 flex flex-col gap-2 rounded-b-2xl">
                        {saveMsg && (
                            <div className={`text-xs px-4 py-2 rounded-lg font-medium ${saveMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                {saveMsg.text}
                            </div>
                        )}
                        <div className="flex items-center gap-4">
                            <div className="flex-1 text-xs text-gray-400">
                                {saving ? <span className="flex items-center gap-1.5 text-purple-600"><RefreshCw className="h-3 w-3 animate-spin" /> Saving to database…</span>
                                    : !saveMsg ? "Fill all required fields before submitting" : null}
                            </div>
                            <Button variant="outline" onClick={() => handleSave(true)} disabled={saving}
                                className="h-10 font-semibold border-gray-200 gap-2 hover:border-[#721B65] hover:text-[#721B65] disabled:opacity-50">
                                <Save className="h-4 w-4" /> Save Draft
                            </Button>
                            <Button onClick={() => handleSave(false)} disabled={saving}
                                className="h-10 font-semibold bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 px-6 disabled:opacity-50">
                                <CheckCircle2 className="h-4 w-4" /> Submit to Verification Queue
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* New Batch Modal */}
            {showNew && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 space-y-5">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Create New Batch</h2>
                                <p className="text-xs text-gray-500 mt-0.5">Enter CINs or upload a CSV file to initiate a batch run.</p>
                            </div>
                            <button onClick={() => setShowNew(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest block mb-1.5">CIN List (one per line)</label>
                            <Textarea placeholder={"U72200KA2010PTC053531\nU80903MH2017PTC295481\nU74999KA2007PTC..."} className="min-h-[120px] font-mono text-xs border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest block mb-1.5">Notes (optional)</label>
                            <Input placeholder="e.g. Weekly Fintech refresh" className="border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Button variant="outline" onClick={() => setShowNew(false)} className="flex-1 border-gray-200 font-semibold">Cancel</Button>
                            <Button onClick={() => setShowNew(false)} className="flex-1 bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold">Create Batch</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
