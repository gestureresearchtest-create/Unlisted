"use client";
import React from "react";
import { Plus, Trash2, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TabProps } from "./TabProps";

export function NarrativeTab({ form, update }: TabProps) {
    return (
        <div className="space-y-8">
            {/* ── 1. Business Description ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-900">Business Description</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">description.desc_thousand_char</code></p>
                    </div>
                </div>
                <div className="p-4">
                    <Textarea
                        value={form.description}
                        onChange={e => update("description", e.target.value)}
                        placeholder="Detailed business description (up to 1,000 characters from Probe42)…"
                        rows={6}
                        className="text-sm font-medium border-gray-200 resize-none"
                    />
                </div>
            </div>

            {/* ── 2. Key Highlights (Pros/Cons) ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-bold text-gray-900">Key Highlights (Pros / Cons)</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">
                        Probe42 → <code className="bg-gray-100 px-1 rounded">key_indicators</code> · <code className="bg-gray-100 px-1 rounded">probe_financial_score</code>
                    </p>
                </div>
                <div className="p-4 space-y-4">
                    {/* Health Signals */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Business Health Signals</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { key: 'revenue',         label: 'Revenue',              probe: 'key_indicators.revenue' },
                                { key: 'profit',          label: 'Profit',               probe: 'key_indicators.profit' },
                                { key: 'employeeCount',   label: 'Employee Count',       probe: 'key_indicators.employee_count' },
                                { key: 'pendingCases',    label: 'Pending Cases',        probe: 'key_indicators.pending_cases_filed_against_this_corporate' },
                                { key: 'bureauDefaults',  label: 'Bureau Defaults',      probe: 'key_indicators.bureau_default' },
                                { key: 'gstFilingDelay',  label: 'GST Filing Delay',     probe: 'key_indicators.gst_filing_delay' },
                                { key: 'epfPaymentDelay', label: 'EPF Payment Delay',    probe: 'key_indicators.epf_payment_delay' },
                            ].map(({ key, label, probe }) => (
                                <div key={key} className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                                    <p className="text-[9px] text-gray-400 font-medium truncate">{label}</p>
                                    <p className="text-[9px] text-[#721B65]/60 font-mono mt-0.5 truncate">{probe}</p>
                                    <Input
                                        value={(form.keyIndicators as any)?.[key] ?? ''}
                                        onChange={e => update('keyIndicators', { ...(form.keyIndicators || {}), [key]: e.target.value })}
                                        placeholder="—"
                                        className="mt-1.5 h-7 text-xs font-bold border-gray-200 bg-white"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Financial Scores */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Probe Financial Scores</p>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                            {[
                                { key: 'overallScore',       label: 'Overall',       probe: 'overall_financial_score', color: 'bg-purple-50 border-purple-100' },
                                { key: 'growthScore',        label: 'Growth',        probe: 'growth_score',            color: 'bg-blue-50 border-blue-100' },
                                { key: 'profitabilityScore', label: 'Profitability', probe: 'profitability_score',     color: 'bg-green-50 border-green-100' },
                                { key: 'liquidityScore',     label: 'Liquidity',     probe: 'liquidity_score',         color: 'bg-cyan-50 border-cyan-100' },
                                { key: 'solvencyScore',      label: 'Solvency',      probe: 'solvency_score',          color: 'bg-amber-50 border-amber-100' },
                                { key: 'efficiencyScore',    label: 'Efficiency',    probe: 'efficiency_score',        color: 'bg-rose-50 border-rose-100' },
                            ].map(({ key, label, probe, color }) => (
                                <div key={key} className={`rounded-lg p-2.5 border ${color}`}>
                                    <p className="text-[9px] font-bold text-gray-600">{label}</p>
                                    <p className="text-[8px] text-gray-400 font-mono mt-0.5 truncate">{probe}</p>
                                    <Input
                                        value={(form.keyIndicators as any)?.[key] ?? ''}
                                        onChange={e => update('keyIndicators', { ...(form.keyIndicators || {}), [key]: e.target.value })}
                                        placeholder="—"
                                        className="mt-1.5 h-7 text-xs font-bold border-0 bg-white/70 text-center"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Manual highlights */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Manual Highlights / Pros & Cons</p>
                        <Textarea
                            value={form.highlights}
                            onChange={e => update("highlights", e.target.value)}
                            placeholder="Add custom pros, cons or highlights (one per line)…"
                            rows={3}
                            className="text-sm font-medium border-gray-200"
                        />
                    </div>
                </div>
            </div>

            {/* ── 3. Management Team ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-900">Management Team</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">
                            Probe42 → <code className="bg-gray-100 px-1 rounded">authorized_signatories</code> · name, DIN, designation, appointment, cessation + association_history
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => update('directors', [...form.directors, { name: '', designation: '', din: '', dinStatus: '', dateOfAppointment: '', dateOfCessation: '', nationality: '', gender: '', associationHistory: [] }])}
                        className="flex items-center gap-1 px-2 py-1 bg-[#721B65] text-white rounded-lg text-[10px] font-bold">
                        <Plus className="h-3 w-3" /> Add
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                {['Name', 'Designation', 'DIN', 'DIN Status', 'Appointed', 'Ceased', 'Nationality', ''].map(h => (
                                    <th key={h} className="px-3 py-2 text-left font-bold text-gray-500 text-[10px] uppercase tracking-wider whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {form.directors.map((d: any, i: number) => (
                                <tr key={i} className="hover:bg-gray-50/50">
                                    {(['name', 'designation', 'din', 'dinStatus', 'dateOfAppointment', 'dateOfCessation', 'nationality'] as string[]).map(field => (
                                        <td key={field} className="px-2 py-1.5">
                                            <Input
                                                value={d[field] ?? ''}
                                                onChange={e => {
                                                    const updated = [...form.directors];
                                                    updated[i] = { ...updated[i], [field]: e.target.value };
                                                    update('directors', updated);
                                                }}
                                                placeholder={field}
                                                className="h-7 text-xs border-gray-200 min-w-[80px]"
                                            />
                                        </td>
                                    ))}
                                    <td className="px-2 py-1.5">
                                        <Button variant="ghost" size="icon" className="h-6 w-6"
                                            onClick={() => update('directors', form.directors.filter((_: any, j: number) => j !== i))}>
                                            <Trash2 className="h-3 w-3 text-red-400" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {form.directors.length === 0 && (
                                <tr><td colSpan={8} className="px-4 py-6 text-center text-[10px] text-gray-400 italic">No directors — sync from Probe or add manually</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Association History (read-only from Probe) */}
                {form.directors.some((d: any) => d.associationHistory?.length > 0) && (
                    <div className="px-4 py-3 border-t border-gray-100 bg-blue-50/30">
                        <p className="text-[10px] font-bold text-blue-700 mb-2">Association History · <span className="font-normal">authorized_signatories[].association_history</span></p>
                        <div className="space-y-1">
                            {form.directors.flatMap((d: any) =>
                                (d.associationHistory || []).map((h: any, hi: number) => (
                                    <div key={`${d.name}-${hi}`} className="flex items-center gap-3 text-[10px] bg-white rounded px-2 py-1.5 border border-blue-100">
                                        <span className="font-bold text-gray-700 w-32 truncate">{d.name}</span>
                                        <span className="text-gray-400 shrink-0">{h.eventDate}</span>
                                        <span className="text-gray-600">{h.event}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* ── 4. Categorization ── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-bold text-gray-900">Categorization</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">
                        Probe42 → <code className="bg-gray-100 px-1 rounded">company.classification</code> · <code className="bg-gray-100 px-1 rounded">industry_segments.industry</code> · <code className="bg-gray-100 px-1 rounded">industry_segments.segment</code>
                    </p>
                </div>
                <div className="p-4 space-y-4">
                    {/* MCA Classification string */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">MCA Classification</label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">company.classification</code> (plain string)</p>
                        <Input
                            value={(form as any).categorization ?? form.statusBadge?.split(' · ')[1] ?? ''}
                            onChange={e => update('categorization', e.target.value)}
                            placeholder="e.g. Public Limited Indian Non-Government Company"
                            className="text-sm font-medium border-gray-200"
                        />
                    </div>
                    {/* Sector / Sub-sector */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Industry / Sector</label>
                            <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">industry_segments[0].industry</code></p>
                            <Input value={form.sector} onChange={e => update('sector', e.target.value)} placeholder="e.g. Manufacturing" className="text-sm font-medium border-gray-200" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Segment / Sub-Sector</label>
                            <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">industry_segments[0].segment</code></p>
                            <Input value={form.subSector} onChange={e => update('subSector', e.target.value)} placeholder="e.g. Auto Components" className="text-sm font-medium border-gray-200" />
                        </div>
                    </div>
                    {/* All industry segments (read from sync) */}
                    {Array.isArray((form as any).industrySections) && (form as any).industrySections.length > 0 && (
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">All Industry Segments (from Probe)</p>
                            <div className="flex flex-wrap gap-2">
                                {(form as any).industrySections.map((seg: any, i: number) => (
                                    <span key={i} className="px-2 py-1 bg-[#721B65]/5 border border-[#721B65]/20 rounded-full text-[10px] font-medium text-[#721B65]">
                                        {[seg.industry, seg.segment].filter(Boolean).join(' · ')}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* Auditor — also  */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Statutory Auditor</label>
                        <p className="text-[9px] text-gray-400 mb-1">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].auditor.auditor_name</code></p>
                        <Input value={form.auditorName} onChange={e => update('auditorName', e.target.value)} placeholder="Auditor firm name" className="text-sm font-medium border-gray-200" />
                    </div>
                </div>
            </div>
        </div>
    );
}
