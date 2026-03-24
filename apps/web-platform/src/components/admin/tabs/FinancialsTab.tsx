"use client";
import React from "react";
import { BarChart3 } from "lucide-react";
import type { TabProps } from "./TabProps";

export function FinancialsTab({ form, update, natureFilter, setNatureFilter }: TabProps) {
    return (
        <div className="space-y-8">
            {/* --- PARENT NATURE TOGGLE --- */}
            <div className="flex items-center justify-between bg-gray-50 border border-gray-100 p-4 rounded-2xl shadow-sm">
                <div>
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-[#721B65]" />
                        Financial Context
                    </h3>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">Applies to P&L, Balance Sheet, and Cash Flow</p>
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

            {/* Profit & Loss Statement */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            Profit & Loss Statement <span className="text-[#721B65] ml-1 opacity-60 font-medium">({natureFilter === 'standalone' ? 'SA' : 'CONSO'})</span>
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].pnl</code> · All figures in ₹ Cr</p>
                    </div>
                </div>
                <div className="p-4 bg-white">
                    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white">
                        <table className="w-full text-xs text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-3 py-2.5 font-bold text-gray-500 uppercase tracking-wider w-64">Particulars</th>
                                {form.pnl.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <th key={`${r.fy}-${r.nature}`} className="px-3 py-2.5 font-bold text-gray-700 text-right whitespace-nowrap">{r.fy}</th>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Filing Type</td>
                                {form.pnl.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`ft-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingType ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700 uppercase">{r.filingType}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/60 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Reporting Standard</td>
                                {form.pnl.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`fs-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingStandard ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 uppercase">{r.filingStandard}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {([
                                { key: 'netRevenue', label: 'Net Revenue', head: true },
                                { key: 'costOfMaterials', label: 'Cost of Materials Consumed' },
                                { key: 'purchasesOfStock', label: 'Purchases of Stock in Trade' },
                                { key: 'inventoryChanges', label: 'Changes in Inventories' },
                                { key: 'employeeBenefits', label: 'Employee Benefit Expense' },
                                { key: 'otherExpenses', label: 'Other Expenses' },
                                { key: 'totalOperatingCost', label: 'Total Operating Cost', head: true },
                                { key: 'operatingProfit', label: 'EBITDA (Op. Profit)', head: true },
                                { key: 'otherIncome', label: 'Other Income' },
                                { key: 'depreciation', label: 'Depreciation' },
                                { key: 'pbit', label: 'PBIT', head: true },
                                { key: 'interest', label: 'Interest' },
                                { key: 'pbt', label: 'Profit Before Tax', head: true },
                                { key: 'incomeTax', label: 'Income Tax' },
                                { key: 'netProfit', label: 'Profit After Tax (PAT)', head: true },
                                { key: 'managerialRemuneration', label: 'Managerial Remuneration' },
                                { key: 'auditorPayment', label: 'Auditor Payment' },
                            ] as { key: string; label: string; head?: boolean }[]).map(({ key, label, head }) => (
                                <tr key={key} className={`hover:bg-gray-50/80 transition-colors ${head ? 'bg-amber-50/30 font-bold' : ''} ${key === 'netProfit' ? 'bg-green-50/30' : ''}`}>
                                    <td className="px-3 py-1.5 font-medium text-gray-700 whitespace-nowrap pl-4 border-l-2 border-transparent hover:border-[#721B65]">{label}</td>
                                    {form.pnl.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => {
                                        const realIdx = form.pnl.indexOf(r);
                                        return (
                                            <td key={`${r.fy}-${r.nature}`} className="px-2 py-1">
                                                <input type="number" step="any" value={r[key] ?? ""} onChange={e => { const next = [...form.pnl]; next[realIdx] = { ...next[realIdx], [key]: e.target.value }; update('pnl', next); }} placeholder="—"
                                                    className={`w-28 text-right bg-white border border-gray-200 rounded-lg px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-[#721B65]/40 placeholder:text-gray-300 transition-all ${head ? 'font-bold text-gray-900 border-gray-300 shadow-sm' : ''}`} />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

            {/* Balance Sheet */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            Balance Sheet <span className="text-[#721B65] ml-1 opacity-60 font-medium">({natureFilter === 'standalone' ? 'SA' : 'CONSO'})</span>
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].balance_sheet</code> · All figures in ₹ Cr</p>
                    </div>
                </div>
                <div className="p-4 bg-white">
                    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white">
                        <table className="w-full text-xs text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-3 py-2.5 font-bold text-gray-500 uppercase tracking-wider w-64">Particulars</th>
                                {form.balanceSheet.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <th key={`${r.fy}-${r.nature}`} className="px-3 py-2.5 font-bold text-gray-700 text-right whitespace-nowrap">{r.fy}</th>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Filing Type</td>
                                {form.balanceSheet.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`ft-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingType ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700 uppercase">{r.filingType}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/60 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Reporting Standard</td>
                                {form.balanceSheet.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`fs-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingStandard ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 uppercase">{r.filingStandard}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {([
                                { key: 'equityCapital', label: 'Share Capital', section: 'liabilities' },
                                { key: 'reserves', label: 'Reserves & Surplus', section: 'liabilities' },
                                { key: 'totalEquity', label: 'Total Equity', section: 'subtotal' },
                                { key: 'longTermBorrowings', label: 'Long-Term Borrowings', section: 'liabilities' },
                                { key: 'totalNonCurrentLiabilities', label: 'Total Non-Current Liab.', section: 'subtotal' },
                                { key: 'shortTermBorrowings', label: 'Short-Term Borrowings', section: 'liabilities' },
                                { key: 'tradePayables', label: 'Trade Payables', section: 'liabilities' },
                                { key: 'otherCurrentLiabilities', label: 'Other Current Liabilities', section: 'liabilities' },
                                { key: 'totalCurrentLiabilities', label: 'Total Current Liab.', section: 'subtotal' },
                                { key: 'totalLiabilities', label: 'Total Liabilities', section: 'total' },
                                { key: 'tangibleAssets', label: 'Tangible Assets', section: 'assets' },
                                { key: 'intangibleAssets', label: 'Intangible Assets', section: 'assets' },
                                { key: 'netFixedAssets', label: 'Net Fixed Assets', section: 'assets' },
                                { key: 'noncurrentInvestments', label: 'Non-Current Investments', section: 'assets' },
                                { key: 'totalOtherNonCurrentAssets', label: 'Other Non-Current Assets', section: 'subtotal' },
                                { key: 'currentInvestments', label: 'Current Investments', section: 'assets' },
                                { key: 'inventories', label: 'Inventories', section: 'assets' },
                                { key: 'tradeReceivables', label: 'Trade Receivables', section: 'assets' },
                                { key: 'cashAndBank', label: 'Cash & Bank Balances', section: 'assets' },
                                { key: 'totalCurrentAssets', label: 'Total Current Assets', section: 'subtotal' },
                                { key: 'totalAssets', label: 'Total Assets', section: 'total' },
                            ] as { key: string; label: string; section: string }[]).map(({ key, label, section }) => (
                                <tr key={key} className={`hover:bg-gray-50 ${section === 'total' ? 'bg-[#721B65]/5 font-bold border-t-2 border-[#721B65]/20' : ''} ${section === 'subtotal' ? 'bg-gray-50/80 font-semibold' : ''}`}>
                                    <td className="px-3 py-1.5 font-medium text-gray-700 whitespace-nowrap">{label}</td>
                                    {form.balanceSheet.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => {
                                        const realIdx = form.balanceSheet.indexOf(r);
                                        return (
                                            <td key={`${r.fy}-${r.nature}`} className="px-2 py-1">
                                                <input type="number" step="any" value={r[key] ?? ""} onChange={e => { const next = [...form.balanceSheet]; next[realIdx] = { ...next[realIdx], [key]: e.target.value }; update('balanceSheet', next); }} placeholder="—"
                                                    className="w-24 text-right bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[#721B65]/40 placeholder:text-gray-300" />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

            {/* Cash Flow */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            Cash Flow Statement <span className="text-[#721B65] ml-1 opacity-60 font-medium">({natureFilter === 'standalone' ? 'SA' : 'CONSO'})</span>
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Probe42 → <code className="bg-gray-100 px-1 rounded">financials[].cash_flow</code> · All figures in ₹ Cr</p>
                    </div>
                </div>
                <div className="p-4 bg-white">
                    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white">
                        <table className="w-full text-xs text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-3 py-2.5 font-bold text-gray-500 uppercase tracking-wider w-64">Particulars</th>
                                {form.cashFlow.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <th key={`${r.fy}-${r.nature}`} className="px-3 py-2.5 font-bold text-gray-700 text-right whitespace-nowrap">{r.fy}</th>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Filing Type</td>
                                {form.cashFlow.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`ft-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingType ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700 uppercase">{r.filingType}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                            <tr className="bg-gray-50/60 border-b border-gray-100">
                                <td className="px-3 py-1 text-[9px] font-semibold text-gray-400 uppercase">Reporting Standard</td>
                                {form.cashFlow.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => (
                                    <td key={`fs-${r.fy}-${r.nature}`} className="px-3 py-1 text-right">
                                        {r.filingStandard ? <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 uppercase">{r.filingStandard}</span> : <span className="text-gray-300 text-[9px]">—</span>}
                                    </td>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {([
                                { key: 'profitBeforeTax', label: 'Profit Before Tax', section: 'row' },
                                { key: 'adjFinanceCostDeprn', label: 'Adj. Finance Cost & Depreciation', section: 'row' },
                                { key: 'adjCurrentNonCurrentAssets', label: 'Adj. Current & Non-Current Assets', section: 'row' },
                                { key: 'adjCurrentNonCurrentLiab', label: 'Adj. Current & Non-Current Liabilities', section: 'row' },
                                { key: 'operating', label: 'Net Cash from Operating', section: 'subtotal' },
                                { key: 'purchaseOfAssets', label: 'Purchase of Assets (Outflow)', section: 'row' },
                                { key: 'saleOfAssets', label: 'Sale of Assets (Inflow)', section: 'row' },
                                { key: 'investing', label: 'Net Cash from Investing', section: 'subtotal' },
                                { key: 'repaymentOfCapital', label: 'Repayment of Capital & Borrowings', section: 'row' },
                                { key: 'raisingCapital', label: 'Raising Capital & Borrowings (Inflow)', section: 'row' },
                                { key: 'interestDividends', label: 'Interest & Dividends Paid', section: 'row' },
                                { key: 'financing', label: 'Net Cash from Financing', section: 'subtotal' },
                                { key: 'netCashFlow', label: 'Net Increase / Decrease in Cash', section: 'total' },
                                { key: 'closingCash', label: 'Closing Cash & Equivalents', section: 'total' },
                            ] as { key: string; label: string; section: string }[]).map(({ key, label, section }) => (
                                <tr key={key} className={`hover:bg-gray-50 ${section === 'total' ? 'bg-[#721B65]/5 font-bold border-t-2 border-[#721B65]/20' : ''} ${section === 'subtotal' ? 'bg-gray-50/80 font-semibold' : ''}`}>
                                    <td className="px-3 py-1.5 font-medium text-gray-700 whitespace-nowrap">{label}</td>
                                    {form.cashFlow.filter((r: any) => r.nature === natureFilter).slice(0, 5).map((r: any) => {
                                        const realIdx = form.cashFlow.indexOf(r);
                                        return (
                                            <td key={`${r.fy}-${r.nature}`} className="px-2 py-1">
                                                <input type="number" step="any" value={r[key] ?? ""} onChange={e => { const next = [...form.cashFlow]; next[realIdx] = { ...next[realIdx], [key]: e.target.value }; update('cashFlow', next); }} placeholder="—"
                                                    className="w-24 text-right bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[#721B65]/40 placeholder:text-gray-300" />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    );
}
