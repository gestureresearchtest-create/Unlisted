'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function CallbackHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        const token = searchParams.get('token');
        const role = searchParams.get('role') || 'free';
        const name = searchParams.get('name') || '';
        const email = searchParams.get('email') || '';
        const picture = searchParams.get('picture') || '';
        const isNewUser = searchParams.get('isNewUser') === 'true';
        const redirectUrl = searchParams.get('redirectUrl') || '/companies';

        if (!token) {
            router.push('/login?error=Invalid+OAuth+Token');
            return;
        }

        // Store token and user info in localStorage (same as useAuth's login flow)
        localStorage.setItem('auth_token', token);
        localStorage.setItem('role', role);
        if (name) localStorage.setItem('user_name', name);
        if (email) localStorage.setItem('user_email', email);
        if (picture) localStorage.setItem('user_picture', picture);

        if (isNewUser) {
            // New Google user → go to plan selection, then return to original page.
            // Use router.push so Next.js automatically prepends the basePath (/unlisted).
            router.push(`/onboarding/plans?returnUrl=${encodeURIComponent(redirectUrl)}`);
        } else {
            // Existing user → go straight to where they came from.
            // router.push respects basePath; redirectUrl should be a relative in-app path
            // (e.g. /companies) — the backend must NOT include /unlisted in the redirectUrl
            // it encodes into the OAuth callback, because Next.js adds the prefix here.
            router.push(redirectUrl);
        }
    }, [router, searchParams]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-[#721B65]" />
            <p className="text-gray-500 font-medium">Securing your session…</p>
        </div>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-[#721B65]" />
                <p className="text-gray-500 font-medium">Loading…</p>
            </div>
        }>
            <CallbackHandler />
        </Suspense>
    );
}
