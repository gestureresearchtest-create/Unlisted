'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { Publications } from '@/components/investor/Publications';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter } from 'next/navigation';

export default function PublicationsPage() {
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
                currentView="publications"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <Publications />
        </main>
    );
}
