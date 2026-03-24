"use client";
import React from "react";
import { Building2, Users2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { TabProps } from "./TabProps";

export function GovernanceTab({ form, update }: TabProps) {
    return (
        <div className="space-y-8 pb-12">

            {/* 1. Auditor History */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-[#721B65]" />
                            Statutory Auditor History
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].auditor</code></p>
                    </div>
                </div>
                <div className="p-4 space-y-4 bg-white">
                    <div className="rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-[11px] text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-2 text-gray-400 font-bold uppercase w-24">FY</th>
                                <th className="px-4 py-2 text-gray-400 font-bold uppercase">Auditor Firm / Name</th>
                                <th className="px-4 py-2 text-gray-400 font-bold uppercase w-32">Membership / FRN</th>
                                <th className="px-4 py-2 text-gray-400 font-bold uppercase w-24">Type</th>
                                <th className="px-4 py-2 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {form.auditors?.length === 0 ? (
                                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 italic">No auditor history synced.</td></tr>
                            ) : form.auditors?.map((aud: any, i: number) => {
                                const prevAud = form.auditors[i + 1];
                                const hasChanged = prevAud && (aud.firm || aud.name) !== (prevAud.firm || prevAud.name);
                                return (
                                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-2 py-2">
                                            <Input value={aud.fy} onChange={e => { const next = [...form.auditors]; next[i] = { ...next[i], fy: e.target.value }; update('auditors', next); }} className="h-7 text-[10px] font-bold border-gray-200" />
                                        </td>
                                        <td className="px-2 py-2">
                                            <Input value={aud.firm || aud.name} onChange={e => { const next = [...form.auditors]; next[i] = { ...next[i], firm: e.target.value }; update('auditors', next); }} className="h-7 text-[10px] font-medium border-gray-200" placeholder="Firm / Auditor Name" />
                                        </td>
                                        <td className="px-2 py-2">
                                            <Input value={aud.frn || aud.membershipNo} onChange={e => { const next = [...form.auditors]; next[i] = { ...next[i], frn: e.target.value }; update('auditors', next); }} className="h-7 text-[10px] font-mono border-gray-200" placeholder="FRN / Membership" />
                                        </td>
                                        <td className="px-2 py-2">
                                            <select value={aud.isJoint ? "Joint" : "Primary"} onChange={e => { const next = [...form.auditors]; next[i] = { ...next[i], isJoint: e.target.value === "Joint" }; update('auditors', next); }} className="h-7 w-full text-[9px] font-bold border border-gray-200 rounded-md px-2 focus:outline-none">
                                                <option value="Primary">Primary</option>
                                                <option value="Joint">Joint</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-2 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {hasChanged && <Badge className="bg-red-50 text-red-600 border-red-100 text-[8px] whitespace-nowrap px-1 h-4">⚠ Change</Badge>}
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-300 hover:text-red-400" onClick={() => update('auditors', form.auditors.filter((_: any, j: number) => j !== i))}>
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            <tr>
                                <td colSpan={5} className="px-4 py-2 border-t border-gray-50">
                                    <button onClick={() => update('auditors', [{ fy: '', firm: '', name: '', frn: '', isJoint: false }, ...form.auditors])} className="text-[10px] font-bold text-[#721B65] hover:underline flex items-center gap-1">
                                        <Plus className="h-3 w-3" /> Add Historical Auditor
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                </div>
            </div>

            {/* 2. Board Structure */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Users2 className="h-4 w-4 text-[#721B65]" />
                            Board Structure &amp; Composition
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">authorized_signatories</code></p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-[9px] text-gray-400 font-bold uppercase">Independent Ratio</p>
                            <p className={`text-sm font-black ${(() => {
                                const active = (form.directors || []).filter((d: any) => !d.dateOfCessation);
                                const indep = active.filter((d: any) => (d.designation || '').toLowerCase().includes('independent')).length;
                                const ratio = active.length > 0 ? (indep / active.length) * 100 : 0;
                                return ratio >= 33 ? 'text-emerald-600' : 'text-amber-600';
                            })()}`}>
                                {(() => {
                                    const active = (form.directors || []).filter((d: any) => !d.dateOfCessation);
                                    const indep = active.filter((d: any) => (d.designation || '').toLowerCase().includes('independent')).length;
                                    return active.length > 0 ? `${((indep / active.length) * 100).toFixed(0)}%` : '0%';
                                })()}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="p-4 space-y-6 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(form.directors || []).filter((d: any) => !d.dateOfCessation).map((d: any, i: number) => (
                        <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 hover:shadow-md transition-all space-y-3">
                            <div className="flex justify-between items-start gap-2">
                                <Input value={d.name ?? ""}
                                    onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], name: e.target.value }; update('directors', next); }}
                                    className="h-7 text-xs font-bold border-gray-200 bg-white" />
                                <select value={d.designation ?? ""}
                                    onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], designation: e.target.value }; update('directors', next); }}
                                    className="h-7 text-[9px] font-bold border border-gray-200 rounded-md px-1 bg-white min-w-[80px]">
                                    {["Director", "Managing Director", "Whole-time Director", "Independent Director", "CEO", "CFO", "Chairman", "Additional Director"].map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">DIN</label>
                                    <Input value={d.din ?? ""}
                                        onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], din: e.target.value }; update('directors', next); }}
                                        className="h-6 text-[10px] border-gray-100 bg-white/50" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">Nationality</label>
                                    <Input value={d.nationality || 'Indian'}
                                        onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], nationality: e.target.value }; update('directors', next); }}
                                        className="h-6 text-[10px] border-gray-100 bg-white/50" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">Appointed</label>
                                    <Input value={d.dateOfAppointment ?? ""}
                                        onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], dateOfAppointment: e.target.value }; update('directors', next); }}
                                        className="h-6 text-[10px] border-gray-100 bg-white/50" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">Age</label>
                                    <Input type="number" value={d.age ?? ""}
                                        onChange={e => { const next = [...form.directors]; const realIndex = form.directors.indexOf(d); next[realIndex] = { ...next[realIndex], age: e.target.value }; update('directors', next); }}
                                        className="h-6 text-[10px] border-gray-100 bg-white/50" />
                                </div>
                            </div>
                        </div>
                    ))}
                    <button onClick={() => update('directors', [...form.directors, { name: '', designation: 'Director', din: '', dateOfAppointment: '', nationality: 'Indian', gender: '' }])}
                        className="p-4 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:bg-gray-50 transition-colors text-gray-400 hover:text-[#721B65]">
                        <Plus className="h-6 w-6" />
                        <span className="text-[10px] font-bold uppercase">Add Director</span>
                    </button>
                </div>

                {(form.directors || []).some((d: any) => d.dateOfCessation) && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-4">Past Board Members / Cessations</p>
                        <div className="rounded-xl border border-gray-100 overflow-hidden">
                            <table className="w-full text-[10px] text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-4 py-2 font-bold text-gray-500">Name</th>
                                        <th className="px-4 py-2 font-bold text-gray-500">Designation</th>
                                        <th className="px-4 py-2 font-bold text-gray-500">Appointed</th>
                                        <th className="px-4 py-2 font-bold text-gray-500">Cessation</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {(form.directors || []).filter((d: any) => d.dateOfCessation).map((d: any, i: number) => (
                                        <tr key={i} className="text-gray-500 italic">
                                            <td className="px-4 py-2 font-medium">{d.name}</td>
                                            <td className="px-4 py-2">{d.designation}</td>
                                            <td className="px-4 py-2">{d.dateOfAppointment}</td>
                                            <td className="px-4 py-2 text-red-400">{d.dateOfCessation}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                </div>
            </div>

            {/* 3. IPO & BRLM Details */}
            <div className="rounded-xl border border-[#721B65]/20 overflow-hidden">
                <div className="px-4 py-2.5 bg-[#721B65]/5 border-b border-[#721B65]/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${form.ipoDetails?.isIpoDeclared ? 'bg-[#721B65] text-white shadow-sm' : 'bg-white text-gray-400 border border-gray-200'}`}>
                            <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-gray-900">IPO Readiness &amp; BRLM</h4>
                            <p className="text-[9px] text-gray-500 mt-0.5">Manual entry for DRHP filed companies</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                        <span className="text-[10px] font-bold text-gray-700">IPO Declared?</span>
                        <button onClick={() => update('ipoDetails', { ...form.ipoDetails, isIpoDeclared: !form.ipoDetails.isIpoDeclared })}
                            className={`w-8 h-4 rounded-full transition-all relative ${form.ipoDetails?.isIpoDeclared ? 'bg-green-500' : 'bg-gray-200'}`}>
                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${form.ipoDetails?.isIpoDeclared ? 'right-0.5' : 'left-0.5'}`} />
                        </button>
                    </div>
                </div>
                <div className="p-4 bg-white/50">
                {form.ipoDetails?.isIpoDeclared ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top-2">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">BRLM / Lead Manager</label>
                            <Input value={form.ipoDetails.brlm} onChange={e => update('ipoDetails', { ...form.ipoDetails, brlm: e.target.value })} placeholder="e.g. Kotak Mahindra, ICICI Securities" className="h-9 text-xs font-bold bg-white border-gray-200" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Price Band (Min - Max)</label>
                            <div className="flex items-center gap-1.5">
                                <Input type="number" value={form.ipoDetails.priceBand?.min} onChange={e => update('ipoDetails', { ...form.ipoDetails, priceBand: { ...form.ipoDetails.priceBand, min: e.target.value } })} placeholder="Min" className="h-9 text-xs font-bold bg-white border-gray-200 w-full" />
                                <span className="text-gray-300">—</span>
                                <Input type="number" value={form.ipoDetails.priceBand?.max} onChange={e => update('ipoDetails', { ...form.ipoDetails, priceBand: { ...form.ipoDetails.priceBand, max: e.target.value } })} placeholder="Max" className="h-9 text-xs font-bold bg-white border-gray-200 w-full" />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Lot Size</label>
                            <Input type="number" value={form.ipoDetails.lotSize} onChange={e => update('ipoDetails', { ...form.ipoDetails, lotSize: e.target.value })} placeholder="e.g. 15" className="h-9 text-xs font-bold bg-white border-gray-200" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Listing Timeline</label>
                            <Input value={form.ipoDetails.timeline} onChange={e => update('ipoDetails', { ...form.ipoDetails, timeline: e.target.value })} placeholder="e.g. Q4 FY25" className="h-9 text-xs font-bold bg-white border-gray-200" />
                        </div>
                    </div>
                ) : (
                    <div className="py-8 text-center bg-white/50 rounded-xl border border-dashed border-gray-200">
                        <p className="text-xs text-gray-400 italic">Enable "IPO Declared" to enter lead managers, pricing, and lot size details.</p>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
}
