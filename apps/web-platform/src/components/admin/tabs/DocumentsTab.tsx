"use client";
import React from "react";
import {
    FileText, Plus, Trash2, Loader2, TrendingUp, BarChart3,
    ShieldCheck, Briefcase, ExternalLink,
    AlertCircle, CheckCircle2, Calendar, Building2, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TabProps } from "./TabProps";

export const DOC_CATEGORIES = [
    { id: "MCA_FILINGS",    label: "MCA Filings (COI, MOA, AOA)",   icon: ShieldCheck },
    { id: "IPO_DOCS",       label: "IPO Documents (DRHP, RHP)",      icon: TrendingUp  },
    { id: "ANNUAL_REPORTS", label: "Financial & Annual Reports",      icon: BarChart3   },
    { id: "RESEARCH",       label: "Research & Analyst Reports",      icon: FileText    },
    { id: "OTHER",          label: "Other Documents",                 icon: Briefcase   },
] as const;

function FilingTypeBadge({ type }: { type: string | null | undefined }) {
    if (!type) return <span className="text-gray-300 text-[10px]">—</span>;
    const isXBRL = type.toUpperCase() === 'XBRL';
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
            isXBRL
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-orange-50 text-orange-700 border-orange-200'
        }`}>
            {isXBRL ? <Zap className="h-2.5 w-2.5" /> : <FileText className="h-2.5 w-2.5" />}
            {type}
        </span>
    );
}

function ChargeStatusBadge({ status }: { status: string | null | undefined }) {
    if (!status) return <span className="text-gray-300 text-[10px]">—</span>;
    const isSatisfied = status.toUpperCase().includes('SATISFI');
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
            isSatisfied
                ? 'bg-green-50 text-green-700 border-green-200'
                : 'bg-red-50 text-red-600 border-red-200'
        }`}>
            {isSatisfied ? <CheckCircle2 className="h-2.5 w-2.5" /> : <AlertCircle className="h-2.5 w-2.5" />}
            {status}
        </span>
    );
}

export function DocumentsTab({ form, update, uploading, handleCategoryUpload }: TabProps) {
    const allDocs: any[] = Array.isArray(form.probeDocuments) ? form.probeDocuments : [];

    // Split by type
    const financialDocs = allDocs.filter((d: any) => d.type === 'AOC-4' || d.type === 'MGT-7');
    const chargeDocs    = allDocs.filter((d: any) => d.type === 'CHG-1');

    const formatDate = (val: string | null | undefined) => {
        if (!val) return '—';
        // "2024-03-31" → "31 Mar 2024"
        try {
            const d = new Date(val);
            if (isNaN(d.getTime())) return val;
            return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch { return val; }
    };

    return (
        <div className="space-y-6">

            {/* ── Section 1: Financial Documents ─────────────────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-[#721B65]" />
                            Financial Documents
                            {financialDocs.length > 0 && (
                                <span className="ml-1 px-2 py-0.5 rounded-full bg-[#721B65]/10 text-[#721B65] text-[10px] font-bold">
                                    {financialDocs.length}
                                </span>
                            )}
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">documents[AOC-4, MGT-7]</code></p>
                    </div>
                </div>
                <div className="p-4 bg-white overflow-hidden">
                    {financialDocs.length === 0 ? (
                        <div className="py-10 text-center text-xs text-gray-400 italic">
                            No financial filings found. Sync from Probe to populate.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <Table>
                                <TableHeader className="bg-gray-50/30">
                                    <TableRow className="hover:bg-transparent border-gray-100">
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9 w-20">Type</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Financial Year</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Filing Date</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Filing Type</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Filing Standard</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9 w-24">Document</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {financialDocs.map((doc: any, idx: number) => (
                                        <TableRow key={idx} className="hover:bg-gray-50/50 border-gray-50">
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                                                    doc.type === 'AOC-4'
                                                        ? 'bg-purple-50 text-purple-700'
                                                        : 'bg-indigo-50 text-indigo-700'
                                                }`}>
                                                    {doc.type}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-700 font-medium">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3 text-gray-400" />
                                                    {formatDate(doc.financialYear)}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600">
                                                {formatDate(doc.filingDate)}
                                            </TableCell>
                                            <TableCell>
                                                <FilingTypeBadge type={doc.filingType} />
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600">
                                                {doc.filingStandard || '—'}
                                            </TableCell>
                                            <TableCell>
                                                {doc.url ? (
                                                    <a
                                                        href={doc.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#721B65] hover:underline"
                                                    >
                                                        <ExternalLink className="h-3 w-3" />View
                                                    </a>
                                                ) : (
                                                    <span className="text-[10px] text-gray-300 italic">Link pending</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Section 2: Charge Documents ────────────────────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                            Charge Documents
                            {chargeDocs.length > 0 && (
                                <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
                                    {chargeDocs.length}
                                </span>
                            )}
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">documents[CHG-1]</code></p>
                    </div>
                </div>
                <div className="p-4 bg-white overflow-hidden">
                    {chargeDocs.length === 0 ? (
                        <div className="py-10 text-center text-xs text-gray-400 italic">
                            No charge documents found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <Table>
                                <TableHeader className="bg-gray-50/30">
                                    <TableRow className="hover:bg-transparent border-gray-100">
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Charge ID</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Holder</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Amount (₹ Cr)</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Date</TableHead>
                                        <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-9">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {chargeDocs.map((doc: any, idx: number) => (
                                        <TableRow key={idx} className="hover:bg-gray-50/50 border-gray-50">
                                            <TableCell className="text-xs font-mono text-gray-700">{doc.chargeId || '—'}</TableCell>
                                            <TableCell className="text-xs text-gray-700 max-w-[200px] truncate">{doc.holderName || '—'}</TableCell>
                                            <TableCell className="text-xs text-gray-700 font-medium">
                                                {doc.amount != null && doc.amount !== '' ? `₹${Number(doc.amount).toLocaleString('en-IN')} Cr` : '—'}
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600">{formatDate(doc.date)}</TableCell>
                                            <TableCell><ChargeStatusBadge status={doc.status} /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Section 3: Incorporation & Other Documents ──────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-[#721B65]" />
                            Incorporation & Other Documents
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Manual Uploads / Admin Context</p>
                    </div>
                </div>
                <div className="p-4 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {DOC_CATEGORIES.map(cat => (
                            <div key={cat.id} className="border border-gray-100 rounded-xl overflow-hidden bg-white">
                                <div className="px-3 py-2 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <cat.icon className="h-3.5 w-3.5 text-[#721B65]" />
                                        <span className="text-[11px] font-bold text-gray-900">{cat.label}</span>
                                    </div>
                                    <label className="cursor-pointer">
                                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#721B65] text-white text-[10px] font-bold">
                                            {uploading === cat.id
                                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                                : <Plus className="h-3 w-3" />}
                                            Upload
                                        </div>
                                        <input type="file" className="hidden" onChange={(e) => handleCategoryUpload(e, cat.id)} />
                                    </label>
                                </div>
                                <div className="p-2 space-y-1 min-h-[48px]">
                                    {form.documents.filter((d: any) => d.category === cat.id).length === 0 ? (
                                        <p className="text-[10px] text-gray-400 italic text-center py-2">Empty — upload a file</p>
                                    ) : (
                                        form.documents.filter((d: any) => d.category === cat.id).map((doc: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-50 border border-transparent">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <FileText className="h-3 w-3 text-gray-400 shrink-0" />
                                                    <p className="text-[10px] font-bold text-gray-700 truncate">{doc.name}</p>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    {doc.url && (
                                                        <a href={doc.url} target="_blank" rel="noopener noreferrer"
                                                            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-[#721B65]">
                                                            <ExternalLink className="h-3 w-3" />
                                                        </a>
                                                    )}
                                                    <Button variant="ghost" size="icon" className="h-5 w-5"
                                                        onClick={() => update('documents', form.documents.filter((d: any) => d.url !== doc.url))}>
                                                        <Trash2 className="h-3 w-3 text-red-400" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
