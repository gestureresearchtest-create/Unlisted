import {
    BarChart3,
    Building2,
    ArrowRightLeft,
    Settings,
    LogOut,
    Search,
    Bell,
    ShieldCheck,
    Database,
    CreditCard,
    ClipboardList,
    Zap
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

interface AdminLayoutProps {
    children: React.ReactNode;
    activeSection: "dashboard" | "companies" | "users" | "ops" | "plans" | "auditLog" | "probeData" | "settings";
    onNavigate: (section: any) => void;
}

export function AdminLayout({ children, activeSection, onNavigate }: AdminLayoutProps) {
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_role');
        router.push("/admin/login");
    };

    const navItems = [
        { id: "dashboard", label: "Dashboard",           icon: BarChart3 },
        { id: "companies", label: "Companies",           icon: Building2 },
        { id: "probeData", label: "Probe Data",          icon: Zap },
        { id: "users",     label: "User Management",     icon: ShieldCheck },
        { id: "ops",       label: "Job Monitoring",      icon: Database },
        { id: "plans",     label: "Subscription Plans",  icon: CreditCard },
        { id: "auditLog",  label: "Audit Log",           icon: ClipboardList },
        { id: "settings",  label: "Settings",            icon: Settings },
    ];

    return (
        <div className="flex h-screen bg-[#F9FAFB]">
            {/* Sidebar */}
            <aside className="w-64 bg-[#721B65] text-white flex flex-col shrink-0">
                <div className="p-6 border-b border-[#ffffff1a]">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center shrink-0 overflow-hidden">
                            <img src="/logo.png" alt="Unlisted Assets" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <span className="font-bold text-lg tracking-tight">
                            Unlisted <span className="text-white/80">Assets</span>
                        </span>
                    </div>
                </div>

                <nav className="flex-1 py-6 px-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                    ? "bg-white/10 text-white shadow-sm"
                                    : "text-white/60 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <Icon className={`h-5 w-5 ${isActive ? "text-white" : "text-white/60"}`} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-[#ffffff1a]">
                    <div className="flex items-center gap-3 px-3 py-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-xs">
                            A
                        </div>
                        <div className="min-w-0">
                            <div className="text-sm font-bold truncate">Admin User</div>
                            <div className="text-[10px] text-white/50 uppercase tracking-wider font-bold">{typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'admin' : 'admin'}</div>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={handleLogout}
                        className="w-full justify-start gap-3 text-white/60 hover:text-white hover:bg-white/5 px-3"
                    >
                        <LogOut className="h-5 w-5" />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
                    <div className="relative w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search companies, users, or transactions..."
                            className="pl-10 h-10 bg-gray-50 border-none text-sm placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#721B65]"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative p-2 text-gray-400 hover:text-[#721B65] transition-colors">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-6 w-[1px] bg-gray-200 mx-2"></div>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[#721B65] border-[#721B65] font-bold">LIVE OPS</Badge>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
