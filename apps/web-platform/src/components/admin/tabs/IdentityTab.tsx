"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TabProps } from "./TabProps";

export function IdentityTab({ form, update, handleFileUpload, renderImageUpload }: TabProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ── LEFT: 1A Identity Bar fields (per Excel + figure) ── */}
            {/* ── LEFT: 1A Identity Bar fields (per Excel + figure) ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden h-fit">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-bold text-gray-900">Identity Details</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">company</code> data</p>
                </div>
                <div className="p-4 space-y-4">
                    {/* 1. Company Name · Probe: legal_name (company) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Company Name <span className="text-red-400">*</span></label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">legal_name</code></p>
                        <Input value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. ITC Limited" className="text-sm font-medium border-gray-200" />
                    </div>

                    {/* 2. Status Badges · Probe: efiling_status + classification (company) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Status Badges</label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">efiling_status</code> + <code className="bg-gray-100 px-1 rounded">classification</code></p>
                        <Input value={form.statusBadge} onChange={e => update("statusBadge", e.target.value)} placeholder="e.g. Active · Private" className="text-sm font-medium border-gray-200" />
                    </div>

                    {/* 3. CIN · Probe: cin (company) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">CIN <span className="text-red-400">*</span></label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">cin</code></p>
                        <Input value={form.cin} onChange={e => update("cin", e.target.value)} placeholder="e.g. L16005WB1910PLC001985" className="text-sm font-medium border-gray-200" />
                    </div>

                    {/* 4. Official Website · Probe: website (company) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Official Website</label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">website</code></p>
                        <Input value={form.website} onChange={e => update("website", e.target.value)} placeholder="https://www.example.com" className="text-sm font-medium border-gray-200" />
                    </div>

                    {/* 5. CMP · Manual / In-house Trades */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">CMP — Current Market Price (₹)</label>
                        <p className="text-[9px] text-gray-400 mb-1">Source: In-house Transactions · <span className="italic">Not in Probe API</span></p>
                        <Input type="number" value={form.ltp} onChange={e => update("ltp", e.target.value)} placeholder="e.g. 435.50" className="text-sm font-medium border-gray-200" />
                    </div>
                </div>
            </div>

            {/* ── RIGHT: Company Details (ops metadata, media) ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden h-fit">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-bold text-gray-900">Platform Metadata</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">Media & categorization used in application</p>
                </div>
                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {renderImageUpload("Logo", "logoUrl")}
                        {renderImageUpload("Banner", "bannerUrl")}
                    </div>

                    {/* Sector / Sub-sector */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Categorization</label>
                        <p className="text-[9px] text-gray-400 mb-1.5">Probe42 → <code className="bg-gray-100 px-1 rounded">industry_segments</code></p>
                        <div className="grid grid-cols-2 gap-3">
                            <Input value={form.sector} onChange={e => update("sector", e.target.value)} placeholder="Sector" className="text-sm font-medium border-gray-200" />
                            <Input value={form.subSector} onChange={e => update("subSector", e.target.value)} placeholder="Sub-Sector" className="text-sm font-medium border-gray-200" />
                        </div>
                    </div>

                    {/* City / State */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">City</label>
                            <Input value={form.city} onChange={e => update("city", e.target.value)} placeholder="City" className="text-sm font-medium border-gray-200" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">State</label>
                            <Input value={form.state} onChange={e => update("state", e.target.value)} placeholder="State" className="text-sm font-medium border-gray-200" />
                        </div>
                    </div>

                    {/* Stage / Founded Year */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Stage</label>
                            <select value={form.stage} onChange={e => update("stage", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:border-[#721B65] transition-colors">
                                <option value="">Select stage</option>
                                <option value="SEED">Seed</option>
                                <option value="GROWTH">Growth</option>
                                <option value="PRE_IPO">Pre-IPO</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Founded Year</label>
                            <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">date_of_incorporation</code></p>
                            <Input type="number" value={form.foundedYear} onChange={e => update("foundedYear", e.target.value)} placeholder="e.g. 2010" className="text-sm font-medium border-gray-200" />
                        </div>
                    </div>

                    {/* Registered Address · Probe: registered_address.full_address */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Registered Address</label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">registered_address</code></p>
                        <Textarea 
                            value={form.registeredAddress} 
                            onChange={e => update("registeredAddress", e.target.value)} 
                            placeholder="Full registered address as per MCA" 
                            rows={3} 
                            className="text-sm font-medium border-gray-200 resize-none" 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
