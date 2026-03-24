'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { defaultUser, type UserState } from '@/lib/figma/userContext';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter } from 'next/navigation';

const DealRow = ({ id, participant, company, qty, price, type, time, isBlurred }: {
    id: string,
    participant: string,
    company: string,
    qty: string,
    price: string,
    type: 'Buy' | 'Sell',
    time: string,
    isBlurred: boolean
}) => (
    <div className="grid grid-cols-12 px-8 py-5 items-center hover:bg-gray-50/50 transition-colors border-b border-gray-50 select-none">
        <div className="col-span-1 text-xs font-bold text-gray-400">#{id}</div>
        <div className="col-span-2">
            <p className="text-sm font-bold text-gray-900">{participant}</p>
        </div>
        <div className="col-span-3">
            <p className="text-sm font-bold text-primary">{company}</p>
        </div>
        <div className={`col-span-2 text-right ${isBlurred ? 'blur-[4px] opacity-40' : ''}`}>
            <p className="text-sm font-bold text-gray-900">{qty}</p>
        </div>
        <div className={`col-span-2 text-right ${isBlurred ? 'blur-[4px] opacity-40' : ''}`}>
            <p className="text-sm font-bold text-gray-900">{price}</p>
        </div>
        <div className="col-span-1 text-center">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${type === 'Buy' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {type}
            </span>
        </div>
        <div className={`col-span-1 text-right text-[10px] font-bold text-gray-400 uppercase ${isBlurred ? 'blur-[3px] opacity-30' : ''}`}>
            {time}
        </div>
    </div>
);

export default function DealsPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const router = useRouter();

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    return (
        <main className="min-h-screen bg-gray-50/50 pb-20">
            <Header
                currentView="deals"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />

            <div className="max-w-[1440px] mx-auto px-4 md:px-6 pt-8 md:pt-12">
                <header className="mb-8 md:mb-12 text-center md:text-left">
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Live Deals Flow</h1>
                    <p className="text-secondary text-[10px] md:text-sm font-medium uppercase tracking-widest">Real-time Indicative Matching Activity</p>
                </header>

                <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] border border-gray-200 shadow-sm overflow-hidden mb-8">
                    {/* Header Banner */}
                    <div className="bg-[#F2E6EF] border-b border-[#EBD5E6] px-4 md:px-8 py-3 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-[#721B65] uppercase tracking-[0.2em] truncate mr-2">Institutional Order Flow</span>
                        <span className="text-[10px] font-bold text-[#721B65]/60 uppercase tracking-widest shrink-0">Updated: Real-time</span>
                    </div>

                    <div className="relative">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-50">
                                    <tr>
                                        <th className="hidden lg:table-cell px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deal ID</th>
                                        <th className="px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Participant</th>
                                        <th className="px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Asset</th>
                                        <th className="hidden sm:table-cell px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Qty</th>
                                        <th className="px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Price (Est.)</th>
                                        <th className="hidden sm:table-cell px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Type</th>
                                        <th className="hidden md:table-cell px-4 md:px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {[
                                        { id: '#DEAL-2091', part: 'Retail Invs.', asset: 'Swiggy', qty: '2,500', price: '₹415.50', type: 'Buy', time: '14:20:12' },
                                        { id: '#DEAL-2090', part: 'HNI Client', asset: 'NSE India', qty: '500', price: '₹4,821', type: 'Sell', time: '14:18:45' },
                                        { id: '#DEAL-2089', part: 'Inst. Fund', asset: 'Reliance Ret.', qty: '50,000', price: '₹1,210', type: 'Buy', time: '14:15:30' },
                                        { id: '#DEAL-2088', part: 'Retail Invs.', asset: 'Hero Fincorp', qty: '1,200', price: '₹1,044', type: 'Sell', time: '14:12:01' },
                                        { id: '#DEAL-2087', part: 'HNI Client', asset: 'Swiggy', qty: '7,000', price: '₹415.75', type: 'Buy', time: '14:10:55' },
                                    ].map((deal, i) => (
                                        <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="hidden lg:table-cell px-4 md:px-8 py-5 text-[11px] font-bold text-gray-400 uppercase font-mono">{deal.id}</td>
                                            <td className="px-4 md:px-8 py-5">
                                                <div className="text-sm font-bold text-gray-700">{deal.part}</div>
                                                <div className="sm:hidden mt-0.5">
                                                    <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${deal.type === 'Buy' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                        {deal.type}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-8 py-5 text-sm font-bold text-gray-900">{deal.asset}</td>
                                            <td className="hidden sm:table-cell px-4 md:px-8 py-5 text-sm font-bold text-right text-gray-900 group-hover:blur-none transition-all blur-[5px] opacity-20">{deal.qty}</td>
                                            <td className="px-4 md:px-8 py-5 text-sm font-bold text-right text-gray-900 blur-[5px] opacity-20">{deal.price}</td>
                                            <td className="hidden sm:table-cell px-4 md:px-8 py-5 text-center">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${deal.type === 'Buy' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                    {deal.type}
                                                </span>
                                            </td>
                                            <td className="hidden md:table-cell px-4 md:px-8 py-5 text-right text-xs font-bold text-gray-400 blur-[3px] opacity-30">{deal.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Premium Overlay */}
                        <div className="absolute inset-0 top-[100px] bg-white/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4 md:p-8">
                            <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl border border-gray-100 max-w-lg text-center">
                                <div className="w-12 h-12 md:w-16 md:h-16 bg-primary-light text-primary rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="scale-75 md:scale-100">
                                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                </div>
                                <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Upgrade to Premium</h3>
                                <p className="text-gray-500 text-xs md:text-sm font-medium mb-6 md:mb-8">
                                    Full visibility on deal quantity, exact pricing, and timestamps is restricted to Institutional Premium members.
                                </p>
                                <button className="w-full bg-primary text-white py-3 md:py-4 rounded-xl text-[10px] md:text-xs font-extrabold uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all">
                                    Unlock Institutional Stream
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Banner */}
                <div className="bg-gray-100 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 text-center border border-gray-200">
                    <p className="text-[8px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                        Disclaimer: Indicative Matching activity refers to reported interest only. Settlement happens offline via authorized depositories.
                    </p>
                </div>
            </div>
        </main>
    );
}
