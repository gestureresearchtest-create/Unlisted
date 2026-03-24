"use client";

import React, { useState, useEffect } from "react";
import { Search, Filter, Plus, Building2, Globe, ArrowRight, Eye, Edit3, FileUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { companyApi } from "@/lib/apiClient";
import { OpsNewsManager } from "@/components/ops/OpsNewsManager";
import { CommonBulkImport } from "@/components/common/CommonBulkImport";

interface Props {
    onEdit: (id: string) => void;
    onCreate: () => void;
}

export function OpsCompanyManager({ onEdit, onCreate }: Props) {
    const [companies, setCompanies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [showBulk, setShowBulk] = useState(false);

    const load = React.useCallback(async () => {
        setLoading(true);
        try {
            const res = await companyApi.listAll(search || undefined, filter !== "ALL" ? filter : undefined);
            setCompanies(res.companies || []);
        } catch (err) {
            console.error("Failed to load companies", err);
        } finally {
            setLoading(false);
        }
    }, [search, filter]);

    useEffect(() => { load(); }, [load]);

    const statuses = ["ALL", "INGESTED", "DRAFT", "PENDING_VERIFY", "PUBLISHED", "REJECTED", "ARCHIVED"];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Company Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">View and manage all company profiles in the system.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setShowBulk(true)} className="border-gray-200 text-gray-700 gap-2 font-semibold h-10 px-6">
                        <FileUp className="h-4 w-4" /> Bulk Ingestion
                    </Button>
                    <Button onClick={onCreate} className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-semibold h-10 px-6">
                        <Plus className="h-4 w-4" /> Create Company
                    </Button>
                </div>
            </div>

            {showBulk && <CommonBulkImport onClose={() => setShowBulk(false)} onSuccess={() => { setShowBulk(false); load(); }} />}

            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && load()}
                        placeholder="Search by company name or CIN..."
                        className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]"
                    />
                </div>
                <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto max-w-full">
                    {statuses.map((stat) => (
                        <button
                            key={stat}
                            onClick={() => setFilter(stat)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${filter === stat ? "bg-white text-[#721B65] shadow-sm" : "text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            {stat.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Company</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">CIN</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            Array(5).fill(0).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td colSpan={4} className="px-6 py-4 h-16 bg-gray-50/20"></td>
                                </tr>
                            ))
                        ) : companies.length > 0 ? (
                            companies.map((company: any) => (
                                <tr key={company.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-[#721B6508] border border-[#721B6510] flex items-center justify-center">
                                                <Building2 className="h-5 w-5 text-[#721B65]" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-gray-900 leading-none">{company.name}</div>
                                                <div className="text-[10px] text-gray-400 font-medium mt-1">{company.sector || "Sector Not Defined"}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-mono text-gray-500">{company.cin || "N/A"}</td>
                                    <td className="px-6 py-4">
                                        <Badge variant="outline" className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${company.status === "PUBLISHED"
                                            ? "bg-green-50 text-green-700 border-green-200"
                                            : "bg-amber-50 text-amber-700 border-amber-200"
                                            }`}>
                                            {company.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(company.id)}
                                            className="text-[#721B65] hover:bg-[#721B6510] gap-2 font-bold text-xs"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" /> Edit Data
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-400 text-sm">
                                    {search ? "No companies match your search" : "No companies added yet"}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
