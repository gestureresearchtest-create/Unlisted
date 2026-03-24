'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { subscriptionApi } from '@/lib/apiClient';
import { Check, Sparkles, Loader2, ShieldCheck, Zap } from 'lucide-react';
import Image from 'next/image';

function PlansContent() {
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<string | null>(null);
    const [subscribing, setSubscribing] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnUrl = searchParams.get('returnUrl') || '/companies';

    useEffect(() => {
        subscriptionApi.listPlans()
            .then(data => {
                const sorted = data.plans.sort((a: any, b: any) => a.priceAmount - b.priceAmount);
                setPlans(sorted);
                // Pre-select Free plan by default
                if (sorted.length > 0) setSelected(sorted[0].id);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleContinue = async () => {
        if (!selected) return setError('Please select a plan to continue.');
        setSubscribing(true);
        setError('');
        try {
            const result = await subscriptionApi.subscribe(selected);
            // Backend returns a fresh JWT with the updated role — store it so the
            // app immediately reflects free vs premium without requiring a re-login
            if (result.token) {
                localStorage.setItem('auth_token', result.token);
                if (result.role) localStorage.setItem('role', result.role);
            }
            // Use router.push so Next.js prepends the basePath (/unlisted).
            // Token is already in localStorage, so useAuth picks it up on mount.
            router.push(returnUrl);
        } catch {
            setError('Failed to subscribe. Please try again.');
        } finally {
            setSubscribing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0A0710] flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-[#b5349e]" />
                <p className="text-gray-400 font-medium text-sm tracking-wide">Loading plans…</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0710] text-gray-200 font-sans selection:bg-[#a12d91]/30 flex flex-col">
            {/* Subtle background mesh identical to login page */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#721B65]/15 rounded-full blur-[150px] -mr-72 -mt-48" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#a12d91]/15 rounded-full blur-[140px] -ml-60 -mb-48" />
            </div>

            <div className="relative z-10 flex flex-col flex-1 px-4 py-16">
                {/* Logo */}
                <div className="flex items-center gap-2.5 mb-14 justify-center">
                    <Image src="/logo.png" alt="Unlisted" width={28} height={28} className="object-contain drop-shadow-[0_0_8px_rgba(161,45,145,0.6)]" />
                    <span className="text-lg font-semibold tracking-tight text-white">
                        Unlisted <span className="text-[#b5349e]">Assets</span>
                    </span>
                </div>

                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#b5349e]/10 border border-[#b5349e]/20 rounded-full mb-5">
                        <Sparkles className="h-3.5 w-3.5 text-[#b5349e]" />
                        <span className="text-xs font-bold text-[#b5349e] uppercase tracking-widest">Choose Your Access</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight leading-tight">
                        Unlock India's Private<br className="hidden md:block" /> Market Intelligence
                    </h1>
                    <p className="text-gray-400 text-base max-w-lg mx-auto leading-relaxed">
                        Institutional-grade data on unlisted companies — curated, verified, and updated weekly.
                    </p>
                </div>

                {/* Plan Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto w-full mb-8">
                    {plans.map((plan) => {
                        const isPremium = plan.name === 'Premium';
                        const isSelected = selected === plan.id;
                        return (
                            <button
                                key={plan.id}
                                type="button"
                                onClick={() => setSelected(plan.id)}
                                className={`relative text-left p-6 rounded-2xl border-2 transition-all duration-200 w-full ${isSelected
                                    ? isPremium
                                        ? 'border-[#b5349e] bg-[#b5349e]/10 shadow-[0_0_30px_rgba(181,52,158,0.18)]'
                                        : 'border-[#b5349e] bg-[#b5349e]/5'
                                    : 'border-white/[0.06] bg-[#130E1F] hover:border-white/[0.12] hover:bg-[#181324]'
                                    }`}
                            >
                                {isPremium && (
                                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#721B65] to-[#b5349e] text-white text-[10px] font-bold px-4 py-1 rounded-full uppercase tracking-widest shadow-lg whitespace-nowrap">
                                        ✦ Recommended
                                    </div>
                                )}

                                {/* Plan Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xl font-bold text-white">{plan.name}</span>
                                            {isPremium && <Zap className="h-4 w-4 text-[#b5349e]" fill="currentColor" />}
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-3xl font-black text-white">
                                                ₹{Number(plan.priceAmount).toLocaleString()}
                                            </span>
                                            <span className="text-gray-500 text-sm font-medium">
                                                {plan.priceAmount === 0 ? '/ forever' : '/ year'}
                                            </span>
                                        </div>
                                    </div>
                                    {/* Selection indicator */}
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-all ${isSelected ? 'border-[#b5349e] bg-[#b5349e]' : 'border-white/20'
                                        }`}>
                                        {isSelected && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                                    </div>
                                </div>

                                {/* Features */}
                                <ul className="space-y-2.5">
                                    {isPremium ? (
                                        <>
                                            <FeatureRow text="Everything in Free" highlight />
                                            <FeatureRow text="Unlimited Watchlist" highlight />
                                            <FeatureRow text="Secure Document Viewer (DRHPs, Annual Reports)" highlight />
                                            <FeatureRow text="AI Chatbot Access — 500 initial tokens" highlight />
                                            <FeatureRow text="Direct Deal Matching & Lead Qualification" highlight />
                                            <FeatureRow text="Priority Research Desk Support" highlight />
                                        </>
                                    ) : (
                                        <>
                                            <FeatureRow text="Basic Company Profiles" />
                                            <FeatureRow text="Watchlist (up to 5 companies)" />
                                            <FeatureRow text="View-only Discovery & Screener" />
                                            <FeatureRow text="Submit Express Interest (Buy/Sell)" />
                                            <FeatureRow text="Community Support" />
                                        </>
                                    )}
                                </ul>
                            </button>
                        );
                    })}
                </div>

                {/* CTA */}
                {error && (
                    <p className="text-red-400 text-xs text-center mb-3 bg-red-950/30 border border-red-900/40 rounded-lg px-4 py-2 max-w-sm mx-auto">
                        ⚠️ {error}
                    </p>
                )}

                <div className="max-w-3xl mx-auto w-full">
                    <button
                        type="button"
                        onClick={handleContinue}
                        disabled={subscribing || !selected}
                        className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    >
                        {subscribing
                            ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                            : 'Continue with Selected Plan →'
                        }
                    </button>

                    <div className="flex items-center justify-center gap-4 mt-6">
                        <div className="flex items-center gap-1.5 text-gray-500">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted & Secure</span>
                        </div>
                        <span className="text-gray-700 text-xs">·</span>
                        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Cancel anytime</span>
                    </div>

                    <p className="text-center text-[10px] text-gray-600 mt-4">
                        Questions?{' '}
                        <a href="mailto:support@unlisted.com" className="text-gray-400 hover:text-white underline transition-colors font-medium">
                            Contact our HNI desk
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}

function FeatureRow({ text, highlight = false }: { text: string; highlight?: boolean }) {
    return (
        <li className="flex items-start gap-2.5">
            <div className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${highlight ? 'bg-[#b5349e]/20' : 'bg-white/5'}`}>
                <Check className={`h-2.5 w-2.5 ${highlight ? 'text-[#b5349e]' : 'text-gray-500'}`} strokeWidth={3} />
            </div>
            <span className={`text-xs font-medium leading-relaxed ${highlight ? 'text-gray-200' : 'text-gray-500'}`}>{text}</span>
        </li>
    );
}

export default function OnboardingPlansPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#0A0710] flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-[#b5349e]" />
                <p className="text-gray-400 font-medium text-sm">Loading plans…</p>
            </div>
        }>
            <PlansContent />
        </Suspense>
    );
}
