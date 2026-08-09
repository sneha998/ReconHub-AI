import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Card, LoadingState, ErrorState, Badge } from "../components/UI";
import {
  FolderKanban,
  Target as TargetIcon,
  Globe2,
  Bug,
  ShieldAlert,
  FileSpreadsheet,
  Activity,
  History,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

interface Stats {
  totalPrograms: number;
  activeTargets: number;
  subdomainsDiscovered: number;
  openFindings: number;
  criticalFindings: number;
  reportsGenerated: number;
}

interface ActivityLog {
  _id: string;
  eventType: string;
  timestamp: string;
  description: string;
}

interface Charts {
  activityOverTime: { date: string; scans: number }[];
  severityDistribution: { name: string; value: number }[];
  findingsByTarget: { name: string; findings: number }[];
  programStatus: { name: string; value: number }[];
  reconTypeDistribution: { name: string; value: number }[];
}

const COLORS = ["#ef4444", "#f97316", "#eab308", "#3b82f6", "#10b981", "#8b5cf6"];

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [charts, setCharts] = useState<Charts | null>(null);
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/dashboard/stats");
      setStats(res.data.stats);
      setCharts(res.data.charts);
      setRecentLogs(res.data.recentActivity || []);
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

  const kpis = [
    { name: "Total Programs", value: stats.totalPrograms, icon: FolderKanban, color: "text-blue-500", bg: "bg-blue-950/20" },
    { name: "Active Targets", value: stats.activeTargets, icon: TargetIcon, color: "text-emerald-500", bg: "bg-emerald-950/20" },
    { name: "Subdomains", value: stats.subdomainsDiscovered, icon: Globe2, color: "text-teal-500", bg: "bg-teal-950/20" },
    { name: "Open Findings", value: stats.openFindings, icon: Bug, color: "text-amber-500", bg: "bg-amber-950/20" },
    { name: "Critical Findings", value: stats.criticalFindings, icon: ShieldAlert, color: "text-purple-500", bg: "bg-purple-950/20" },
    { name: "Reports Created", value: stats.reportsGenerated, icon: FileSpreadsheet, color: "text-pink-500", bg: "bg-pink-950/20" },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER TITLE */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-4">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" /> Command Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-mono">WORKSPACE MONITORING AND TELEMETRY STREAM STATUS: LOGGED IN</p>
        </div>
        <div className="text-right">
          <Badge content="Uplink Safe" variant="success" />
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.name} className="flex flex-col justify-between py-4 px-4 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">{kpi.name}</span>
              <div className={`${kpi.bg} p-1.5 rounded`}>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-bold tracking-tight text-slate-100 font-mono">{kpi.value}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* CHART SECTION GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART 1: Recon Activity */}
        <Card title="Recon Telemetry Feed" subtitle="Subdomain discovery timeline (Last 7 Days)" className="col-span-1 lg:col-span-2">
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.activityOverTime}>
                <defs>
                  <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                <Area type="monotone" dataKey="scans" stroke="#3b82f6" fillOpacity={1} fill="url(#colorScans)" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* CHART 2: Severity Distribution */}
        <Card title="Vulnerability Severity" subtitle="Criticality distribution Breakdown">
          <div className="h-64 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={charts.severityDistribution.filter(d => d.value > 0)}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  isAnimationActive={false}
                >
                  {charts.severityDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-2 text-[10px] font-mono">
              {charts.severityDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-slate-400">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* LOWER GRID: Findings by target & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART 3: Findings by Target */}
        <Card title="Telemetry Hotspots" subtitle="Findings count on critical assets (Top 5)" className="col-span-1 lg:col-span-2">
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.findingsByTarget}>
                <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                <Bar dataKey="findings" fill="#10b981" radius={[4, 4, 0, 0]} barSize={36} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* RECENT INTEL FEED */}
        <Card title="Live Intel Feed" subtitle="Real-time security log updates" action={
          <History className="w-4 h-4 text-slate-500 animate-pulse" />
        }>
          <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono">No telemetry events logged yet.</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log._id} className="border-l-2 border-blue-500/80 pl-3 py-0.5 space-y-1 bg-slate-950/30 rounded-r">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-semibold uppercase text-blue-400 tracking-wider">
                      {log.eventType.replace("_", " ")}
                    </span>
                    <span className="text-[9px] text-slate-600 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-normal font-sans">{log.description}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
