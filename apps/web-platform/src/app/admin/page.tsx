"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminCompanyList } from "@/components/admin/AdminCompanyList";
import { AdminUserManagement } from "@/components/admin/AdminUserManagement";
import { AdminOpsWorkspace } from "@/components/admin/AdminOpsWorkspace";
import { AdminCompanyForm } from "@/components/admin/AdminCompanyForm";
import { AdminSubscriptionPlans } from "@/components/admin/AdminSubscriptionPlans";
import { AdminAuditLog } from "@/components/admin/AdminAuditLog";
import { AdminProbeData } from "@/components/admin/AdminProbeData";
import { Loader2 } from "lucide-react";

type AdminSection = "dashboard" | "companies" | "users" | "ops" | "plans" | "auditLog" | "probeData" | "settings";

export default function AdminPage() {
    const router = useRouter();
    const [authChecked, setAuthChecked] = useState(false);
    const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<any>(undefined);

    // Auth guard: decode JWT to verify role (don't trust user_role key alone)
    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
            router.replace('/admin/login');
            return;
        }
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const role = payload.role;
            const isExpired = payload.exp && payload.exp * 1000 < Date.now();
            if (isExpired || (role !== 'admin' && role !== 'ops')) {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('role');
                router.replace('/admin/login');
            } else {
                // Sync role key with the actual JWT role
                localStorage.setItem('role', role);
                setAuthChecked(true);
            }
        } catch {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('role');
            router.replace('/admin/login');
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('role');
        router.push('/admin/login');
    };

    if (!authChecked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-[#721B65]" />
            </div>
        );
    }

    const handleCreateCompany = () => {
        setEditingCompany(undefined);
        setIsFormOpen(true);
    };

    const handleEditCompany = (company: any) => {
        setEditingCompany(company);
        setIsFormOpen(true);
    };

    const handleCompanySaved = () => {
        setIsFormOpen(false);
        setEditingCompany(undefined);
        // Force re-render of company list by toggling section
        setActiveSection("dashboard");
        setTimeout(() => setActiveSection("companies"), 50);
    };

    const renderContent = () => {
        if (isFormOpen && activeSection === "companies") {
            return (
                <AdminCompanyForm
                    company={editingCompany}
                    onClose={() => setIsFormOpen(false)}
                    onSave={handleCompanySaved}
                />
            );
        }

        switch (activeSection) {
            case "dashboard":
                return <AdminDashboard />;
            case "companies":
                return <AdminCompanyList onAddCompany={handleCreateCompany} onEditCompany={handleEditCompany} />;
            case "users":
                return <AdminUserManagement />;
            case "ops":
                return <AdminOpsWorkspace />;
            case "plans":
                return <AdminSubscriptionPlans />;
            case "auditLog":
                return <AdminAuditLog />;
            case "probeData":
                return <AdminProbeData />;
            case "settings":
                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
                        <div className="w-14 h-14 bg-gray-100 rounded-full mx-auto flex items-center justify-center text-gray-400">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                        </div>
                        <h2 className="text-lg font-bold text-gray-900">Platform Settings</h2>
                        <p className="text-sm text-gray-500 max-w-sm mx-auto">System configuration and maintenance mode will be available here post-MVP.</p>
                        <span className="inline-block text-xs text-[#721B65] font-bold uppercase tracking-widest">POST-MVP</span>
                    </div>
                );
            default:
                return <AdminDashboard />;
        }
    };

    return (
        <AdminLayout activeSection={activeSection} onNavigate={(section) => {
            setActiveSection(section);
            setIsFormOpen(false);
        }}>
            {renderContent()}
        </AdminLayout>
    );
}
