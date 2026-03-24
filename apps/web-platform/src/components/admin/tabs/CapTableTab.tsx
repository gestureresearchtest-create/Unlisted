"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users2, TrendingUp, PieChart as IconPieChart, Plus, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import type { TabProps } from "./TabProps";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function CapTableTab({
    form,
    update,
    natureFilter,
    setNatureFilter,
    evNature,
    setEvNature,
    uploading,
    handleFileUpload,
    handleCategoryUpload,
    renderField,
    renderImageUpload
}: TabProps) {
    const capTable = form.capTable || { rows: [], summary: [] };
    const rows = Array.isArray(capTable.rows) ? capTable.rows : [];
    const summary = Array.isArray(capTable.summary) ? capTable.summary : [];

    // Pie Chart Data (Latest Year)
    const latestSummary = summary[0] || {};
    const pieData = [
        { name: 'Promoter', value: parseFloat(latestSummary.promoter) || 0 },
        { name: 'Public', value: parseFloat(latestSummary.public) || 0 },
    ].filter(d => d.value > 0);

    // Trend Data
    const trendData = [...summary].reverse().map((s: any) => ({
        year: s.financialYear,
        promoter: parseFloat(s.promoter) || 0,
        public: parseFloat(s.public) || 0,
    }));

    const updateRow = (index: number, field: string, value: any) => {
        const newRows = [...rows];
        newRows[index] = { ...newRows[index], [field]: value };
        update('capTable', { ...capTable, rows: newRows });
    };

    const updateSummary = (index: number, field: string, value: any) => {
        const newSummary = [...summary];
        newSummary[index] = { ...newSummary[index], [field]: value };
        update('capTable', { ...capTable, summary: newSummary });
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Promoter vs Public Split */}
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                                <IconPieChart className="h-4 w-4 text-[#721B65]" />
                                Promoter vs Public Split ({latestSummary.financialYear || 'N/A'})
                            </h4>
                            <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">shareholdings_summary</code></p>
                        </div>
                    </div>
                    <div className="p-4 bg-white h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Promoter Holding Trend (YoY) */}
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-[#721B65]" />
                                Promoter Holding Trend (YoY)
                            </h4>
                            <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">shareholdings_summary</code></p>
                        </div>
                    </div>
                    <div className="p-4 bg-white h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="year" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="promoter" stroke="#0088FE" strokeWidth={2} name="Promoter %" />
                                <Line type="monotone" dataKey="public" stroke="#00C49F" strokeWidth={2} name="Public %" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 3. Category-wise Breakdown */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Users2 className="h-4 w-4 text-[#721B65]" />
                            Category-wise Shareholding Breakdown
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">shareholdings</code></p>
                    </div>
                </div>
                <div className="p-4 bg-white overflow-hidden">
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50">
                                    <TableHead className="w-[100px]">FY</TableHead>
                                    <TableHead className="w-[120px]">Shareholders</TableHead>
                                    <TableHead className="w-[120px]">Category</TableHead>
                                    <TableHead>Indian (Shares)</TableHead>
                                    <TableHead>Indian (%)</TableHead>
                                    <TableHead>NRI (Shares)</TableHead>
                                    <TableHead>NRI (%)</TableHead>
                                    <TableHead>Foreign (Shares)</TableHead>
                                    <TableHead>Foreign (%)</TableHead>
                                    <TableHead>Central Govt (Shares)</TableHead>
                                    <TableHead>Central Govt (%)</TableHead>
                                    <TableHead>State Govt (Shares)</TableHead>
                                    <TableHead>State Govt (%)</TableHead>
                                    <TableHead>Insurance (Shares)</TableHead>
                                    <TableHead>Insurance (%)</TableHead>
                                    <TableHead>Bank (Shares)</TableHead>
                                    <TableHead>Bank (%)</TableHead>
                                    <TableHead>Mutual Funds (Shares)</TableHead>
                                    <TableHead>Mutual Funds (%)</TableHead>
                                    <TableHead>VC (Shares)</TableHead>
                                    <TableHead>VC (%)</TableHead>
                                    <TableHead>Body Corp (Shares)</TableHead>
                                    <TableHead>Body Corp (%)</TableHead>
                                    <TableHead>Others (Shares)</TableHead>
                                    <TableHead>Others (%)</TableHead>
                                    <TableHead>Total (Shares)</TableHead>
                                    <TableHead>Total (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.map((row: any, idx: number) => (
                                    <TableRow key={idx}>
                                        <TableCell><Input value={row.financialYear || ''} onChange={(e) => updateRow(idx, 'financialYear', e.target.value)} className="h-8 text-xs w-20" /></TableCell>
                                        <TableCell><Input value={row.shareholders || ''} onChange={(e) => updateRow(idx, 'shareholders', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.category || ''} onChange={(e) => updateRow(idx, 'category', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.indian_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'indian_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.indian_held_percentage_of_share || ''} onChange={(e) => updateRow(idx, 'indian_held_percentage_of_share', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.nri_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'nri_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.nri_held_percentage_of_share || ''} onChange={(e) => updateRow(idx, 'nri_held_percentage_of_share', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.foreign_held_other_than_nri_no_of_shares || ''} onChange={(e) => updateRow(idx, 'foreign_held_other_than_nri_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.foreign_held_other_than_nri_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'foreign_held_other_than_nri_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.central_government_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'central_government_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.central_government_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'central_government_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.state_government_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'state_government_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.state_government_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'state_government_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.insurance_company_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'insurance_company_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.insurance_company_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'insurance_company_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.bank_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'bank_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.bank_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'bank_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.mutual_funds_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'mutual_funds_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.mutual_funds_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'mutual_funds_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.venture_capital_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'venture_capital_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.venture_capital_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'venture_capital_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.body_corporate_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'body_corporate_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.body_corporate_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'body_corporate_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.others_held_no_of_shares || ''} onChange={(e) => updateRow(idx, 'others_held_no_of_shares', e.target.value)} className="h-8 text-xs w-24" /></TableCell>
                                        <TableCell><Input value={row.others_held_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'others_held_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16" /></TableCell>
                                        <TableCell><Input value={row.total_no_of_shares || ''} onChange={(e) => updateRow(idx, 'total_no_of_shares', e.target.value)} className="h-8 text-xs w-24 border-blue-200 bg-blue-50/20" /></TableCell>
                                        <TableCell><Input value={row.total_percentage_of_shares || ''} onChange={(e) => updateRow(idx, 'total_percentage_of_shares', e.target.value)} className="h-8 text-xs w-16 border-blue-200 bg-blue-50/20" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            {/* 4. Shareholding Summary */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Users2 className="h-4 w-4 text-[#721B65]" />
                            Shareholding Summary (Public/Promoter Split)
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">shareholdings_summary</code></p>
                    </div>
                </div>
                <div className="p-4 bg-white overflow-hidden">
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50">
                                    <TableHead>FY</TableHead>
                                    <TableHead>Total Equity</TableHead>
                                    <TableHead>Promoter (%)</TableHead>
                                    <TableHead>Public (%)</TableHead>
                                    <TableHead>Total (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {summary.map((s: any, idx: number) => (
                                    <TableRow key={idx}>
                                        <TableCell><Input value={s.financialYear || ''} onChange={(e) => updateSummary(idx, 'financialYear', e.target.value)} className="h-8 text-xs" /></TableCell>
                                        <TableCell><Input value={s.total_equity_shares || ''} onChange={(e) => updateSummary(idx, 'total_equity_shares', e.target.value)} className="h-8 text-xs" /></TableCell>
                                        <TableCell><Input value={s.promoter || ''} onChange={(e) => updateSummary(idx, 'promoter', e.target.value)} className="h-8 text-xs" /></TableCell>
                                        <TableCell><Input value={s.public || ''} onChange={(e) => updateSummary(idx, 'public', e.target.value)} className="h-8 text-xs" /></TableCell>
                                        <TableCell><Input value={s.total || ''} onChange={(e) => updateSummary(idx, 'total', e.target.value)} className="h-8 text-xs" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            {/* 5. Marquee Investors Section */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <Users2 className="h-4 w-4 text-[#721B65]" />
                            Marquee Investors ({">"}5% Holders & Directors)
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Manual Input / Sync from other sources</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => {
                        const newMarquee = [...(form.marqueeInvestors || []), { name: '', type: 'Individual', shares: 0, percentage: 0, entryPrice: 0, cmp: parseFloat(form.ltp) || 0, unrealizedGainLoss: 0 }];
                        update('marqueeInvestors', newMarquee);
                    }} className="h-7 text-[10px] font-bold gap-1 bg-white border-gray-200 shadow-sm text-[#721B65]">
                        <Plus className="h-3 w-3" /> Add Investor
                    </Button>
                </div>
                <div className="p-4 bg-white">
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <Table>
                            <TableHeader className="bg-gray-50/30">
                                <TableRow className="hover:bg-transparent border-gray-100">
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Investor Name</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Type</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Shares</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Holding %</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Entry Price</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">CMP</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Unrealized G/L</TableHead>
                                    <TableHead className="w-10 h-10"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Array.isArray(form.marqueeInvestors) && form.marqueeInvestors.length > 0 ? (
                                    form.marqueeInvestors.map((inv: any, idx: number) => {
                                        const updateInv = (field: string, val: any) => {
                                            const next = [...form.marqueeInvestors];
                                            next[idx] = { ...next[idx], [field]: val };
                                            // Recalculate G/L if price or shares change
                                            if (field === 'entryPrice' || field === 'cmp' || field === 'shares') {
                                                const ep = parseFloat(next[idx].entryPrice) || 0;
                                                const cp = parseFloat(next[idx].cmp) || 0;
                                                const sh = parseFloat(next[idx].shares) || 0;
                                                next[idx].unrealizedGainLoss = (ep > 0) ? (cp - ep) * sh : 0;
                                            }
                                            update('marqueeInvestors', next);
                                        };

                                        return (
                                            <TableRow key={idx} className="hover:bg-gray-50/50 border-gray-50">
                                                <TableCell>
                                                    <Input value={inv.name || ''} onChange={e => updateInv('name', e.target.value)} className="h-8 text-xs font-medium border-gray-200" />
                                                </TableCell>
                                                <TableCell>
                                                    <select value={inv.type || 'Individual'} onChange={e => updateInv('type', e.target.value)}
                                                        className="h-8 w-full rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#721B65]">
                                                        <option value="Individual">Individual</option>
                                                        <option value="PE/VC">PE/VC</option>
                                                        <option value="Family Office">Family Office</option>
                                                        <option value="Corporate">Corporate</option>
                                                    </select>
                                                </TableCell>
                                                <TableCell><Input type="number" value={inv.shares || ''} onChange={e => updateInv('shares', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell><Input type="number" value={inv.percentage || ''} onChange={e => updateInv('percentage', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell><Input type="number" value={inv.entryPrice || ''} onChange={e => updateInv('entryPrice', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell><Input type="number" value={inv.cmp || ''} onChange={e => updateInv('cmp', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell>
                                                    <div className={`text-xs font-bold ${inv.unrealizedGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        ₹{Math.abs(inv.unrealizedGainLoss || 0).toLocaleString()}
                                                        {inv.unrealizedGainLoss >= 0 ? ' ▲' : ' ▼'}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Button variant="ghost" size="icon" onClick={() => {
                                                        const next = form.marqueeInvestors.filter((_: any, i: number) => i !== idx);
                                                        update('marqueeInvestors', next);
                                                    }} className="h-7 w-7 text-gray-300 hover:text-red-500 hover:bg-red-50">
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-24 text-center text-xs text-gray-400 italic">
                                            No marquee investors found. Sync from Probe or add manually.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            {/* 6. Funding Rounds Section */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-[#721B65]" />
                            Fund Raised / Funding Rounds
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Manual Input / Sync from other sources</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {form.fundingRounds && form.fundingRounds.length > 0 && (
                            <div className="flex items-center gap-4 mr-4 px-3 py-1 bg-white rounded-full border border-gray-100 shadow-sm">
                                <div className="flex flex-col">
                                    <span className="text-[8px] text-gray-400 uppercase font-bold leading-none">Last Round Premium</span>
                                    <span className="text-xs font-bold text-[#721B65]">₹{(parseFloat(form.fundingRounds[0].premium) || 0).toLocaleString()}</span>
                                </div>
                                <div className="h-6 w-[1px] bg-gray-100"></div>
                                <div className="flex flex-col">
                                    <span className="text-[8px] text-gray-400 uppercase font-bold leading-none">CMP vs Last</span>
                                    {(() => {
                                        const lastPrice = parseFloat(form.fundingRounds[0].premium) || 0;
                                        const cmp = parseFloat(form.ltp) || 0;
                                        if (lastPrice === 0) return <span className="text-xs font-bold text-gray-400">-</span>;
                                        const diff = ((cmp - lastPrice) / lastPrice) * 100;
                                        return (
                                            <span className={`text-xs font-bold ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {diff >= 0 ? 'Premium ' : 'Discount '}
                                                {Math.abs(diff).toFixed(1)}%
                                            </span>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                        <Button variant="outline" size="sm" onClick={() => {
                            const next = [...(form.fundingRounds || []), { type: 'Equity', date: '', amount: 0, securities: 0, premium: 0 }];
                            update('fundingRounds', next);
                        }} className="h-7 text-[10px] font-bold gap-1 bg-white border-gray-200 shadow-sm text-[#721B65]">
                            <Plus className="h-3 w-3" /> Add Round
                        </Button>
                    </div>
                </div>
                <div className="p-4 bg-white space-y-4">
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <Table>
                            <TableHeader className="bg-gray-50/30">
                                <TableRow className="hover:bg-transparent border-gray-100">
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Allotment Type</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Allotment Date</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Total Amount Raised</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Securities Allotted</TableHead>
                                    <TableHead className="text-[10px] font-bold text-gray-400 uppercase tracking-widest h-10">Premium/Security</TableHead>
                                    <TableHead className="w-10 h-10"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Array.isArray(form.fundingRounds) && form.fundingRounds.length > 0 ? (
                                    form.fundingRounds.map((round: any, idx: number) => {
                                        const updateRound = (field: string, val: any) => {
                                            const next = [...form.fundingRounds];
                                            next[idx] = { ...next[idx], [field]: val };
                                            update('fundingRounds', next);
                                        };

                                        return (
                                            <TableRow key={idx} className="hover:bg-gray-50/50 border-gray-50">
                                                <TableCell>
                                                    <Input value={round.type || ''} onChange={e => updateRound('type', e.target.value)} className="h-8 text-xs font-medium border-gray-200" />
                                                </TableCell>
                                                <TableCell>
                                                    <Input type="date" value={round.date || ''} onChange={e => updateRound('date', e.target.value)} className="h-8 text-xs border-gray-200" />
                                                </TableCell>
                                                <TableCell><Input type="number" value={round.amount ?? ''} onChange={e => updateRound('amount', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell><Input type="number" value={round.securities ?? ''} onChange={e => updateRound('securities', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell><Input type="number" value={round.premium ?? ''} onChange={e => updateRound('premium', e.target.value)} className="h-8 text-xs border-gray-200" /></TableCell>
                                                <TableCell>
                                                    <Button variant="ghost" size="icon" onClick={() => {
                                                        const next = form.fundingRounds.filter((_: any, i: number) => i !== idx);
                                                        update('fundingRounds', next);
                                                    }} className="h-7 w-7 text-gray-300 hover:text-red-500 hover:bg-red-50">
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-xs text-gray-400 italic">
                                            No funding rounds found. Sync from Probe or add manually.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Valuation Comparison Footer */}
                    {form.fundingRounds && form.fundingRounds.length > 0 && (
                        <div className="p-4 bg-gray-50/30 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                                <div className="p-2 bg-purple-50 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                    <div className="text-[10px] text-gray-400 uppercase font-bold">Last Round Valuation</div>
                                    <div className="text-sm font-bold">
                                        ₹{((parseFloat(form.totalShares) || 0) * (parseFloat(form.fundingRounds[0].premium) || 0)).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-[#721B65]/5 rounded-lg border border-[#721B65]/10">
                                <div className="p-2 bg-[#721B65]/10 rounded-lg">
                                    <IconPieChart className="h-4 w-4 text-[#721B65]" />
                                </div>
                                <div>
                                    <div className="text-[10px] text-[#721B65]/60 uppercase font-bold">Current Valuation (at CMP)</div>
                                    <div className="text-sm font-bold text-[#721B65]">
                                        ₹{((parseFloat(form.totalShares) || 0) * (parseFloat(form.ltp) || 0)).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
