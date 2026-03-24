'use client';

import React from 'react';

const PremiumFeatures = ({ isPremium = false }: { isPremium?: boolean }) => {
    const features = [
        { label: 'AI Chatbot', icon: 'M12 2a10 10 0 0 0-9.09 14.07A10 10 0 0 0 12 22a10 10 0 0 0 9.09-14.07A10 10 0 0 0 12 2zM12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM12 9v4M12 15h.01' },
        { label: 'Institutional Reports', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8' },
        { label: 'Analyst Scorecard', icon: 'M16 17l-4-4-4 4M12 12V3M21 16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18z' },
        { label: 'Priority Alerts', icon: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0' },
        { label: 'Live Deals Flow', icon: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-12c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v1.68C7.63 6.36 6 8.93 6 12v6l-2 2v1h16v-1l-2-2v-6z' },
        { label: 'Unlimited Watchlist', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' },
    ];

    return (
        <div className="bg-white border border-gray-200 rounded-[2.5rem] shadow-sm overflow-hidden h-fit sticky top-24">
            {/* Header */}
            <div className="p-8 border-b border-gray-50">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-[0.2em]">Institutional Access</h3>
                    {isPremium ? (
                        <span className="bg-gradient-to-r from-primary to-accent-purple px-4 py-1.5 rounded-full text-[10px] font-extrabold text-white uppercase tracking-widest shadow-md shadow-primary/20">
                            Premium Active
                        </span>
                    ) : (
                        <div className="p-2 bg-gray-100 rounded-lg text-gray-400">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                        </div>
                    )}
                </div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                    Unlock professional-grade intelligence & live order matching.
                </p>
            </div>

            {/* Feature List */}
            <div className={`p-8 space-y-6 ${!isPremium ? 'opacity-80' : ''}`}>
                {features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-4 group">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shadow-sm ${isPremium ? 'bg-primary-light text-primary' : 'bg-gray-100 text-gray-300'}`}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d={feature.icon} />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <p className={`text-[13px] font-bold tracking-tight ${isPremium ? 'text-gray-900' : 'text-gray-400'}`}>
                                {feature.label}
                            </p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                Analysts Picks
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Lock/CTA Overlay */}
            {!isPremium && (
                <div className="px-8 pb-8">
                    <button className="w-full bg-primary text-white py-4 rounded-xl text-[11px] font-extrabold uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all">
                        Upgrade to Unlock
                    </button>
                </div>
            )}
        </div>
    );
};

export default PremiumFeatures;
