import React, { useState } from "react";
import {
    ShieldCheck,
    FileText,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    ChevronRight,
    Download,
    Eye,
    History,
    MessageSquare
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export function OpsKYCWorkbench() {
    const [selectedCase, setSelectedCase] = useState<any>(null);

    const cases = [
        { id: "KYC-8242", name: "Ananya Iyer", type: "Individual", status: "Pending", submitted: "2h ago", risk: "Low" },
        { id: "KYC-8245", name: "Vikram Malhotra", type: "Individual", status: "Under Review", submitted: "5h ago", risk: "Medium" },
        { id: "KYC-8248", name: "Sterling Holdings", type: "Corporate", status: "Pending", submitted: "1d ago", risk: "High" },
        { id: "KYC-8250", name: "Rahul Deshmukh", type: "Individual", status: "Rejected", submitted: "2d ago", risk: "Low" },
    ];

    if (selectedCase) {
        return (
            <div className="h-full flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={() => setSelectedCase(null)} className="h-8 px-2 text-slate-500 font-bold hover:text-slate-900">
                            <ChevronRight className="h-4 w-4 rotate-180" /> Back to Queue
                        </Button>
                        <div className="h-6 w-[1px] bg-slate-200"></div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{selectedCase.name} <span className="text-slate-400 font-medium ml-2 text-sm">#{selectedCase.id}</span></h2>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 font-bold gap-2">
                            <XCircle className="h-4 w-4" /> Reject
                        </Button>
                        <Button className="bg-green-600 hover:bg-green-700 text-white font-bold gap-2">
                            <CheckCircle2 className="h-4 w-4" /> Approve KYC
                        </Button>
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0">
                    {/* Document Viewer Column */}
                    <div className="bg-slate-800 rounded-2xl overflow-hidden flex flex-col relative group">
                        <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                            <Button size="icon" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border-white/10 h-8 w-8">
                                <Download className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border-white/10 h-8 w-8">
                                <Eye className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="flex-1 flex items-center justify-center p-12">
                            <div className="w-full max-w-md aspect-[1/1.414] bg-white rounded-lg shadow-2xl p-12 flex flex-col gap-8 opacity-90 grayscale-[0.2]">
                                <div className="flex justify-between items-start border-b pb-8">
                                    <div className="w-12 h-12 bg-slate-100 rounded-full"></div>
                                    <div className="text-right space-y-1">
                                        <div className="text-[10px] font-bold text-slate-400">AADHAAR CARD</div>
                                        <div className="text-xs font-bold text-slate-900">GOVT OF INDIA</div>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="h-3 bg-slate-100 rounded w-full"></div>
                                        <div className="h-3 bg-slate-100 rounded w-2/3"></div>
                                    </div>
                                    <div className="h-3 bg-slate-100 rounded w-full"></div>
                                    <div className="h-3 bg-slate-100 rounded w-3/4"></div>
                                    <div className="h-3 bg-slate-100 rounded w-1/2 mt-12"></div>
                                </div>
                                <div className="h-24 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-300">
                                    PHOTO ID AREA
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-900 border-t border-white/5 flex items-center justify-between">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Aadhaar_Front_Copy.pdf</div>
                            <div className="flex gap-2 text-[10px] text-slate-500 font-bold">
                                <span>Page 1 of 2</span>
                            </div>
                        </div>
                    </div>

                    {/* Analysis & Forms Column */}
                    <div className="flex flex-col gap-6 overflow-y-auto pr-2">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                                <History className="h-4 w-4 text-blue-500" />
                                Identity Match Report
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-100">
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                        <span className="text-xs font-bold text-green-800 uppercase">Face Match Score</span>
                                    </div>
                                    <span className="text-sm font-black text-green-700">98.4%</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                                    <div className="flex items-center gap-3">
                                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                                        <span className="text-xs font-bold text-amber-800 uppercase">Name Discrepancy</span>
                                    </div>
                                    <span className="text-xs font-bold text-amber-700 italic">"Iyer" vs "Ayyer"</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex-1">
                            <h3 className="text-sm font-bold text-slate-900 mb-6 uppercase tracking-wider flex items-center gap-2">
                                <MessageSquare className="h-4 w-4 text-blue-500" />
                                Analyst Commentary
                            </h3>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Case Observations</label>
                                    <Textarea
                                        placeholder="Note down any red-flags or verification details..."
                                        className="min-h-[150px] resize-none border-slate-200 focus:ring-blue-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 flex items-center gap-3">
                                        <input type="checkbox" className="w-4 h-4 rounded text-blue-600 border-slate-200" />
                                        <span className="text-[11px] font-bold text-slate-600 uppercase">DOB Verified</span>
                                    </div>
                                    <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 flex items-center gap-3">
                                        <input type="checkbox" className="w-4 h-4 rounded text-blue-600 border-slate-200" />
                                        <span className="text-[11px] font-bold text-slate-600 uppercase">PAN Auth Passed</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Compliance Workbench</h1>
                    <p className="text-sm text-slate-500 font-medium">Verification queue for account onboarding and KYC.</p>
                </div>
                <div className="flex gap-3">
                    <Badge variant="outline" className="h-10 px-4 flex gap-2 font-bold border-slate-200 text-slate-600">
                        <FileText className="h-4 w-4" /> 12 Items Pending
                    </Badge>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 px-6">
                        Claim Next Case
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Reference ID</th>
                            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Holder</th>
                            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Risk Label</th>
                            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</th>
                            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cases.map((cs) => (
                            <tr key={cs.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-6 py-4">
                                    <span className="text-xs font-bold text-blue-600">#{cs.id}</span>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">{cs.submitted}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-bold text-slate-900">{cs.name}</div>
                                    <div className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{cs.type}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <Badge className={`text-[9px] font-black uppercase border-0 ${cs.risk === "Low" ? "bg-green-100 text-green-700" :
                                            cs.risk === "Medium" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                                        }`}>
                                        {cs.risk} RISK
                                    </Badge>
                                </td>
                                <td className="px-6 py-4">
                                    <Badge variant="outline" className={`text-[10px] font-bold uppercase ${cs.status === "Pending" ? "text-slate-500 border-slate-200" :
                                            cs.status === "Under Review" ? "text-blue-500 bg-blue-50" :
                                                cs.status === "Rejected" ? "text-red-500 bg-red-50" : "text-green-500 bg-green-50"
                                        }`}>
                                        {cs.status}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs font-bold text-blue-600 hover:bg-blue-50"
                                        onClick={() => setSelectedCase(cs)}
                                    >
                                        Review Case <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
