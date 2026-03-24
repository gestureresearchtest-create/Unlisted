"use client";

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Loader2, Mail, Lock, Phone, ArrowRight, ShieldCheck, User, Briefcase, Eye, EyeOff, ChevronLeft, Edit2 } from 'lucide-react';
import { authApi } from '@/lib/apiClient';
import { useSearchParams } from 'next/navigation';

const GoogleLogo = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
);

type AuthStep = 'identifier' | 'password' | 'signup' | 'otp' | 'plan' | 'forgot_password';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // Support both ?returnUrl= (from company detail) and ?redirect= (legacy)
    const returnUrl = searchParams?.get('returnUrl') || searchParams?.get('redirect') || '/companies';
    const [step, setStep] = useState<AuthStep>('identifier');
    const [selectedPlan, setSelectedPlan] = useState<'free' | 'premium' | null>(null);
    const [isNewUser, setIsNewUser] = useState(false);
    const [userId, setUserId] = useState(''); // set after OTP verify

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

    const [resetEmail, setResetEmail] = useState('');
    const [resetSuccess, setResetSuccess] = useState(false);

    const [fullName, setFullName] = useState('');
    const [company, setCompany] = useState('');

    const [otp, setOtp] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const validatePassword = (pass: string) => {
        if (pass.length < 8) return "Password must be at least 8 characters.";
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass)) return "Password must contain at least 1 special character.";
        return null;
    };

    const isPhone = (val: string) => {
        const phoneRegex = /^(?:\+91|91)?\s*[6-9]\d{9}$/;
        return phoneRegex.test(val.replace(/[\s-]/g, ''));
    };

    const isEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

    const handleSendOtp = async () => {
        const now = Date.now();
        const requests: number[] = JSON.parse(localStorage.getItem("otp_requests") || "[]");
        const recentRequests = requests.filter(time => now - time < 60000);

        if (recentRequests.length >= 3) {
            return setError("Too many requests. Please try again in a minute.");
        }

        recentRequests.push(now);
        localStorage.setItem("otp_requests", JSON.stringify(recentRequests));

        try {
            await authApi as any;
            // Call real send-otp API
            const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            await fetch(`${API}/auth/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier }),
            });
        } catch (_) { }
        setStep('otp');
    };

    const handleIdentifierSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!identifier.trim()) { setLoading(false); return setError("Please enter your email or phone."); }

        try {
            const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            const res = await fetch(`${API}/auth/check-user`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: identifier.trim() }),
            });
            const data = await res.json();
            const exists: boolean = data.exists;

            if (isPhone(identifier)) {
                setIsNewUser(!exists);
                await handleSendOtp();
            } else if (isEmail(identifier)) {
                if (!exists) {
                    setIsNewUser(true);
                    await handleSendOtp(); // Force email verification for new users
                } else {
                    setIsNewUser(false);
                    setStep('password'); // Existing user — ask password
                }
            } else {
                setError("Please enter a valid email or 10-digit Indian phone number.");
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const attemptAuth = async (token: string, name?: string) => {
        setLoading(true);
        try {
            // Decode role from JWT
            const decoded = JSON.parse(atob(token.split('.')[1]));
            localStorage.setItem('auth_token', token);
            localStorage.setItem('role', decoded.role || 'free');
            if (name) localStorage.setItem('user_name', name);
            // Use router.push so Next.js prepends the basePath (/unlisted)
            router.push(returnUrl);
        } catch {
            setError('Authentication failed. Please try again.');
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (lockoutUntil && Date.now() < lockoutUntil) {
            const minutesLeft = Math.ceil((lockoutUntil - Date.now()) / 60000);
            return setError(`Account locked. Try again in ${minutesLeft} minutes.`);
        }

        if (!password) return setError("Please enter your password.");
        setLoading(true);

        try {
            const result = await authApi.login(identifier, password);
            if (result.mfaRequired) {
                setError('MFA required — please contact support.');
                return;
            }
            if (result.token) {
                setFailedAttempts(0);
                setLockoutUntil(null);
                // Existing users go straight to their destination — no plan step
                await attemptAuth(result.token, result.name);
            }
        } catch (err: any) {
            const newAttempts = failedAttempts + 1;
            setFailedAttempts(newAttempts);
            if (newAttempts >= 5) {
                const lockoutTime = Date.now() + 15 * 60000;
                setLockoutUntil(lockoutTime);
                setError('Account locked due to too many failed attempts. Try again in 15 minutes.');
            } else {
                setError(`Invalid credentials. ${5 - newAttempts} attempts remaining.`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!fullName.trim()) return setError("Please enter your full name.");
        const passErr = validatePassword(password);
        if (passErr) return setError(passErr);
        // New user profile saved then pick plan
        setStep('plan');
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            const res = await fetch(`${API}/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: identifier.trim(), code: otp }),
            });
            const data = await res.json();

            if (!res.ok || !data.verified) {
                setError(data.message || 'Invalid OTP.');
                return;
            }

            setUserId(data.userId);

            if (data.isNewUser) {
                // New user: collect name + password then pick plan
                setStep('signup');
            } else {
                // Returning user who logged in via phone OTP → pick plan (or go direct for free)
                setStep('plan');
            }
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!fullName.trim()) return setError("Please enter your full name.");
        setStep('plan');
    };

    const handleGoogleLogin = () => {
        const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        // Pass returnUrl so Google callback redirects back to the right page
        window.location.href = `${API}/auth/google?redirectUrl=${encodeURIComponent(returnUrl)}`;
    };

    const BackToIdentifier = () => (
        <div className="flex items-center gap-2 mb-6 px-3 py-2 bg-[#181324] border border-white/5 rounded-lg w-fit">
            <span className="text-gray-300 text-sm font-medium tracking-wide">{identifier}</span>
            <button type="button" onClick={() => { setStep('identifier'); setError(''); setPassword(''); setOtp(''); }} className="text-[#b5349e] hover:text-[#e85cd3] transition-colors p-1 rounded-md hover:bg-white/5">
                <Edit2 className="h-3 w-3" />
            </button>
        </div>
    );

    return (
        <div className="min-h-screen flex font-sans overflow-hidden bg-[#0A0710] text-gray-200 selection:bg-[#a12d91]/30">
            {/* Left Column: Branding */}
            <div className="hidden lg:flex w-1/2 p-16 flex-col justify-between relative bg-[#130E1F] border-r border-[#ffffff0a]">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
                </div>

                {/* Abstract subtle mesh/network placeholder background */}
                <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-screen"
                    style={{
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
                    }}
                />

                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#721B65]/20 rounded-full blur-[130px] -mr-64 -mt-32 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#a12d91]/20 rounded-full blur-[120px] -ml-48 -mb-32 pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-16">
                        <Image src="/logo.png" alt="Unlisted Logo" width={32} height={32} className="object-contain drop-shadow-[0_0_8px_rgba(161,45,145,0.6)]" />
                        <span className="text-white text-2xl font-bold tracking-tight">Unlisted</span>
                    </div>

                    <div className="max-w-md mt-16">
                        <h1 className="text-[2.75rem] font-bold text-white leading-tight tracking-tight mb-6">
                            Intelligence for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#b5349e] to-[#721B65]">Private Markets.</span>
                        </h1>
                        <p className="text-gray-400 text-lg leading-relaxed font-medium">
                            Join the most trusted platform for elite investors to discover, research, and invest in leading pre-IPO companies globally.
                        </p>
                    </div>
                </div>

                <div className="relative z-10">
                    <div className="flex gap-6">
                        <div className="space-y-1 bg-[#1A1525] border border-white/5 rounded-2xl px-6 py-5 min-w-[160px]">
                            <p className="text-gray-500 uppercase tracking-wide text-xs font-semibold mb-2">Active Investors</p>
                            <p className="text-white font-bold text-3xl">2.5k+</p>
                        </div>
                        <div className="space-y-1 bg-[#1A1525] border border-white/5 rounded-2xl px-6 py-5 min-w-[160px]">
                            <p className="text-gray-500 uppercase tracking-wide text-xs font-semibold mb-2">Deals Monitored</p>
                            <p className="text-white font-bold text-3xl">₹10k Cr+</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Auth Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto max-h-screen custom-scrollbar bg-[#0B0812]">
                <div className="w-full max-w-[420px] relative z-10 my-auto py-8">

                    {step === 'identifier' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="mb-10 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Welcome.</h2>
                                <p className="text-gray-400 text-sm font-medium">Enter your credentials to continue.</p>
                            </div>

                            <button
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="w-full bg-[#181324] hover:bg-[#21263d] border border-white/5 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-3 transition-colors mb-6 shadow-sm text-sm"
                            >
                                <GoogleLogo />
                                Continue with Google
                            </button>

                            <div className="relative mb-6 mt-8">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                                <div className="relative flex justify-center text-[10px] font-bold tracking-widest uppercase">
                                    <span className="px-4 bg-[#0B0812] text-gray-500">OR CONTINUE WITH</span>
                                </div>
                            </div>

                            <form onSubmit={handleIdentifierSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={identifier}
                                            onChange={e => setIdentifier(e.target.value)}
                                            placeholder="Email or Phone Number"
                                            className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner"
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                {error && <div className="text-red-400 text-xs bg-red-950/30 border border-red-900/50 rounded-lg p-3 font-medium flex items-start mt-2"><span className="mr-2">⚠️</span>{error}</div>}

                                <button
                                    type="submit"
                                    disabled={loading || !identifier.trim()}
                                    className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-4"
                                >
                                    Continue <ArrowRight className="h-4 w-4" />
                                </button>
                            </form>
                        </div>
                    )}

                    {step === 'password' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="mb-8 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Log In</h2>
                                <p className="text-gray-400 text-sm font-medium">Verify your email to continue.</p>
                            </div>

                            <BackToIdentifier />

                            <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 pr-12 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner tracking-widest"
                                            autoFocus
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors focus:outline-none rounded"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    <div className="flex justify-end pt-1">
                                        <button type="button" onClick={() => { setStep('forgot_password'); setError(''); setResetSuccess(false); setResetEmail(identifier); }} className="text-xs text-[#b5349e] hover:text-[#e85cd3] font-medium transition-colors">
                                            Forgot Password?
                                        </button>
                                    </div>
                                </div>

                                {error && <div className="text-red-400 text-xs bg-red-950/30 border border-red-900/50 rounded-lg p-3 font-medium flex items-start mt-2"><span className="mr-2">⚠️</span>{error}</div>}

                                <button
                                    type="submit"
                                    disabled={loading || !password}
                                    className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-4"
                                >
                                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Log In'}
                                </button>

                                <div className="text-center mt-6">
                                    <button type="button" onClick={() => { setStep('signup'); setError(''); }} className="text-xs text-gray-400 hover:text-white transition-colors">
                                        New to Unlisted? <span className="text-[#b5349e] font-bold">Create an account</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {step === 'forgot_password' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="mb-8 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Reset Password</h2>
                                <p className="text-gray-400 text-sm font-medium">We'll send you a link to reset your password.</p>
                            </div>

                            <BackToIdentifier />

                            {!resetSuccess ? (
                                <form onSubmit={(e) => { e.preventDefault(); setLoading(true); setTimeout(() => { setLoading(false); setResetSuccess(true); }, 1500); }} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Email Address</label>
                                        <input
                                            type="email"
                                            value={resetEmail}
                                            onChange={e => setResetEmail(e.target.value)}
                                            placeholder="john@example.com"
                                            className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || !resetEmail}
                                        className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-4"
                                    >
                                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Send Reset Link'}
                                    </button>
                                </form>
                            ) : (
                                <div className="text-center space-y-4 bg-[#181324] border border-white/5 rounded-xl p-6 mt-4">
                                    <Mail className="h-10 w-10 text-[#b5349e] mx-auto mb-2" />
                                    <h3 className="text-white font-bold text-lg">Check your email</h3>
                                    <p className="text-gray-400 text-sm">We've sent a password reset link to {resetEmail}</p>
                                    <button
                                        onClick={() => { setStep('password'); setResetSuccess(false); setResetEmail(''); }}
                                        className="text-sm text-[#b5349e] hover:text-[#e85cd3] font-bold transition-colors mt-4"
                                    >
                                        Back to Log In
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 'signup' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="mb-8 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Create Account</h2>
                                <p className="text-gray-400 text-sm font-medium">Join our exclusive community.</p>
                            </div>

                            <BackToIdentifier />

                            <form onSubmit={handleSignupSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={e => setFullName(e.target.value)}
                                        placeholder="John Doe"
                                        className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner"
                                        autoFocus
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Company (Optional)</label>
                                    <input
                                        type="text"
                                        value={company}
                                        onChange={e => setCompany(e.target.value)}
                                        placeholder="Acme Corp"
                                        className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Create Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 pr-12 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-600 font-medium text-white shadow-inner tracking-widest"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors focus:outline-none rounded"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-gray-500 pl-1">Min 8 characters, at least 1 special character.</p>
                                </div>

                                {error && <div className="text-red-400 text-xs bg-red-950/30 border border-red-900/50 rounded-lg p-3 font-medium flex items-start mt-2"><span className="mr-2">⚠️</span>{error}</div>}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-4"
                                >
                                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Complete Sign Up'}
                                </button>

                                <div className="text-center mt-6">
                                    <button type="button" onClick={() => { setStep('password'); setError(''); }} className="text-xs text-gray-400 hover:text-white transition-colors">
                                        Already have an account? <span className="text-[#b5349e] font-bold">Log in instead</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {step === 'otp' && (
                        <div className="animate-in fade-in zoom-in-95 duration-300">
                            <div className="mb-8 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Verify Number</h2>
                                <p className="text-gray-400 text-sm font-medium">We sent a secure code to you.</p>
                            </div>

                            <BackToIdentifier />

                            <form onSubmit={handleOtpSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-1">Enter Verification Code</label>
                                    <p className="text-[11px] text-gray-500 pl-1 mb-2 font-medium">Hint: <span className="text-[#b5349e] font-mono font-bold">123456</span></p>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={otp}
                                        onChange={e => setOtp(e.target.value)}
                                        placeholder="000000"
                                        className="w-full bg-[#181324] border border-white/5 rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:ring-1 focus:ring-[#a12d91] focus:border-[#a12d91] transition-all placeholder:text-gray-800 font-bold font-mono text-white shadow-inner"
                                        autoFocus
                                    />
                                </div>

                                {error && <div className="text-red-400 text-xs bg-red-950/30 border border-red-900/50 rounded-lg p-3 font-medium flex items-start mt-2"><span className="mr-2">⚠️</span>{error}</div>}

                                <button
                                    type="submit"
                                    disabled={loading || otp.length < 6}
                                    className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6"
                                >
                                    Verify & Continue
                                </button>

                                <div className="text-center mt-6">
                                    <button type="button" onClick={handleSendOtp} className="text-xs text-[#b5349e] hover:text-[#e85cd3] font-medium transition-colors">
                                        Didn't receive code? Resend
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}



                    {step === 'plan' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="mb-8 text-center sm:text-left">
                                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Select a Plan</h2>
                                <p className="text-gray-400 text-sm font-medium">Choose how you want to experience Unlisted.</p>
                            </div>

                            <div className="space-y-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPlan('free')}
                                    className={`w-full text-left p-5 rounded-2xl border ${selectedPlan === 'free' ? 'border-[#b5349e] bg-[#b5349e]/10' : 'border-white/5 bg-[#181324] hover:bg-[#21263d]'} transition-colors relative overflow-hidden`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-white font-bold text-lg">Free</h3>
                                        <span className="text-white font-bold">₹0 <span className="text-gray-500 text-xs font-normal">/ forever</span></span>
                                    </div>
                                    <ul className="text-gray-400 text-xs space-y-2 mt-3">
                                        <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-gray-500"></div> Basic Company Profiles</li>
                                        <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-gray-500"></div> Watchlist (Max 5 Companies)</li>
                                        <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-gray-500"></div> Submit Express Interest (Buy/Sell)</li>
                                    </ul>
                                    {selectedPlan === 'free' && (
                                        <div className="absolute top-5 right-5 text-[#b5349e]">
                                            <ShieldCheck className="h-5 w-5" />
                                        </div>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedPlan('premium')}
                                    className={`w-full text-left p-5 rounded-2xl border ${selectedPlan === 'premium' ? 'border-[#b5349e] bg-[#b5349e]/10 shadow-[0_0_15px_rgba(181,52,158,0.2)]' : 'border-white/5 bg-[#181324] hover:bg-[#21263d]'} transition-colors relative overflow-hidden`}
                                >
                                    <div className="absolute top-0 right-0 bg-gradient-to-r from-[#721B65] to-[#a12d91] text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-bl-lg text-white">Recommended</div>
                                    <div className="flex justify-between items-start mb-2 pr-10">
                                        <h3 className="text-white font-bold text-lg">Premium</h3>
                                        <span className="text-white font-bold">₹9,999 <span className="text-gray-500 text-xs font-normal">/ year</span></span>
                                    </div>
                                    <ul className="text-gray-300 text-xs space-y-2 mt-3 font-medium">
                                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#b5349e]"></div> Everything in Free</li>
                                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#b5349e]"></div> Unlimited Watchlist</li>
                                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#b5349e]"></div> Secure Document Viewer (DRHPs, Annual Reports)</li>
                                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#b5349e]"></div> AI Chatbot Access (Includes 500 initial tokens)</li>
                                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#b5349e]"></div> Accelerated Lead Qualification</li>
                                    </ul>
                                    {selectedPlan === 'premium' && (
                                        <div className="absolute top-5 right-5 text-[#b5349e]">
                                            <ShieldCheck className="h-5 w-5" />
                                        </div>
                                    )}
                                </button>
                            </div>

                            {error && <div className="text-red-400 text-xs bg-red-950/30 border border-red-900/50 rounded-lg p-3 font-medium flex items-start mt-4"><span className="mr-2">⚠️</span>{error}</div>}

                            <button
                                type="button"
                                onClick={async () => {
                                    if (!selectedPlan) return setError("Please select a plan to continue.");
                                    setLoading(true);
                                    try {
                                        const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
                                        // Complete profile + create account for new users
                                        if (userId) {
                                            const res = await fetch(`${API}/auth/complete-profile`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ userId, name: fullName, password }),
                                            });
                                            const data = await res.json();
                                            if (data.token) {
                                                await attemptAuth(data.token, data.name);
                                                return;
                                            }
                                        }
                                        // Subscribe to plan if token already exists (returning user)
                                        const token = localStorage.getItem('auth_token');
                                        if (token) {
                                            await fetch(`${API}/subscriptions`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                                body: JSON.stringify({ planName: selectedPlan }),
                                            });
                                            router.push(returnUrl);
                                        } else {
                                            setError('Session expired. Please sign in again.');
                                        }
                                    } catch {
                                        setError('Something went wrong. Please try again.');
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading || !selectedPlan}
                                className="w-full bg-[#b5349e] hover:bg-[#a12d91] text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-[#b5349e]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-6"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Complete Sign Up'}
                            </button>
                        </div>
                    )}

                    <div className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center justify-center gap-3">
                        <div className="flex items-center gap-1.5 text-gray-500">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted & Secure</span>
                        </div>
                        <p className="text-[10px] text-gray-500 text-center max-w-xs leading-relaxed">
                            By continuing, you agree to Unlisted's <span className="text-gray-300 hover:text-white cursor-pointer font-medium">Terms of Service</span> and <span className="text-gray-300 hover:text-white cursor-pointer font-medium">Privacy Policy</span>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#0A0710]">
                <Loader2 className="h-8 w-8 animate-spin text-[#b5349e]" />
            </div>
        }>
            <LoginForm />
        </Suspense>
    );
}
