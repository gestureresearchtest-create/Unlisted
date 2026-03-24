'use client';

import React from 'react';

const features = [
    {
        title: "Intelligent Discovery",
        description: "Access curated data on 1500+ unlisted companies with deep-dive financial history and institutional scores.",
        icon: "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 21l-4.35-4.35",
        color: "bg-primary-light text-primary"
    },
    {
        title: "Analyst Insights",
        description: "Every news update and filing is summarized by our expert team to give you the signal, not the noise.",
        icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
        color: "bg-blue-50 text-blue-600"
    },
    {
        title: "Execution Engine",
        description: "Institutional-grade order matching and deal flow visibility for seamless unlisted asset transitions.",
        icon: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
        color: "bg-amber-50 text-amber-600"
    }
];

const Features = () => {
    return (
        <section className="py-24 px-6 bg-white">
            <div className="max-w-[1440px] mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-xs font-extrabold text-primary uppercase tracking-[0.3em] mb-4">Our Methodology</h2>
                    <h3 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">The Professional Edge in Unlisted Assets</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature, i) => (
                        <div key={i} className="p-10 rounded-[2.5rem] border border-gray-200 shadow-sm hover:border-primary/20 hover:shadow-xl transition-all group">
                            <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-8 shadow-sm`}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d={feature.icon} />
                                </svg>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-4 tracking-tight">{feature.title}</h4>
                            <p className="text-gray-500 text-sm leading-relaxed font-medium">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
