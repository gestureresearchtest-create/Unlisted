"use client";

import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/apiClient";

interface Props {
    onClose: () => void;
    onSuccess: () => void;
}

export function CommonBulkImport({ onClose, onSuccess }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<any | null>(null);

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

                    if (file.name.endsWith(".json")) {
                        data = JSON.parse(content);
                    } else if (file.name.endsWith(".csv")) {
                        data = parseCSV(content);
                    } else {
                        throw new Error("Unsupported file format. Please use .csv or .json");
                    }

                    if (!Array.isArray(data)) {
                        throw new Error("Invalid format: Root element must be an array of companies.");
                    }

                    const res = await adminApi.bulkImportCompanies(data);
                    setResult(res);
                    if (res.created > 0) {
                        onSuccess();
                    }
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

        // Match headers, including quoted ones
        const headers = (lines[0].match(/(".*?"|[^", ]+)(?=\s*,|\s*$)/g) || []).map(h => h.replace(/^"|"$/g, '').trim());

        return lines.slice(1).map(line => {
            // Regex to split by comma but ignore commas inside quotes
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
                <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">Bulk Data Ingestion</h2>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Ingest companies via CSV or JSON</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center transition-all text-gray-400 hover:text-gray-900">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-8">
                    {!result ? (
                        <div className="space-y-6">
                            <div className="bg-[#721B6508] border border-[#721B6515] rounded-3xl p-6 flex gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-[#721B65] flex items-center justify-center shrink-0">
                                    <Info className="h-6 w-6 text-white" />
                                </div>
                                (<div>
                                    <h3 className="text-sm font-bold text-gray-900 leading-tight">Format Requirements</h3>
                                    <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">
                                        Columns must include: <span className="font-mono bg-gray-100 px-1">name</span>, <span className="font-mono bg-gray-100 px-1">cin</span>.
                                        Complex fields should be valid JSON strings in CSV.
                                    </p>
                                </div>)
                            </div>

                            <label
                                className={`group relative h-64 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-4 transition-all cursor-pointer ${loading
                                    ? "bg-gray-50 border-gray-200 cursor-wait"
                                    : "bg-gray-50/30 border-gray-200 hover:border-[#721B65] hover:bg-white"
                                    }`}
                            >
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".csv,.json"
                                    onChange={handleFileChange}
                                    disabled={loading}
                                />
                                {loading ? (
                                    <>
                                        <Loader2 className="h-12 w-12 text-[#721B65] animate-spin" />
                                        <p className="text-sm font-bold text-gray-900">Processing large dataset...</p>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 rounded-full bg-white shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Upload className="h-7 w-7 text-[#721B65]" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-bold text-gray-900">Drop files here or click to browse</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Supports UTF-8 CSV and JSON</p>
                                        </div>
                                    </>
                                )}
                            </label>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                            <div className={`p-8 rounded-[2rem] flex flex-col items-center text-center gap-4 ${result.errors?.length > 0 ? "bg-amber-50" : "bg-green-50"
                                }`}>
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${result.errors?.length > 0 ? "bg-amber-100" : "bg-green-100"
                                    }`}>
                                    {result.errors?.length > 0 ? <AlertCircle className="h-8 w-8 text-amber-600" /> : <CheckCircle2 className="h-8 w-8 text-green-600" />}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Ingestion Results</h3>
                                    <div className="flex gap-6 mt-4 justify-center">
                                        <div className="text-center">
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Created</p>
                                            <p className="text-2xl font-black text-green-600 mt-1">{result.created}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Skipped</p>
                                            <p className="text-2xl font-black text-amber-600 mt-1">{result.skipped?.length || 0}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Errors</p>
                                            <p className="text-2xl font-black text-red-500 mt-1">{result.errors?.length || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {result.errors?.length > 0 && (
                                <div className="space-y-3">
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1">Critical Errors</p>
                                    <div className="max-h-48 overflow-y-auto rounded-3xl border border-red-100 divide-y divide-red-50">
                                        {result.errors.map((err: string, i: number) => (
                                            <div key={i} className="p-3 text-xs font-medium text-red-600 bg-red-50/30 flex gap-2">
                                                <X className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                                {err}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <Button onClick={onClose} className="w-full h-14 rounded-2xl bg-[#721B65] text-white text-sm font-bold hover:bg-[#5a1550]">
                                Close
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
