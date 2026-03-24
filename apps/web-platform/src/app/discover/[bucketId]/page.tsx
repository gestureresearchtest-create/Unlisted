'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import { ScreenerView } from '@/components/investor/ScreenerView';
import { buckets, type Company } from '@/lib/figma/data';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { useRouter, useParams } from 'next/navigation';

export default function BucketScreenerPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const router = useRouter();
    const params = useParams();
    const bucketId = params?.bucketId as string;

    const bucket = buckets.find(b => b.id === bucketId);

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    const handleCompanyClick = (company: Company) => {
        router.push(`/companies/${company.id}`);
    };
    if (!bucket) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Bucket not found</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="discover"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />
            <ScreenerView
                bucket={bucket}
                onCompanyClick={handleCompanyClick}
                onTrade={(company) => console.log('Trade:', company)}
            />
        </main>
    );
}
