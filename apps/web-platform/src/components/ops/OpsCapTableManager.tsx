import React, { useState } from "react";
import {
    PieChart,
    Users,
    Briefcase,
    ArrowUpRight,
    History,
    UserPlus,
    Search,
    ChevronDown,
    Info,
    MoreHorizontal,
    ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function OpsCapTableManager() {
    const [selectedCompany, setSelectedCompany] = useState("Swiggy");

    const capTable = [
        { holder: "Promoters & Founders", type: "Equity", shares: "4,50,00,000", percentage: 42.5, status: "Vested" },
        { holder: "SoftBank Vision Fund", type: "Series J", shares: "2,20,00,000", percentage: 20.8, status: "Vested" },
        { holder: "Accel Partners", type: "Series H", shares: "1,50,00,000", percentage: 14.2, status: "Vested" },
        { holder: "ESOP Pool (Unallocated)", type: "ESOP", shares: "80,00,000", percentage: 7.5, status: "Reserve" },
        { holder: "Management & Employees", type: "ESOP", shares: "50,00,000", percentage: 4.7, status: "Part-Vested" },
        { holder: "Public & Others", type: "Equity", shares: "1,10,00,000", percentage: 10.3, status: "Vested" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Cap-Table & ESOP Desk</h1>
                    <p className="text-sm text-slate-500 font-medium">Manage equity structures and ownership records for unlisted assets.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Button variant="outline" className="h-10 px-4 gap-2 font-bold border-slate-200 text-slate-700">
                            {selectedCompany} <ChevronDown className="h-4 w-4 text-slate-400" />
                        </Button>
                    </div>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 px-6 gap-2">
                        <UserPlus className="h-4 w-4" /> Add Shareholder
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Ownership Summary */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <PieChart className="h-4 w-4 text-blue-500" />
                                Ownership Distribution
                            </h3>
                            <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50 font-bold uppercase text-[10px]">FULLY DILUTED</Badge>
                        </div>
                        <div className="p-0 overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/20">
                                        <th className="px-6 py-4">Shareholder</th>
                                        <th className="px-6 py-4">Type</th>
                                        <th className="px-6 py-4">Total Shares</th>
                                        <th className="px-6 py-4 text-right">% Holding</th>
                                        <th className="px-6 py-4"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {capTable.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 text-sm font-bold text-slate-900">{row.holder}</td>
                                            <td className="px-6 py-4">
                                                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-0 text-[10px] font-bold uppercase">
                                                    {row.type}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-600">{row.shares}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="text-sm font-black text-slate-900">{row.percentage}%</span>
                                                    <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-blue-500" style={{ width: `${row.percentage * 2}%` }}></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <History className="h-4 w-4 text-blue-500" />
                                Equity Audit Log
                            </h3>
                        </div>
                        <div className="space-y-4">
                            {[
                                { event: "Share Transfer", desc: "1,20,000 Equity Transferred (Founder → Emp)", date: "2d ago", auth: "Ops-01" },
                                { event: "Pool Expansion", desc: "ESOP Pool increased by 20,00,000 shares", date: "1w ago", auth: "Admin-Rahul" },
                                { event: "New Entry", desc: "Added Accel Partners (Series H) allocation", date: "2w ago", auth: "Ops-02" },
                            ].map((log, idx) => (
                                <div key={idx} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                                        <ArrowUpRight className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-0.5">
                                            <span className="text-xs font-bold text-slate-900">{log.event}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">{log.date}</span>
                                        </div>
                                        <div className="text-[11px] text-slate-500 font-medium">{log.desc}</div>
                                    </div>
                                    <div className="text-right">
                                        <Badge variant="outline" className="text-[9px] font-bold uppercase">{log.auth}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Side Panel Stats */}
                <div className="space-y-6">
                    <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
                        <div className="relative z-10">
                            <h4 className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-4">ESOP Pool Health</h4>
                            <div className="text-3xl font-black mb-2">82.4%</div>
                            <p className="text-xs text-blue-100/70 font-medium mb-6">Of the total ESOP pool has been allocated to 124 employees.</p>
                            <Progress value={82.4} className="h-2 bg-blue-900/30 mb-6" />
                            <Button variant="outline" className="w-full bg-white/10 border-white/20 hover:bg-white/20 text-white font-bold h-9">
                                View Allocation Map
                            </Button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Promoter Integrity</h4>
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent flex items-center justify-center font-black text-slate-900 text-xs">
                                    42%
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-slate-900">Skin in the Game</div>
                                    <div className="text-[10px] text-slate-500 font-medium">Founders holding %</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full border-4 border-green-500 flex items-center justify-center text-green-500">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-slate-900">Lock-in Period</div>
                                    <div className="text-[10px] text-slate-500 font-medium">Valid until Oct 2026</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6">
                        <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-2">
                            <Info className="h-4 w-4" />
                            Action Required
                        </div>
                        <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                            2 pending share transfer requests from high-net-worth individuals require L3 verification.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
