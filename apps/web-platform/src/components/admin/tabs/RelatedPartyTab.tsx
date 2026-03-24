"use client";
import React from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TabProps } from "./TabProps";

// ─── editable RPT table ─────────────────────────────────────────────────────
function RPTTable({
    rows,
    cols,
    revenue,
    onUpdate,
    onAdd,
    onDelete,
}: {
    rows: any[];
    cols: string[];
    revenue: number;
    onUpdate: (i: number, col: string, val: string) => void;
    onAdd: () => void;
    onDelete: (i: number) => void;
}) {
    return (
        <div>
            {rows.length === 0 ? (
                <p className="text-[10px] text-gray-400 italic py-2 text-center">
                    No data — sync from Probe or add manually
                </p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {cols.map(c => (
                                    <th key={c} className="px-2 py-2 text-[9px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                        {c.replace(/_/g, ' ')}
                                    </th>
                                ))}
                                <th className="px-1 w-6" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {rows.map((r, i) => {
                                const amt = parseFloat(r.amount || '0');
                                const flagRPT = revenue > 0 && amt > revenue * 0.1;
                                return (
                                    <tr key={i} className={`group hover:bg-gray-50 ${flagRPT ? 'bg-red-50/60' : ''}`}>
                                        {cols.map(c => (
                                            <td key={c} className="px-1 py-1">
                                                <div className="relative">
                                                    <Input
                                                        value={r[c] ?? ''}
                                                        onChange={e => onUpdate(i, c, e.target.value)}
                                                        placeholder="—"
                                                        className={`h-6 text-[10px] border-gray-200 bg-white min-w-[70px] focus:ring-[#721B65]/40 ${c === 'amount' ? `font-mono text-right ${flagRPT ? 'text-red-600 font-bold' : ''}` : ''}`}
                                                    />
                                                    {c === 'amount' && flagRPT && (
                                                        <span className="absolute -top-1.5 right-0 text-[7px] bg-red-500 text-white px-1 rounded">
                                                            &gt;10% Rev
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        ))}
                                        <td className="px-1 py-1 text-center">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => onDelete(i)}
                                            >
                                                <Trash2 className="h-3 w-3 text-red-400" />
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            <button
                type="button"
                onClick={onAdd}
                className="mt-2 flex items-center gap-1 text-[10px] font-bold text-[#721B65] hover:underline"
            >
                <Plus className="h-3 w-3" /> Add Row
            </button>
        </div>
    );
}

// ─── blank RPT row template ──────────────────────────────────────────────────
const blankRPTRow = (partyType: string) => ({
    partyType,
    financial_year: '',
    name: '',
    legal_name: '',
    cin: '',
    din: '',
    relationship: '',
    type_of_transaction: '',
    amount: '',
});

// ─── main component ──────────────────────────────────────────────────────────
export function RelatedPartyTab({ form, update, natureFilter, setNatureFilter }: TabProps) {
    const rpt: any[] = Array.isArray(form.relatedParties) ? form.relatedParties : [];

    // ── helpers ──────────────────────────────────────────────────────────────
    const byType = (types: string[]) =>
        rpt.filter(r => types.includes((r.partyType || '').toLowerCase()));

    const isLoanLike = (r: any) => /(loan|advance|guarantee|borrow)/i.test(r.type_of_transaction || '');

    const latestPnl = (form.pnl || [])
        .filter((r: any) => r.nature === natureFilter)
        .sort((a: any, b: any) => b.fy.localeCompare(a.fy))[0];
    const revenue = parseFloat(latestPnl?.netRevenue || latestPnl?.revenue || '0');

    // ── RPT row mutators ─────────────────────────────────────────────────────
    const updateRPTRow = (i: number, col: string, val: string) => {
        const next = [...rpt];
        next[i] = { ...next[i], [col]: val };
        update('relatedParties', next);
    };

    const addRPTRow = (partyType: string) => {
        update('relatedParties', [...rpt, blankRPTRow(partyType)]);
    };

    const deleteRPTRow = (i: number) => {
        update('relatedParties', rpt.filter((_, idx) => idx !== i));
    };

    // ── financialParams ──────────────────────────────────────────────────────
    const fpRows: any[] = Array.isArray(form.financialParams) ? form.financialParams : [];
    const fpFiltered = fpRows
        .filter((p: any) => (p.nature || '').toUpperCase() === natureFilter.toUpperCase())
        .sort((a: any, b: any) => Number(a.year) - Number(b.year));
    const fpCols = fpFiltered.slice(-5);

    const pnlFor = (fpYear: string) => {
        const fyStr = 'Mar-' + String(fpYear).slice(-2);
        return (form.pnl || []).find((r: any) =>
            r.fy === fyStr && (r.nature || '').toLowerCase() === natureFilter.toLowerCase()
        );
    };

    // update a financialParam field
    const updateFP = (fpYear: string, field: string, val: any) => {
        const next = fpRows.map(p =>
            String(p.year) === String(fpYear) && (p.nature || '').toUpperCase() === natureFilter.toUpperCase()
                ? { ...p, [field]: val }
                : p
        );
        update('financialParams', next);
    };

    // update a pnl row field
    const updatePNL = (fpYear: string, field: string, val: any) => {
        const fyStr = 'Mar-' + String(fpYear).slice(-2);
        const next = (form.pnl || []).map((r: any) =>
            r.fy === fyStr && (r.nature || '').toLowerCase() === natureFilter.toLowerCase()
                ? { ...r, [field]: val }
                : r
        );
        update('pnl', next);
    };

    // standard cols for RPT tables
    const PARTY_COLS = ['financial_year', 'name', 'legal_name', 'cin', 'relationship', 'type_of_transaction', 'amount'];
    const INDIV_COLS = ['financial_year', 'name', 'legal_name', 'cin', 'din', 'relationship', 'type_of_transaction', 'amount'];

    return (
        <div className="space-y-8">
            {/* Nature toggle */}
            <div className="flex items-center justify-between bg-gray-50 border border-gray-100 p-4 rounded-2xl shadow-sm">
                <div>
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-[#721B65]" />
                        Related Party Transactions
                    </h3>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">
                        Source: Probe42 → <code className="bg-gray-100 px-1 rounded">related_party_transactions</code>
                    </p>
                </div>
                <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                    <button
                        onClick={() => setNatureFilter('standalone')}
                        className={`px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${natureFilter === 'standalone' ? 'bg-[#721B65] text-white shadow-md' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    >
                        Standalone
                    </button>
                    <button
                        onClick={() => setNatureFilter('consolidated')}
                        className={`ml-1 px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${natureFilter === 'consolidated' ? 'bg-[#721B65] text-white shadow-md' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    >
                        Consolidated
                    </button>
                </div>
            </div>

            {/* ─── Section 1: Purchase / Sales ─────────────────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            1. Purchase / Sales to Related Parties
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">related_party_transactions</code></p>
                    </div>
                    {revenue > 0 && (
                        <div className="flex">
                            <span className="text-[9px] bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded-md">
                                FLAG if &gt; 10% of Revenue (₹{(revenue * 0.1).toFixed(1)} Cr)
                            </span>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-white space-y-4">
                <div className="mb-4 space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Companies</p>
                    <RPTTable
                        rows={byType(['company'])}
                        cols={PARTY_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => updateRPTRow(rpt.indexOf(byType(['company'])[i]), col, val)}
                        onAdd={() => addRPTRow('company')}
                        onDelete={(i) => deleteRPTRow(rpt.indexOf(byType(['company'])[i]))}
                    />
                </div>

                <div className="mb-4 space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">LLP</p>
                    <RPTTable
                        rows={byType(['llp'])}
                        cols={PARTY_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => updateRPTRow(rpt.indexOf(byType(['llp'])[i]), col, val)}
                        onAdd={() => addRPTRow('llp')}
                        onDelete={(i) => deleteRPTRow(rpt.indexOf(byType(['llp'])[i]))}
                    />
                </div>

                <div className="mb-4 space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Individual</p>
                    <RPTTable
                        rows={byType(['individual'])}
                        cols={INDIV_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => updateRPTRow(rpt.indexOf(byType(['individual'])[i]), col, val)}
                        onAdd={() => addRPTRow('individual')}
                        onDelete={(i) => deleteRPTRow(rpt.indexOf(byType(['individual'])[i]))}
                    />
                </div>

                <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Others</p>
                    <RPTTable
                        rows={byType(['others', 'other', 'trust', 'huf', 'partnership'])}
                        cols={PARTY_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => {
                            const srcRows = byType(['others', 'other', 'trust', 'huf', 'partnership']);
                            updateRPTRow(rpt.indexOf(srcRows[i]), col, val);
                        }}
                        onAdd={() => addRPTRow('others')}
                        onDelete={(i) => {
                            const srcRows = byType(['others', 'other', 'trust', 'huf', 'partnership']);
                            deleteRPTRow(rpt.indexOf(srcRows[i]));
                        }}
                    />
                </div>
                </div>
            </div>

            {/* ─── Section 2: Loans ────────────────────────────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            2. Loans to / from Related Entities
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">related_party_transactions</code></p>
                    </div>
                    <div className="flex">
                        <span className="text-[9px] bg-red-100 text-red-700 font-bold px-2 py-1 rounded-md shadow-sm border border-red-200">
                            FLAG: Unsecured loans to directors
                        </span>
                    </div>
                </div>
                <div className="p-4 bg-white space-y-4">
                <div className="mb-4 space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Companies (loan-type only)</p>
                    <RPTTable
                        rows={byType(['company']).filter(isLoanLike)}
                        cols={PARTY_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => {
                            const srcRows = byType(['company']).filter(isLoanLike);
                            updateRPTRow(rpt.indexOf(srcRows[i]), col, val);
                        }}
                        onAdd={() => addRPTRow('company')}
                        onDelete={(i) => {
                            const srcRows = byType(['company']).filter(isLoanLike);
                            deleteRPTRow(rpt.indexOf(srcRows[i]));
                        }}
                    />
                </div>

                <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        Individuals <span className="ml-1 text-red-500">⚠ check for director loans</span>
                    </p>
                    <RPTTable
                        rows={byType(['individual']).filter(isLoanLike)}
                        cols={INDIV_COLS}
                        revenue={revenue}
                        onUpdate={(i, col, val) => {
                            const srcRows = byType(['individual']).filter(isLoanLike);
                            updateRPTRow(rpt.indexOf(srcRows[i]), col, val);
                        }}
                        onAdd={() => addRPTRow('individual')}
                        onDelete={(i) => {
                            const srcRows = byType(['individual']).filter(isLoanLike);
                            deleteRPTRow(rpt.indexOf(srcRows[i]));
                        }}
                    />
                </div>
                </div>
            </div>

            {/* ─── Section 3: Remuneration vs Profits ─────────────────────── */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            3. Remuneration vs Profits
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">
                            Probe42 → <code className="bg-gray-100 px-1 rounded">financial_parameters</code> +{' '}
                            <code className="bg-gray-100 px-1 rounded">financials[pnl]</code>
                        </p>
                    </div>
                    {fpCols.length === 0 && (
                        <div className="flex">
                            <span className="text-[9px] bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded-md shadow-sm border border-orange-200">
                                ⚠ No data — run Probe Sync
                            </span>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-white space-y-4">
                {fpCols.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-3 py-2 font-bold text-gray-500 uppercase tracking-wider w-64">Metric</th>
                                    {fpCols.map((fp: any) => (
                                        <th key={fp.year} className="px-3 py-2 font-bold text-gray-700 text-right">{fp.year}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {/* ── From financial_parameters ─────── */}
                                {([
                                    { key: 'employeeBenefitExpense',        label: 'Employee Benefit Expense (₹ Cr)', src: 'fp',  type: 'number' },
                                    { key: 'numberOfEmployees',             label: 'No. of Employees',                src: 'fp',  type: 'number' },
                                    { key: 'transactionRelatedPartiesAs18', label: 'AS-18 RPT Total (₹ Cr)',          src: 'fp',  type: 'number' },
                                    { key: 'grossFixedAssets',              label: 'Gross Fixed Assets (₹ Cr)',       src: 'fp',  type: 'number' },
                                    { key: 'tradeReceivableExceedingSixMonths', label: 'Trade Rec. > 6M (₹ Cr)',      src: 'fp',  type: 'number' },
                                    // ── From financials.pnl ───────────
                                    { key: 'employeeBenefits',             label: 'PnL: Employee Benefits (₹ Cr)',   src: 'pnl', type: 'number' },
                                    { key: 'netProfit',                    label: 'Profit After Tax (₹ Cr)',          src: 'pnl', type: 'number' },
                                    { key: 'managerialRemuneration',       label: 'Managerial Remuneration (₹ Cr)',   src: 'pnl', type: 'number' },
                                    // ── Computed (read-only) ───────────
                                    { key: '_remuRatio',   label: 'Remuneration Ratio (Mgr ÷ PAT)', src: 'computed', type: 'text' },
                                    { key: '_perEmployee', label: 'Per-Employee Cost (₹ Cr)',        src: 'computed', type: 'text' },
                                ] as { key: string; label: string; src: string; type: string }[]).map(({ key, label, src, type }) => (
                                    <tr key={key} className={`hover:bg-gray-50 ${src === 'computed' ? 'bg-gray-50 select-none' : ''}`}>
                                        <td className="px-3 py-1.5 font-medium text-gray-700 whitespace-nowrap text-[11px]">{label}</td>
                                        {fpCols.map((fp: any) => {
                                            const pnlRow = pnlFor(fp.year);

                                            if (src === 'computed') {
                                                const mgrRemu = Number(pnlRow?.managerialRemuneration ?? 0);
                                                const pat     = Number(pnlRow?.netProfit             ?? 0);
                                                const empEbe  = Number(fp.employeeBenefitExpense     ?? 0);
                                                const emp     = Number(fp.numberOfEmployees          ?? 0);
                                                let val: string | number | null = null;
                                                if (key === '_remuRatio')   val = pat !== 0 ? Number((mgrRemu / pat).toFixed(4)) : null;
                                                if (key === '_perEmployee') val = emp > 0   ? Number((empEbe  / emp).toFixed(4)) : null;
                                                return (
                                                    <td key={fp.year} className="px-3 py-1.5 text-right font-mono text-gray-500 text-[11px]">
                                                        {val !== null ? val : '—'}
                                                    </td>
                                                );
                                            }

                                            const curVal = src === 'fp'
                                                ? (fp[key] !== undefined && fp[key] !== null ? fp[key] : '')
                                                : (pnlRow?.[key] !== undefined && pnlRow?.[key] !== null ? pnlRow?.[key] : '');

                                            return (
                                                <td key={fp.year} className="px-2 py-1">
                                                    <Input
                                                        type={type}
                                                        step="any"
                                                        value={curVal}
                                                        onChange={e => {
                                                            const raw = type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
                                                            if (src === 'fp') updateFP(fp.year, key, raw);
                                                            else updatePNL(fp.year, key, raw);
                                                        }}
                                                        placeholder="—"
                                                        className="w-28 text-right text-[11px] border-gray-200 focus:ring-[#721B65]/40 h-7"
                                                    />
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Add a new financialParams year manually */}
                <div className="flex items-center gap-3 mt-3">
                    <button
                        type="button"
                        onClick={() => {
                            const newYear = String(new Date().getFullYear());
                            const natureStr = natureFilter.toUpperCase() as 'STANDALONE' | 'CONSOLIDATED';
                            const exists = fpRows.some(p => String(p.year) === newYear && (p.nature || '').toUpperCase() === natureStr);
                            if (!exists) {
                                update('financialParams', [
                                    ...fpRows,
                                    {
                                        year: newYear,
                                        nature: natureStr,
                                        employeeBenefitExpense: '',
                                        numberOfEmployees: '',
                                        transactionRelatedPartiesAs18: '',
                                        grossFixedAssets: '',
                                        tradeReceivableExceedingSixMonths: '',
                                    },
                                ]);
                            }
                        }}
                        className="flex items-center gap-1 text-[10px] font-bold text-[#721B65] hover:underline"
                    >
                        <Plus className="h-3 w-3" /> Add Year
                    </button>
                    <span className="text-[9px] text-gray-400">
                        Computed rows (Ratio, Per-Employee) are auto-calculated — edit source values above.
                    </span>
                </div>
            </div>
        </div>
    </div>
    );
}
