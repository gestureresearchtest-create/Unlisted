"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { OpsLayout } from "@/components/ops/OpsLayout";
import { OpsDashboard } from "@/components/ops/OpsDashboard";
import { OpsCompanyManager } from "@/components/ops/OpsCompanyManager";
import { OpsManualEntry } from "@/components/ops/OpsManualEntry";
import { OpsNewsManager } from "@/components/ops/OpsNewsManager";
import { Loader2 } from "lucide-react";

export default function OpsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeSection, setActiveSection] = useState("dashboard");
    const [editingId, setEditingId] = useState<string | undefined>();

    React.useEffect(() => {
        if (!authLoading) {
            if (!user) {
                // If not logged in at all, go to staff login
                router.push("/admin/login");
            } else if (!["ops", "admin"].includes(user.role)) {
                // If logged in as investor, show unauthorized
                router.push("/unauthorized");
            }
        }
    }, [user, authLoading, router]);

    if (authLoading || !user || !["ops", "admin"].includes(user.role)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 text-[#721B65] animate-spin" />
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Verifying staff credentials...</p>
                </div>
            </div>
        );
    }

    const handleEdit = (id: string) => {
        setEditingId(id);
        setActiveSection("ingestion");
    };

    const handleCreate = () => {
        setEditingId(undefined);
        setActiveSection("ingestion");
    };

    const renderContent = () => {
        switch (activeSection) {
            case "dashboard": return <OpsDashboard />;
            case "companies": return <OpsCompanyManager onEdit={handleEdit} onCreate={handleCreate} />;
            case "ingestion": return <OpsManualEntry companyId={editingId} onSuccess={() => { setActiveSection("companies"); setEditingId(undefined); }} />;
            case "news": return <OpsNewsManager />;
            case "settings": return (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 rounded-full mx-auto flex items-center justify-center text-slate-400">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Ops Configuration</h2>
                    <p className="text-slate-500 max-w-sm mx-auto font-medium text-sm">
                        Manage scraper intervals, verification thresholds, and role-based permissions.
                    </p>
                </div>
            );
            default: return <OpsDashboard />;
        }
    };

    return (
        <OpsLayout activeSection={activeSection} onNavigate={(s) => { setActiveSection(s); if (s !== "ingestion") setEditingId(undefined); }}>
            {renderContent()}
        </OpsLayout>
    );
}
