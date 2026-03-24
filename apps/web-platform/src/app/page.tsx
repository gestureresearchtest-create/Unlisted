'use client';

import React from 'react';
import { Header } from '@/components/investor/Header';
import Hero from '@/components/home/Hero';
import Features from '@/components/home/Features';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useUserState } from '@/hooks/useUserState';

export default function Home() {
  const { logout } = useAuth();
  const userState = useUserState();
  const router = useRouter();

  const handleNavigate = (path: string) => {
    if (path === 'landing') router.push('/');
    else router.push(`/${path}`);
  };

  return (
    <main className="min-h-screen bg-white">
      <Header
        currentView="landing"
        onNavigate={handleNavigate}
        userState={userState}
        onUserStateChange={() => { }}
        logout={logout}
      />

      <div className="flex flex-col">
        <div className="relative">
          <Hero />
        </div>
        <Features />

        {/* Footer Shortcut */}
        <footer className="py-12 px-6 border-t border-gray-100 bg-white">
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-primary">Unlisted Assets</span>
              <span className="text-[10px] text-secondary uppercase tracking-widest font-bold">© 2026</span>
            </div>

            <div className="flex items-center gap-8 text-[11px] font-bold text-secondary uppercase tracking-widest">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Risk Disclosure</a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
