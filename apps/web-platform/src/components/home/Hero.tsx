'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

const Hero = () => {
    const { user } = useAuth();
    const router = useRouter();
    const isLoggedIn = !!user;

    const handleAction = () => {
        router.push('/companies');
    };

    return (
        <section className="py-16 md:py-24 px-6 overflow-hidden">
            <div className="max-w-[1440px] mx-auto text-center flex flex-col items-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-light text-primary text-[10px] md:text-xs font-bold mb-8 uppercase tracking-wide">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span>1500+ Unlisted Companies</span>
                </div>

                {/* Main Heading */}
                <h1 className="mb-6 max-w-4xl mx-auto text-gray-900 leading-[1.15]">
                    Discover India&apos;s Top<br />
                    <span className="text-primary">Unlisted Investment</span> Opportunities
                </h1>

                {/* Subheading */}
                <p className="text-secondary text-lg font-bold mb-12 max-w-2xl mx-auto uppercase tracking-widest">
                    Unlisted Companies. Structured Data. Clear Insights.
                </p>

                {/* Main Search Bar */}
                <div className="w-full max-w-3xl mx-auto mb-12">
                    <div className="relative search-shadow rounded-[2rem] bg-white p-1.5 border border-gray-200 flex items-center">
                        <div className="pl-4 flex items-center text-primary/60 shrink-0">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search unlisted companies, sectors, deals.."
                            onFocus={handleAction}
                            className="flex-1 min-w-0 bg-transparent py-4 px-4 text-sm md:text-base focus:outline-none text-gray-800 placeholder:text-gray-400 font-medium"
                        />
                        <button
                            className="bg-primary text-white px-8 py-4 rounded-xl text-sm font-bold hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 shrink-0"
                            onClick={handleAction}
                        >
                            Screen Now
                        </button>
                    </div>
                </div>

                {/* Quick Link */}
                <div className="inline-block p-1 bg-white border border-gray-100 rounded-full shadow-sm hover:shadow-md transition-shadow">
                    <span className="flex items-center gap-2 px-6 py-2 text-[10px] md:text-xs text-secondary font-bold uppercase tracking-[0.1em]">
                        Most active stock in past 30 days
                    </span>
                </div>
            </div>
        </section>
    );
};

export default Hero;
