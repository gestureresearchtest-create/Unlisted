"use client";

import React, { useEffect, useState } from "react";
import {
    Building2, FileEdit, CheckCircle2, Clock, Activity,
    BarChart3, Layout, ChevronRight
} from "lucide-react";
import { adminApi, companyApi } from "@/lib/apiClient";

export function OpsDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [recentCompanies, setRecentCompanies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [dashStats, companyList] = await Promise.all([
                    adminApi.getDashboardStats(),
                    companyApi.listAll()
                ]);
                setStats(dashStats);
                // Take top 5 recently updated for "Recently edited companies"
                const sorted = (companyList.companies || []).sort((a: any, b: any) =>
                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
                ).slice(0, 5);
                setRecentCompanies(sorted);
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const kpis = [
        { label: "Total Asset Base", value: stats?.totalCompanies || 0, icon: Building2, color: "text-[#721B65]", bg: "bg-[#721B6508]" },
        { label: "Draft Companies", value: stats?.companyPipeline?.draft || 0, icon: FileEdit, color: "text-amber-600", bg: "bg-amber-50" },
        { label: "Published Live", value: stats?.companyPipeline?.published || 0, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
        { label: "System Status", value: "Active", icon: Activity, color: "text-blue-600", bg: "bg-blue-50" },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Ops Dashboard</h1>
                <p className="text-sm text-gray-500 mt-1">Operational overview of company workflow and platform health.</p>
            </div>

            {/* KPI Stats Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpis.map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 rounded-2xl ${s.bg} ${s.color} flex items-center justify-center mb-4`}>
                            <s.icon className="h-6 w-6" />
                        </div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">{s.label}</div>
                        <div className="text-3xl font-black text-gray-900 mt-2">{loading ? "..." : s.value}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recently Edited Companies */}
                <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-[#721B65]" /> Recently Edited Companies
                        </h3>
                    </div>
                    <div className="space-y-3">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-2xl" />)
                        ) : recentCompanies.length > 0 ? (
                            recentCompanies.map(c => (
                                <div key={c.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-transparent hover:border-[#721B6520] hover:bg-white transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-[#721B65] font-bold text-xs shadow-sm">
                                            {c.name?.[0]}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-gray-900">{c.name}</div>
                                            <div className="text-[10px] text-gray-400 font-medium">Updated {new Date(c.updatedAt).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.status === 'PUBLISHED' ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'
                                            }`}>
                                            {c.status}
                                        </span>
                                        <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-[#721B65] transition-colors" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 text-gray-400 text-sm italic">No recent edits found</div>
                        )}
                    </div>
                </div>

                {/* Job Status / System Load */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                        <Activity className="h-4 w-4 text-[#721B65]" /> Job Status
                    </h3>
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase mb-2">
                                <span>Data Freshness</span>
                                <span className="text-[#721B65]">High</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                                <div className="h-full bg-[#721B65] rounded-full" style={{ width: '92%' }} />
                            </div>
                        </div>
                        <div className="pt-4 border-t border-gray-50">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Active Pipeline Nodes</div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-gray-600">Scraper Cluster A</span>
                                    <span className="flex items-center gap-1.5 text-green-500 font-bold"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Online</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-gray-600">Verification Engine</span>
                                    <span className="flex items-center gap-1.5 text-green-500 font-bold"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Healthy</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-8 p-6 bg-[#721B6508] rounded-3xl border border-[#721B6510]">
                            <div className="text-[10px] font-bold text-[#721B65] uppercase tracking-widest mb-1">Operational Mode</div>
                            <div className="text-lg font-black text-[#721B65]">Manual (MVP)</div>
                            <p className="text-[10px] text-[#721B65/60] mt-1 leading-relaxed">Direct entry & document upload enabled for Ops operatives.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
