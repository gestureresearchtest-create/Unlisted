"use client";

import React, { useState, useRef } from "react";
import { Upload, Info, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/apiClient";

interface Props {
    onClose: () => void;
    onSuccess: () => void;
}

export function ProbeBulkImport({ onClose, onSuccess }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<any | null>(null);
    const [mode, setMode] = useState<"SINGLE" | "BULK">("SINGLE");
    const [singleCin, setSingleCin] = useState("");

    const handleSingleFetch = async () => {
        if (!singleCin.trim()) {
            setError("Please enter a valid CIN or PAN.");
            return;
        }

        setError(null);
        setResult(null);
        setLoading(true);

        try {
            const res = await adminApi.fetchCompanyFromProbeBulk([singleCin.trim()]);
            setResult(res);
        } catch (err: any) {
            setError(err.message || "Failed to start fetch.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setResult(null);
        setLoading(true);

        try {
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const content = event.target?.result as string;
                    let data: any[] = [];

                    if (file.name.endsWith(".csv")) {
                        data = parseCSV(content);
                    } else {
                        throw new Error("Unsupported file format. Please use .csv");
                    }

                    // Extract CINs
                    const cins = data.map(row => row.cin || row.CIN).filter(Boolean);

                    if (cins.length === 0) {
                        throw new Error("No valid 'CIN' column found in the CSV.");
                    }

                    const res = await adminApi.fetchCompanyFromProbeBulk(cins);
                    setResult(res);
                } catch (err: any) {
                    setError(err.message || "Failed to process file.");
                } finally {
                    setLoading(false);
                }
            };
            reader.readAsText(file);
        } catch (err: any) {
            setError(err.message || "Failed to read file.");
            setLoading(false);
        }
    };

    const parseCSV = (csv: string) => {
        const lines = csv.split(/\r?\n/).filter(l => l.trim());
        if (lines.length < 2) return [];

        const headers = (lines[0].match(/(".*?"|[^", ]+)(?=\s*,|\s*$)/g) || []).map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());

        return lines.slice(1).map(line => {
            const pattern = /(".*?"|[^",]+)(?=\s*,|\s*$)/g;
            const values = (line.match(pattern) || []).map(v => v.replace(/^"|"$/g, '').trim());

            const obj: any = {};
            headers.forEach((header, i) => {
                obj[header] = values[i] || "";
            });
            return obj;
        });
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-[#721B65]/5">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">Probe API Fetch</h2>
                        <p className="text-xs text-[#721B65] font-bold uppercase tracking-widest mt-1">Single or Bulk Upload</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center transition-all text-gray-400 hover:text-gray-900">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-8">
                    {!result ? (
                        <div className="space-y-6">
                            {/* Toggle Options */}
                            <div className="flex p-1 bg-gray-100 rounded-lg w-fit">
                                <button type="button" onClick={() => setMode("SINGLE")} className={`px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-all ${mode === "SINGLE" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>Single Upload</button>
                                <button type="button" onClick={() => setMode("BULK")} className={`px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-all ${mode === "BULK" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>Bulk Upload</button>
                            </div>

                            {mode === "SINGLE" ? (
                                <div className="space-y-4">
                                    <label className="block text-sm font-bold text-gray-900">Enter CIN or PAN</label>
                                    <div className="flex gap-3">
                                        <input
                                            type="text"
                                            value={singleCin}
                                            onChange={(e) => setSingleCin(e.target.value)}
                                            placeholder="e.g. U15549PN1992FTC065522"
                                            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#721B65]/20"
                                        />
                                        <Button
                                            onClick={handleSingleFetch}
                                            disabled={loading || !singleCin.trim()}
                                            className="bg-[#721B65] text-white hover:bg-[#5a1550] h-auto px-6 font-bold"
                                        >
                                            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                            Fetch Data
                                        </Button>
                                    </div>
                                    <div className="bg-[#721B6508] border border-[#721B6515] rounded-3xl p-6 flex gap-4 mt-6">
                                        <div className="w-12 h-12 rounded-2xl bg-[#721B65] flex items-center justify-center shrink-0">
                                            <Info className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900 leading-tight">Fetch Single Company</h3>
                                            <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">
                                                The fetched company data will be saved to your drafts, pulling the latest comprehensive financials and identity from Probe42.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="bg-[#721B6508] border border-[#721B6515] rounded-3xl p-6 flex gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-[#721B65] flex items-center justify-center shrink-0">
                                            <Info className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900 leading-tight">Format Requirements</h3>
                                            <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">
                                                Upload a CSV file containing a <span className="font-mono bg-gray-100 px-1 font-bold text-black">CIN</span> column. The system will queue these in the background to fetch from Probe42 API.
                                            </p>
                                        </div>
                                    </div>

                                    <label
                                        className={`group relative h-64 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-4 transition-all cursor-pointer ${loading
                                            ? "bg-gray-50 border-gray-200 cursor-wait"
                                            : "bg-[#721B65]/5 border-[#721B65]/30 hover:border-[#721B65] hover:bg-[#721B65]/10"
                                            }`}
                                    >
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept=".csv"
                                            onChange={handleFileChange}
                                            disabled={loading}
                                        />
                                        {loading ? (
                                            <>
                                                <Loader2 className="h-12 w-12 text-[#721B65] animate-spin" />
                                                <p className="text-sm font-bold text-gray-900">Queueing dataset...</p>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 rounded-full bg-white shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <Upload className="h-7 w-7 text-[#721B65]" />
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-sm font-bold text-gray-900">Drop files here or click to browse</p>
                                                    <p className="text-[10px] text-[#721B65] font-bold uppercase tracking-widest mt-1">Supports CSV with CIN Column</p>
                                                </div>
                                            </>
                                        )}
                                    </label>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                            <div className={`p-8 rounded-[2rem] flex flex-col items-center text-center gap-4 bg-[#721B65]/5 border border-[#721B65]/20`}>
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-[#721B65]/10`}>
                                    <CheckCircle2 className="h-8 w-8 text-[#721B65]" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Queue Started Successfully</h3>
                                    <p className="text-sm font-medium text-gray-600 mt-2 max-w-sm">
                                        The company fetches are running in the background. Check back in a few minutes.
                                    </p>
                                    <div className="flex gap-6 mt-6 justify-center">
                                        <div className="bg-white px-6 py-4 rounded-xl border border-[#721B65]/10 shadow-sm text-center">
                                            <p className="text-[10px] text-[#721B65] font-black uppercase tracking-widest">Queued</p>
                                            <p className="text-3xl font-black text-gray-900 mt-1">{result.queued?.length || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Button onClick={() => { onSuccess(); onClose(); }} className="w-full h-14 rounded-2xl bg-[#721B65] text-white text-sm font-bold hover:bg-[#5a1550]">
                                Return to List
                            </Button>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 animate-in shake-in">
                            <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                            <p className="text-xs font-bold text-red-700">{error}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
