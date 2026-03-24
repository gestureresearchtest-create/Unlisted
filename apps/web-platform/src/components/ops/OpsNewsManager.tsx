"use client";

import React, { useEffect, useState } from "react";
import {
    Plus, Search, RefreshCw, ExternalLink, Trash2, Edit2,
    Newspaper, Sparkles, CheckCircle2, Clock, Eye, X, Building2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { companyApi } from "@/lib/apiClient";

type ContentStatus = "Published" | "Draft";
type ContentType = "News" | "Research" | "Company Update" | "Alert";

interface ContentItem {
    id: string;
    title: string;
    company: { name: string; id: string } | string;
    type: ContentType;
    sourceUrl?: string;
    summary: string;
    status: ContentStatus;
    visibility: "ALL" | "PREMIUM" | "FREE";
    createdAt: string;
    isPublished: boolean;
}

const statusConfig: Record<ContentStatus, { cls: string; icon: React.ReactNode }> = {
    "Published": { cls: "text-green-600 bg-green-50 border-green-100", icon: <CheckCircle2 className="h-3 w-3" /> },
    "Draft": { cls: "text-gray-500 bg-gray-50 border-gray-100", icon: <Edit2 className="h-3 w-3" /> },
};

const typeColor: Record<ContentType, string> = {
    "News": "text-[#721B65] bg-[#721B6508] border-[#721B6520]",
    "Research": "text-indigo-600 bg-indigo-50 border-indigo-100",
    "Company Update": "text-blue-600 bg-blue-50 border-blue-100",
    "Alert": "text-red-600 bg-red-50 border-red-100",
};

export function OpsNewsManager() {
    const [items, setItems] = useState<ContentItem[]>([]);
    const [companies, setCompanies] = useState<{ id: string, name: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<ContentStatus | "All">("All");
    const [showAdd, setShowAdd] = useState(false);
    const [selected, setSelected] = useState<ContentItem | null>(null);
    const [newTitle, setNewTitle] = useState("");
    const [newSummary, setNewSummary] = useState("");
    const [selectedCompanyId, setSelectedCompanyId] = useState("");
    const [newSource, setNewSource] = useState("");
    const [newVisibility, setNewVisibility] = useState<"ALL" | "PREMIUM" | "FREE">("ALL");
    const [newType, setNewType] = useState<ContentType>("News");

    useEffect(() => {
        async function load() {
            try {
                const [updateRes, companyRes] = await Promise.all([
                    companyApi.listAllUpdates(),
                    companyApi.listAll()
                ]);
                setItems(updateRes.updates.map((u: any) => ({
                    ...u,
                    status: u.isPublished ? "Published" : "Draft",
                    visibility: u.visibility || "ALL"
                })));
                setCompanies(companyRes.companies);
            } catch (err) {
                console.error("Failed to load content", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const filtered = items.filter(it => {
        const q = search.toLowerCase();
        const companyName = typeof it.company === 'string' ? it.company : it.company?.name || "";
        const match = it.title.toLowerCase().includes(q) || companyName.toLowerCase().includes(q);
        const fmatch = filter === "All" || it.status === filter;
        return match && fmatch;
    });

    const publish = async (id: string) => {
        try {
            await companyApi.publishUpdate(id);
            setItems(prev => prev.map(it => it.id === id ? { ...it, status: "Published", isPublished: true } : it));
            if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: "Published", isPublished: true } : null);
        } catch (err) {
            console.error("Publish failed", err);
        }
    };

    const addItem = async () => {
        if (!newTitle.trim() || !selectedCompanyId) return;
        try {
            const { update } = await companyApi.createUpdate(selectedCompanyId, {
                title: newTitle,
                summary: newSummary,
                type: newType,
                sourceUrl: newSource,
                visibility: newVisibility,
            });
            const comp = companies.find(c => c.id === selectedCompanyId);
            const newItem: ContentItem = {
                ...update,
                company: { name: comp?.name || "Unknown", id: selectedCompanyId },
                status: "Draft",
                visibility: newVisibility
            };
            setItems(prev => [newItem, ...prev]);
            setShowAdd(false);
            resetForm();
        } catch (err) {
            console.error("Failed to add update", err);
        }
    };

    const resetForm = () => {
        setNewTitle(""); setNewSummary(""); setSelectedCompanyId(""); setNewSource("");
    };

    const counts = {
        total: items.length,
        published: items.filter(i => i.isPublished).length,
        draft: items.filter(i => !i.isPublished).length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Newspaper className="h-5 w-5 text-[#721B65]" /> News & Content Publisher
                    </h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Curate news, company updates, and research that appears on the investor feed. All content is Ops-controlled.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => window.location.reload()} className="gap-2 font-semibold text-gray-600 border-gray-200 h-10 hover:border-[#721B65] hover:text-[#721B65]">
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </Button>
                    <Button onClick={() => setShowAdd(true)} className="bg-[#721B65] hover:bg-[#5a1550] text-white gap-2 font-semibold h-10">
                        <Plus className="h-4 w-4" /> Add Content
                    </Button>
                </div>
            </div>

            {/* Stat chips */}
            <div className="flex gap-3">
                {[
                    { label: "Total", value: counts.total, color: "text-gray-700 bg-white border-gray-200" },
                    { label: "Published", value: counts.published, color: "text-green-700 bg-green-50 border-green-100" },
                    { label: "Draft", value: counts.draft, color: "text-gray-500 bg-gray-50 border-gray-100" },
                ].map(s => (
                    <div key={s.label} className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold ${s.color}`}>
                        <span className="text-lg font-black">{s.value}</span> {s.label}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: feed list */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Search + filter */}
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search by title or company..."
                                className="pl-10 h-10 bg-gray-50 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                        </div>
                        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
                            {(["All", "Published", "Draft"] as const).map(f => (
                                <button key={f} onClick={() => setFilter(f)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f ? "bg-white text-[#721B65] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cards */}
                    <div className="space-y-3">
                        {loading ? (
                            <div className="text-center py-20 text-gray-400 text-sm">Loading content stream...</div>
                        ) : filtered.length === 0 ? (
                            <div className="text-center py-20 text-gray-400 text-sm">No content found.</div>
                        ) : filtered.map(item => {
                            const sc = statusConfig[item.status];
                            const companyName = typeof item.company === 'string' ? item.company : item.company?.name || "Unlinked";
                            return (
                                <div key={item.id}
                                    className={`bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow cursor-pointer ${selected?.id === item.id ? "ring-1 ring-[#721B65]" : ""}`}
                                    onClick={() => setSelected(item)}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                                <Badge variant="outline" className={`text-[9px] font-bold ${typeColor[item.type]}`}>{item.type.toUpperCase()}</Badge>
                                                <Badge variant="outline" className={`text-[9px] font-bold flex items-center gap-1 ${sc.cls}`}>{sc.icon}{item.status}</Badge>
                                                <Badge variant="outline" className={`text-[9px] font-bold ${item.visibility === "PREMIUM" ? "text-[#721B65] border-[#721B6530] bg-[#721B6508]" : "text-gray-400 border-gray-100 bg-gray-50"}`}>
                                                    <Eye className="h-2.5 w-2.5 mr-0.5" />{item.visibility}
                                                </Badge>
                                            </div>
                                            <h3 className="text-sm font-bold text-gray-900 leading-snug">{item.title}</h3>
                                            {item.summary && (
                                                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-2">{item.summary}</p>
                                            )}
                                            <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400 font-medium">
                                                <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{companyName}</span>
                                                {item.sourceUrl && (
                                                    <>
                                                        <span>·</span>
                                                        <span className="flex items-center gap-1"><ExternalLink className="h-3 w-3" />Source</span>
                                                    </>
                                                )}
                                                <span>·</span>
                                                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-4" onClick={e => e.stopPropagation()}>
                                        {!item.isPublished && (
                                            <Button size="sm" onClick={() => publish(item.id)}
                                                className="h-8 text-[10px] font-bold bg-[#721B65] hover:bg-[#5a1550] text-white gap-1">
                                                <CheckCircle2 className="h-3.5 w-3.5" /> Publish to Investors
                                            </Button>
                                        )}
                                        {item.isPublished && (
                                            <Badge className="text-[9px] font-bold bg-green-100 text-green-700 border-0 flex items-center gap-1 px-2.5">
                                                <CheckCircle2 className="h-3 w-3" /> Live on investor feed
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right: detail / info */}
                <div className="space-y-4">
                    {selected ? (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Content Detail</span>
                                <button onClick={() => setSelected(null)} className="text-gray-300 hover:text-gray-500"><X className="h-4 w-4" /></button>
                            </div>
                            <div>
                                <div className="text-sm font-bold text-gray-900 leading-snug mb-1">{selected.title}</div>
                                <div className="text-[10px] text-gray-400 font-medium">
                                    {typeof selected.company === 'string' ? selected.company : selected.company?.name} · {selected.type}
                                </div>
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Summary shown to investors</div>
                                {selected.summary ? (
                                    <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border border-gray-100">{selected.summary}</p>
                                ) : (
                                    <p className="text-xs text-gray-400 italic">No summary yet.</p>
                                )}
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Visibility</div>
                                <div className="flex gap-2">
                                    {(["ALL", "PREMIUM", "FREE"] as const).map(v => (
                                        <button key={v} disabled
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${selected.visibility === v ? "bg-[#721B65] text-white border-[#721B65]" : "border-gray-200 text-gray-500 opacity-50"}`}>
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {!selected.isPublished && (
                                <Button onClick={() => publish(selected.id)}
                                    className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold gap-2 h-10">
                                    <CheckCircle2 className="h-4 w-4" /> Publish to Investor Feed
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="bg-[#721B6508] border border-[#721B6520] rounded-2xl p-5 text-center space-y-2">
                            <Newspaper className="h-8 w-8 text-[#721B65] mx-auto opacity-50" />
                            <p className="text-sm text-[#721B65] font-semibold">Click any item to review and publish</p>
                            <p className="text-xs text-gray-500">Only Ops can push content to the investor interface. Nothing is visible until you click Publish.</p>
                        </div>
                    )}

                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Content Rules</div>
                        {[
                            "All content sourced and summarised by Ops before publishing",
                            "AI summaries must be reviewed — not auto-published",
                            "Premium badge restricts visibility to active subscribers",
                            "Deleted items are removed from the investor feed immediately",
                        ].map((r, i) => (
                            <div key={i} className="flex gap-2 text-xs text-gray-600">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#721B65] shrink-0 mt-1.5"></div>
                                <span>{r}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Add Content Modal */}
            {showAdd && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 space-y-5">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-base font-bold text-gray-900">Add Content Item</h2>
                                <p className="text-xs text-gray-400 mt-0.5">This will appear in the investor feed once published.</p>
                            </div>
                            <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Type</label>
                                <div className="flex gap-2 flex-wrap">
                                    {(["News", "Research", "Company Update", "Alert"] as ContentType[]).map(t => (
                                        <button key={t} onClick={() => setNewType(t)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${newType === t ? "bg-[#721B65] text-white border-[#721B65]" : "border-gray-200 text-gray-500"}`}>{t}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Headline</label>
                                <Input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Enter news headline..."
                                    className="border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Linked Company</label>
                                    <select value={selectedCompanyId} onChange={e => setSelectedCompanyId(e.target.value)}
                                        className="w-full h-10 px-3 rounded-md border border-gray-200 text-sm focus-visible:ring-1 focus-visible:ring-[#721B65] outline-none">
                                        <option value="">Select Company...</option>
                                        {companies.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Source URL (Optional)</label>
                                    <Input value={newSource} onChange={e => setNewSource(e.target.value)} placeholder="https://..."
                                        className="border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Summary (shown to investors)</label>
                                <Textarea value={newSummary} onChange={e => setNewSummary(e.target.value)}
                                    placeholder="Write a short, factual summary for investors..."
                                    className="min-h-[90px] resize-none text-sm border-gray-200 focus-visible:ring-1 focus-visible:ring-[#721B65]" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">Visibility</label>
                                <div className="flex gap-2">
                                    {(["ALL", "PREMIUM", "FREE"] as const).map(v => (
                                        <button key={v} onClick={() => setNewVisibility(v)}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${newVisibility === v ? "bg-[#721B65] text-white border-[#721B65]" : "border-gray-200 text-gray-500"}`}>{v}</button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 pt-1">
                            <Button variant="outline" onClick={() => setShowAdd(false)} className="flex-1 border-gray-200 font-semibold">Cancel</Button>
                            <Button onClick={addItem} className="flex-1 bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold">Add as Draft</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
