'use client';

import React, { useState } from 'react';

interface MfaScreenProps {
    onVerify: (token: string) => void;
    onCancel: () => void;
    type: 'verify' | 'setup';
    qrCode?: string; // Only for setup
    secret?: string; // Only for setup
}

const MfaScreen = ({ onVerify, onCancel, type, qrCode, secret }: MfaScreenProps) => {
    const [token, setToken] = useState('');

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onCancel} />

            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20">
                <div className="p-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">
                            {type === 'verify' ? 'Two-Step Verification' : 'Setup Authenticator'}
                        </h2>
                        <p className="text-slate-500 mt-2">
                            {type === 'verify'
                                ? 'Enter the 6-digit code from your authenticator app.'
                                : 'Scan the QR code with Google Authenticator or Authy.'}
                        </p>
                    </div>

                    {type === 'setup' && qrCode && (
                        <div className="flex flex-col items-center gap-6 mb-8">
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <img src={qrCode} alt="MFA QR Code" className="w-48 h-48" />
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2">Secret Code</p>
                                <code className="bg-slate-100 px-4 py-2 rounded-lg text-slate-700 font-mono text-sm tracking-widest">
                                    {secret}
                                </code>
                            </div>
                        </div>
                    )}

                    <div className="space-y-6">
                        <div className="flex justify-center">
                            <input
                                type="text"
                                maxLength={6}
                                value={token}
                                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                                className="w-full max-w-[200px] text-center text-4xl font-bold tracking-[0.5em] py-4 bg-blue-50 border-2 border-blue-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                placeholder="000000"
                            />
                        </div>

                        <button
                            onClick={() => onVerify(token)}
                            disabled={token.length !== 6}
                            className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50 disabled:bg-slate-300"
                        >
                            Verify Code
                        </button>

                        <button
                            onClick={onCancel}
                            className="w-full text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MfaScreen;
