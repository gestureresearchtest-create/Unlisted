"use client";

import React from "react";
import {
    Database, Activity, CheckCircle2, AlertCircle,
    Clock, Info
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * Job Monitoring (Read-Only) — §7 of Admin MVP Spec
 * 
 * Admin can:
 * - View job list
 * - See job status
 * - View failure logs
 * 
 * Admin cannot:
 * - Change verification rules
 * - Modify ingestion pipeline
 * 
 * Note: Job data comes from the Data Builder Engine (Python/Celery).
 * In MVP, job monitoring is a placeholder since the Data Builder Engine
 * is not yet connected. This will show real data once the Python engine
 * writes job status to the shared PostgreSQL `jobs` table.
 */
export function AdminOpsWorkspace() {
    return (
        <div className="space-y-6 max-w-5xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">Job Monitoring</h1>
                <p className="text-sm text-gray-500 mt-0.5">Read-only view of Data Builder Engine job status.</p>
            </div>

            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs text-blue-700 font-bold">Read-Only Module</p>
                    <p className="text-xs text-blue-600 font-medium mt-0.5">
                        Jobs are managed by the Data Builder Engine (Python/Celery). Admin can only view status and failure logs.
                        Verification rules and ingestion pipeline configuration are not accessible from this panel.
                    </p>
                </div>
            </div>

            {/* Job Status Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <Clock className="h-4 w-4 text-amber-500" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending</span>
                    </div>
                    <div className="text-2xl font-black text-gray-900">0</div>
                    <div className="text-xs text-gray-500 font-medium mt-1">Jobs queued</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <Activity className="h-4 w-4 text-blue-500" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Running</span>
                    </div>
                    <div className="text-2xl font-black text-gray-900">0</div>
                    <div className="text-xs text-gray-500 font-medium mt-1">Currently processing</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Completed</span>
                    </div>
                    <div className="text-2xl font-black text-gray-900">0</div>
                    <div className="text-xs text-gray-500 font-medium mt-1">Successfully finished</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Failed</span>
                    </div>
                    <div className="text-2xl font-black text-gray-900">0</div>
                    <div className="text-xs text-gray-500 font-medium mt-1">Requires attention</div>
                </div>
            </div>

            {/* Job Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <Database className="h-4 w-4 text-[#721B65]" /> Recent Jobs
                    </h3>
                    <Badge className="bg-gray-100 text-gray-500 text-[9px] font-bold border-0">READ-ONLY</Badge>
                </div>
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                            {["Job ID", "Type", "Status", "Started", "Duration", "Records"].map(h => (
                                <th key={h} className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td colSpan={6} className="px-5 py-12 text-center">
                                <Database className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                                <p className="text-sm font-semibold text-gray-400">No jobs recorded yet</p>
                                <p className="text-xs text-gray-300 mt-1">Jobs will appear here once the Data Builder Engine is connected and starts ingesting data.</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Architecture Note */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                <p className="text-xs text-gray-600 font-bold">Integration Architecture</p>
                <ul className="text-xs text-gray-500 font-medium space-y-1 list-disc list-inside">
                    <li>Data Builder Engine (Python) writes job records to <code className="bg-gray-200 px-1 rounded">jobs</code> table in PostgreSQL</li>
                    <li>Job types: <code className="bg-gray-200 px-1 rounded">MCA_FETCH</code>, <code className="bg-gray-200 px-1 rounded">FINANCIAL_PARSE</code>, <code className="bg-gray-200 px-1 rounded">OCR_SCAN</code>, <code className="bg-gray-200 px-1 rounded">CONSOLIDATE</code></li>
                    <li>This panel reads from the shared DB — no direct connection to Celery workers</li>
                    <li>Failure logs are stored in <code className="bg-gray-200 px-1 rounded">job_logs</code> table for auditability</li>
                </ul>
            </div>
        </div>
    );
}
