import React from "react";
import {
    Activity,
    Database,
    ShieldAlert,
    Terminal,
    RefreshCw,
    Server,
    Cpu,
    Zap,
    Clock,
    ExternalLink,
    ChevronRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function OpsMonitoringConsole() {
    const systems = [
        { name: "Auth Gateway", status: "Operational", latency: "12ms", uptime: "99.98%" },
        { name: "Scraper Engine 01", status: "High Load", latency: "840ms", uptime: "94.20%" },
        { name: "NLP Summarizer", status: "Operational", latency: "42ms", uptime: "99.99%" },
        { name: "Portfolio DB", status: "Operational", latency: "5ms", uptime: "100%" },
    ];

    const alerts = [
        { type: "Critical", source: "Worker-Alpha", msg: "Rate limit exceeded on MCA domain", time: "2m ago" },
        { type: "Warning", source: "Auth-01", msg: "High volume of failed login attempts", time: "15m ago" },
        { type: "Info", source: "System", msg: "Global DB sync completed successfully", time: "45m ago" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Operations Console</h1>
                    <p className="text-sm text-slate-500 font-medium">Real-time health monitoring and automated system alerts.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="h-10 px-4 gap-2 font-bold border-slate-200 text-slate-600">
                        <Terminal className="h-4 w-4" /> Live Logs
                    </Button>
                    <Button className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-6 gap-2">
                        <ShieldAlert className="h-4 w-4" /> Resolve Alerts (2)
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Monitoring Wall */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {systems.map((sys, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-200 transition-all group">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                                        <Server className="h-5 w-5" />
                                    </div>
                                    <Badge variant="outline" className={`text-[9px] font-bold uppercase ${sys.status === "Operational" ? "text-green-600 border-green-100 bg-green-50/50" : "text-amber-600 border-amber-100 bg-amber-50/50"
                                        }`}>
                                        {sys.status}
                                    </Badge>
                                </div>
                                <div className="space-y-1 mb-6">
                                    <div className="text-sm font-bold text-slate-900">{sys.name}</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{sys.uptime} Uptime</div>
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-bold">
                                    <span className="text-slate-400">LATENCY</span>
                                    <span className={parseInt(sys.latency) > 500 ? "text-amber-500" : "text-slate-900"}>{sys.latency}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-[#0F172A] rounded-2xl border border-white/5 shadow-2xl overflow-hidden flex flex-col h-[400px]">
                        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/50">
                            <div className="flex items-center gap-2 text-white/60 font-bold text-[10px] uppercase tracking-widest">
                                <Terminal className="h-4 w-4 text-blue-400" />
                                Security Event Stream
                            </div>
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                            </div>
                        </div>
                        <div className="flex-1 p-6 font-mono text-[11px] space-y-2 overflow-y-auto text-slate-400 leading-relaxed scrollbar-hide">
                            <div className="text-blue-400">[2024-05-20 14:24:02] <span className="text-white">INFO:</span> Initializing gateway connection...</div>
                            <div className="text-blue-400">[2024-05-20 14:24:05] <span className="text-white">INFO:</span> Handshake successful with node-alpha.</div>
                            <div className="text-amber-400">[2024-05-20 14:25:12] <span className="text-white">WARN:</span> Node-Beta reporting high memory pressure (82%).</div>
                            <div className="text-blue-400">[2024-05-20 14:26:01] <span className="text-white">INFO:</span> Starting scheduled MCA batch validation...</div>
                            <div className="text-red-400">[2024-05-20 14:28:44] <span className="text-white">ERR:</span> Scraper connection timeout on target 192.168.1.42</div>
                            <div className="text-blue-400">[2024-05-20 14:29:10] <span className="text-white">INFO:</span> Retrying batch sequence 0x4A2...</div>
                            <div className="text-slate-600 animate-pulse">_</div>
                        </div>
                    </div>
                </div>

                {/* Side Panel Alert Stack */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Critical Alerts</h3>
                            <div className="space-y-4">
                                {alerts.map((alert, idx) => (
                                    <div key={idx} className={`p-4 rounded-xl border-l-4 ${alert.type === "Critical" ? "border-red-500 bg-red-50" :
                                            alert.type === "Warning" ? "border-amber-500 bg-amber-50" : "border-blue-500 bg-blue-50"
                                        }`}>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className={`text-[10px] font-black uppercase ${alert.type === "Critical" ? "text-red-600" :
                                                    alert.type === "Warning" ? "text-amber-600" : "text-blue-600"
                                                }`}>{alert.type}</span>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">{alert.time}</span>
                                        </div>
                                        <div className="text-xs font-bold text-slate-900 mb-1">{alert.msg}</div>
                                        <div className="text-[10px] text-slate-500 font-medium">Origin: <span className="font-bold underline">{alert.source}</span></div>
                                    </div>
                                ))}
                            </div>
                            <Button variant="ghost" className="w-full mt-4 text-[11px] font-bold text-slate-400 hover:text-blue-600 uppercase tracking-widest">
                                Clear All Alerts
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Node Utilization</h3>
                        <div className="space-y-6">
                            {[
                                { label: "Compute (CPU)", val: 42, icon: Cpu },
                                { label: "Memory (RAM)", val: 78, icon: Activity },
                                { label: "I/O (Disk)", val: 12, icon: Database },
                            ].map(stat => (
                                <div key={stat.label} className="space-y-2">
                                    <div className="flex justify-between text-[11px] font-bold uppercase">
                                        <span className="text-slate-500 flex items-center gap-1.5"><stat.icon className="h-3.5 w-3.5" /> {stat.label}</span>
                                        <span className="text-slate-900">{stat.val}%</span>
                                    </div>
                                    <Progress value={stat.val} className={`h-1.5 ${stat.val > 80 ? "bg-red-500" : "bg-blue-500"}`} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white text-center">
                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Zap className="h-6 w-6 text-amber-300" />
                        </div>
                        <h4 className="text-sm font-bold mb-2">Automated Optimization</h4>
                        <p className="text-[10px] text-white/70 font-medium mb-4 leading-relaxed">
                            Ops engine is currently managing 12 auto-scaling instances for high-volume scrapers.
                        </p>
                        <Button size="sm" className="bg-white text-blue-600 hover:bg-white/90 font-bold w-full">
                            Tweak Params
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
