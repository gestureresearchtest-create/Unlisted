"use client";
import React from "react";
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    LineChart as IconLineChart, BarChart3, TrendingUp, Plus, Trash2, Info, Calculator
} from "lucide-react";
import type { TabProps } from "./TabProps";

export function ChartsTab({ form, update, natureFilter, setNatureFilter, evNature, setEvNature }: TabProps) {
    return (
        <div className="space-y-8 pb-12">

            {/* --- PRICE HISTORY (Row 11) --- */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <IconLineChart className="h-4 w-4 text-[#721B65]" />
                            Historical Price Chart (1C-11)
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Source: Manual Entry / In-house Transactions</p>
                    </div>
                    <Button variant="outline" size="sm" className="h-7 text-[10px] font-bold gap-1 bg-white"
                        onClick={() => {
                            const next = [...(form.chartData?.priceHistory || [])];
                            next.push({
                                date: new Date().toISOString().split('T')[0],
                                price: 10, faceValue: 10, premiumAmount: 0, label: 'New Round'
                            });
                            update('chartData', { ...form.chartData, priceHistory: next });
                        }}
                    >
                        <Plus className="h-3 w-3" /> Add Point
                    </Button>
                </div>
                <div className="p-4 space-y-4 bg-white">

                <div className="h-48 bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                            ...(form.chartData?.priceHistory || []).map((p: any) => ({ ...p, type: 'Funding' })),
                            ...(form.ltp ? [{
                                date: new Date().toISOString().split('T')[0],
                                price: Number(form.ltp), label: 'CMP (Current)', type: 'CMP'
                            }] : [])
                        ].sort((a, b) => a.date.localeCompare(b.date))}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="date" fontSize={9} tickMargin={10} />
                            <YAxis fontSize={9} orientation="right" />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
                                formatter={(value, name, props) => [`₹${value}`, props.payload.label || 'Price']}
                            />
                            <Line type="monotone" dataKey="price" stroke="#721B65" strokeWidth={3}
                                dot={(props: any) => {
                                    const { cx, cy, payload } = props;
                                    if (payload.type === 'CMP') return <circle cx={cx} cy={cy} r={6} fill="#F59E0B" stroke="#fff" strokeWidth={2} />;
                                    return <circle cx={cx} cy={cy} r={4} fill="#721B65" />;
                                }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="max-h-68 overflow-y-auto rounded-xl border border-gray-100">
                    <table className="w-full text-[10px] text-left table-fixed">
                        <thead className="bg-gray-50 border-b border-gray-100 sticky top-0">
                            <tr>
                                <th className="px-2 py-2 text-gray-400 font-bold uppercase w-[100px]">Date</th>
                                <th className="px-2 py-2 text-gray-400 font-bold uppercase">Event</th>
                                <th className="px-2 py-2 text-gray-400 font-bold uppercase text-right w-[50px]">Face</th>
                                <th className="px-2 py-2 text-gray-400 font-bold uppercase text-right w-[60px]">Prem.</th>
                                <th className="px-2 py-2 text-gray-400 font-bold uppercase text-right w-[60px]">Price</th>
                                <th className="px-1 w-6" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {(form.chartData?.priceHistory || []).map((p: any, i: number) => (
                                <tr key={i} className="group hover:bg-gray-50/50">
                                    <td className="px-1 py-0.5">
                                        <Input type="date" value={p.date || ''}
                                            onChange={e => {
                                                const next = [...form.chartData.priceHistory];
                                                next[i] = { ...next[i], date: e.target.value };
                                                update('chartData', { ...form.chartData, priceHistory: next });
                                            }}
                                            className="h-6 text-[9px] border-none bg-transparent p-1 focus:bg-white" />
                                    </td>
                                    <td className="px-1 py-0.5 relative">
                                        <Input value={p.label || ''} title={p.label}
                                            onChange={e => {
                                                const next = [...form.chartData.priceHistory];
                                                next[i] = { ...next[i], label: e.target.value };
                                                update('chartData', { ...form.chartData, priceHistory: next });
                                            }}
                                            className="h-6 text-[9px] border-none bg-transparent p-1 truncate focus:bg-white" />
                                    </td>
                                    <td className="px-1 py-0.5">
                                        <Input type="number" value={p.faceValue ?? 10}
                                            onChange={e => {
                                                const fv = Number(e.target.value);
                                                const next = [...form.chartData.priceHistory];
                                                next[i] = { ...next[i], faceValue: fv, price: fv + (next[i].premiumAmount || 0) };
                                                update('chartData', { ...form.chartData, priceHistory: next });
                                            }}
                                            className="h-6 text-[9px] text-right border-none bg-transparent p-1 focus:bg-white" />
                                    </td>
                                    <td className="px-1 py-0.5">
                                        <Input type="number" value={p.premiumAmount ?? 0}
                                            onChange={e => {
                                                const pr = Number(e.target.value);
                                                const next = [...form.chartData.priceHistory];
                                                next[i] = { ...next[i], premiumAmount: pr, price: pr + (next[i].faceValue || 0) };
                                                update('chartData', { ...form.chartData, priceHistory: next });
                                            }}
                                            className="h-6 text-[9px] text-right border-none bg-transparent p-1 focus:bg-white" />
                                    </td>
                                    <td className="px-2 py-0.5 text-right font-black text-gray-900 truncate">₹{p.price}</td>
                                    <td className="px-0.5 py-0.5 text-center">
                                        <Button variant="ghost" size="icon" className="h-4 w-4 opacity-0 group-hover:opacity-100"
                                            onClick={() => {
                                                const next = form.chartData.priceHistory.filter((_: any, idx: number) => idx !== i);
                                                update('chartData', { ...form.chartData, priceHistory: next });
                                            }}>
                                            <Trash2 className="h-3 w-3 text-red-400" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                </div>
            </div>

            {/* --- OCF / PAT RATIO (Row 12) --- */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-indigo-600" />
                            OCF / PAT Ratio History (1C-12)
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].pnl</code> · <code className="bg-gray-100 px-1 rounded">financials[].cash_flow</code></p>
                    </div>
                    <div className="flex bg-white p-0.5 rounded-lg border border-gray-200 shadow-sm">
                        <button onClick={() => setNatureFilter('standalone')}
                            className={`px-3 py-1 text-[9px] font-bold rounded-md transition-all ${natureFilter === 'standalone' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}>
                            Standalone
                        </button>
                        <button onClick={() => setNatureFilter('consolidated')}
                            className={`px-3 py-1 text-[9px] font-bold rounded-md transition-all ${natureFilter === 'consolidated' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}>
                            Consolidated
                        </button>
                    </div>
                </div>
                <div className="p-4 space-y-4 bg-white">

                <div className="h-48 bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={(form.chartData?.ocfPatHistory || []).filter((o: any) => (o.nature || 'standalone') === natureFilter)}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="fy" fontSize={9} />
                            <YAxis fontSize={9} />
                            <Tooltip cursor={{ fill: '#f0f0f0' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }} />
                            <Legend wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} />
                            <Bar dataKey="pat" name="PAT (Cr)" fill="#721B65" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="ocf" name="OCF (Cr)" fill="#818CF8" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-[10px] text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-3 py-2 text-gray-400 font-bold uppercase">Fiscal Year</th>
                                <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">PAT (Cr)</th>
                                <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">OCF (Cr)</th>
                                <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">Ratio</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {(form.chartData?.ocfPatHistory || []).filter((o: any) => (o.nature || 'standalone') === natureFilter).length === 0 ? (
                                <tr><td colSpan={4} className="px-3 py-6 text-center text-[10px] text-gray-400 italic">
                                    No {natureFilter} data available.
                                </td></tr>
                            ) : (form.chartData?.ocfPatHistory || [])
                                .filter((o: any) => (o.nature || 'standalone') === natureFilter)
                                .map((o: any) => {
                                    const idx = (form.chartData?.ocfPatHistory || []).indexOf(o);
                                    return (
                                        <tr key={`${o.fy}-${o.nature}`} className="hover:bg-gray-50/50 group">
                                            <td className="px-3 py-1 font-bold text-gray-900">{o.fy}</td>
                                            <td className="px-2 py-1">
                                                <Input type="number" value={o.pat ?? 0}
                                                    onChange={e => {
                                                        const val = Number(e.target.value);
                                                        const next = [...form.chartData.ocfPatHistory];
                                                        next[idx] = { ...next[idx], pat: val, ratio: val !== 0 ? Number((Number(next[idx].ocf || 0) / val).toFixed(2)) : 0 };
                                                        update('chartData', { ...form.chartData, ocfPatHistory: next });
                                                    }}
                                                    className="h-7 text-[10px] text-right border-none bg-transparent hover:bg-white focus:bg-white p-1" />
                                            </td>
                                            <td className="px-2 py-1">
                                                <Input type="number" value={o.ocf ?? 0}
                                                    onChange={e => {
                                                        const val = Number(e.target.value);
                                                        const next = [...form.chartData.ocfPatHistory];
                                                        next[idx] = { ...next[idx], ocf: val, ratio: Number(next[idx].pat) !== 0 ? Number((val / Number(next[idx].pat)).toFixed(2)) : 0 };
                                                        update('chartData', { ...form.chartData, ocfPatHistory: next });
                                                    }}
                                                    className="h-7 text-[10px] text-right border-none bg-transparent hover:bg-white focus:bg-white p-1" />
                                            </td>
                                            <td className="px-3 py-1 text-right font-black text-[#721B65]">{o.ratio || '—'}x</td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                    <div className="bg-gray-50/80 px-4 py-2 border-t border-gray-100 text-[9px] text-gray-400 font-medium italic">
                        Source: Probe API Financials → PAT and Cash Flow (Operating Activity)
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                    <Info className="h-3 w-3 text-indigo-400 flex-shrink-0" />
                    <p className="text-[9px] text-indigo-700 font-medium">
                        OCF/PAT above 1.0 is generally healthy — company is converting more than 100% of profits into actual cash.
                    </p>
                </div>
                </div>
            </div>

            {/* --- EV / EBITDA CHART (Row 13) --- */}
            {(() => {
                const cmpOverride = form.chartData?.cmpOverride ?? 0;
                const latestPrice = (form.chartData?.priceHistory || []).slice(-1)[0]?.price ?? 0;
                const cmp = Number(cmpOverride) > 0 ? Number(cmpOverride) : Number(latestPrice);
                const totalSharesCr = Number(form.totalShares || 0) / 10_000_000;
                const mcapCr = cmp * totalSharesCr;
                const hasCmp = cmp > 0;

                const rawRows = (form.chartData?.evEbitdaHistory || []).filter((r: any) => (r.nature || 'standalone') === evNature);
                const chartRows = rawRows.map((r: any) => {
                    const ebitda = Number(r.ebitda) || 0;
                    const debt   = Number(r.debt)   || 0;
                    const cash   = Number(r.cash)   || 0;
                    const ev     = mcapCr + debt - cash;
                    const ratio  = ebitda !== 0 ? Number((ev / ebitda).toFixed(2)) : null;
                    return { ...r, ev: Number(ev.toFixed(2)), evEbitda: ratio };
                });

                const updateEvRow = (idx: number, key: string, val: number) => {
                    const all = [...(form.chartData?.evEbitdaHistory || [])];
                    const globalIdx = all.indexOf(rawRows[idx]);
                    if (globalIdx !== -1) {
                        all[globalIdx] = { ...all[globalIdx], [key]: val };
                        update('chartData', { ...form.chartData, evEbitdaHistory: all });
                    }
                };

                return (
                    <div className="rounded-xl border border-gray-200 overflow-hidden">
                        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                            <div>
                                <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                                    EV / EBITDA History (1C-13)
                                </h4>
                                <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].pnl</code> · <code className="bg-gray-100 px-1 rounded">financials[].balance_sheet</code></p>
                            </div>
                            <div className="flex bg-white p-0.5 rounded-lg border border-gray-200 shadow-sm">
                                <button onClick={() => setEvNature('standalone')}
                                    className={`px-3 py-1 text-[9px] font-bold rounded-md transition-all ${evNature === 'standalone' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700'}`}>
                                    Standalone
                                </button>
                                <button onClick={() => setEvNature('consolidated')}
                                    className={`px-3 py-1 text-[9px] font-bold rounded-md transition-all ${evNature === 'consolidated' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700'}`}>
                                    Consolidated
                                </button>
                            </div>
                        </div>
                        <div className="p-4 space-y-4 bg-white">

                        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2.5">
                            <Calculator className="h-4 w-4 text-emerald-600 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-[9px] font-bold text-emerald-800 uppercase tracking-wide">CMP Override (₹ per share)</p>
                                <p className="text-[8px] text-emerald-600">Auto from latest price: ₹{latestPrice.toFixed(2)}. Override to recalculate EV/EBITDA.</p>
                            </div>
                            <Input type="number"
                                placeholder={`Auto: ₹${latestPrice.toFixed(2)}`}
                                value={form.chartData?.cmpOverride ?? ''}
                                onChange={e => update('chartData', { ...form.chartData, cmpOverride: e.target.value !== '' ? Number(e.target.value) : undefined })}
                                className="w-28 h-8 text-[11px] text-right font-bold border-emerald-200 focus:border-emerald-400" />
                            <div className="text-right shrink-0">
                                <p className="text-[9px] text-gray-400 font-medium">MCAP</p>
                                <p className="text-[11px] font-black text-gray-900">{mcapCr > 0 ? `₹${mcapCr.toFixed(1)} Cr` : '—'}</p>
                            </div>
                        </div>

                        {!hasCmp && (
                            <div className="flex items-center gap-2 bg-amber-50 p-3 rounded-lg border border-amber-100">
                                <Info className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                <p className="text-[9px] text-amber-700">CMP not set — EV/EBITDA ratio requires CMP. Enter a value above to unlock.</p>
                            </div>
                        )}

                        <div className="h-52 bg-gray-50 rounded-2xl p-4 border border-gray-100">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartRows} margin={{ top: 4, right: 24, bottom: 0, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                    <XAxis dataKey="fy" fontSize={9} />
                                    <YAxis yAxisId="left" fontSize={9} />
                                    {hasCmp && <YAxis yAxisId="right" orientation="right" fontSize={9} />}
                                    <Tooltip cursor={{ fill: '#f0f0f0' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }} />
                                    <Legend wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} />
                                    <Bar yAxisId="left" dataKey="ebitda" name="EBITDA (Cr)" fill="#10B981" radius={[4, 4, 0, 0]} />
                                    {hasCmp && (
                                        // @ts-ignore
                                        <Line yAxisId="right" type="monotone" dataKey="evEbitda" name="EV/EBITDA" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3, fill: '#F59E0B' }} connectNulls />
                                    )}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="rounded-xl border border-gray-100 overflow-hidden">
                            <table className="w-full text-[10px] text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase">FY</th>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">EBITDA (Cr)</th>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">Debt (Cr)</th>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">Cash (Cr)</th>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">EV (Cr)</th>
                                        <th className="px-3 py-2 text-gray-400 font-bold uppercase text-right">EV/EBITDA</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {chartRows.length === 0 ? (
                                        <tr><td colSpan={6} className="px-3 py-6 text-center text-[10px] text-gray-400 italic">
                                            No {evNature} data — sync from Probe or add manually.
                                        </td></tr>
                                    ) : chartRows.map((row: any, i: number) => (
                                        <tr key={`${row.fy}-${row.nature}`} className="hover:bg-gray-50/50">
                                            <td className="px-3 py-1 font-bold text-gray-900">{row.fy}</td>
                                            <td className="px-2 py-1"><Input type="number" value={row.ebitda ?? 0} onChange={e => updateEvRow(i, 'ebitda', Number(e.target.value))} className="h-7 text-[10px] text-right border-none bg-transparent hover:bg-white focus:bg-white p-1" /></td>
                                            <td className="px-2 py-1"><Input type="number" value={row.debt ?? 0} onChange={e => updateEvRow(i, 'debt', Number(e.target.value))} className="h-7 text-[10px] text-right border-none bg-transparent hover:bg-white focus:bg-white p-1" /></td>
                                            <td className="px-2 py-1"><Input type="number" value={row.cash ?? 0} onChange={e => updateEvRow(i, 'cash', Number(e.target.value))} className="h-7 text-[10px] text-right border-none bg-transparent hover:bg-white focus:bg-white p-1" /></td>
                                            <td className="px-3 py-1 text-right font-medium text-gray-700">{hasCmp ? `${row.ev} Cr` : '—'}</td>
                                            <td className="px-3 py-1 text-right font-black text-emerald-700">{hasCmp && row.evEbitda !== null ? `${row.evEbitda}x` : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="bg-gray-50/80 px-4 py-2 border-t border-gray-100 text-[9px] text-gray-400 font-medium italic">
                                EV = (CMP × Shares) + Debt − Cash. Source: Probe API P&L and Balance Sheet.
                            </div>
                        </div>

                        <div className="flex items-center gap-2 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                            <Info className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                            <p className="text-[9px] text-emerald-700 font-medium">
                                EV/EBITDA below 10× is generally considered undervalued.
                            </p>
                        </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
