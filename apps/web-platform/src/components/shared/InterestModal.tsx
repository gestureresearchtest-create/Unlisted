'use client';

import React from 'react';

interface InterestModalProps {
    isOpen: boolean;
    onClose: () => void;
    companyName: string;
    isLoggedIn?: boolean;
    isKYCVerified?: boolean;
}

const InterestModal = ({ isOpen, onClose, companyName, isLoggedIn = false, isKYCVerified = false }: InterestModalProps) => {
    const [activeTab, setActiveTab] = React.useState<'interest' | 'trade'>('interest');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header + Tabs */}
                <div className="p-1 px-4 pt-4 border-b border-gray-100">
                    <div className="flex bg-gray-50 p-1 rounded-2xl mb-4">
                        <button
                            onClick={() => setActiveTab('interest')}
                            className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${activeTab === 'interest' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Express Interest
                        </button>
                        <button
                            onClick={() => setActiveTab('trade')}
                            className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${activeTab === 'trade' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Trade
                        </button>
                    </div>
                </div>

                <div className="p-8">
                    {activeTab === 'interest' ? (
                        <div className="space-y-6">
                            {!isLoggedIn && (
                                <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl mb-6 text-center">
                                    <p className="text-sm font-bold text-blue-900 mb-4 uppercase tracking-wide italic">Login Required</p>
                                    <button className="w-full bg-blue-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all">
                                        Sign In to Submit Interest
                                    </button>
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Company</label>
                                <input type="text" readOnly value={companyName} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 outline-none" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ticket Size (Est.)</label>
                                    <input type="text" placeholder="e.g. ₹10,00,000" className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all outline-none" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Intent</label>
                                    <select className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all outline-none">
                                        <option>Buy</option>
                                        <option>Sell</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Additional Notes (Optional)</label>
                                <textarea rows={3} placeholder="Describe your requirement..." className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all outline-none resize-none" />
                            </div>

                            <button className="w-full bg-primary text-white py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all">
                                Submit Interest
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-10 space-y-6">
                            {!isLoggedIn ? (
                                <>
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Login to trade</h3>
                                    <p className="text-xs text-gray-500 max-w-xs mx-auto mb-8 font-medium">
                                        You must be an authenticated investor with verified KYC to access the trading terminal.
                                    </p>
                                    <button className="bg-primary text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary-hover transition-all">
                                        Sign In Now
                                    </button>
                                </>
                            ) : !isKYCVerified ? (
                                <>
                                    <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto text-orange-400">
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Complete KYC to trade</h3>
                                    <p className="text-xs text-gray-500 max-w-xs mx-auto mb-8 font-medium">
                                        Your account is active but KYC is pending. Trade execution requires regulatory verification.
                                    </p>
                                    <button className="bg-blue-600 text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all">
                                        Verify KYC
                                    </button>
                                </>
                            ) : (
                                <div className="space-y-6 text-left">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Order Side</label>
                                            <div className="flex gap-2 p-1 bg-gray-50 rounded-xl border border-gray-100">
                                                <button className="flex-1 py-2 rounded-lg bg-white text-green-600 text-[10px] font-bold uppercase shadow-sm">Buy</button>
                                                <button className="flex-1 py-2 rounded-lg text-gray-400 text-[10px] font-bold uppercase hover:bg-white/50">Sell</button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Quantity</label>
                                            <input type="number" placeholder="0" className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Price (Indicative)</label>
                                        <input type="text" readOnly value="₹415.50" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 outline-none" />
                                    </div>
                                    <div className="p-4 bg-primary-light rounded-2xl border border-primary/10">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Est. Total</span>
                                            <span className="text-lg font-bold text-primary">₹0.00</span>
                                        </div>
                                    </div>
                                    <button className="w-full bg-primary text-white py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all">
                                        Submit Trade Request
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default InterestModal;
