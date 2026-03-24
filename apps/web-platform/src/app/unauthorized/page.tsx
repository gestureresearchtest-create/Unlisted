'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, ArrowLeft, Home, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function UnauthorizedPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
                {/* Icon Container */}
                <div className="relative mx-auto w-24 h-24">
                    <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse" />
                    <div className="relative flex items-center justify-center w-full h-full">
                        <ShieldAlert className="w-12 h-12 text-red-600" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                        <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                </div>

                {/* Text Content */}
                <div className="space-y-3">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Access Restricted</h1>
                    <p className="text-gray-500 font-medium leading-relaxed">
                        It looks like you don't have the necessary permissions to access this internal portal.
                        Please contact your administrator if you believe this is an error.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3">
                    <Button
                        onClick={() => router.back()}
                        variant="outline"
                        className="h-12 rounded-xl border-gray-200 font-bold gap-2 text-gray-700 hover:bg-white hover:border-gray-900 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </Button>
                    <Button
                        onClick={() => router.push('/')}
                        className="h-12 rounded-xl bg-gray-900 text-white font-bold gap-2 hover:bg-gray-800 transition-all"
                    >
                        <Home className="w-4 h-4" /> Investor Portal
                    </Button>
                </div>

                {/* Footer Info */}
                <div className="pt-8 border-t border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Security Event Ref: AUTH_ERR_INV_ROLE
                    </p>
                </div>
            </div>
        </div>
    );
}
