import { useState } from "react";
import { Search, User, ChevronDown, Settings, Briefcase, FileQuestion, LogOut, TrendingUp, Lock, Menu, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { type UserState } from "@/lib/figma/userContext";
import { useRouter } from "next/navigation";

interface HeaderProps {
  onNavigate: (view: string) => void;
  currentView: string;
  userState: UserState;
  onUserStateChange: (state: UserState) => void;
  logout: () => void;
}

export function Header({ onNavigate, currentView, userState, onUserStateChange, logout }: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const router = useRouter();

  const isPremium = userState.tier === "premium";
  const isLoggedIn = userState.isLoggedIn;

  const handleLogout = () => {
    logout();
    onUserStateChange({
      tier: "anonymous",
      isLoggedIn: false,
      hasKYC: false,
    });
    setShowProfileMenu(false);
    setShowMobileMenu(false);
    onNavigate("landing");
  };

  const NavItems = () => (
    <>
      <button
        onClick={() => {
          onNavigate("companies");
          setShowMobileMenu(false);
        }}
        className={`text-sm font-bold uppercase tracking-wider transition-colors ${currentView === "companies"
          ? "text-[#721B65]"
          : "text-gray-500 hover:text-gray-900"
          }`}
      >
        All Companies
      </button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Logo & Desktop Nav */}
        <div className="flex items-center gap-4 lg:gap-8">
          <button
            onClick={() => { onNavigate("landing"); setShowMobileMenu(false); }}
            className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity group"
          >
            <div className="h-8 w-8 overflow-hidden flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Unlisted Assets" className="w-full h-full object-contain" />
            </div>
            <span className="hidden sm:inline text-[17px] md:text-[19px] font-semibold tracking-tight text-gray-900 whitespace-nowrap">
              Unlisted <span className="text-[#721B65]">Assets</span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <NavItems />
          </nav>
        </div>

        {/* Search, Profile & Mobile Toggle */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Desktop Search */}
          <div className="relative hidden md:block lg:w-80 md:w-48">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search companies..."
              className="pl-10 bg-gray-50 border-gray-200 focus:border-[#721B65] focus:ring-[#721B65] rounded-full text-sm"
            />
          </div>

          {/* Mobile Search Trigger (Icon only) */}
          <button className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <Search className="h-5 w-5" />
          </button>

          {/* Profile Avatar */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-1 md:gap-2 hover:opacity-80 transition-opacity"
            >
              <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-2 ring-transparent hover:ring-[#721B65] transition-all">
                {userState.picture ? (
                  <img src={userState.picture} alt={userState.name || 'User'} className="w-full h-full object-cover rounded-full" />
                ) : (
                  <AvatarFallback className={isPremium ? "bg-gradient-to-r from-[#721B65] to-[#a12e91] text-white" : "bg-gray-200 text-gray-600"}>
                    {isLoggedIn && userState.name
                      ? userState.name.charAt(0).toUpperCase()
                      : <User className="h-4 w-4" />}
                  </AvatarFallback>
                )}
              </Avatar>
              <ChevronDown className="hidden sm:block h-4 w-4 text-gray-400" />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-gray-200 shadow-xl z-50 overflow-hidden">
                  {isLoggedIn ? (
                    <div className="p-4 border-b border-gray-200 bg-gray-50">
                      <div className="flex items-center gap-3 mb-2">
                        {/* Mini avatar */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 ${isPremium ? 'bg-gradient-to-r from-[#721B65] to-[#a12e91]' : 'bg-gray-400'}`}>
                          {userState.picture
                            ? <img src={userState.picture} alt="avatar" className="w-full h-full rounded-full object-cover" />
                            : (userState.name ? userState.name.charAt(0).toUpperCase() : 'U')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-gray-900 text-sm truncate">{userState.name || 'Investor'}</p>
                            {isPremium && (
                              <Badge className="bg-gradient-to-r from-[#721B65] to-[#a12e91] text-white border-0 text-[10px] px-1.5 h-4 ml-1 shrink-0">
                                Premium
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate">{userState.email || ''}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-green-400" />
                        <p className="text-xs text-gray-500">
                          {userState.hasKYC ? 'KYC Verified' : 'KYC Pending'} · {userState.tier === 'premium' ? 'Premium' : 'Free'} Plan
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 border-b border-gray-200">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          // Preserve the current page so login can redirect back to it
                          const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
                          router.push(`/login?returnUrl=${returnUrl}`);
                        }}
                        className="w-full py-2 bg-[#721B65] hover:bg-[#5a1550] text-white rounded-xl text-xs font-medium transition-colors"
                      >
                        Login / Sign Up
                      </button>
                    </div>
                  )}

                  <div className="py-1">
                    <MenuItem icon={Settings} label="Account Info" onClick={() => setShowProfileMenu(false)} />
                    <MenuItem icon={TrendingUp} label="Trade" onClick={() => setShowProfileMenu(false)} />
                    <MenuItem icon={Briefcase} label="Portfolio" onClick={() => { setShowProfileMenu(false); onNavigate("portfolio"); }} />
                    <MenuItem icon={FileQuestion} label="Raise Request" onClick={() => setShowProfileMenu(false)} />
                  </div>

                  {isLoggedIn && (
                    <div className="p-1 border-t border-gray-200">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-red-50 transition-colors text-red-600"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="text-xs font-medium">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg shrink-0"
          >
            {showMobileMenu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {showMobileMenu && (
        <div className="lg:hidden absolute top-16 left-0 w-full bg-white border-b border-gray-200 shadow-xl z-50 animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col p-4 gap-4">
            <NavItems />
            {/* Mobile Search in Drawer */}
            <div className="relative w-full mt-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search companies..."
                className="pl-10 bg-gray-50 border-gray-200 focus:border-[#721B65] focus:ring-[#721B65] rounded-full w-full"
              />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

interface MenuItemProps {
  icon: React.ElementType;
  label: string;
  subtitle?: string;
  onClick: () => void;
}

function MenuItem({ icon: Icon, label, subtitle, onClick }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
    >
      <Icon className="h-4 w-4 text-gray-600" />
      <div className="flex-1">
        <div className="text-xs font-medium text-gray-900">{label}</div>
        {subtitle && <div className="text-[10px] text-gray-500">{subtitle}</div>}
      </div>
    </button>
  );
}
