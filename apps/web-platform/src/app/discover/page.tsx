'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { DiscoveryHome } from '@/components/investor/DiscoveryHome';
import { buckets, type Bucket } from '@/lib/figma/data';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter } from 'next/navigation';

export default function DiscoverPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const router = useRouter();

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    const handleBucketClick = (bucket: Bucket) => {
        router.push(`/discover/${bucket.id}`);
    };

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="discover"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <DiscoveryHome onBucketClick={handleBucketClick} />
        </main>
    );
}
