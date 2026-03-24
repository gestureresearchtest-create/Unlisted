'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { Watchlist } from '@/components/investor/Watchlist';
import { type Company } from '@/lib/figma/data';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter } from 'next/navigation';

export default function WatchlistPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const router = useRouter();

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    const handleCompanyClick = (company: Company) => {
        router.push(`/companies/${company.id}`);
    };


    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="watchlist"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <Watchlist
                onCompanyClick={handleCompanyClick}
                onTrade={(company) => console.log('Trade:', company)}
                userTier={userState.tier}
            />
        </main>
    );
}
