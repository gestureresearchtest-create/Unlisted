"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit3, Loader2 } from "lucide-react";
import { adminApi } from "@/lib/apiClient";

interface Plan {
    id: string;
    name: string;
    priceAmount: number;
    durationDays: number;
    isActive: boolean;
    features: Record<string, boolean>;
}

const FEATURE_KEYS = [
    { key: "screener", label: "Advanced Screener" },
    { key: "deals", label: "Live Deals" },
    { key: "chatbot", label: "AI Chatbot" },
    { key: "alerts", label: "Email/SMS Alerts" },
    { key: "portfolio", label: "Portfolio Tracker" },
    { key: "apiAccess", label: "API Access" },
];

export function AdminSubscriptionPlans() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [saving, setSaving] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const loadPlans = useCallback(() => {
        adminApi.listPlans()
            .then(d => setPlans(d.plans))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { loadPlans(); }, [loadPlans]);

    const toggleActive = async (id: string) => {
        setSaving(id);
        await adminApi.togglePlanStatus(id).catch(console.error);
        setSaving(null);
        loadPlans();
    };

    const toggleFeature = async (planId: string, feat: string) => {
        const plan = plans.find(p => p.id === planId);
        if (!plan) return;
        const newFeatures = { ...plan.features, [feat]: !plan.features[feat] };
        setSaving(planId);
        await adminApi.updatePlan(planId, { features: newFeatures }).catch(console.error);
        setSaving(null);
        loadPlans();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Subscription Plans</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage plan pricing, feature flags, and active status.</p>
                </div>
                <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold gap-2 h-10">
                    <Edit3 className="h-4 w-4" /> Add Plan
                </Button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-40 text-gray-400">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {plans.map(plan => (
                        <div key={plan.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${!plan.isActive ? "opacity-60" : "border-gray-200"}`}>
                            {/* Plan Header */}
                            <div className={`p-5 ${plan.name === "ENTERPRISE" ? "bg-[#721B65] text-white" : "bg-gray-50"}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <span className={`text-xs font-black uppercase tracking-widest ${plan.name === "ENTERPRISE" ? "text-white/70" : "text-gray-400"}`}>{plan.name}</span>
                                    <button onClick={() => toggleActive(plan.id)} disabled={saving === plan.id}
                                        className={`text-[9px] font-bold px-2.5 py-1 rounded-full transition-colors ${plan.isActive
                                            ? plan.name === "ENTERPRISE" ? "bg-white/20 text-white" : "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-600"}`}>
                                        {saving === plan.id ? <Loader2 className="h-3 w-3 animate-spin inline" /> : (plan.isActive ? "ACTIVE" : "INACTIVE")}
                                    </button>
                                </div>
                                <div className={`text-3xl font-black ${plan.name === "ENTERPRISE" ? "text-white" : "text-gray-900"}`}>
                                    ₹{(plan.priceAmount ?? 0).toLocaleString()}
                                    <span className={`text-sm font-medium ml-1 ${plan.name === "ENTERPRISE" ? "text-white/60" : "text-gray-400"}`}>
                                        /{plan.durationDays === 365 ? "yr" : "mo"}
                                    </span>
                                </div>
                                <div className={`text-[10px] font-medium mt-1 ${plan.name === "ENTERPRISE" ? "text-white/60" : "text-gray-400"}`}>
                                    {plan.durationDays} days duration
                                </div>
                            </div>

                            {/* Feature Matrix */}
                            <div className="p-5 space-y-2.5">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Feature Access</div>
                                {FEATURE_KEYS.map(f => (
                                    <div key={f.key} className="flex items-center justify-between">
                                        <span className="text-sm text-gray-700 font-medium">{f.label}</span>
                                        <button onClick={() => toggleFeature(plan.id, f.key)}
                                            className={`w-9 h-5 rounded-full transition-colors relative ${plan.features[f.key] ? "bg-[#721B65]" : "bg-gray-200"}`}>
                                            <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-transform ${plan.features[f.key] ? "translate-x-4" : "translate-x-0.5"}`}
                                                style={{ top: "3px", left: plan.features[f.key] ? "auto" : "3px", right: plan.features[f.key] ? "3px" : "auto" }}></div>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pricing Note */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 items-start">
                <div className="w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-white text-[10px] font-black">!</span>
                </div>
                <p className="text-sm text-amber-800 font-medium leading-relaxed">
                    <strong>TAD Note:</strong> The client owns and controls the payment gateway. Pricing changes here update the platform's internal plan records but must also be reflected in the client's gateway plan configuration.
                </p>
            </div>
        </div>
    );
}
