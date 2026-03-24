/**
 * useUserState — returns a fully-populated UserState for the Header,
 * reading name and picture from useAuth first, then falling back to
 * localStorage (hydration-safe: starts blank on the server, filled on mount).
 *
 * Use this in every page so the Header always shows the correct
 * avatar and name regardless of which authentication method was used.
 */
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { type UserState } from '@/lib/figma/userContext';

export function useUserState(): UserState {
    const { user, isPremium } = useAuth();

    // Hydration-safe: initialise empty so server and first client render match.
    // The useEffect below fills them in after mount.
    const [clientName, setClientName] = useState('');
    const [clientPicture, setClientPicture] = useState('');

    useEffect(() => {
        // Only runs client-side — safe from SSR/hydration mismatch
        setClientName(localStorage.getItem('user_name') || '');
        setClientPicture(localStorage.getItem('user_picture') || '');
    }, []);

    // Keep in sync with the JWT user object (Google login / plan refresh)
    useEffect(() => {
        if (user?.name) setClientName(user.name);
        if (user?.picture) setClientPicture(user.picture);
    }, [user?.name, user?.picture]);

    // Clear cached values immediately on logout so the default avatar shows
    useEffect(() => {
        if (!user) {
            setClientName('');
            setClientPicture('');
        }
    }, [user]);

    return {
        name: user?.name || clientName,
        email: user?.email || '',
        picture: user?.picture || clientPicture,
        tier: isPremium ? 'premium' : (user ? 'free' : 'anonymous'),
        isLoggedIn: !!user,
        hasKYC: true,
    };
}
