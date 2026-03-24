"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Search, RefreshCw, Loader2, CheckCircle2, AlertCircle,
    Clock, ChevronLeft, ChevronRight, Upload, ExternalLink,
    Database, Zap, FileJson
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/apiClient";
import { ProbeBulkImport } from "@/components/common/ProbeBulkImport";

interface ProbeRecord {
    id: string;
    cin: string;
    fetchedAt: string;
    apiVersion: string;
    statusCode: number;
    mappingStatus: "PENDING" | "MAPPED" | "FAILED" | "SKIPPED";
    mappedCompanyId: string | null;
    mappingError: string | null;
    createdAt: string;
}

const STATUS_CONFIG = {
    MAPPED: {
        label: "Mapped",
        icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-700 border-emerald-100",
        dot: "bg-emerald-500",
    },
    FAILED: {
        label: "Failed",
        icon: AlertCircle,
        className: "bg-red-50 text-red-700 border-red-100",
        dot: "bg-red-500",
    },
    PENDING: {
        label: "Pending",
        icon: Clock,
        className: "bg-amber-50 text-amber-700 border-amber-100",
        dot: "bg-amber-500",
    },
    SKIPPED: {
        label: "Skipped",
        icon: Clock,
        className: "bg-gray-50 text-gray-600 border-gray-100",
        dot: "bg-gray-400",
    },
};

const PAGE_SIZE = 20;

export function AdminProbeData() {
    const [records, setRecords]     = useState<ProbeRecord[]>([]);
    const [total, setTotal]         = useState(0);
    const [loading, setLoading]     = useState(true);
    const [search, setSearch]       = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [page, setPage]           = useState(0);
    const [showFetch, setShowFetch] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<ProbeRecord | null>(null);

    const load = useCallback(() => {
        setLoading(true);
        adminApi.listProbeRaw(
            PAGE_SIZE,
            page * PAGE_SIZE,
            search || undefined,
            statusFilter !== "ALL" ? statusFilter : undefined,
        )
            .then(d => {
                setRecords(d.records);
                setTotal(d.total);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [search, statusFilter, page]);

    useEffect(() => { load(); }, [load]);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    const statuses = ["ALL", "MAPPED", "PENDING", "FAILED", "SKIPPED"];

    // Summary counts
    const counts = records.reduce((acc, r) => {
        acc[r.mappingStatus] = (acc[r.mappingStatus] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Database className="h-5 w-5 text-[#721B65]" />
                        Probe API — Fetch Log
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-0.5">
                        Raw data fetched from Probe42. Every row is a permanent record before mapping.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={load}
                        className="gap-2 font-bold text-gray-700"
                        disabled={loading}
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                    <Button
                        onClick={() => setShowFetch(true)}
                        className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-bold"
                    >
                        <Upload className="h-4 w-4" />
                        Fetch CINs from Probe
                    </Button>
                </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Total Fetches", value: total, icon: FileJson, color: "text-[#721B65]", bg: "bg-[#721B65]/5" },
                    { label: "Mapped", value: counts["MAPPED"] || 0, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
                    { label: "Failed", value: counts["FAILED"] || 0, icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
                    { label: "Pending", value: counts["PENDING"] || 0, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
                ].map(stat => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                                <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Filter by CIN..."
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(0); }}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#721B65]/20"
                    />
                </div>
                <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                    {statuses.map(s => (
                        <button
                            key={s}
                            onClick={() => { setStatusFilter(s); setPage(0); }}
                            className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${statusFilter === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-48 text-gray-400">
                        <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                ) : records.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="w-14 h-14 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-4">
                            <Database className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="text-sm font-bold text-gray-600">No fetch records found</p>
                        <p className="text-xs text-gray-400 mt-1">
                            Use the "Fetch CINs from Probe" button to start ingesting data.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">CIN</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">Fetched At</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">HTTP</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">Mapping</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">Company ID</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-gray-400">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {records.map(r => {
                                        const cfg = STATUS_CONFIG[r.mappingStatus] || STATUS_CONFIG.PENDING;
                                        const Icon = cfg.icon;
                                        return (
                                            <tr key={r.id} className="hover:bg-gray-50 transition-colors group">
                                                {/* CIN */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
                                                        <span className="text-sm font-bold text-gray-900 font-mono">{r.cin}</span>
                                                    </div>
                                                </td>

                                                {/* Fetched At */}
                                                <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                                                    {new Date(r.fetchedAt).toLocaleString("en-IN", {
                                                        day: "2-digit", month: "short", year: "numeric",
                                                        hour: "2-digit", minute: "2-digit",
                                                    })}
                                                </td>

                                                {/* HTTP status */}
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${r.statusCode === 200 ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-100"}`}>
                                                        {r.statusCode}
                                                    </span>
                                                </td>

                                                {/* Mapping status */}
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${cfg.className}`}>
                                                        <Icon className="h-3 w-3" />
                                                        {cfg.label}
                                                    </span>
                                                </td>

                                                {/* Company ID */}
                                                <td className="px-6 py-4">
                                                    {r.mappedCompanyId ? (
                                                        <span className="text-xs font-mono text-[#721B65] font-bold">
                                                            {r.mappedCompanyId.substring(0, 8)}…
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>

                                                {/* Details */}
                                                <td className="px-6 py-4">
                                                    {r.mappingError ? (
                                                        <button
                                                            onClick={() => setSelectedRecord(r)}
                                                            className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
                                                        >
                                                            <AlertCircle className="h-3 w-3" />
                                                            View Error
                                                        </button>
                                                    ) : r.mappedCompanyId ? (
                                                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            In Companies
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-500">
                                Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total} records
                            </span>
                            <div className="flex gap-2">
                                <Button variant="outline" size="icon" className="h-8 w-8"
                                    disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="icon" className="h-8 w-8"
                                    disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Fetch Modal */}
            {showFetch && (
                <ProbeBulkImport
                    onClose={() => setShowFetch(false)}
                    onSuccess={() => { setShowFetch(false); load(); }}
                />
            )}

            {/* Error Detail Modal */}
            {selectedRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Mapping Error</h3>
                            <button onClick={() => setSelectedRecord(null)}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-900">
                                ✕
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">CIN</p>
                                <p className="font-mono font-bold text-sm text-gray-900">{selectedRecord.cin}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Error</p>
                                <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                                    <p className="text-sm text-red-700 font-medium break-words">{selectedRecord.mappingError}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Record ID</p>
                                <p className="font-mono text-xs text-gray-500">{selectedRecord.id}</p>
                            </div>
                        </div>
                        <Button onClick={() => setSelectedRecord(null)}
                            className="mt-6 w-full bg-gray-900 text-white hover:bg-gray-800 font-bold">
                            Close
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
