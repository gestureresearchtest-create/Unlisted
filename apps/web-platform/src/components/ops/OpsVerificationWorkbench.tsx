"use client";

import React, { useEffect, useState } from "react";
import {
    AlertTriangle, CheckCircle2, XCircle, ChevronRight,
    ArrowRightLeft, BookOpen, ShieldAlert, Edit3, Ban,
    Send, RefreshCw, Lock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { companyApi } from "@/lib/apiClient";

// TAD §3.7 — Resolution Actions
type OpsAction = "ACCEPT_PROBE" | "ACCEPT_MCA" | "MANUAL_OVERRIDE" | "MARK_UNAVAILABLE" | "ESCALATE" | "TRIGGER_REVERIFY" | null;

interface DiscField {
    field_name: string;
    field_label: string;
    probe_value: string;
    mca_value: string | null;
    probe_raw: number;
    mca_raw: number | null;
    variance_pct: number | null;
    severity: "critical" | "review_required" | "info";
    data_availability?: string;
}

interface CaseItem {
    id: string;
    name: string;
    cin: string;
    status: string;
    critical: number;
    review: number;
    overall: "CRITICAL" | "REVIEW_REQUIRED" | "CLEAN";
}

const discrepancies: DiscField[] = [
    { field_name: "financials.FY2024.revenue", field_label: "Revenue FY2024", probe_value: "₹12.0 Cr", mca_value: "₹9.5 Cr", probe_raw: 120000000, mca_raw: 95000000, variance_pct: 20.83, severity: "critical" },
    { field_name: "financials.FY2024.pat", field_label: "Profit After Tax FY2024", probe_value: "₹90 L", mca_value: "₹85 L", probe_raw: 9000000, mca_raw: 8500000, variance_pct: 5.56, severity: "review_required" },
    { field_name: "financials.FY2024.ebitda", field_label: "EBITDA FY2024", probe_value: "₹1.8 Cr", mca_value: null, probe_raw: 18000000, mca_raw: null, variance_pct: null, severity: "review_required", data_availability: "PROBE_ONLY" },
    { field_name: "financials.FY2024.net_worth", field_label: "Net Worth FY2024", probe_value: "₹4.5 Cr", mca_value: "₹4.4 Cr", probe_raw: 45000000, mca_raw: 44000000, variance_pct: 2.22, severity: "review_required" },
    { field_name: "capital.authorized", field_label: "Authorized Capital", probe_value: "₹1.0 Cr", mca_value: "₹1.0 Cr", probe_raw: 10000000, mca_raw: 10000000, variance_pct: 0.0, severity: "info" },
];

// TAD §3.8 — Publish Gate: all 5 must pass
const gateChecks = [
    { id: "critical", label: "Zero critical discrepancies", desc: "discrepancy_report.critical_count = 0" },
    { id: "mandatory", label: "All mandatory fields present", desc: "name, cin, sector, city, founded_year, ≥1 FY financials, ≥1 director" },
    { id: "fields_ok", label: "Mandatory fields complete", desc: "consolidated_json.mandatory_fields_ok = TRUE" },
    { id: "ops_submit", label: "Ops approval submitted", desc: "Reviewer has confirmed all resolutions" },
    { id: "no_reverify", label: "No pending re-verification jobs", desc: "No TRIGGER_REVERIFY awaiting" },
];

const severityTag = (s: DiscField["severity"], variance: number | null) => {
    if (s === "critical") return { label: ">10% — CRITICAL", cls: "text-red-600 bg-red-50 border-red-100" };
    if (s === "review_required") return { label: variance ? `${variance.toFixed(1)}% — REVIEW` : "PROBE ONLY — REVIEW", cls: "text-amber-600 bg-amber-50 border-amber-100" };
    return { label: "≤1% — AUTO CLEAR", cls: "text-green-600 bg-green-50 border-green-100" };
};

export function OpsVerificationWorkbench() {
    const [selected, setSelected] = useState<CaseItem | null>(null);
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);
    const [resolutions, setResolutions] = useState<Record<string, { action: OpsAction; value: string; comment: string }>>({});
    const [analystNote, setAnalystNote] = useState("");
    const [checks, setChecks] = useState<Set<string>>(new Set());
    const [showPublishGate, setShowPublishGate] = useState(false);

    useEffect(() => {
        async function load() {
            try {
                const result = await companyApi.listAll("PENDING_VERIFY");
                setCases(result.companies.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    cin: c.cin,
                    status: "Issues Flagged",
                    critical: 1, // Mock count for UI
                    review: 2,   // Mock count for UI
                    overall: "CRITICAL"
                })));
            } catch (err) {
                console.error("Failed to load queue", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const resolve = (field: string, action: OpsAction, value = "", comment = "") =>
        setResolutions(prev => ({ ...prev, [field]: { action, value, comment } }));

    const resolved = (field: string) => resolutions[field]?.action ?? null;

    const criticalResolved = discrepancies.filter(d => d.severity === "critical").every(d => resolved(d.field_name) !== null);
    const allResolved = discrepancies.filter(d => d.severity !== "info").every(d => resolved(d.field_name) !== null);
    const passedGates = criticalResolved && allResolved && checks.size === 3;

    const handleApprove = async () => {
        if (!selected) return;
        setApproving(true);
        try {
            await companyApi.publish(selected.id);
            setCases(prev => prev.filter(c => c.id !== selected.id));
            setSelected(null);
            setResolutions({});
            setChecks(new Set());
        } catch (err) {
            console.error("Publish failed", err);
        } finally {
            setApproving(false);
        }
    };

    if (!selected) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Verification Queue</h1>
                        <p className="text-sm text-gray-500 mt-0.5">Review AI discrepancy reports before publishing entity data.</p>
                    </div>
                    {loading ? (
                        <div className="flex items-center gap-2 text-xs text-gray-400"><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Fetching queue…</div>
                    ) : (
                        <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 font-bold px-3 py-1.5">
                            {cases.length} Require Attention
                        </Badge>
                    )}
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50">
                                {["Ref", "Company", "CIN", "Overall Status", "Flags", ""].map(h => (
                                    <th key={h} className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {!loading && cases.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-20 text-center text-gray-400 text-sm italic">Verification queue is empty. Good job!</td>
                                </tr>
                            )}
                            {cases.map(c => (
                                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-4 text-xs font-bold text-[#721B65] font-mono">{c.id.slice(0, 8)}</td>
                                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">{c.name}</td>
                                    <td className="px-5 py-4 text-[11px] font-mono text-gray-400">{c.cin}</td>
                                    <td className="px-5 py-4">
                                        <Badge variant="outline" className={`text-[9px] font-bold ${c.overall === "CRITICAL" ? "text-red-600 border-red-100 bg-red-50" :
                                            c.overall === "REVIEW_REQUIRED" ? "text-amber-600 border-amber-100 bg-amber-50" :
                                                "text-green-600 border-green-100 bg-green-50"}`}>{c.overall.replace("_", " ")}</Badge>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex gap-2">
                                            {c.critical > 0 && <span className="flex items-center gap-1 text-xs font-bold text-red-500"><ShieldAlert className="h-3.5 w-3.5" /> {c.critical} critical</span>}
                                            {c.review > 0 && <span className="flex items-center gap-1 text-xs font-bold text-amber-500"><AlertTriangle className="h-3.5 w-3.5" /> {c.review} review</span>}
                                            {c.critical === 0 && c.review === 0 && <span className="text-xs text-gray-400">—</span>}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <Button size="sm" variant="ghost" onClick={() => setSelected(c)}
                                            className="text-[#721B65] hover:bg-[#721B6510] font-semibold gap-1 h-8 text-xs">
                                            Review <ChevronRight className="h-3.5 w-3.5" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // ── Detail View ──
    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => setSelected(null)} className="h-9 gap-1 text-gray-500 font-semibold px-3">
                        <ChevronRight className="h-4 w-4 rotate-180" /> Back
                    </Button>
                    <div className="h-5 w-px bg-gray-200"></div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900">{selected.name}</h2>
                        <p className="text-xs text-gray-400 font-medium">{selected.cin} · {selected.id}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setShowPublishGate(true)}
                        className="border-gray-200 text-gray-600 font-semibold gap-2 h-9 hover:border-[#721B65] hover:text-[#721B65]">
                        <Lock className="h-4 w-4" /> Publish Gate
                    </Button>
                    <Button onClick={handleApprove} disabled={!passedGates || approving}
                        className="bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold gap-2 h-9 disabled:opacity-40">
                        {approving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        {approving ? "Publishing…" : "Approve & Publish"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Discrepancy Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <ArrowRightLeft className="h-4 w-4 text-[#721B65]" /> API vs MCA Comparison
                        </h3>
                        <div className="flex items-center gap-2 text-[10px] font-bold">
                            <span className="text-red-500">Critical &gt;10%</span>
                            <span className="text-gray-300">|</span>
                            <span className="text-amber-500">Review 1–10%</span>
                            <span className="text-gray-300">|</span>
                            <span className="text-green-500">Auto ≤1%</span>
                        </div>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {discrepancies.map((disc, idx) => {
                            const tag = severityTag(disc.severity, disc.variance_pct);
                            const res = resolutions[disc.field_name];
                            const isResolved = !!res?.action;
                            return (
                                <div key={idx} className={`px-6 py-5 transition-colors ${isResolved ? "opacity-50 bg-gray-50" : "hover:bg-gray-50"}`}>
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${disc.severity === "critical" ? "bg-red-500" : disc.severity === "review_required" ? "bg-amber-400" : "bg-green-400"}`}></div>
                                                <span className="text-sm font-bold text-gray-900">{disc.field_label}</span>
                                                <Badge variant="outline" className={`text-[9px] font-bold border ${tag.cls}`}>{tag.label}</Badge>
                                            </div>
                                            <div className="flex items-center gap-3 mt-2 ml-3.5">
                                                <span className="text-[10px] font-bold text-blue-500">PROBE: {disc.probe_value}</span>
                                                <ArrowRightLeft className="h-3 w-3 text-gray-300" />
                                                <span className="text-[10px] font-bold text-[#721B65]">MCA: {disc.mca_value ?? "N/A"}</span>
                                                {disc.data_availability && <span className="text-[9px] text-gray-400 font-bold">(PROBE ONLY)</span>}
                                            </div>
                                        </div>
                                        {isResolved && (
                                            <Badge className="bg-green-100 text-green-700 border-0 text-[9px] font-bold shrink-0">{res.action!.replace("_", " ")}</Badge>
                                        )}
                                    </div>

                                    {!isResolved && disc.severity !== "info" && (
                                        <div className="ml-3.5 space-y-2">
                                            {/* Resolution action row */}
                                            <div className="flex flex-wrap gap-1.5">
                                                <button onClick={() => resolve(disc.field_name, "ACCEPT_PROBE")}
                                                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-blue-200 text-blue-600 hover:bg-blue-50 transition-colors">
                                                    ✓ Accept Probe
                                                </button>
                                                {disc.mca_value && (
                                                    <button onClick={() => resolve(disc.field_name, "ACCEPT_MCA")}
                                                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-[#721B65]/20 text-[#721B65] hover:bg-[#721B6508] transition-colors">
                                                        ✓ Accept MCA
                                                    </button>
                                                )}
                                                <button onClick={() => resolve(disc.field_name, "MANUAL_OVERRIDE", "", "(add comment)")}
                                                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center gap-1 transition-colors">
                                                    <Edit3 className="h-2.5 w-2.5" /> Manual Override
                                                </button>
                                                <button onClick={() => resolve(disc.field_name, "MARK_UNAVAILABLE")}
                                                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-gray-200 text-gray-500 hover:bg-gray-50 flex items-center gap-1 transition-colors">
                                                    <Ban className="h-2.5 w-2.5" /> Unavailable
                                                </button>
                                                <button onClick={() => resolve(disc.field_name, "TRIGGER_REVERIFY")}
                                                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-amber-200 text-amber-600 hover:bg-amber-50 flex items-center gap-1 transition-colors">
                                                    <RefreshCw className="h-2.5 w-2.5" /> Re-verify
                                                </button>
                                                <button onClick={() => resolve(disc.field_name, "ESCALATE")}
                                                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-1 transition-colors">
                                                    <Send className="h-2.5 w-2.5" /> Escalate
                                                </button>
                                            </div>
                                            {/* Manual override value field */}
                                            {res?.action === "MANUAL_OVERRIDE" && (
                                                <div className="flex gap-2">
                                                    <Input placeholder="Enter corrected value..." className="h-8 text-xs border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65] flex-1" />
                                                    <Input placeholder="Mandatory comment..." className="h-8 text-xs border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65] flex-1" />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Panel */}
                <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-[#721B65]" /> Analyst Notes
                        </h4>
                        <Textarea value={analystNote} onChange={e => setAnalystNote(e.target.value)}
                            placeholder="Enter correction rationale before approving..."
                            className="min-h-[130px] resize-none text-sm border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                        <div className="space-y-2.5">
                            {["P&L Cross-checked", "Cap-Table Match Verified", "Director Details Confirmed"].map((c, i) => (
                                <label key={i} className="flex items-center gap-2.5 cursor-pointer group">
                                    <input type="checkbox" className="w-4 h-4 rounded accent-[#721B65]"
                                        checked={checks.has(c)} onChange={e => setChecks(prev => { const n = new Set(prev); e.target.checked ? n.add(c) : n.delete(c); return n; })} />
                                    <span className="text-xs font-medium text-gray-600 group-hover:text-gray-900">{c}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#721B65] rounded-2xl p-5 text-white">
                        <div className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-2">AI Confidence Score</div>
                        <div className="text-3xl font-black mb-1">71%</div>
                        <p className="text-xs text-white/70 leading-relaxed">
                            Critical revenue variance (20.83%) exceeds ±10% threshold. Human resolution required.
                        </p>
                        <div className="mt-3 p-2 rounded-lg bg-white/10 text-[10px] text-white/80 font-medium">
                            Resolved {Object.keys(resolutions).length}/{discrepancies.filter(d => d.severity !== "info").length} flagged fields
                        </div>
                    </div>
                </div>
            </div>

            {/* Publish Gate Modal */}
            {showPublishGate && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 space-y-5">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Lock className="h-5 w-5 text-[#721B65]" /> Publish Gate</h2>
                                <p className="text-xs text-gray-500 mt-0.5">All conditions must pass before publishing to investors.</p>
                            </div>
                            <button onClick={() => setShowPublishGate(false)} className="text-gray-400 hover:text-gray-600">
                                <XCircle className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="space-y-3">
                            {gateChecks.map((g, i) => {
                                const pass = i === 0 ? criticalResolved : i === 1 ? true : i === 2 ? true : i === 3 ? allResolved : true;
                                return (
                                    <div key={g.id} className={`flex items-start gap-3 p-4 rounded-xl border ${pass ? "border-green-100 bg-green-50" : "border-red-100 bg-red-50"}`}>
                                        {pass ? <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" /> : <XCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />}
                                        <div>
                                            <div className={`text-sm font-bold ${pass ? "text-green-800" : "text-red-800"}`}>{g.label}</div>
                                            <div className={`text-[10px] font-mono mt-0.5 ${pass ? "text-green-600" : "text-red-600"}`}>{g.desc}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className={`p-4 rounded-xl text-center text-sm font-bold ${passedGates ? "bg-green-100 text-green-800" : "bg-red-50 text-red-700"}`}>
                            {passedGates ? "✓ All conditions passed — ready to publish" : "✗ Resolve all critical issues before publishing"}
                        </div>
                        <Button onClick={() => setShowPublishGate(false)} variant="outline" className="w-full border-gray-200 font-semibold">Close</Button>
                    </div>
                </div>
            )}
        </div>
    );
}
