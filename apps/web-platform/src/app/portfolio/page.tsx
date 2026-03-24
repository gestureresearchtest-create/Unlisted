'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { Portfolio } from '@/components/investor/Portfolio';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter } from 'next/navigation';

export default function PortfolioPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const router = useRouter();

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="portfolio"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <Portfolio />
        </main>
    );
}
