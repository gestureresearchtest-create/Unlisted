import React from "react";
import {
    Plus,
    Search,
    Filter,
    ExternalLink,
    Trash2,
    Edit2,
    Briefcase,
    Sparkles,
    RefreshCw,
    Clock,
    CheckCircle2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AdminNewsManager() {
    const newsItems = [
        { id: 1, title: "HDB Financial Services plans ₹10,000 Cr IPO", company: "HDB Financial", source: "Mint", status: "Published", date: "10m ago" },
        { id: 2, title: "Swiggy expands 10-minute delivery to 5 more cities", company: "Swiggy", source: "Entrackr", status: "Summarized", date: "1h ago" },
        { id: 3, title: "NSE quarterly profits jump 20% YoY", company: "NSE", source: "MoneyControl", status: "Pending AI", date: "3h ago" },
        { id: 4, title: "PhysicsWallah mulls internal funding round at $3B valuation", company: "Ref. PhysicsWallah", source: "The Morning Context", status: "Published", date: "Yesterday" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">News & Research Manager</h1>
                    <p className="text-sm text-gray-500 font-medium">Curate and AI-summarize intelligence for the investor publications feed.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2 font-bold text-gray-600 border-gray-200">
                        <RefreshCw className="h-4 w-4" /> Auto-fetch (12)
                    </Button>
                    <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-bold">
                        <Plus className="h-4 w-4" /> Add News Item
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* News Feed Management */}
                <div className="lg:col-span-3 space-y-4">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input placeholder="Search news by title or company..." className="pl-10 h-10 border-gray-200" />
                        </div>
                        <Button variant="outline" className="gap-2 h-10 border-gray-200 font-bold text-gray-600">
                            <Filter className="h-4 w-4" /> Status
                        </Button>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Publication</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Entity</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {newsItems.map((news) => (
                                    <tr key={news.id} className="hover:bg-gray-50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1 max-w-md">
                                                <div className="text-sm font-bold text-gray-900 group-hover:text-[#721B65] transition-colors">{news.title}</div>
                                                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase">
                                                    <span>{news.source}</span>
                                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                    <span>{news.date}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 text-[10px] font-bold uppercase">
                                                {news.company}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {news.status === "Published" ? (
                                                    <div className="flex items-center gap-1.5 text-green-600 font-bold text-[10px] uppercase">
                                                        <CheckCircle2 className="h-3.5 w-3.5" /> Published
                                                    </div>
                                                ) : news.status === "Summarized" ? (
                                                    <div className="flex items-center gap-1.5 text-blue-600 font-bold text-[10px] uppercase">
                                                        <Sparkles className="h-3.5 w-3.5" /> AI Ready
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 text-amber-600 font-bold text-[10px] uppercase">
                                                        <Clock className="h-3.5 w-3.5" /> Processing
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#721B65]">
                                                    <Sparkles className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#721B65]">
                                                    <Edit2 className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* AI Insight Engine Side Panel */}
                <div className="space-y-6">
                    <div className="bg-[#721B65] rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 text-white/80 font-bold text-[10px] uppercase tracking-wider mb-4">
                                <Sparkles className="h-4 w-4 text-amber-300" />
                                Curation Engine
                            </div>
                            <h3 className="text-lg font-bold mb-4 leading-tight">Generate daily research summary?</h3>
                            <p className="text-xs text-white/70 font-medium mb-6">
                                This will scan 48 sources for the last 24h and draft summaries for your approval.
                            </p>
                            <Button size="sm" className="w-full bg-white text-[#721B65] font-bold hover:bg-white/90">
                                Start AI Draft
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Knowledge Coverage</h3>
                        <div className="space-y-4">
                            {[
                                { label: "Fintech", val: 82, color: "bg-[#721B65]" },
                                { label: "SaaS", val: 45, color: "bg-blue-500" },
                                { label: "DeepTech", val: 12, color: "bg-amber-500" },
                            ].map(item => (
                                <div key={item.label} className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-bold uppercase text-gray-500">
                                        <span>{item.label}</span>
                                        <span>{item.val} items</span>
                                    </div>
                                    <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${item.color}`} style={{ width: `${item.val}%` }}></div>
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
