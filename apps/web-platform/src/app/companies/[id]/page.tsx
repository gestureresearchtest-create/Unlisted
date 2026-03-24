'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/investor/Header';
import { CompanyDetail } from '@/components/investor/CompanyDetail';
import { useRouter, useParams } from 'next/navigation';
import { companyApi } from '@/lib/apiClient';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { Loader2, AlertCircle } from 'lucide-react';
import { type UserTier } from '@/lib/figma/userContext';

export default function CompanyDetailPage() {
    const { user, loading: authLoading, isPremium, logout } = useAuth();
    const userState = useUserState();   // hydration-safe name + picture from hook
    const [company, setCompany] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // contentTier = what company content the user can access (from company API)
    // profileTier = what plan badge to show in the header (from the JWT role — source of truth)
    const [contentTier, setContentTier] = useState<UserTier>('anonymous');

    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;

    useEffect(() => {
        // Wait for auth to resolve before fetching — avoids a race where
        // the company API responds before useAuth has decoded the JWT.
        if (authLoading) return;
        if (id) {
            companyApi.getById(id)
                .then(data => {
                    setCompany(data.company);
                    // content gate: what sections of the company page are unlocked
                    if (data.userTier) {
                        setContentTier(data.userTier as UserTier);
                    } else {
                        // Fallback: use the user's actual JWT role, not data.isPremium
                        setContentTier(isPremium ? 'premium' : (user ? 'free' : 'anonymous'));
                    }
                })
                .catch(err => setError(err.message || 'Failed to load company details'))
                .finally(() => setLoading(false));
        }
    }, [id, user, authLoading, isPremium]);

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
                    <p className="text-gray-500">Loading company insights…</p>
                </div>
            </div>
        );
    }

    if (error || !company) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 text-center shadow-sm">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Company</h2>
                    <p className="text-gray-600 mb-6">{error || 'The requested company could not be found.'}</p>
                    <button
                        onClick={() => router.push('/companies')}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition-colors"
                    >
                        Back to Listing
                    </button>
                </div>
            </div>
        );
    }

    // profileTier = user's actual plan from the JWT — drives the header badge
    const profileTier: UserTier = isPremium ? 'premium' : (user ? 'free' : 'anonymous');

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="company"
                onNavigate={handleNavigate}
                userState={{ ...userState, tier: profileTier }}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <CompanyDetail
                company={company}
                onExpressInterest={(c) => console.log('Express Interest:', c)}
                userTier={contentTier}          // ← API content gate
            />
        </main>
    );
}
