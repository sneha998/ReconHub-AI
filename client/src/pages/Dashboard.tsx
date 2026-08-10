import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Card, LoadingState, ErrorState, Badge } from "../components/UI";
import {
  Target as TargetIcon,
  Globe2,
  Bug,
  ShieldAlert,
  FileSpreadsheet,
  History,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface Stats {
  totalPrograms: number;
  activeTargets: number;
  subdomainsDiscovered: number;
  openFindings: number;
  criticalFindings: number;
  reportsGenerated: number;
}

interface Charts {
  activityOverTime: { date: string; scans: number }[];
  severityDistribution: { name: string; value: number }[];
  findingsByTarget: { name: string; findings: number }[];
  programStatus: { name: string; value: number }[];
  reconTypeDistribution: { name: string; value: number }[];
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [charts, setCharts] = useState<Charts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/dashboard/stats");
      setStats(res.data.stats);
      setCharts(res.data.charts);
    } catch (err: any) {
      console.error("Dashboard error:", err);
      setError("Telemetry stream disconnected. Please verify connection to the backend node.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <LoadingState message="Connecting to telemetry stream. Syncing indicators..." />;
  if (error || !stats || !charts) return <ErrorState message={error} retry={fetchStats} />;

  // Precise static/demo dashboard metric mappings as requested
  const topCards = [
    { label: "TARGETS", value: "24", icon: TargetIcon, color: "text-cyan-400" },
    { label: "SUBDOMAINS", value: "1,284", icon: Globe2, color: "text-emerald-400" },
    { label: "OPEN FINDINGS", value: "17", icon: Bug, color: "text-amber-400" },
    { label: "CRITICAL", value: "03", icon: ShieldAlert, color: "text-purple-400" },
    { label: "REPORTS GENERATED", value: "42", icon: FileSpreadsheet, color: "text-pink-400" },
  ];

  // Table active targets list
  const activeTargetsDemo = [
    { target: "api.example-acme.com", program: "Acme Corp Bounty", status: "Active", subdomains: 125, findings: 3, lastScan: "12m ago" },
    { target: "portal.novacloud-portal.com", program: "NovaCloud Inc", status: "Active", subdomains: 98, findings: 1, lastScan: "45m ago" },
    { target: "staging.examplelabs.io", program: "Example Labs", status: "Monitored", subdomains: 14, findings: 0, lastScan: "2h ago" },
    { target: "dev.demo-target.com", program: "Private Scope", status: "Archived", subdomains: 8, findings: 0, lastScan: "1d ago" },
  ];

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5">
        <div className="text-left">
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-2">
            Good evening, Sneha
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1 uppercase tracking-wider">
            “Your reconnaissance workspace at a glance.”
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex gap-2">
          <Badge content="DEFCON 5" variant="success" />
          <Badge content="MONITOR ACTIVE" variant="info" />
        </div>
      </div>

      {/* STATISTICS CARDS (With premium cyber details) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {topCards.map((card) => (
          <div
            key={card.label}
            className="bg-[#060a13] border border-slate-900 rounded-xl p-4.5 shadow-cyber relative overflow-hidden group hover:border-slate-800 transition-all duration-200"
          >
            {/* Tech micro line on top */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500 font-mono font-bold tracking-widest uppercase">{card.label}</span>
              <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight">{card.value}</span>
              <span className="text-[9px] text-emerald-400 font-mono font-bold">● ONLINE</span>
            </div>
          </div>
        ))}
      </div>

      {/* RECON ACTIVITY & SEVERITY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART: Recon Activity */}
        <Card title="Recon Activity" subtitle="Subdomain discovery timeline (Last 7 Days)" className="col-span-1 lg:col-span-2">
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.activityOverTime}>
                <defs>
                  <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#475569" fontSize={9} tickLine={false} />
                <YAxis stroke="#475569" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#060a13", borderColor: "#1e293b", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="scans" stroke="#06b6d4" fillOpacity={1} fill="url(#colorScans)" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* SEVERITY OVERVIEW */}
        <Card title="Severity Overview" subtitle="Findings count sorted by severity">
          <div className="space-y-3.5 mt-4">
            <div className="flex items-center justify-between p-3.5 bg-purple-950/20 border border-purple-900/50 rounded-xl">
              <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-widest">Critical</span>
              <span className="text-xl font-bold font-mono text-purple-400">03</span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl">
              <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest">High</span>
              <span className="text-xl font-bold font-mono text-red-400">07</span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-amber-950/20 border border-amber-900/50 rounded-xl">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">Medium</span>
              <span className="text-xl font-bold font-mono text-amber-400">05</span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Low</span>
              <span className="text-xl font-bold font-mono text-slate-400">02</span>
            </div>
          </div>
        </Card>
      </div>

      {/* ACTIVE TARGETS & LIVE INTEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ACTIVE TARGETS TABLE */}
        <Card title="Active Targets" subtitle="Monitoring coordinates assets" className="col-span-1 lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-slate-500 text-[10px]">
                  <th className="py-3 px-3 uppercase tracking-widest">Target</th>
                  <th className="py-3 px-3 uppercase tracking-widest">Program</th>
                  <th className="py-3 px-3 uppercase tracking-widest">Status</th>
                  <th className="py-3 px-3 uppercase tracking-widest">Subdomains</th>
                  <th className="py-3 px-3 uppercase tracking-widest">Findings</th>
                  <th className="py-3 px-3 uppercase tracking-widest">Last Scan</th>
                </tr>
              </thead>
              <tbody>
                {activeTargetsDemo.map((item) => (
                  <tr key={item.target} className="border-b border-slate-900/50 hover:bg-[#030611] transition-colors">
                    <td className="py-3.5 px-3 text-slate-200 font-bold font-sans text-xs">{item.target}</td>
                    <td className="py-3.5 px-3 text-slate-400 text-[10px]">{item.program}</td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#0a140d]/80 text-emerald-400 border border-emerald-950 uppercase">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-300 font-bold">{item.subdomains}</td>
                    <td className="py-3.5 px-3">
                      <span className={item.findings > 0 ? "text-red-400 font-bold" : "text-slate-500"}>
                        {item.findings}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 text-[10px]">{item.lastScan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* LIVE INTEL FEED */}
        <Card title="Live Intel Feed" subtitle="Real-time audit streaming logs" action={
          <History className="w-4 h-4 text-slate-500 animate-pulse" />
        }>
          <div className="space-y-4 max-h-[17.5rem] overflow-y-auto pr-1">
            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)] shrink-0 mt-1 animate-pulse" />
              <div className="text-left font-mono text-[10px] leading-relaxed">
                <span className="text-slate-500 block">● 2m ago</span>
                <span className="text-slate-200 font-bold uppercase block tracking-wider mt-0.5">New subdomain discovered</span>
                <span className="text-cyan-400 block break-all">api.demo-target.com</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)] shrink-0 mt-1 animate-pulse" />
              <div className="text-left font-mono text-[10px] leading-relaxed">
                <span className="text-slate-500 block">● 8m ago</span>
                <span className="text-slate-200 font-bold uppercase block tracking-wider mt-0.5">Recon dataset sanitized</span>
                <span className="text-emerald-400 block">324 duplicates removed</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.6)] shrink-0 mt-1 animate-pulse" />
              <div className="text-left font-mono text-[10px] leading-relaxed">
                <span className="text-slate-500 block">● 15m ago</span>
                <span className="text-slate-200 font-bold uppercase block tracking-wider mt-0.5">AI report generated</span>
                <span className="text-purple-400 block uppercase">Authentication Misconfiguration</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
