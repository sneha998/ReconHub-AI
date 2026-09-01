import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { Card, LoadingState, ErrorState } from "../components/UI";
import { Tabs } from "../components/UI";
import { Shield, ExternalLink } from "lucide-react";

interface Program {
  _id: string;
  name: string;
  company: string;
  platform: string;
  URL?: string;
  scope?: string;
  status: "Active" | "Paused" | "Archived";
  rewardRange?: string;
  notes?: string;
  createdAt: string;
}

interface Target {
  _id: string;
  domain: string;
  type: string;
  scope: string;
  status: string;
}

interface ReconRecord {
  _id: string;
  value: string;
  type: string;
  source: string;
  createdAt: string;
}

interface Finding {
  _id: string;
  title: string;
  severity: string;
  status: string;
  affectedEndpoint?: string;
  createdAt: string;
}

interface Report {
  _id: string;
  title: string;
  status: string;
  vulnerabilityType: string;
  createdAt: string;
}

interface ActivityLog {
  _id: string;
  eventType: string;
  timestamp: string;
  description: string;
}

export const TargetDetails: React.FC = () => {
  const { programId } = useParams<{ programId: string }>();

  const [program, setProgram] = useState<Program | null>(null);
  const [targets, setTargets] = useState<Target[]>([]);
  const [reconRecords, setReconRecords] = useState<ReconRecord[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const fetchAll = async () => {
    if (!programId) return;
    try {
      setLoading(true);
      const [progRes, targetsRes, reconRes, findingsRes, reportsRes, actRes] = await Promise.allSettled([
        api.get(`/programs/${programId}`),
        api.get(`/targets?programId=${programId}`),
        api.get(`/recon/program/${programId}`),
        api.get(`/findings?programId=${programId}`),
        api.get(`/reports?programId=${programId}`),
        api.get(`/activity?programId=${programId}`),
      ]);

      if (progRes.status === "fulfilled") setProgram(progRes.value.data);
      if (targetsRes.status === "fulfilled") setTargets(targetsRes.value.data);
      if (reconRes.status === "fulfilled") setReconRecords(reconRes.value.data);
      if (findingsRes.status === "fulfilled") setFindings(findingsRes.value.data);
      if (reportsRes.status === "fulfilled") setReports(reportsRes.value.data);
      if (actRes.status === "fulfilled") setActivities(actRes.value.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [programId]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/40 text-emerald-400 border border-emerald-800/60"><span className="w-1 h-1 rounded-full bg-emerald-500" />Active</span>;
      case "Paused":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/40 text-amber-400 border border-amber-800/60"><span className="w-1 h-1 rounded-full bg-amber-500" />Paused</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400 border border-slate-700">{status}</span>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "Critical":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-950/40 text-red-400 border border-red-800/60">Critical</span>;
      case "High":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-950/40 text-orange-400 border border-orange-800/60">High</span>;
      case "Medium":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/40 text-amber-400 border border-amber-800/60">Medium</span>;
      case "Low":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400 border border-slate-700">Low</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-950/40 text-blue-400 border border-blue-800/60">Info</span>;
    }
  };

  if (loading) return <LoadingState message="Loading program details..." />;
  if (!program) return <ErrorState message="Program not found." />;

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "assets", label: "Assets" },
    { key: "recon", label: "Recon" },
    { key: "findings", label: "Findings" },
    { key: "reports", label: "Reports" },
    { key: "activity", label: "Activity" },
  ];

  return (
    <div className="space-y-6">
      {/* PROGRAM HEADER */}
      <div className="border-b border-slate-900 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-900/40">
              <Shield className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100">{program.name}</h1>
              <div className="flex items-center gap-3 mt-1">
                {getStatusBadge(program.status)}
                <span className="text-xs text-slate-500 font-mono">{program.platform}</span>
                {program.rewardRange && <span className="text-xs text-emerald-400 font-mono font-bold">{program.rewardRange}</span>}
              </div>
            </div>
          </div>
          {program.URL && (
            <a href={program.URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors font-mono">
              <ExternalLink className="w-3.5 h-3.5" /> {program.URL}
            </a>
          )}
        </div>
      </div>

      {/* TABS */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB CONTENT */}
      <div className="min-h-[300px]">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Scope</p>
              <p className="text-sm text-slate-200 font-mono">{program.scope || "Not specified"}</p>
            </Card>
            <Card className="space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Asset Count</p>
              <p className="text-2xl font-bold text-slate-100 font-mono">{targets.length}</p>
            </Card>
            <Card className="space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Findings</p>
              <p className="text-2xl font-bold text-slate-100 font-mono">{findings.length}</p>
            </Card>
            <Card className="space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Last Scan</p>
              <p className="text-sm text-slate-200 font-mono">{new Date(program.createdAt).toLocaleDateString()}</p>
            </Card>
            {program.notes && (
              <Card className="md:col-span-2 lg:col-span-4 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Program Rules</p>
                <p className="text-sm text-slate-300 leading-relaxed">{program.notes}</p>
              </Card>
            )}
          </div>
        )}

        {activeTab === "assets" && (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-950/40">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Domain / IP</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Scope</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {targets.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-500">No assets cataloged for this program.</td>
                    </tr>
                  ) : (
                    targets.map((t) => (
                      <tr key={t._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors">
                        <td className="py-3 px-4 text-xs font-semibold text-slate-200 font-mono">{t.domain}</td>
                        <td className="py-3 px-4 text-xs text-slate-400 uppercase">{t.type}</td>
                        <td className="py-3 px-4">
                          <span className={t.scope === "In-Scope" ? "text-emerald-400" : "text-red-400"}>{t.scope}</span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-400">{t.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === "recon" && (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-950/40">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Value</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Source</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {reconRecords.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-500">No reconnaissance records found.</td>
                    </tr>
                  ) : (
                    reconRecords.map((r) => (
                      <tr key={r._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors">
                        <td className="py-3 px-4 text-xs font-semibold text-slate-200 font-mono">{r.value}</td>
                        <td className="py-3 px-4 text-xs text-slate-400 uppercase">{r.type}</td>
                        <td className="py-3 px-4 text-xs text-slate-400">{r.source}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 font-mono">{new Date(r.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === "findings" && (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-950/40">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Title</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Severity</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Endpoint</th>
                  </tr>
                </thead>
                <tbody>
                  {findings.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-500">No findings recorded.</td>
                    </tr>
                  ) : (
                    findings.map((f) => (
                      <tr key={f._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors">
                        <td className="py-3 px-4 text-xs font-semibold text-slate-200">{f.title}</td>
                        <td className="py-3 px-4">{getSeverityBadge(f.severity)}</td>
                        <td className="py-3 px-4 text-xs text-slate-400">{f.status}</td>
                        <td className="py-3 px-4 text-xs text-slate-400 font-mono">{f.affectedEndpoint || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === "reports" && (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-950/40">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Title</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-500">No reports generated.</td>
                    </tr>
                  ) : (
                    reports.map((r) => (
                      <tr key={r._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors">
                        <td className="py-3 px-4 text-xs font-semibold text-slate-200">{r.title}</td>
                        <td className="py-3 px-4 text-xs text-slate-400 font-mono">{r.vulnerabilityType}</td>
                        <td className="py-3 px-4 text-xs text-slate-400">{r.status}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 font-mono">{new Date(r.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === "activity" && (
          <Card>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">No activity recorded.</p>
              ) : (
                activities.map((log) => (
                  <div key={log._id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-950/40 border border-slate-900/60">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{log.eventType.replace(/_/g, " ")}</span>
                        <span className="text-[10px] text-slate-600 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{log.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TargetDetails;
