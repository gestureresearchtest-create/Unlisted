'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { companyApi } from '@/lib/apiClient';
import { Header } from '@/components/investor/Header';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';
import { Search, Building2, ChevronRight, Loader2, AlertCircle, TrendingUp, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Company {
    id: string;
    cin: string;
    name: string;
    sector: string;
    city: string;
    stage: string;
    valuation_inr?: number;
    ltp?: number;
    description?: string;
    publishedAt: string;
}

export default function CompaniesPage() {
    const { logout } = useAuth();
    const userState = useUserState();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const router = useRouter();

    const handleNavigate = (path: string) => {
        if (path === 'landing') router.push('/');
        else router.push(`/${path}`);
    };

    useEffect(() => {
        companyApi.list()
            .then(data => setCompanies(data.companies))
            .catch(err => setError(err.message || 'Failed to load companies'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = companies.filter(c =>
        !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.sector?.toLowerCase().includes(search.toLowerCase()) ||
        c.city?.toLowerCase().includes(search.toLowerCase())
    );

    const fmt = (n?: number) => n ? `₹${(n / 1e7).toFixed(1)} Cr` : '—';

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Header
                currentView="companies"
                onNavigate={handleNavigate}
                userState={userState}
                onUserStateChange={() => { }}
                logout={logout}
            />

            <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">All Companies</h1>
                        <p className="text-gray-600">Browse India's top unlisted investment opportunities</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-440" />
                            <input
                                placeholder="Search companies..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-[#721B65] focus:ring-1 focus:ring-[#721B65] text-sm w-full md:w-64 shadow-sm"
                            />
                        </div>
                        <Button variant="outline" className="rounded-xl gap-2 border-gray-200">
                            <Filter className="h-4 w-4" />
                            Filters
                        </Button>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <Loader2 className="h-10 w-10 animate-spin text-[#721B65] mb-4" />
                        <span className="text-gray-500 font-medium">Fetching verified listings...</span>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-100 rounded-3xl p-8 flex flex-col items-center text-center max-w-2xl mx-auto shadow-sm">
                        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                        <h3 className="text-lg font-bold text-red-900 mb-2">Unable to load listings</h3>
                        <p className="text-red-600 mb-6">{error}</p>
                        <Button variant="outline" onClick={() => window.location.reload()} className="rounded-xl border-red-200 text-red-700 hover:bg-red-100">
                            Try Again
                        </Button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && filtered.length === 0 && (
                    <div className="text-center py-32 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <Building2 className="h-16 w-16 text-gray-200 mx-auto mb-6" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No matches found</h3>
                        <p className="text-gray-500 max-w-xs mx-auto">
                            Try adjusting your search criteria or explore our curated discover categories.
                        </p>
                    </div>
                )}

                {/* Company Table */}
                {!loading && !error && filtered.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Company</span>
                                        </th>
                                        <th className="hidden md:table-cell px-6 py-4 text-left">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Sector</span>
                                        </th>
                                        <th className="hidden sm:table-cell px-6 py-4 text-right">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Valuation</span>
                                        </th>
                                        <th className="px-6 py-4 text-right">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">LTP (₹)</span>
                                        </th>
                                        <th className="px-6 py-4 text-right">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Action</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filtered.map((company) => (
                                        <tr
                                            key={company.id}
                                            className="hover:bg-gray-50 transition-colors cursor-pointer group"
                                            onClick={() => router.push(`/companies/${company.id}`)}
                                        >
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-[#721B65] font-bold group-hover:scale-110 transition-transform">
                                                        {company.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900 group-hover:text-[#721B65] transition-colors">{company.name}</div>
                                                        <div className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide font-bold">{company.stage || 'UNLISTED'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="hidden md:table-cell px-6 py-5">
                                                <Badge variant="secondary" className="bg-gray-100 text-gray-600 border-0 rounded-lg px-2 py-0.5 font-medium">
                                                    {company.sector}
                                                </Badge>
                                            </td>
                                            <td className="hidden sm:table-cell px-6 py-5 text-right font-semibold text-gray-900">
                                                {fmt(company.valuation_inr)}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                {company.ltp ? (
                                                    <div className="flex flex-col items-end">
                                                        <div className="flex items-center gap-1.5 font-bold text-gray-900">
                                                            <TrendingUp className="h-3.5 w-3.5 text-green-500" />
                                                            ₹{company.ltp}
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tight">Last Traded</span>
                                                    </div>
                                                ) : '—'}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Button
                                                    size="sm"
                                                    className="bg-[#721B65] hover:bg-[#5a1550] text-white rounded-xl h-8 px-4 text-xs font-bold shadow-md shadow-purple-100 transition-all hover:-translate-y-0.5"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/companies/${company.id}`);
                                                    }}
                                                >
                                                    Details
                                                    <ChevronRight className="h-3 w-3 ml-1" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
