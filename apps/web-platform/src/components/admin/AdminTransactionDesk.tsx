import React from "react";
import {
    ArrowRightLeft,
    Search,
    Filter,
    MoreVertical,
    CheckCircle2,
    XCircle,
    MessageSquare,
    TrendingUp,
    CreditCard,
    UserCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AdminTransactionDesk() {
    const interests = [
        { id: 1, company: "HDB Financial", user: "Rahul Sharma", side: "BUY", value: "₹50,00,000", status: "New", date: "Today, 10:45 AM" },
        { id: 2, company: "NSE", user: "Investment Corp", side: "SELL", value: "₹2,50,00,000", status: "Negotiating", date: "Today, 09:12 AM" },
        { id: 3, company: "Swiggy", user: "Ananya Iyer", side: "BUY", value: "₹20,00,000", status: "Contacted", date: "Yesterday" },
        { id: 4, company: "Reliance Retail", user: "Vikram Malhotra", side: "BUY", value: "₹75,00,000", status: "KYC Pending", date: "Feb 18, 2026" },
        { id: 5, company: "Oyo Rooms", user: "Siddharth Jain", side: "SELL", value: "₹15,00,000", status: "Closed", date: "Feb 15, 2026" },
    ];

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "New": return <Badge className="bg-blue-100 text-blue-700 border-0 font-bold uppercase text-[10px]">New</Badge>;
            case "Negotiating": return <Badge className="bg-purple-100 text-purple-700 border-0 font-bold uppercase text-[10px]">Negotiating</Badge>;
            case "Contacted": return <Badge className="bg-amber-100 text-amber-700 border-0 font-bold uppercase text-[10px]">Contacted</Badge>;
            case "Closed": return <Badge className="bg-green-100 text-green-700 border-0 font-bold uppercase text-[10px]">Closed</Badge>;
            default: return <Badge className="bg-gray-100 text-gray-700 border-0 font-bold uppercase text-[10px]">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Transaction Desk</h1>
                    <p className="text-sm text-gray-500 font-medium">Manage buy/sell interests and execute trade orders.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2 font-bold text-gray-600 border-gray-200">
                        <TrendingUp className="h-4 w-4" /> Market Data
                    </Button>
                    <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-bold">
                        <CreditCard className="h-4 w-4" /> New Order
                    </Button>
                </div>
            </div>

            {/* Desk Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Interest Volume</div>
                    <div className="text-2xl font-bold text-gray-900">₹42.8 Cr</div>
                    <div className="text-xs font-bold text-green-600 mt-1">↑ 18.5% this week</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Avg. Ticket Size</div>
                    <div className="text-2xl font-bold text-gray-900">₹32.4 L</div>
                    <div className="text-xs font-bold text-blue-600 mt-1">Focused on Mid-Market</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Conversion Rate</div>
                    <div className="text-2xl font-bold text-gray-900">14.2%</div>
                    <div className="text-xs font-bold text-amber-600 mt-1">Target: 20% by Q1</div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input placeholder="Search interests by company or user..." className="pl-10 h-10 border-gray-200 bg-white" />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        <Button variant="outline" className="gap-2 h-10 border-gray-200 font-bold text-gray-600">
                            <Filter className="h-4 w-4" /> View
                        </Button>
                        <Button variant="outline" className="gap-2 h-10 border-gray-200 font-bold text-[#721B65]">
                            Active Only
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white border-b border-gray-200">
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Asset</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Investor</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Side</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Ticket Size</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Status</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {interests.map((trade) => (
                                <tr key={trade.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-gray-900 text-sm">{trade.company}</div>
                                        <div className="text-[10px] text-gray-400 font-bold uppercase">{trade.date}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                                            {trade.user}
                                            <UserCheck className="h-3 w-3 text-blue-500" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold ${trade.side === "BUY" ? "text-green-600" : "text-red-600"}`}>
                                            {trade.side}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-gray-900">{trade.value}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(trade.status)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="sm" className="h-8 text-[#721B65] font-bold uppercase text-[10px] hover:bg-[#721B6510]">
                                                Track
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
