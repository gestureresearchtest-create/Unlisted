'use client';

import React from 'react';

interface Company {
    id: string;
    name: string;
    sector: string;
    price: string;
    change: string;
    status: string;
}

interface WatchlistTableProps {
    companies: Company[];
    isPremium?: boolean;
}

const WatchlistTable = ({ companies, isPremium = false }: WatchlistTableProps) => {
    return (
        <div className="bg-white rounded-[2.5rem] border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div>
                    <h2 className="text-xs font-extrabold text-gray-900 uppercase tracking-[0.2em] mb-2">Monitoring Universe</h2>
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Real-time indicative pricing & liquidity status</p>
                </div>
                {!isPremium && (
                    <div className="bg-amber-50 px-6 py-2 rounded-2xl border border-amber-100 flex items-center gap-3">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Free Plan: Max 5 Companies</span>
                        <div className="w-px h-3 bg-amber-200" />
                        <button className="text-[10px] font-extrabold text-primary uppercase tracking-widest hover:underline">Upgrade</button>
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-50">
                        <tr>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Company Asset</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sector</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Indicative Price</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">24H Change</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {companies.map((company) => (
                            <tr key={company.id} className="hover:bg-gray-50/80 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 font-bold text-sm group-hover:bg-primary-light group-hover:text-primary transition-colors">
                                            {company.name[0]}
                                        </div>
                                        <div className="font-bold text-gray-900 text-[15px] tracking-tight">{company.name}</div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{company.sector}</span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <span className="text-sm font-bold text-gray-900">{company.price}</span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <span className={`text-[11px] font-bold ${company.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                        {company.change}
                                    </span>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-widest">
                                        <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                                        {company.status}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <button className="bg-primary text-white px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-primary-hover shadow-md shadow-primary/20 transition-all">
                                        Trade
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-8 bg-gray-50/30">
                <button
                    disabled={!isPremium && companies.length >= 5}
                    className="w-full md:w-auto border border-dashed border-gray-300 rounded-2xl px-10 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest hover:border-primary hover:text-primary hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    + Add Asset to Watchlist {!isPremium && '(Limit Reached)'}
                </button>
            </div>
        </div>
    );
};

export default WatchlistTable;
