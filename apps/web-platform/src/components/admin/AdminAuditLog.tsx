"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Download, Lock, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/apiClient";

interface AuditEntry {
    id: string;
    actor: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues: any;
    newValues: any;
    ipAddress: string;
    createdAt: string;
}

const ACTION_COLORS: Record<string, string> = {
    "USER_INVITE": "text-green-600 bg-green-50 border-green-100",
    "USER_ROLE_UPDATE": "text-blue-600 bg-blue-50 border-blue-100",
    "USER_STATUS_UPDATE": "text-amber-600 bg-amber-50 border-amber-100",
    "PASSWORD_RESET": "text-amber-600 bg-amber-50 border-amber-100",
    "INVESTOR_SUSPEND": "text-red-600 bg-red-50 border-red-100",
    "SUBSCRIPTION_OVERRIDE": "text-[#721B65] bg-[#721B6508] border-[#721B6520]",
    "PLAN_EDIT": "text-indigo-600 bg-indigo-50 border-indigo-100",
    "COMPANY_CREATE": "text-green-600 bg-green-50 border-green-100",
    "COMPANY_ARCHIVE": "text-red-600 bg-red-50 border-red-100",
    "COMPANY_RESTORE": "text-green-600 bg-green-50 border-green-100",
};

export function AdminAuditLog() {
    const [entries, setEntries] = useState<AuditEntry[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<"ALL" | "admin" | "ops">("ALL");

    const loadLogs = useCallback(() => {
        setLoading(true);
        adminApi.listAuditLogs(50, 0)
            .then(d => {
                setEntries(d.entries);
                setTotal(d.total);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { loadLogs(); }, [loadLogs]);

    const filtered = entries.filter(e => {
        const matchSearch = !search ||
            e.action.toLowerCase().includes(search.toLowerCase()) ||
            e.actor.toLowerCase().includes(search.toLowerCase()) ||
            e.entityType.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === "ALL" || e.actorRole === roleFilter;
        return matchSearch && matchRole;
    });

    const formatValues = (old: any, newV: any): [string, string] => {
        const oldStr = old ? Object.entries(old).map(([k, v]) => `${k}: ${v}`).join(', ') : '—';
        const newStr = newV ? Object.entries(newV).map(([k, v]) => `${k}: ${v}`).join(', ') : '—';
        return [oldStr, newStr];
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Lock className="h-5 w-5 text-[#721B65]" /> Audit Log
                    </h1>
                    <p className="text-sm text-gray-500 mt-0.5">Append-only immutable record of all platform actions. {total} total entries.</p>
                </div>
                <Button variant="outline" className="border-gray-200 gap-2 font-semibold h-10 text-gray-600 hover:border-[#721B65] hover:text-[#721B65]">
                    <Download className="h-4 w-4" /> Export CSV
                </Button>
            </div>

            {/* Filters */}
            <div className="flex gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by actor, action, or entity..."
                        className="pl-10 h-10 bg-gray-50 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                </div>
                <div className="flex gap-1.5 p-1 bg-gray-100 rounded-xl">
                    {(["ALL", "admin", "ops"] as const).map(r => (
                        <button key={r} onClick={() => setRoleFilter(r)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${roleFilter === r ? "bg-white text-[#721B65] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                            {r.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            {/* Immutability Notice */}
            <div className="bg-[#721B6508] border border-[#721B6520] rounded-xl px-4 py-3 flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#721B65] shrink-0" />
                <p className="text-xs text-[#721B65] font-bold">INSERT only. No UPDATE or DELETE is permitted on audit_logs.</p>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-40 text-gray-400">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50">
                                {["Timestamp", "Actor", "Action", "Entity", "Before → After", "IP"].map(h => (
                                    <th key={h} className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.map(e => {
                                const [oldStr, newStr] = formatValues(e.oldValues, e.newValues);
                                return (
                                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-4 text-[11px] font-mono text-gray-400 whitespace-nowrap">
                                            {new Date(e.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="text-sm font-semibold text-gray-900">{e.actor}</div>
                                            <Badge className={`text-[8px] font-bold border-0 mt-0.5 ${e.actorRole === "admin" ? "bg-[#721B6510] text-[#721B65]" : "bg-gray-100 text-gray-500"}`}>
                                                {e.actorRole.toUpperCase()}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge variant="outline" className={`text-[9px] font-bold font-mono ${ACTION_COLORS[e.action] ?? "text-gray-600 bg-gray-50 border-gray-100"}`}>
                                                {e.action}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="text-xs text-gray-500 font-medium">{e.entityType}</div>
                                            <div className="text-[10px] text-gray-400 font-mono">{e.entityId?.slice(0, 8)}...</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5 text-[11px] font-mono max-w-[200px]">
                                                <span className="text-gray-400 truncate">{oldStr}</span>
                                                <span className="text-gray-300 shrink-0">→</span>
                                                <span className="text-[#721B65] font-bold truncate">{newStr}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-[11px] font-mono text-gray-400">{e.ipAddress || '—'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filtered.length === 0 && (
                        <div className="py-12 text-center text-sm text-gray-400 font-medium">No matching audit entries</div>
                    )}
                </div>
            )}
        </div>
    );
}
