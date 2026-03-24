"use client";

import React, { useState } from "react";
import {
    Users, ArrowRightLeft, CheckCircle2, XCircle, AlertTriangle,
    Search, Filter, ChevronRight, MessageSquare, Handshake,
    TrendingUp, TrendingDown, Clock, ShieldCheck, MoreHorizontal,
    ExternalLink
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LeadType = "BUY" | "SELL";
type LeadStatus = "PENDING" | "MODERATED" | "MATCHED" | "CONVERTED" | "FLAGGED";

interface Lead {
    id: string;
    investor: string;
    investor_tier: "PRO" | "BASIC" | "ENTERPRISE";
    company: string;
    type: LeadType;
    quantity: string;
    price: string;
    total_value: string;
    status: LeadStatus;
    submitted_at: string;
    notes?: string;
}

const mockLeads: Lead[] = [
    { id: "L-101", investor: "Aravind K.", investor_tier: "PRO", company: "Swiggy Limited", type: "BUY", quantity: "500", price: "₹340", total_value: "₹1.7L", status: "PENDING", submitted_at: "10 mins ago" },
    { id: "L-102", investor: "Meera Shah", investor_tier: "ENTERPRISE", company: "Ola Electric", type: "SELL", quantity: "1200", price: "₹115", total_value: "₹1.38L", status: "PENDING", submitted_at: "45 mins ago" },
    { id: "L-103", investor: "Rahul V.", investor_tier: "PRO", company: "Swiggy Limited", type: "SELL", quantity: "450", price: "₹335", total_value: "₹1.5L", status: "PENDING", submitted_at: "1 hour ago", notes: "Potential match with L-101" },
    { id: "L-104", investor: "Sanjay Gupta", investor_tier: "BASIC", company: "Byju's", type: "BUY", quantity: "2000", price: "₹45", total_value: "₹90k", status: "FLAGGED", submitted_at: "Yesterday" },
    { id: "L-105", investor: "Tech Fund LP", investor_tier: "ENTERPRISE", company: "Zepto", type: "BUY", quantity: "15,000", price: "₹185", total_value: "₹27.7L", status: "MODERATED", submitted_at: "2 hours ago" },
];

export function OpsLeadManager() {
    const [view, setView] = useState<"all" | "buy" | "sell" | "matches">("all");
    const [search, setSearch] = useState("");
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

    const filteredLeads = mockLeads.filter(l => {
        if (view === "buy" && l.type !== "BUY") return false;
        if (view === "sell" && l.type !== "SELL") return false;
        if (search && !l.company.toLowerCase().includes(search.toLowerCase()) && !l.investor.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const statusBadge = (s: LeadStatus) => {
        const map: Record<LeadStatus, string> = {
            PENDING: "bg-amber-50 text-amber-600 border-amber-100",
            MODERATED: "bg-blue-50 text-blue-600 border-blue-100",
            MATCHED: "bg-purple-50 text-purple-600 border-purple-100",
            CONVERTED: "bg-green-50 text-green-600 border-green-100",
            FLAGGED: "bg-red-50 text-red-600 border-red-100",
        };
        return map[s];
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Deal & Lead Moderation</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Moderate investor buy/sell interests and facilitate deal matching.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="bg-white px-3 py-1 font-bold text-[#721B65] border-[#721B6520]">
                        12 Pending Interests
                    </Badge>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: "New Leads", value: "24", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
                    { label: "Daily Matches", value: "8", icon: Handshake, color: "text-purple-600", bg: "bg-purple-50" },
                    { label: "Active Deals", value: "142", icon: ArrowRightLeft, color: "text-blue-600", bg: "bg-blue-50" },
                    { label: "Deal Volume", value: "₹4.2 Cr", icon: TrendingUp, color: "text-[#721B65]", bg: "bg-[#721B6508]" },
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div className={`p-2 rounded-xl ${s.bg} ${s.color}`}>
                                <s.icon className="h-4 w-4" />
                            </div>
                            <span className="text-xs font-bold text-green-500 flex items-center gap-0.5">
                                +12% <TrendingUp className="h-3 w-3" />
                            </span>
                        </div>
                        <div className="mt-3">
                            <div className="text-lg font-black text-gray-900">{s.value}</div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">{s.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
                    {[
                        { id: "all", label: "All Leads" },
                        { id: "buy", label: "Buy Interests" },
                        { id: "sell", label: "Sell Interests" },
                        { id: "matches", label: "Potential Matches" },
                    ].map(t => (
                        <button key={t.id} onClick={() => setView(t.id as any)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${view === t.id ? "bg-white text-[#721B65] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                            {t.label}
                        </button>
                    ))}
                </div>
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search company or investor…"
                        className="pl-10 h-10 border-gray-200 bg-white"
                    />
                </div>
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Leads Queue */}
                <div className="lg:col-span-8 space-y-3">
                    {filteredLeads.map((lead) => (
                        <div key={lead.id}
                            onClick={() => setSelectedLead(lead)}
                            className={`bg-white rounded-2xl border transition-all cursor-pointer p-5 hover:shadow-md ${selectedLead?.id === lead.id ? "border-[#721B65] ring-1 ring-[#721B6520]" : "border-gray-200 hover:border-gray-300"}`}>
                            <div className="flex items-start justify-between">
                                <div className="flex gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${lead.type === "BUY" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                                        {lead.type === "BUY" ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-base font-bold text-gray-900 truncate">{lead.company}</span>
                                            <Badge variant="outline" className={`text-[10px] font-bold ${statusBadge(lead.status)}`}>{lead.status}</Badge>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                                            <span className="text-xs text-gray-500 font-medium flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {lead.investor} <Badge className="text-[9px] bg-slate-100 text-slate-600 border-none px-1.5 h-4 font-bold">{lead.investor_tier}</Badge></span>
                                            <span className="text-xs text-gray-400 font-medium whitespace-nowrap"><Clock className="h-3.5 w-3.5 inline mr-1" /> {lead.submitted_at}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="text-lg font-black text-[#721B65]">{lead.total_value}</div>
                                    <div className="text-[10px] text-gray-400 font-bold uppercase">{lead.quantity} shares @ {lead.price}</div>
                                </div>
                            </div>
                            {lead.notes && (
                                <div className="mt-3 bg-purple-50 rounded-xl p-2 flex items-center gap-2">
                                    <Handshake className="h-3.5 w-3.5 text-purple-600" />
                                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">{lead.notes}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Moderation Panel */}
                <div className="lg:col-span-4">
                    {selectedLead ? (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden sticky top-6">
                            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Lead Details: {selectedLead.id}</span>
                                <Button variant="ghost" size="icon" onClick={() => setSelectedLead(null)} className="h-7 w-7"><XCircle className="h-4 w-4 text-gray-400" /></Button>
                            </div>
                            <div className="p-5 space-y-6">
                                {/* Lead Info */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Investor PII</div>
                                        <Button variant="ghost" size="sm" className="h-6 text-[10px] font-bold text-blue-600 gap-1 px-1.5"><ExternalLink className="h-3 w-3" /> View KYC</Button>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-xs text-gray-500">Full Name</span>
                                            <span className="text-xs font-bold text-gray-900">{selectedLead.investor}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-gray-500">Client Tier</span>
                                            <Badge className="bg-[#721B6510] text-[#721B65] border-none text-[9px] font-bold h-4">{selectedLead.investor_tier}</Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-gray-500">Contact</span>
                                            <span className="text-xs font-mono text-gray-400">aravind.k@example.com</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-3">
                                    <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">Moderator Actions</div>
                                    <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-bold gap-2">
                                        <CheckCircle2 className="h-4 w-4" /> Approve & List
                                    </Button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button variant="outline" className="border-gray-200 h-10 text-xs font-bold gap-2 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200">
                                            <Handshake className="h-4 w-4" /> Find Match
                                        </Button>
                                        <Button variant="outline" className="border-gray-200 h-10 text-xs font-bold gap-2 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200">
                                            <MessageSquare className="h-4 w-4" /> Contact
                                        </Button>
                                    </div>
                                    <Button variant="ghost" className="w-full h-10 text-red-500 hover:bg-red-50 hover:text-red-600 font-bold gap-2">
                                        <AlertTriangle className="h-4 w-4" /> Flag as Suspicious
                                    </Button>
                                </div>

                                {/* Audit Trail */}
                                <div className="pt-4 border-t border-gray-100">
                                    <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-3">Moderation Log</div>
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <Clock className="h-3 w-3 text-gray-300 mt-1" />
                                            <div>
                                                <div className="text-[11px] font-bold text-gray-700">Lead Submitted</div>
                                                <div className="text-[10px] text-gray-400">Aravind K. • 10:24 AM Today</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <ShieldCheck className="h-3 w-3 text-green-500 mt-1" />
                                            <div>
                                                <div className="text-[11px] font-bold text-gray-700">KYC Verified</div>
                                                <div className="text-[10px] text-gray-400">System • 10:25 AM Today</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 h-[400px] flex flex-col items-center justify-center p-8 text-center space-y-3">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-300">
                                <Users className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-900">Select a lead</h3>
                                <p className="text-xs text-gray-400 max-w-[180px] mx-auto mt-1">Choose an investor interest to view PII, moderate, or facilitate a matching deal.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
