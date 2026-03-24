'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Loader2, AlertCircle, Key, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [step, setStep] = useState<'credentials' | 'totp'>('credentials');
    const [totpCode, setTotpCode] = useState('');
    const [pendingTokens, setPendingTokens] = useState<{ token: string, role: string } | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    // If already logged in as admin/ops, redirect. Otherwise clear stale tokens.
    useEffect(() => {
        const role = localStorage.getItem('role');   // fixed key: 'role' not 'user_role'
        const token = localStorage.getItem('auth_token');
        if (token && (role === 'admin' || role === 'ops')) {
            router.replace('/admin');
        } else if (token && role && role !== 'admin' && role !== 'ops') {
            // Clear stale investor-session tokens so they don't leak into admin API calls
            localStorage.removeItem('auth_token');
            localStorage.removeItem('role');
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.message || 'Login failed');
                return;
            }

            // Verify this is actually an admin
            if (data.role !== 'admin' && data.role !== 'ops') {
                setError('Access denied. Admin credentials required.');
                return;
            }

            // Require 2FA TOTP before establishing session
            setPendingTokens({ token: data.token, role: data.role });
            setStep('totp');
        } catch {
            setError('Cannot reach server. Is the API running?');
        } finally {
            setLoading(false);
        }
    };

    const handleTotpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (totpCode.length !== 6) {
            setError('Please enter a valid 6-digit code.');
            return;
        }

        // Mock TOTP validation (e.g. '123456')
        if (totpCode !== '123456') {
            setError('Invalid authenticator code. Try again.');
            return;
        }

        if (pendingTokens) {
            // Establish strict session — use same key ('role') as the rest of the app
            localStorage.setItem('auth_token', pendingTokens.token);
            localStorage.setItem('role', pendingTokens.role);

            // Set 60 min session expiry
            localStorage.setItem('admin_session_expiry', (Date.now() + 60 * 60 * 1000).toString());

            router.push('/admin');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-[#2d0a28] flex items-center justify-center p-4">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                    backgroundSize: '40px 40px'
                }} />
            </div>

            <div className="relative w-full max-w-md">
                {/* Logo & Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#721B65] to-[#a12d91] shadow-2xl shadow-[#721B65]/30 mb-5">
                        <ShieldCheck className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight">Admin Console</h1>
                    <p className="text-sm text-gray-400 mt-1 font-medium">Unlisted Platform — Internal Access Only</p>
                </div>

                {/* Login Card */}
                <div className="bg-white/[0.06] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl px-4 py-3 text-sm font-medium">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        {step === 'credentials' && (
                            <>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            placeholder="admin@unlisted.com"
                                            required
                                            className="w-full bg-white/[0.06] border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-gray-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#721B65]/50 focus:border-[#721B65]/50 transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            className="w-full bg-white/[0.06] border border-white/10 rounded-xl pl-11 pr-12 py-3.5 text-white placeholder:text-gray-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#721B65]/50 focus:border-[#721B65]/50 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(p => !p)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors focus:outline-none"
                                            tabIndex={-1}
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    onClick={handleSubmit}
                                    disabled={loading || !email || !password}
                                    className="w-full bg-gradient-to-r from-[#721B65] to-[#a12d91] text-white py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-widest shadow-lg shadow-[#721B65]/25 hover:shadow-xl hover:shadow-[#721B65]/40 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            <ShieldCheck className="w-4 h-4" />
                                            Continue
                                        </>
                                    )}
                                </button>
                            </>
                        )}

                        {step === 'totp' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                                        Authenticator Code (2FA)
                                    </label>
                                    <p className="text-xs text-gray-500 mb-4">Open your authenticator app and enter the 6-digit code. (Hint: 123456)</p>
                                    <div className="relative mb-6">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a12d91]" />
                                        <input
                                            type="text"
                                            maxLength={6}
                                            value={totpCode}
                                            onChange={e => setTotpCode(e.target.value.replace(/\D/g, ''))}
                                            placeholder="000000"
                                            required
                                            className="w-full bg-white/[0.06] border border-white/10 rounded-xl pl-11 pr-4 py-4 text-center text-3xl tracking-[0.5em] text-white font-mono placeholder:text-gray-700 font-bold focus:outline-none focus:ring-2 focus:ring-[#721B65]/50 focus:border-[#721B65]/50 transition-all"
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleTotpSubmit}
                                    disabled={loading || totpCode.length !== 6}
                                    className="w-full bg-gradient-to-r from-[#721B65] to-[#a12d91] text-white py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-widest shadow-lg shadow-[#721B65]/25 hover:shadow-xl hover:shadow-[#721B65]/40 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            <ShieldCheck className="w-4 h-4" />
                                            Verify & Login
                                        </>
                                    )}
                                </button>

                                <div className="mt-4 text-center">
                                    <button
                                        type="button"
                                        onClick={() => { setStep('credentials'); setTotpCode(''); setError(''); }}
                                        className="text-[11px] text-gray-500 hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>

                    <div className="mt-6 pt-5 border-t border-white/5 text-center">
                        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest">
                            Restricted to authorized personnel
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-[10px] text-gray-600 mt-6 font-medium">
                    &copy; 2026 Unlisted Platform. All rights reserved.
                </p>
            </div>
        </div>
    );
}
