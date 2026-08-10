import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Card, LoadingState, ErrorState, Badge } from "../components/UI";
import { Activity, RefreshCw, Wifi } from "lucide-react";

interface ActivityLog {
  _id: string;
  timestamp: string;
  eventType: string;
  description: string;
  targetId?: { domain: string };
  programId?: { name: string };
  userId?: { name: string; email: string; role: string };
}

export const LiveIntel: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pollingActive, setPollingActive] = useState(true);

  const fetchLogs = async () => {
    try {
      setError("");
      const res = await api.get("/activity");
      setLogs(res.data);
    } catch (err) {
      console.error(err);
      setError("Intel satellite link down. Failed to fetch telemetry logstream.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(() => {
      if (pollingActive) {
        fetchLogs();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [pollingActive]);

  if (loading) return <LoadingState message="Awaiting intelligence feed packets..." />;
  if (error) return <ErrorState message={error} retry={fetchLogs} />;

  const getEventBadge = (type: string) => {
    switch (type) {
      case "recon_imported": return <Badge content="RECON IMPORT" variant="info" />;
      case "finding_created": return <Badge content="FINDING DETECTED" variant="critical" />;
      case "report_generated": return <Badge content="REPORT COMPILED" variant="success" />;
      case "program_created": return <Badge content="PROG DEPLOYED" variant="neutral" />;
      case "target_created": return <Badge content="TARGET ADDED" variant="neutral" />;
      case "recon_deleted": return <Badge content="RECON REMOVED" variant="error" />;
      default: return <Badge content="SYSTEM LOG" variant="neutral" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-4">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500 animate-pulse" /> Live Activity Feed
          </h1>
          <p className="text-xs text-slate-500 font-mono">REAL-TIME WORKSPACE telemetry AND OPERATOR AUDIT STREAM</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPollingActive(!pollingActive)}
            className={`text-xs font-mono px-2.5 py-1 rounded border cursor-pointer uppercase flex items-center gap-1.5 ${
              pollingActive
                ? "bg-blue-950/20 border-blue-800 text-blue-400"
                : "bg-slate-950 border-slate-800 text-slate-500"
            }`}
          >
            <Wifi className={`w-3.5 h-3.5 ${pollingActive ? "animate-pulse" : ""}`} />
            {pollingActive ? "Auto-Polling [ON]" : "Polling [OFF]"}
          </button>
          <button
            onClick={fetchLogs}
            className="p-1.5 rounded hover:bg-slate-900 border border-slate-950 hover:border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LOG PANEL */}
        <Card title="Telemetry Stream Logger" subtitle="Displaying recent activity packets (Max 100 entries)" className="col-span-1 lg:col-span-2">
          <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-12">No telemetry activity packets stored.</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log._id}
                  className="bg-slate-950/80 border border-slate-900/60 rounded p-4 font-mono text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-left"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-slate-500 text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
                      {getEventBadge(log.eventType)}
                      {log.targetId && (
                        <span className="text-[10px] text-blue-400 bg-blue-950/30 px-1.5 py-0.5 rounded border border-blue-900/40">
                          COORDS: {log.targetId.domain}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300 leading-relaxed font-sans">{log.description}</p>
                  </div>

                  {log.userId && (
                    <div className="md:text-right border-t md:border-t-0 border-slate-900 pt-2 md:pt-0 md:pl-4 text-slate-500 text-[10px] shrink-0 font-mono">
                      <span className="block uppercase text-slate-600">OPERATOR TERMINAL</span>
                      <span className="text-slate-400 font-bold block">{log.userId.name}</span>
                      <span className="text-slate-600 lowercase block">{log.userId.email}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        {/* FUTURE ROADMAP INTEGRATIONS */}
        <div className="col-span-1 space-y-6 text-left">
          <Card title="Future Scope Integration Map" subtitle="Planned Command Center expansions">
            <div className="space-y-4 font-mono text-xs">
              <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
                <div className="flex items-center justify-between text-blue-400 font-bold uppercase text-[10px]">
                  <span>[Roadmap] Nuclei Core Ingestion</span>
                  <Badge content="PLANNED" variant="neutral" />
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Automatic execution and parsing of templates directly into Target Recon sheets.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
                <div className="flex items-center justify-between text-blue-400 font-bold uppercase text-[10px]">
                  <span>[Roadmap] Automatic CVE Mapper</span>
                  <Badge content="PLANNED" variant="neutral" />
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Sync discovered services and ports directly with NVD API databases for zero-day vulnerability matching.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
                <div className="flex items-center justify-between text-blue-400 font-bold uppercase text-[10px]">
                  <span>[Roadmap] Multi-Node Collaboration</span>
                  <Badge content="PLANNED" variant="neutral" />
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Real-time multi-researcher editing workspaces and team permission matrices.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
                <div className="flex items-center justify-between text-blue-400 font-bold uppercase text-[10px]">
                  <span>[Roadmap] Autonomous AI Scanner</span>
                  <Badge content="PLANNED" variant="neutral" />
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  AI-assisted scanning suggestions based on targeted asset telemetry statistics.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
