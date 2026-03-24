'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '@/lib/apiClient';

interface AuthUser {
    id: string;
    email: string;
    role: 'free' | 'premium' | 'ops' | 'admin';
    name?: string;
    picture?: string;
}

interface AuthContextType {
    user: AuthUser | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<{ mfaRequired?: boolean; userId?: string }>;
    register: (email: string, password: string) => Promise<void>;
    verifyMfa: (userId: string, mfaCode: string) => Promise<void>;
    logout: () => void;
    isOps: boolean;
    isAdmin: boolean;
    isPremium: boolean;
    hasSubscription: boolean;
    mustSubscribe: boolean;
    loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseJwt(token: string): any {
    try { return JSON.parse(atob(token.split('.')[1])); } catch { return null; }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const [hasSubscription, setHasSubscription] = useState(false);

    const checkSubscription = async (tok: string) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/subscriptions/me`, {
                headers: { 'Authorization': `Bearer ${tok}` }
            });
            const { subscription } = await res.json();
            setHasSubscription(!!subscription);
        } catch {
            setHasSubscription(false);
        }
    };

    useEffect(() => {
        const stored = localStorage.getItem('auth_token');
        if (stored) {
            const decoded = parseJwt(stored);
            if (decoded && decoded.exp * 1000 > Date.now()) {
                setToken(stored);
                setUser({
                    id: decoded.id,
                    email: decoded.email,
                    role: decoded.role,
                    name: decoded.name || localStorage.getItem('user_name') || undefined,
                    picture: localStorage.getItem('user_picture') || undefined,
                });
                checkSubscription(stored);
            } else {
                localStorage.removeItem('auth_token');
            }
        }
        setLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const result = await authApi.login(email, password);
        if (result.mfaRequired) return { mfaRequired: true, userId: result.userId };
        if (result.token) {
            const decoded = parseJwt(result.token);
            localStorage.setItem('auth_token', result.token);
            localStorage.setItem('role', decoded.role || 'free');
            if (result.name) localStorage.setItem('user_name', result.name);
            setToken(result.token);
            setUser({ id: decoded.id, email: decoded.email, role: decoded.role, name: result.name });
            await checkSubscription(result.token);
        }
        return result;
    };

    const register = async (email: string, password: string) => {
        await authApi.register(email, password);
    };

    const verifyMfa = async (userId: string, mfaCode: string) => {
        const result = await authApi.verifyMfa(userId, mfaCode);
        const decoded = parseJwt(result.token);
        localStorage.setItem('auth_token', result.token);
        localStorage.setItem('role', decoded.role || 'free');
        setToken(result.token);
        setUser({ id: decoded.id, email: decoded.email, role: decoded.role });
        await checkSubscription(result.token);
    };

    const logout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('role');
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_picture');
        setToken(null);
        setUser(null);
        setHasSubscription(false);
    };
    const loginWithGoogle = async () => {
        // Redirect to the real backend Google OAuth endpoint
        const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const returnUrl = window.location.href;
        window.location.href = `${API}/auth/google?redirectUrl=${encodeURIComponent(returnUrl)}`;
    };

    const isOps = user?.role === 'ops';
    const isAdmin = user?.role === 'admin';
    const isPremium = ['premium', 'ops', 'admin'].includes(user?.role || '');

    // User must subscribe if they are logged in but not premium/ops/admin AND have no active sub
    const mustSubscribe = !!user && !isPremium && !hasSubscription;

    return (
        <AuthContext.Provider value={{
            user, token, loading, login, register, verifyMfa, logout,
            isOps,
            isAdmin,
            isPremium,
            hasSubscription,
            mustSubscribe,
            loginWithGoogle,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
