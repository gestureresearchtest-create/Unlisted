"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi } from "@/lib/apiClient";

interface User {
    id: string;
    email: string;
    role: "free" | "premium" | "ops" | "admin";
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ mfaRequired?: boolean; userId?: string }>;
    register: (email: string, password: string) => Promise<void>;
    verifyMfa: (userId: string, mfaToken: string) => Promise<void>;
    logout: () => void;
    isOps: boolean;
    isAdmin: boolean;
    isPremium: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function parseJwt(token: string): any {
    try {
        return JSON.parse(atob(token.split(".")[1]));
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore session from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem("auth_token");
        if (stored) {
            const decoded = parseJwt(stored);
            if (decoded && decoded.exp * 1000 > Date.now()) {
                setToken(stored);
                setUser({ id: decoded.id, email: decoded.email, role: decoded.role });
            } else {
                localStorage.removeItem("auth_token");
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const result = await authApi.login(email, password);
        if (result.mfaRequired) {
            return { mfaRequired: true, userId: result.userId };
        }
        if (result.token) {
            const decoded = parseJwt(result.token);
            localStorage.setItem("auth_token", result.token);
            setToken(result.token);
            setUser({ id: decoded.id, email: decoded.email, role: decoded.role });
        }
        return {};
    };

    const register = async (email: string, password: string) => {
        await authApi.register(email, password);
    };

    const verifyMfa = async (userId: string, mfaToken: string) => {
        const result = await authApi.verifyMfa(userId, mfaToken);
        const decoded = parseJwt(result.token);
        localStorage.setItem("auth_token", result.token);
        setToken(result.token);
        setUser({ id: decoded.id, email: decoded.email, role: decoded.role });
    };

    const logout = () => {
        localStorage.removeItem("auth_token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isLoading,
            login,
            register,
            verifyMfa,
            logout,
            isOps: user?.role === "ops",
            isAdmin: user?.role === "admin",
            isPremium: user?.role === "premium" || user?.role === "ops" || user?.role === "admin",
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
