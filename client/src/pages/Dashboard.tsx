import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Card, LoadingState } from "../components/UI";
import { Shield, Target, DollarSign, Plus, Globe, Scan, AlertTriangle, ChevronRight, Bug, FileText, TrendingUp } from "lucide-react";

interface Program {
  _id: string;
  name: string;
  platform: string;
  scope?: string;
  rewardRange?: string;
  status: "Active" | "Paused" | "Archived";
}

interface ActivityLog {
  _id: string;
  eventType: string;
  timestamp: string;
  description: string;
  programId?: { name: string };
}

export const Dashboard: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [progRes, statsRes, actRes] = await Promise.allSettled([
        api.get("/programs"),
        api.get("/dashboard/stats"),
        api.get("/activity"),
      ]);

      if (progRes.status === "fulfilled") {
        setPrograms(progRes.value.data.slice(0, 6));
      }
      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data.stats);
      }
      if (actRes.status === "fulfilled") {
        setActivities(actRes.value.data.slice(0, 20));
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const activeTargets = stats?.activeTargets ?? programs.filter((p) => p.status === "Active").length;
  const bugsTriaged = stats?.openFindings ?? 0;
  const criticalFindings = stats?.criticalFindings ?? 0;
  const totalBounties = stats?.totalBounties ? `$${stats.totalBounties.toLocaleString()}` : "$0";
  const totalAssets = stats?.subdomainsDiscovered ?? 0;
  const totalPrograms = stats?.totalPrograms ?? programs.length;
  const totalReports = stats?.reportsGenerated ?? 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/40 text-emerald-400 border border-emerald-800/60"><span className="w-1 h-1 rounded-full bg-emerald-500" />Active</span>;
      case "Paused":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/40 text-amber-400 border border-amber-800/60"><span className="w-1 h-1 rounded-full bg-amber-500" />Paused</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400 border border-slate-700">Archived</span>;
    }
  };

  const getEventColor = (type: string) => {
    if (type.includes("recon") || type.includes("discovery") || type.includes("subdomain")) return "text-blue-400 border-blue-500/30";
    if (type.includes("scan") || type.includes("import")) return "text-emerald-400 border-emerald-500/30";
    if (type.includes("finding") || type.includes("critical") || type.includes("alert")) return "text-red-400 border-red-500/30";
    if (type.includes("report")) return "text-purple-400 border-purple-500/30";
    return "text-slate-400 border-slate-700";
  };

  const getEventLabel = (type: string) => {
    if (type.includes("recon") || type.includes("discovery") || type.includes("subdomain")) return "Discovery";
    if (type.includes("scan") || type.includes("import")) return "Scan";
    if (type.includes("finding")) return "Finding";
    if (type.includes("report")) return "Report";
    if (type.includes("critical") || type.includes("alert")) return "Alert";
    if (type.includes("program_created")) return "Program";
    if (type.includes("target")) return "Target";
    return "System";
  };

  const getEventIcon = (type: string) => {
    if (type.includes("recon") || type.includes("discovery") || type.includes("subdomain")) return <Globe className="w-3.5 h-3.5" />;
    if (type.includes("scan") || type.includes("import")) return <Scan className="w-3.5 h-3.5" />;
    if (type.includes("finding")) return <Bug className="w-3.5 h-3.5" />;
    if (type.includes("report")) return <FileText className="w-3.5 h-3.5" />;
    if (type.includes("critical") || type.includes("alert")) return <AlertTriangle className="w-3.5 h-3.5" />;
    return <Target className="w-3.5 h-3.5" />;
  };

  if (loading) return <LoadingState message="Connecting to command center..." />;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-500" />
            Command Center
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-mono tracking-wide">
            Live reconnaissance-to-reporting workspace
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/40 text-emerald-400 border border-emerald-800/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            System Online
          </span>
        </div>
      </div>

      {/* METRIC CARDS - row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="group hover:border-blue-500/40 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-blue-950/30 border border-blue-900/40">
                <Target className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Targets</p>
                <p className="text-3xl font-bold text-slate-100 mt-1 font-mono tracking-tight">{String(activeTargets).padStart(2, "0")}</p>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-3 font-mono uppercase tracking-wider">
            {totalPrograms} program{totalPrograms === 1 ? "" : "s"} deployed
          </p>
        </Card>

        <Card className="group hover:border-emerald-500/40 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-900/40">
                <Shield className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bugs Triaged</p>
                <p className="text-3xl font-bold text-slate-100 mt-1 font-mono tracking-tight">{String(bugsTriaged).padStart(2, "0")}</p>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-3 font-mono uppercase tracking-wider">
            {criticalFindings} critical pending
          </p>
        </Card>

        <Card className="group hover:border-red-500/40 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-900/40">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Critical Findings</p>
                <p className="text-3xl font-bold text-slate-100 mt-1 font-mono tracking-tight">{String(criticalFindings).padStart(2, "0")}</p>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-3 font-mono uppercase tracking-wider">
            Requiring immediate triage
          </p>
        </Card>

        <Card className="group hover:border-amber-500/40 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-900/40">
                <DollarSign className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bounty Tracked</p>
                <p className="text-3xl font-bold text-slate-100 mt-1 font-mono tracking-tight">{totalBounties}</p>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-3 font-mono uppercase tracking-wider">
            Across active programs
          </p>
        </Card>
      </div>

      {/* METRIC CARDS - row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-blue-950/30 border border-blue-900/40">
              <Globe className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Assets Discovered</p>
              <p className="text-xl font-bold text-slate-100 font-mono">{totalAssets}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-emerald-950/30 border border-emerald-900/40">
              <FileText className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Reports Generated</p>
              <p className="text-xl font-bold text-slate-100 font-mono">{totalReports}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-purple-950/30 border border-purple-900/40">
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Recon Engine</p>
              <p className="text-xl font-bold text-emerald-400 font-mono">READY</p>
            </div>
          </div>
        </Card>
      </div>

      {/* TWO COLUMN LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT: PROGRAM TRACKER */}
        <Card title="Program Tracker" subtitle="Manage your active security testing scopes" action={
          <Link to="/programs">
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer border border-transparent">
              <Plus className="w-3.5 h-3.5" /> Add Program
            </button>
          </Link>
        }>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800/80">
                  <th className="py-2.5 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Program Name</th>
                  <th className="py-2.5 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Platform</th>
                  <th className="py-2.5 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Scope</th>
                  <th className="py-2.5 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Reward</th>
                  <th className="py-2.5 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {programs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-500">
                      No programs deployed yet. Add your first target to get started.
                    </td>
                  </tr>
                ) : (
                  programs.map((prog) => (
                    <tr key={prog._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors">
                      <td className="py-3 px-3 text-xs font-semibold text-slate-200 uppercase tracking-wider">
                        <Link to={`/targets/${prog._id}`} className="hover:text-blue-400 transition-colors">
                          {prog.name}
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-400 font-mono hidden md:table-cell">{prog.platform}</td>
                      <td className="py-3 px-3 text-xs text-slate-400 font-mono hidden lg:table-cell">{prog.scope || "—"}</td>
                      <td className="py-3 px-3 text-xs text-slate-400 font-mono hidden sm:table-cell">{prog.rewardRange || "—"}</td>
                      <td className="py-3 px-3 text-right">{getStatusBadge(prog.status)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* RIGHT: LIVE INTEL FEED */}
        <Card title="Live Intel Feed" subtitle="Real-time reconnaissance updates" className="xl:col-span-2">
          <div className="space-y-0">
            {activities.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-xs text-slate-500 font-mono">No intel events logged yet.</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-[19px] top-3 bottom-3 w-px bg-slate-800/80" />
                <div className="space-y-5">
                  {activities.slice(0, 8).map((log) => (
                    <div key={log._id} className="relative flex gap-4">
                      <div className="relative z-10 mt-1">
                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center bg-slate-900 ${getEventColor(log.eventType)}`}>
                          {getEventIcon(log.eventType)}
                        </div>
                      </div>
                      <div className="flex-1 pb-5 border-b border-slate-900/50 last:border-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            {getEventLabel(log.eventType)}
                          </span>
                          <span className="text-[10px] text-slate-600 font-mono">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{log.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <Link to="/activity">
              <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors font-mono uppercase tracking-wider cursor-pointer">
                View All Activity Log <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};