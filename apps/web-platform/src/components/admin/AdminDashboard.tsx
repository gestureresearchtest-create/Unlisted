"use client";

import React, { useState, useEffect } from "react";
import {
    Users, Building2, ShieldCheck, TrendingUp,
    CreditCard, AlertCircle, CheckCircle2, ChevronRight,
    Activity, Zap, Loader2, FileEdit, Database, Eye
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/apiClient";

interface DashboardStats {
    totalInvestors: number;
    investorBreakdown: { free: number; premium: number };
    totalCompanies: number;
    activeSubscriptions: number;
    subscriptionBreakdown: { active: number; gracePeriod: number; expired: number; cancelled: number };
    companyPipeline: {
        draft: number;
        ingested: number;
        pendingVerify: number;
        published: number;
        archived: number;
    };
}

interface AuditEntry {
    id: string;
    actor: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues: any;
    newValues: any;
    createdAt: string;
}

export function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentActivity, setRecentActivity] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            adminApi.getDashboardStats(),
            adminApi.listAuditLogs(8, 0),
        ])
            .then(([s, a]) => {
                setStats(s);
                setRecentActivity(a.entries);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-400">
                <Loader2 className="h-6 w-6 animate-spin" />
            </div>
        );
    }

    const kpis = [
        {
            label: "Total Published", icon: Building2, color: "bg-blue-500",
            value: String(stats?.companyPipeline?.published ?? 0),
            sub: "Live on platform",
        },
        {
            label: "Free Investors", icon: Users, color: "bg-amber-500",
            value: String(stats?.investorBreakdown?.free ?? 0),
            sub: "Registered free users",
        },
        {
            label: "Premium Investors", icon: TrendingUp, color: "bg-green-500",
            value: String(stats?.investorBreakdown?.premium ?? 0),
            sub: "Active paid subscribers",
        },
        {
            label: "Active Subs", icon: CreditCard, color: "bg-[#721B65]",
            value: String(stats?.activeSubscriptions ?? 0),
            sub: "Revenue generating",
        },
    ];

    const sub = stats?.subscriptionBreakdown;
    const subscriptionStats = [
        { status: "ACTIVE", count: sub?.active ?? 0, color: "bg-green-500" },
        { status: "GRACE PERIOD", count: sub?.gracePeriod ?? 0, color: "bg-amber-400" },
        { status: "EXPIRED", count: sub?.expired ?? 0, color: "bg-gray-300" },
        { status: "CANCELLED", count: sub?.cancelled ?? 0, color: "bg-red-400" },
    ];

    const pipeline = stats?.companyPipeline ?? { draft: 0, ingested: 0, pendingVerify: 0, published: 0, archived: 0 };

    const getActionColor = (action: string) => {
        if (action.includes('INVITE') || action.includes('CREATE')) return "text-green-600 bg-green-50";
        if (action.includes('SUSPEND') || action.includes('DELETE')) return "text-red-600 bg-red-50";
        if (action.includes('UPDATE') || action.includes('EDIT')) return "text-blue-600 bg-blue-50";
        if (action.includes('OVERRIDE') || action.includes('GRANT')) return "text-[#721B65] bg-[#721B6508]";
        if (action.includes('RESET')) return "text-amber-600 bg-amber-50";
        return "text-gray-600 bg-gray-50";
    };

    const timeAgo = (dateStr: string) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return "just now";
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    };

    return (
        <div className="space-y-6 max-w-7xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Console</h1>
                <p className="text-sm text-gray-500 mt-0.5">Platform health, users, and operational oversight.</p>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((k, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm transition-all hover:shadow-md">
                        <div className={`w-10 h-10 rounded-xl ${k.color} flex items-center justify-center mb-4 shadow-sm`}>
                            <k.icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{k.label}</div>
                        <div className="text-2xl font-black text-gray-900 mt-0.5">{k.value}</div>
                        <div className="text-xs text-gray-500 font-medium mt-1">{k.sub}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Recent Activity — from audit logs */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-900">Recent Activity</h3>
                        <Button variant="ghost" size="sm" className="text-[#721B65] font-bold gap-1 text-xs">View All <ChevronRight className="h-3.5 w-3.5" /></Button>
                    </div>
                    {recentActivity.length === 0 ? (
                        <div className="py-12 text-center text-sm text-gray-400 font-medium italic">No activity logs recorded yet.</div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {recentActivity.map((a) => (
                                <div key={a.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm ${a.action.includes('SUSPEND') || a.action.includes('DELETE') ? "bg-red-50 text-red-600" :
                                        a.action.includes('INVITE') || a.action.includes('CREATE') ? "bg-green-50 text-green-600" :
                                            "bg-blue-50 text-blue-600"
                                        }`}>
                                        {a.action.includes('SUSPEND') ? <AlertCircle className="h-4 w-4" /> :
                                            a.action.includes('INVITE') || a.action.includes('CREATE') ? <CheckCircle2 className="h-4 w-4" /> :
                                                <ShieldCheck className="h-4 w-4" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold text-gray-900">{a.actor}</div>
                                        <div className="text-xs text-gray-500 truncate">{a.action} → {a.entityType} {a.entityId?.slice(0, 8)}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                        <Badge className={`text-[9px] font-bold border-0 px-2 py-0.5 ${getActionColor(a.action)}`}>{a.action}</Badge>
                                        <span className="text-[10px] text-gray-400 font-medium">{timeAgo(a.createdAt)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    {/* Company Pipeline (NEW) */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden relative">
                        <div className="absolute right-[-10px] top-[-10px] opacity-[0.03] rotate-12">
                            <Building2 size={120} />
                        </div>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                            <Activity className="h-4 w-4 text-blue-500" /> Company Pipeline
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                                    <FileEdit className="h-4 w-4 text-gray-400" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-gray-600 text-[10px] uppercase">Drafts</span>
                                        <span className="text-sm font-black text-gray-900">{pipeline.draft}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                                        <div className="bg-gray-400 h-full" style={{ width: `${Math.min(100, (pipeline.draft / (stats?.totalCompanies || 1)) * 100)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                                    <Database className="h-4 w-4 text-blue-500" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-gray-600 text-[10px] uppercase">Ingested</span>
                                        <span className="text-sm font-black text-gray-900">{pipeline.ingested}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                                        <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (pipeline.ingested / (stats?.totalCompanies || 1)) * 100)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                                    <Eye className="h-4 w-4 text-amber-500" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-gray-600 text-[10px] uppercase">Pending Verify</span>
                                        <span className="text-sm font-black text-gray-900">{pipeline.pendingVerify}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                                        <div className="bg-amber-500 h-full" style={{ width: `${Math.min(100, (pipeline.pendingVerify / (stats?.totalCompanies || 1)) * 100)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                                    <ShieldCheck className="h-4 w-4 text-green-500" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-gray-600 text-[10px] uppercase">Published</span>
                                        <span className="text-sm font-black text-gray-900">{pipeline.published}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                                        <div className="bg-green-500 h-full" style={{ width: '100%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subscription States */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden relative">
                        <div className="absolute right-[-10px] top-[-10px] opacity-[0.03] rotate-12">
                            <CreditCard size={120} />
                        </div>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-[#721B65]" /> Subscription States
                        </div>
                        <div className="space-y-4">
                            {subscriptionStats.map((s, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div className={`w-2 h-2 rounded-full shrink-0 ${s.color}`}></div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">{s.status}</span>
                                            <span className="text-sm font-black text-gray-900">{s.count}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
