"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Users, ShieldCheck, UserPlus, Search, Loader2, Mail,
    Crown, CreditCard, Calendar, AlertCircle, CheckCircle2,
    Copy, Eye, EyeOff, KeyRound, Ban, MoreVertical, Power
} from "lucide-react";
import { adminApi } from "@/lib/apiClient";

// ── Types ────────────────────────────────────────────────────────────────────

interface Investor {
    id: string;
    email: string;
    role: string;
    createdAt: string;
    subscription: {
        id: string;
        status: string;
        startedAt: string;
        expiresAt: string;
        planName: string;
        planPrice: string;
    } | null;
}

interface InternalUser {
    id: string;
    email: string;
    role: string;
    createdAt: string;
}

type Tab = "investors" | "team" | "invite";

// ── Component ────────────────────────────────────────────────────────────────

export function AdminUserManagement() {
    const [tab, setTab] = useState<Tab>("investors");
    const [investors, setInvestors] = useState<Investor[]>([]);
    const [internalUsers, setInternalUsers] = useState<InternalUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Invite state
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteRole, setInviteRole] = useState<"ops" | "admin">("ops");
    const [inviting, setInviting] = useState(false);
    const [inviteResult, setInviteResult] = useState<{ email: string; password: string } | null>(null);
    const [inviteError, setInviteError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Reset password state
    const [resetResult, setResetResult] = useState<{ email: string; password: string } | null>(null);
    const [showResetPassword, setShowResetPassword] = useState(false);

    // Action menu state
    const [actionMenuId, setActionMenuId] = useState<string | null>(null);

    // Get current user role
    const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
    useEffect(() => {
        if (typeof window !== "undefined") {
            setCurrentUserRole(localStorage.getItem("user_role"));
        }
    }, []);

    const isAdmin = currentUserRole === "admin";

    const loadInvestors = useCallback(() => {
        setLoading(true);
        adminApi.listInvestors(search || undefined)
            .then(d => setInvestors(d.users))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [search]);

    const loadTeam = useCallback(() => {
        setLoading(true);
        adminApi.listUsers()
            .then(d => setInternalUsers(d.users))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (tab === "investors") loadInvestors();
        else if (tab === "team") loadTeam();
        else setLoading(false);
    }, [tab, loadInvestors, loadTeam]);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setInviting(true);
        setInviteError("");
        setInviteResult(null);
        try {
            const res = await adminApi.inviteUser(inviteEmail, inviteRole);
            setInviteResult({ email: inviteEmail, password: res.tempPassword });
            setInviteEmail("");
        } catch (err: any) {
            setInviteError(err.message || "Failed to invite user");
        } finally {
            setInviting(false);
        }
    };

    const handleResetPassword = async (userId: string, email: string) => {
        if (!confirm(`Reset password for ${email}? They will need to use the new temporary password.`)) return;
        try {
            const res = await adminApi.resetPassword(userId);
            setResetResult({ email, password: res.tempPassword });
            setShowResetPassword(false);
            setActionMenuId(null);
        } catch (err: any) {
            alert("Error: " + (err.message || "Failed to reset password"));
        }
    };

    const handleDeactivateUser = async (userId: string, email: string) => {
        if (!confirm(`Deactivate ${email}? They will lose access to the platform.`)) return;
        try {
            await adminApi.updateUserStatus(userId, false);
            loadTeam();
            setActionMenuId(null);
        } catch (err: any) {
            alert("Error: " + (err.message || "Failed to deactivate user"));
        }
    };

    const handleSuspendInvestor = async (investorId: string, email: string) => {
        if (!confirm(`Suspend investor ${email}? This will cancel their active subscription and downgrade to free tier.`)) return;
        try {
            await adminApi.suspendInvestor(investorId);
            loadInvestors();
            setActionMenuId(null);
        } catch (err: any) {
            alert("Error: " + (err.message || "Failed to suspend investor"));
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const allTabs = [
        { id: "investors" as Tab, label: "Investors", icon: Users, count: investors.length },
        { id: "team" as Tab, label: "OPS & Admin", icon: ShieldCheck, count: internalUsers.length },
        { id: "invite" as Tab, label: "Invite User", icon: UserPlus },
    ];

    const tabs = isAdmin ? allTabs : allTabs.filter(t => t.id === "investors" || t.id === "team");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl font-bold text-gray-900">User Management</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage investors, ops team, and admin access.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => { setTab(t.id); setActionMenuId(null); setResetResult(null); }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all flex-1 justify-center ${tab === t.id
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <t.icon className="h-4 w-4" />
                        {t.label}
                        {t.count !== undefined && tab !== "invite" && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tab === t.id ? "bg-[#721B65]/10 text-[#721B65]" : "bg-gray-200 text-gray-500"
                                }`}>
                                {t.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Password Reset Result Banner */}
            {resetResult && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2">
                        <KeyRound className="h-5 w-5 text-amber-600" />
                        <span className="text-sm font-bold text-amber-800">Password Reset Successful</span>
                        <button onClick={() => setResetResult(null)} className="ml-auto text-amber-400 hover:text-amber-600 text-lg">×</button>
                    </div>
                    <div className="bg-white rounded-xl border border-amber-200 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">User</div>
                                <div className="text-sm font-bold text-gray-900">{resetResult.email}</div>
                            </div>
                        </div>
                        <div className="border-t border-gray-100" />
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">New Temporary Password</div>
                                <div className="text-sm font-bold text-gray-900 font-mono mt-0.5">
                                    {showResetPassword ? resetResult.password : "••••••••••"}
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={() => setShowResetPassword(!showResetPassword)} className="p-2 hover:bg-gray-100 rounded-lg">
                                    {showResetPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                </button>
                                <button onClick={() => copyToClipboard(resetResult.password)} className="p-2 hover:bg-gray-100 rounded-lg">
                                    <Copy className="h-4 w-4 text-gray-400" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Investors Tab ─────────────────────────────────────────────── */}
            {tab === "investors" && (
                <div className="space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search investors by email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && loadInvestors()}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#721B65]/20 focus:border-[#721B65]/30 transition-all"
                        />
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-40 text-gray-400">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : investors.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                            <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-gray-500">No investors found</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                            {/* Table Header */}
                            <div className="grid grid-cols-12 px-6 py-3 bg-gray-50 border-b border-gray-100">
                                <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</div>
                                <div className="col-span-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Role</div>
                                <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Subscription</div>
                                <div className="col-span-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Expires</div>
                                <div className="col-span-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</div>
                            </div>
                            {/* Table Rows */}
                            {investors.map(inv => (
                                <div key={inv.id} className="grid grid-cols-12 px-6 py-4 items-center border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#721B65] to-[#a12d91] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                                            {inv.email[0].toUpperCase()}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-900 truncate">{inv.email}</span>
                                    </div>
                                    <div className="col-span-2">
                                        <Badge className={`text-[10px] font-bold uppercase ${inv.role === "premium"
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : "bg-gray-100 text-gray-600 border-gray-200"
                                            }`}>
                                            {inv.role === "premium" && <Crown className="h-3 w-3 mr-1" />}
                                            {inv.role}
                                        </Badge>
                                    </div>
                                    <div className="col-span-3">
                                        {inv.subscription ? (
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                                                <div>
                                                    <div className="text-xs font-bold text-gray-900">{inv.subscription.planName}</div>
                                                    <div className="text-[10px] text-gray-400 font-medium">₹{Number(inv.subscription.planPrice).toLocaleString()}</div>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400 font-medium">No subscription</span>
                                        )}
                                    </div>
                                    <div className="col-span-2">
                                        {inv.subscription?.expiresAt ? (
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium">
                                                <Calendar className="h-3 w-3 text-gray-400" />
                                                {new Date(inv.subscription.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-300">—</span>
                                        )}
                                    </div>
                                    <div className="col-span-2 flex justify-end gap-1">
                                        {isAdmin ? (
                                            <Button
                                                variant="ghost" size="sm"
                                                className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 h-8"
                                                onClick={() => handleSuspendInvestor(inv.id, inv.email)}
                                            >
                                                <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
                                            </Button>
                                        ) : (
                                            <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest mr-2">View Only</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── OPS & Admin Tab ────────────────────────────────────────── */}
            {tab === "team" && (
                <div className="space-y-4">
                    {loading ? (
                        <div className="flex items-center justify-center h-40 text-gray-400">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : internalUsers.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                            <ShieldCheck className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-gray-500">No internal users</p>
                            <p className="text-xs text-gray-400 mt-1">Invite ops team using the "Invite User" tab.</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                            <div className="grid grid-cols-12 px-6 py-3 bg-gray-50 border-b border-gray-100">
                                <div className="col-span-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</div>
                                <div className="col-span-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Role</div>
                                <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Added</div>
                                <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</div>
                            </div>
                            {internalUsers.map(u => (
                                <div key={u.id} className="grid grid-cols-12 px-6 py-4 items-center border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                    <div className="col-span-4 flex items-center gap-3 min-w-0">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 ${u.role === "admin" ? "bg-gradient-to-br from-red-500 to-rose-600" : "bg-gradient-to-br from-blue-500 to-indigo-600"
                                            }`}>
                                            {u.email[0].toUpperCase()}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-900 truncate">{u.email}</span>
                                    </div>
                                    <div className="col-span-2">
                                        <Badge className={`text-[10px] font-bold uppercase ${u.role === "admin"
                                            ? "bg-red-50 text-red-700 border-red-200"
                                            : "bg-blue-50 text-blue-700 border-blue-200"
                                            }`}>
                                            <ShieldCheck className="h-3 w-3 mr-1" />
                                            {u.role}
                                        </Badge>
                                    </div>
                                    <div className="col-span-3 text-xs text-gray-500 font-medium">
                                        {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </div>
                                    <div className="col-span-3 flex justify-end gap-1 relative">
                                        {isAdmin ? (
                                            <>
                                                <Button
                                                    variant="ghost" size="sm"
                                                    className="text-xs font-bold text-amber-600 hover:text-amber-700 hover:bg-amber-50 h-8"
                                                    onClick={() => handleResetPassword(u.id, u.email)}
                                                >
                                                    <KeyRound className="h-3.5 w-3.5 mr-1" /> Reset PW
                                                </Button>
                                                <Button
                                                    variant="ghost" size="sm"
                                                    className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 h-8"
                                                    onClick={() => handleDeactivateUser(u.id, u.email)}
                                                >
                                                    <Power className="h-3.5 w-3.5 mr-1" /> Deactivate
                                                </Button>
                                            </>
                                        ) : (
                                            <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest mr-2">View Only</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Invite User Tab ────────────────────────────────────────── */}
            {tab === "invite" && (
                <div className="max-w-lg mx-auto space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-[#721B65]/10 rounded-xl flex items-center justify-center">
                                <UserPlus className="h-5 w-5 text-[#721B65]" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Invite Team Member</h3>
                                <p className="text-xs text-gray-500 font-medium">Create login credentials for an OPS or Admin user.</p>
                            </div>
                        </div>

                        <form onSubmit={handleInvite} className="space-y-5">
                            {inviteError && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {inviteError}
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="email"
                                        value={inviteEmail}
                                        onChange={e => setInviteEmail(e.target.value)}
                                        placeholder="ops-user@company.com"
                                        required
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#721B65]/20 focus:border-[#721B65]/30 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Role</label>
                                <div className="flex gap-3">
                                    {(["ops", "admin"] as const).map(role => (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setInviteRole(role)}
                                            className={`flex-1 py-3 rounded-xl border-2 text-sm font-bold uppercase tracking-wider transition-all ${inviteRole === role
                                                ? role === "admin"
                                                    ? "border-red-500 bg-red-50 text-red-700"
                                                    : "border-blue-500 bg-blue-50 text-blue-700"
                                                : "border-gray-200 text-gray-400 hover:border-gray-300"
                                                }`}
                                        >
                                            {role}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium mt-2">
                                    {inviteRole === "ops"
                                        ? "Can manage company data, content, and publications."
                                        : "Full platform access including user management and settings."}
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={inviting || !inviteEmail}
                                className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white font-bold h-12 rounded-xl"
                            >
                                {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create & Generate Credentials"}
                            </Button>
                        </form>
                    </div>

                    {/* Credentials Card */}
                    {inviteResult && (
                        <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 space-y-4">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <span className="text-sm font-bold text-green-800">User Created Successfully</span>
                            </div>
                            <p className="text-xs text-green-700 font-medium">
                                Share these credentials securely with the user. The password cannot be retrieved later.
                            </p>

                            <div className="bg-white rounded-xl border border-green-200 p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</div>
                                        <div className="text-sm font-bold text-gray-900 mt-0.5">{inviteResult.email}</div>
                                    </div>
                                    <button
                                        onClick={() => copyToClipboard(inviteResult.email)}
                                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                        title="Copy email"
                                    >
                                        <Copy className="h-4 w-4 text-gray-400" />
                                    </button>
                                </div>
                                <div className="border-t border-gray-100" />
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Temporary Password</div>
                                        <div className="text-sm font-bold text-gray-900 mt-0.5 font-mono">
                                            {showPassword ? inviteResult.password : "••••••••••"}
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                            title={showPassword ? "Hide" : "Show"}
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                        </button>
                                        <button
                                            onClick={() => copyToClipboard(inviteResult.password)}
                                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                            title="Copy password"
                                        >
                                            <Copy className="h-4 w-4 text-gray-400" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
