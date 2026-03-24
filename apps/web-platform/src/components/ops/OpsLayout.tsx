import {
  UploadCloud,
  ShieldCheck,
  Users,
  Settings,
  Search,
  Bell,
  LogOut,
  Layers,
  Database,
  Newspaper
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

interface OpsLayoutProps {
  children: React.ReactNode;
  activeSection: string;
  onNavigate: (section: string) => void;
}

export function OpsLayout({ children, activeSection, onNavigate }: OpsLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const navItems = [
    { id: "dashboard", label: "Pipeline Home", icon: Layers },
    { id: "companies", label: "Company Management", icon: Database },
    { id: "ingestion", label: "Manual Data Entry", icon: UploadCloud },
    { id: "news", label: "News & Content", icon: Newspaper },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#F9FAFB]">
      {/* Sidebar — brand colour #721B65, identical pattern to Admin */}
      <aside className="w-64 bg-[#721B65] text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-[#ffffff1a]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center shrink-0 overflow-hidden">
              <img src="/logo.png" alt="Unlisted Assets" className="w-full h-full object-contain brightness-0 invert" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Unlisted <span className="text-white/70">Ops</span>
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
              {user?.email?.[0].toUpperCase() || "O"}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{user?.email || "Ops User"}</div>
              <div className="text-[10px] text-white/50 uppercase tracking-wider font-bold">{user?.role || "Operative L3"}</div>
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="w-full justify-start gap-3 text-white/60 hover:text-white hover:bg-white/5 px-3">
            <LogOut className="h-5 w-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search companies, CIN, PAN..."
              className="pl-10 h-10 bg-gray-50 border-none text-sm placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#721B65]"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-400 hover:text-[#721B65] transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            <Badge variant="outline" className="text-[#721B65] border-[#721B65] font-bold">LIVE OPS</Badge>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
