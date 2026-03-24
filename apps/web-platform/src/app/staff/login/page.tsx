'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ShieldAlert, KeyRound, ArrowLeft } from 'lucide-react';

type Mode = 'login' | 'register';

export default function StaffLoginPage() {
    const [mode, setMode] = useState<Mode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mfaUserId, setMfaUserId] = useState('');
    const [mfaCode, setMfaCode] = useState('');
    const [mfaStep, setMfaStep] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register, verifyMfa } = useAuth();
    const router = useRouter();

    const roleRedirect = (role: string) => {
        if (role === 'ops') router.push('/ops');
        else if (role === 'admin') router.push('/admin');
        else {
            setError('Access denied: Staff credentials required.');
            localStorage.removeItem('auth_token');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setSuccess('');
        setLoading(true);
        try {
            if (mode === 'register') {
                await register(email, password);
                setSuccess('Staff account created! Please sign in.');
                setMode('login');
            } else {
                const result = await login(email, password);
                if (result.mfaRequired && result.userId) {
                    setMfaUserId(result.userId);
                    setMfaStep(true);
                } else {
                    const role = localStorage.getItem('role') || 'free';
                    roleRedirect(role);
                }
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleMfaSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await verifyMfa(mfaUserId, mfaCode);
            const role = localStorage.getItem('role') || 'free';
            roleRedirect(role);
        } catch (err: any) {
            setError(err.message || 'Invalid MFA code');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex">
            {/* Left: Branding & Info */}
            <div className="hidden lg:flex w-1/2 bg-indigo-900 flex-col justify-between p-12">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                        <ShieldAlert className="text-white h-6 w-6" />
                    </div>
                    <span className="text-white text-2xl font-bold tracking-tight">Unlisted Staff</span>
                </div>

                <div className="max-w-md">
                    <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
                        Internal Operations & Administration
                    </h1>
                    <p className="text-indigo-200 text-lg">
                        Secure access to the platform core. Manage companies, users, and market intelligence data.
                    </p>
                </div>

                <div className="text-indigo-300 text-sm flex items-center gap-2">
                    <KeyRound className="h-4 w-4" />
                    Secure Back-office Access v2.4.0
                </div>
            </div>

            {/* Right: Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    <div className="mb-8 lg:hidden flex items-center gap-3">
                        <ShieldAlert className="text-indigo-500 h-8 w-8" />
                        <span className="text-white text-2xl font-bold tracking-tight">Staff Portal</span>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                        {mfaStep ? (
                            <>
                                <h2 className="text-white text-2xl font-bold mb-2">MFA Required</h2>
                                <p className="text-slate-400 mb-6">Enter the verification code from your device.</p>
                                <form onSubmit={handleMfaSubmit} className="space-y-4">
                                    <input
                                        type="text"
                                        placeholder="000000"
                                        maxLength={6}
                                        value={mfaCode}
                                        onChange={e => setMfaCode(e.target.value)}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-4 text-white text-center text-3xl font-bold tracking-[0.5em] focus:outline-none focus:border-indigo-500 transition-colors"
                                        required
                                    />
                                    {error && <p className="text-red-400 text-sm bg-red-950/30 border border-red-900/50 rounded-lg px-4 py-2">{error}</p>}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-4 rounded-lg transition-all shadow-lg"
                                    >
                                        {loading ? 'Verifying...' : 'Authorize Access'}
                                    </button>
                                </form>
                            </>
                        ) : (
                            <>
                                <div className="mb-6 flex bg-slate-800/50 p-1 rounded-xl border border-slate-700">
                                    <button
                                        onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'login' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                                    >
                                        Sign In
                                    </button>
                                    <button
                                        onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'register' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                                    >
                                        Sign Up
                                    </button>
                                </div>

                                <div className="mb-8">
                                    <h2 className="text-white text-2xl font-bold mb-2">
                                        {mode === 'login' ? 'Back-office Sign In' : 'Staff Enrollment'}
                                    </h2>
                                    <p className="text-slate-400 text-sm">
                                        {mode === 'login' ? 'Enter your official credentials.' : 'Create your secure staff identity.'}
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-slate-200 text-xs font-bold uppercase tracking-wider block">Official Email</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            placeholder="name@unlisted.com"
                                            required
                                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-slate-200 text-xs font-bold uppercase tracking-wider block">Security Token</label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            minLength={8}
                                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    {error && <p className="text-red-400 text-sm bg-red-950/30 border border-red-900/50 rounded-lg px-4 py-2">{error}</p>}
                                    {success && <p className="text-emerald-400 text-sm bg-emerald-950/30 border border-emerald-900/50 rounded-lg px-4 py-2">{success}</p>}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-4 rounded-lg transition-all shadow-lg"
                                    >
                                        {loading
                                            ? (mode === 'login' ? 'Authenticating...' : 'Enrolling...')
                                            : (mode === 'login' ? 'Sign In to Portal' : 'Register Account')}
                                    </button>
                                </form>

                                <div className="mt-10 pt-6 border-t border-slate-800 flex justify-center">
                                    <a href="/unlisted/" className="text-slate-500 hover:text-indigo-400 text-sm flex items-center gap-2 transition-colors">
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Investor Site
                                    </a>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
