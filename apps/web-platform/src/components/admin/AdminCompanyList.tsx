"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
    Plus, Search, Edit2, RotateCcw, Loader2, Archive,
    Download, Upload, FileJson, FileSpreadsheet, X, CheckCircle2, AlertCircle, FileUp, Trash2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/apiClient";
import { CommonBulkImport } from "../common/CommonBulkImport";
import { ProbeBulkImport } from "../common/ProbeBulkImport";

interface CompanyRow {
    id: string;
    name: string;
    cin: string;
    sector: string;
    status: string;
    ltp: number | null;
    stage: string;
    deletedAt: string | null;
    createdAt: string;
}

interface AdminCompanyListProps {
    onAddCompany: () => void;
    onEditCompany: (company: any) => void;
}

const STATUS_COLORS: Record<string, string> = {
    INGESTED: "bg-gray-100 text-gray-600",
    DRAFT: "bg-amber-50 text-amber-700",
    PENDING_VERIFY: "bg-blue-50 text-blue-700",
    PUBLISHED: "bg-green-50 text-green-700",
    REJECTED: "bg-red-50 text-red-700",
};

// CSV flat fields (exclude JSONB and system fields for CSV)
const CSV_FIELDS = [
    "cin", "name", "sector", "subSector", "stage", "city", "state", "foundedYear",
    "website", "description", "ltp", "faceValue", "valuationInr", "paidUpCapital",
    "registeredAddress", "roc", "authorizedCapital", "status",
];

// All exportable fields (JSON includes JSONB fields)
const JSON_EXPORT_FIELDS = [
    ...CSV_FIELDS,
    "financials", "shareholders", "directors",
];

function escapeCsvValue(value: any): string {
    if (value == null || value === "") return "";
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function parseCsvToObjects(csvText: string): any[] {
    const lines = csvText.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];

    // Parse header
    const headers = parseCsvLine(lines[0]);
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
        const values = parseCsvLine(lines[i]);
        if (values.length === 0 || values.every(v => !v)) continue;
        const obj: any = {};
        headers.forEach((h, idx) => {
            const val = values[idx]?.trim() || "";
            if (val) obj[h.trim()] = val;
        });
        if (obj.cin || obj.name) rows.push(obj);
    }
    return rows;
}

function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
                current += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                current += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                result.push(current);
                current = "";
            } else {
                current += ch;
            }
        }
    }
    result.push(current);
    return result;
}

export function AdminCompanyList({ onAddCompany, onEditCompany }: AdminCompanyListProps) {
    const [companies, setCompanies] = useState<CompanyRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    // Bulk Delete / Import state
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deletingBulk, setDeletingBulk] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [showProbeBulk, setShowProbeBulk] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const load = useCallback(() => {
        setLoading(true);
        adminApi.listCompanies(search || undefined, statusFilter !== "ALL" ? statusFilter : undefined)
            .then(d => {
                setCompanies(d.companies);
                setSelectedIds(new Set()); // Reset selection on reload/filter
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [search, statusFilter]);

    useEffect(() => { load(); }, [load]);

    const handleArchive = async (id: string) => {
        if (!confirm("Archive this company? It can be restored later.")) return;
        await adminApi.archiveCompany(id);
        load();
    };

    const handleRestore = async (id: string) => {
        await adminApi.restoreCompany(id);
        load();
    };

    const handlePublish = async (id: string) => {
        if (!confirm("Are you sure you want to publish this company? It will become visible to all investors.")) return;
        try {
            await adminApi.publishCompany(id);
            load();
        } catch (err: any) {
            alert(err.message || "Failed to publish company");
        }
    };

    // ── Bulk Delete ───────────────────────────────────────────────────────────
    const handleToggleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(new Set(companies.map(c => c.id)));
        } else {
            setSelectedIds(new Set());
        }
    };

    const handleToggleSelect = (id: string, checked: boolean) => {
        const next = new Set(selectedIds);
        if (checked) next.add(id);
        else next.delete(id);
        setSelectedIds(next);
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        setDeletingBulk(true);
        try {
            await adminApi.bulkDeleteCompanies(Array.from(selectedIds));
            load();
            setShowDeleteConfirm(false);
        } catch (err: any) {
            console.error("Bulk delete failed:", err);
            alert("Bulk delete failed. See console for details.");
        } finally {
            setDeletingBulk(false);
        }
    };

    // ── Import Logic Removed (Moved to CommonBulkImport) ───────────────────

    const statuses = ["ALL", "INGESTED", "DRAFT", "PENDING_VERIFY", "PUBLISHED", "REJECTED"];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Company Management</h1>
                    <p className="text-sm text-gray-500 font-medium">Full CRUD on unlisted company data.</p>
                </div>
                <div className="flex items-center gap-2">
                    {/* Export Button + Dropdown */}
                    {/* Bulk Delete Button */}
                    <Button
                        variant="outline"
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={selectedIds.size === 0}
                        className="gap-2 font-bold text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Trash2 className="h-4 w-4" />
                        Bulk Delete {selectedIds.size > 0 && `(${selectedIds.size})`}
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() => setShowImport(true)}
                        className="gap-2 font-bold text-gray-700 border-gray-200"
                    >
                        <FileUp className="h-4 w-4" />
                        Bulk Ingestion
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() => setShowProbeBulk(true)}
                        className="gap-2 font-bold text-gray-700 border-[#721B65]/30 text-[#721B65] hover:bg-[#721B65]/10"
                    >
                        <Upload className="h-4 w-4" />
                        Probe Upload
                    </Button>

                    {/* Add Company */}
                    <Button
                        onClick={onAddCompany}
                        className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-bold"
                    >
                        <Plus className="h-4 w-4" /> Add Company
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name or CIN..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && load()}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#721B65]/20"
                    />
                </div>
                <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                    {statuses.map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)}
                            className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${statusFilter === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                                }`}>{s.replace('_', ' ')}</button>
                    ))}
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-40 text-gray-400">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : companies.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                    <p className="text-sm font-semibold text-gray-500">No companies found</p>
                    <p className="text-xs text-gray-400 mt-1">Add a company, import via CSV/JSON, or adjust filters.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-4 text-center w-12">
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300 text-[#721B65] focus:ring-[#721B65]"
                                            checked={companies.length > 0 && selectedIds.size === companies.length}
                                            onChange={(e) => handleToggleSelectAll(e.target.checked)}
                                        />
                                    </th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Company</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Sector</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">LTP (₹)</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Stage</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {companies.map(c => (
                                    <tr key={c.id} className={`hover:bg-gray-50 transition-colors group ${c.deletedAt ? 'opacity-50' : ''}`}>
                                        <td className="px-6 py-4 text-center">
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-[#721B65] focus:ring-[#721B65]"
                                                checked={selectedIds.has(c.id)}
                                                onChange={(e) => handleToggleSelect(c.id, e.target.checked)}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-400 capitalize">
                                                    {c.name.charAt(0)}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-sm font-bold text-gray-900 truncate">{c.name}</div>
                                                    <div className="text-[10px] text-gray-500 font-medium">CIN: {c.cin}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">{c.sector || '—'}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">{c.ltp ? `₹${Number(c.ltp).toLocaleString()}` : '—'}</td>
                                        <td className="px-6 py-4">
                                            {c.deletedAt ? (
                                                <Badge className="bg-gray-200 text-gray-600 text-[10px] font-bold uppercase border-0">Archived</Badge>
                                            ) : (
                                                <Badge className={`${STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-600'} text-[10px] font-bold uppercase border-0`}>
                                                    {c.status.replace('_', ' ')}
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500 font-medium">{c.stage || '—'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {c.deletedAt ? (
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:text-green-700"
                                                        onClick={() => handleRestore(c.id)} title="Restore">
                                                        <RotateCcw className="h-4 w-4" />
                                                    </Button>
                                                ) : (
                                                    <>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#721B65]"
                                                            onClick={() => onEditCompany(c)} title="Edit">
                                                            <Edit2 className="h-4 w-4" />
                                                        </Button>
                                                        {['DRAFT', 'INGESTED', 'PENDING_VERIFY'].includes(c.status) && (
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-green-600"
                                                                onClick={() => handlePublish(c.id)} title="Publish">
                                                                <CheckCircle2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600"
                                                            onClick={() => handleArchive(c.id)} title="Archive">
                                                            <Archive className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 bg-gray-50 border-t border-gray-200 text-xs font-bold uppercase tracking-widest text-gray-500">
                        Showing {companies.length} companies
                    </div>
                </div>
            )}

            {showImport && <CommonBulkImport onClose={() => setShowImport(false)} onSuccess={() => { setShowImport(false); load(); }} />}
            {showProbeBulk && <ProbeBulkImport onClose={() => setShowProbeBulk(false)} onSuccess={() => { setShowProbeBulk(false); load(); }} />}

            {showDeleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95">
                        <div className="w-12 h-12 rounded-full bg-red-100 flex flex-shrink-0 items-center justify-center mb-4">
                            <AlertCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Selected Companies?</h3>
                        <p className="text-gray-500 text-sm mb-6">
                            You are about to permanently delete {selectedIds.size} company(s) from your system. This cannot be undone. Are you sure you want to proceed?
                        </p>
                        <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} disabled={deletingBulk}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handleBulkDelete}
                                disabled={deletingBulk}
                                className="bg-red-600 hover:bg-red-700 text-white gap-2 font-bold"
                            >
                                {deletingBulk && <Loader2 className="h-4 w-4 animate-spin" />}
                                Yes, Delete Selected
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
