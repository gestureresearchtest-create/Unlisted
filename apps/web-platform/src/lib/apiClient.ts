// Shared API client for all frontend → API Gateway communication
// Base URL reads from NEXT_PUBLIC_API_URL env, falls back to port 3000

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';

// Must match the `basePath` value in next.config.ts so that
// window.location.href redirects (which bypass Next.js router) still
// land inside the /unlisted sub-path.
const APP_BASE_PATH = '/unlisted';

function getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
}

function authHeaders(): HeadersInit {
    const token = getToken();
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");
    let data: any;
    if (contentType && contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const text = await response.text();
        console.error("Non-JSON API response:", text);
        throw new Error(`Server returned unexpected format (${response.status}). Expected JSON.`);
    }

    if (!response.ok) {
        // Auto-redirect to login on 401 (Unauthorized) - indicates session expired
        if (typeof window !== 'undefined' && response.status === 401) {
            // Strip the basePath prefix so comparisons work regardless of how the app is hosted
            const rawPath = window.location.pathname;
            const path = rawPath.startsWith(APP_BASE_PATH)
                ? rawPath.slice(APP_BASE_PATH.length) || '/'
                : rawPath;

            // For staff (admin/ops), use the admin login portal
            if (path.startsWith('/admin') || path.startsWith('/ops')) {
                console.warn(`[apiClient] Staff session expired. Redirecting to staff login.`);
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_role');
                localStorage.removeItem('role');
                window.location.href = `${APP_BASE_PATH}/admin/login`;
                return new Promise(() => { });
            }

            // For investors/public users (excluding login itself), use generic login
            if (path !== '/' && !path.startsWith('/login')) {
                console.warn(`[apiClient] User session expired. Redirecting to login.`);
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_role');
                localStorage.removeItem('role');
                window.location.href = `${APP_BASE_PATH}/login`;
                return new Promise(() => { });
            }
        }

        // Note: 403 (Forbidden) is handled by the caller (UI shows access denied)
        // to avoid logging out users who just hit a permission boundary.
        throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }
    return data as T;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
    register: (email: string, password: string, role = 'free') =>
        fetch(`${BASE_URL}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role }),
        }).then(r => handleResponse<{ message: string }>(r)),

    login: (email: string, password: string) =>
        fetch(`${BASE_URL}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        }).then(r => handleResponse<{ token?: string; role?: string; name?: string; email?: string; mfaRequired?: boolean; userId?: string }>(r)),

    verifyMfa: (userId: string, token: string) =>
        fetch(`${BASE_URL}/auth/verify-mfa`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, token }),
        }).then(r => handleResponse<{ token: string; role: string }>(r)),

    devLogin: (email: string) =>
        fetch(`${BASE_URL}/auth/dev-login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        }).then(r => handleResponse<{ token: string; role: string }>(r)),
};

// ── Companies (Investor, public) ──────────────────────────────────────────────
export const companyApi = {
    list: () =>
        fetch(`${BASE_URL}/companies`, { headers: authHeaders() })
            .then(r => handleResponse<{ companies: any[] }>(r)),

    getById: (id: string) => {
        const headers = authHeaders();
        // Remove strict Authorization check strictly for this public endpoint if it's missing,
        // though authHeaders() gracefully handles missing tokens already.
        return fetch(`${BASE_URL}/companies/${id}`, { headers })
            .then(r => handleResponse<{ company: any; isPremium: boolean; userTier?: 'anonymous' | 'free' | 'premium' }>(r));
    },

    getUpdates: (id: string) =>
        fetch(`${BASE_URL}/companies/${id}/updates`, { headers: authHeaders() })
            .then(r => handleResponse<{ updates: any[] }>(r)),

    // Ops / Admin
    listAll: (search?: string, status?: string) => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        const qs = params.toString();
        return fetch(`${BASE_URL}/companies/ops/all${qs ? `?${qs}` : ''}`, { headers: authHeaders() })
            .then(r => handleResponse<{ companies: any[] }>(r));
    },

    create: (data: any) =>
        fetch(`${BASE_URL}/companies/ops/new`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ company: any; message: string }>(r)),

    update: (id: string, data: any) =>
        fetch(`${BASE_URL}/companies/ops/${id}`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ company: any; message: string }>(r)),

    submitForVerification: (id: string) =>
        fetch(`${BASE_URL}/companies/ops/${id}/submit`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    publish: (id: string) =>
        fetch(`${BASE_URL}/companies/ops/${id}/publish`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    reject: (id: string) =>
        fetch(`${BASE_URL}/companies/ops/${id}/reject`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    listAllUpdates: () =>
        fetch(`${BASE_URL}/companies/ops/updates`, { headers: authHeaders() })
            .then(r => handleResponse<{ updates: any[] }>(r)),

    createUpdate: (companyId: string, data: any) =>
        fetch(`${BASE_URL}/companies/ops/${companyId}/updates`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ update: any; message: string }>(r)),

    publishUpdate: (updateId: string) =>
        fetch(`${BASE_URL}/companies/ops/updates/${updateId}/publish`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),
};

// ── Subscriptions ─────────────────────────────────────────────────────────────
export const subscriptionApi = {
    listPlans: () =>
        fetch(`${BASE_URL}/subscriptions/plans`, { headers: { 'Content-Type': 'application/json' } })
            .then(r => handleResponse<{ plans: any[] }>(r)),

    getMySubscription: () =>
        fetch(`${BASE_URL}/subscriptions/me`, { headers: authHeaders() })
            .then(r => handleResponse<{ subscription: any | null }>(r)),

    subscribe: (planId: string) =>
        fetch(`${BASE_URL}/subscriptions`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify({ planId }),
        }).then(r => handleResponse<{ subscription: any; message: string; token?: string; role?: string }>(r)),

    // Admin
    listAll: () =>
        fetch(`${BASE_URL}/subscriptions/admin/all`, { headers: authHeaders() })
            .then(r => handleResponse<{ subscriptions: any[] }>(r)),

    adminGrant: (userId: string, planId: string, durationDays?: number) =>
        fetch(`${BASE_URL}/subscriptions/admin/grant`, {
            method: 'POST', headers: authHeaders(),
            body: JSON.stringify({ userId, planId, durationDays }),
        }).then(r => handleResponse<{ subscription: any; message: string }>(r)),

    listAllPlans: () =>
        fetch(`${BASE_URL}/subscriptions/admin/plans`, { headers: authHeaders() })
            .then(r => handleResponse<{ plans: any[] }>(r)),

    upsertPlan: (data: any) =>
        fetch(`${BASE_URL}/subscriptions/admin/plans`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ plan: any; message: string }>(r)),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
    getDashboardStats: () =>
        fetch(`${BASE_URL}/admin/dashboard`, { headers: authHeaders() })
            .then(r => handleResponse<{
                totalInvestors: number;
                investorBreakdown: { free: number; premium: number };
                totalCompanies: number;
                activeSubscriptions: number;
                subscriptionBreakdown: { active: number; gracePeriod: number; expired: number; cancelled: number };
                companyPipeline: {
                    draft: number;
                    ingested: number;
                    pendingVerify: number;
                    published: number;
                    archived: number;
                };
            }>(r)),

    // Internal user management
    listUsers: () =>
        fetch(`${BASE_URL}/admin/users`, { headers: authHeaders() })
            .then(r => handleResponse<{ users: any[] }>(r)),

    inviteUser: (email: string, role: string) =>
        fetch(`${BASE_URL}/admin/users/invite`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify({ email, role }),
        }).then(r => handleResponse<{ message: string; userId: string; tempPassword: string }>(r)),

    updateUserRole: (targetUserId: string, newRole: string) =>
        fetch(`${BASE_URL}/admin/users/${targetUserId}/role`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ targetUserId, newRole }),
        }).then(r => handleResponse<{ message: string }>(r)),

    updateUserStatus: (id: string, isActive: boolean) =>
        fetch(`${BASE_URL}/admin/users/${id}/status`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ isActive }),
        }).then(r => handleResponse<{ message: string }>(r)),

    resetPassword: (id: string) =>
        fetch(`${BASE_URL}/admin/users/${id}/reset-password`, {
            method: 'PATCH', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string; tempPassword: string }>(r)),

    // Investor management
    listInvestors: (search?: string) =>
        fetch(`${BASE_URL}/admin/investors${search ? `?search=${encodeURIComponent(search)}` : ''}`, { headers: authHeaders() })
            .then(r => handleResponse<{ users: any[] }>(r)),

    overrideSubscription: (investorId: string, planId: string) =>
        fetch(`${BASE_URL}/admin/investors/${investorId}/subscription`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ planId }),
        }).then(r => handleResponse<{ message: string; newRole: string }>(r)),

    suspendInvestor: (investorId: string) =>
        fetch(`${BASE_URL}/admin/investors/${investorId}/suspend`, {
            method: 'PATCH', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    // Plan management
    listPlans: () =>
        fetch(`${BASE_URL}/admin/plans`, { headers: authHeaders() })
            .then(r => handleResponse<{ plans: any[] }>(r)),

    updatePlan: (id: string, data: { priceAmount?: number; features?: any; durationDays?: number }) =>
        fetch(`${BASE_URL}/admin/plans/${id}`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ plan: any; message: string }>(r)),

    togglePlanStatus: (id: string) =>
        fetch(`${BASE_URL}/admin/plans/${id}/status`, {
            method: 'PATCH', headers: authHeaders(),
        }).then(r => handleResponse<{ plan: any; message: string }>(r)),

    // Company admin CRUD
    listCompanies: (search?: string, status?: string) =>
        fetch(`${BASE_URL}/admin/companies?${new URLSearchParams({ ...(search ? { search } : {}), ...(status ? { status } : {}) })}`, { headers: authHeaders() })
            .then(r => handleResponse<{ companies: any[] }>(r)),

    fetchCompanyFromProbe: (cin: string) =>
        fetch(`${BASE_URL}/admin/companies/probe/${cin}`, { headers: authHeaders() })
            .then(r => handleResponse<{ message: string; data: any }>(r)),

    fetchCompanyFromProbeBulk: (cins: string[]) =>
        fetch(`${BASE_URL}/admin/companies/probe/bulk`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify({ cins }),
        }).then(r => handleResponse<{ message: string; queued: string[]; errors: string[] }>(r)),

    createCompany: (data: any) =>
        fetch(`${BASE_URL}/admin/companies`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ company: any; message: string }>(r)),

    updateCompany: (id: string, data: any) =>
        fetch(`${BASE_URL}/admin/companies/${id}`, {
            method: 'PATCH', headers: authHeaders(), body: JSON.stringify(data),
        }).then(r => handleResponse<{ company: any; message: string }>(r)),

    archiveCompany: (id: string) =>
        fetch(`${BASE_URL}/admin/companies/${id}`, {
            method: 'DELETE', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    publishCompany: (id: string) =>
        fetch(`${BASE_URL}/admin/companies/${id}/publish`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string; status: string }>(r)),

    restoreCompany: (id: string) =>
        fetch(`${BASE_URL}/admin/companies/${id}/restore`, {
            method: 'POST', headers: authHeaders(),
        }).then(r => handleResponse<{ message: string }>(r)),

    exportCompanies: () =>
        fetch(`${BASE_URL}/admin/companies/export`, { headers: authHeaders() })
            .then(r => handleResponse<{ companies: any[] }>(r)),

    bulkImportCompanies: (companies: any[]) =>
        fetch(`${BASE_URL}/admin/companies/bulk-import`, {
            method: 'POST', headers: authHeaders(), body: JSON.stringify({ companies }),
        }).then(r => handleResponse<{ message: string; created: number; skipped: string[]; errors: string[] }>(r)),

    bulkDeleteCompanies: (companyIds: string[]) =>
        fetch(`${BASE_URL}/admin/companies/bulk-delete`, {
            method: 'DELETE', headers: authHeaders(), body: JSON.stringify({ companyIds }),
        }).then(r => handleResponse<{ message: string }>(r)),

    // Probe raw data
    listProbeRaw: (limit = 50, offset = 0, cin?: string, status?: string) => {
        const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
        if (cin) params.append('cin', cin);
        if (status) params.append('status', status);
        return fetch(`${BASE_URL}/admin/probe-raw?${params}`, { headers: authHeaders() })
            .then(r => handleResponse<{ records: any[]; total: number; limit: number; offset: number }>(r));
    },

    // Audit log
    listAuditLogs: (limit = 50, offset = 0, action?: string) =>
        fetch(`${BASE_URL}/admin/audit-logs?${new URLSearchParams({ limit: String(limit), offset: String(offset), ...(action ? { action } : {}) })}`, { headers: authHeaders() })
            .then(r => handleResponse<{ entries: any[]; total: number }>(r)),

    uploadFile: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const headers = authHeaders();
        delete (headers as any)['Content-Type']; // Let browser set boundary
        return fetch(`${BASE_URL}/admin/upload`, {
            method: 'POST',
            headers,
            body: formData,
        }).then(r => handleResponse<{ url: string; originalName: string; mimetype: string }>(r));
    },
};

