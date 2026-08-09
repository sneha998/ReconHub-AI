import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Card, Button, Badge, LoadingState } from "../components/UI";
import { Radio, RefreshCw, Terminal, Clock, Shield } from "lucide-react";

interface ActivityLog {
  _id: string;
  eventType: string;
  targetId?: {
    _id: string;
    domain: string;
    type: string;
  } | any;
  userId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  } | any;
  description: string;
  timestamp: string;
}

export const LiveIntel: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pollingActive, setPollingActive] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await api.get("/activity");
      setLogs(res.data);
    } catch (err) {
      console.error("Failed to query activity telemetry feed.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();

    let intervalId: any;
    if (pollingActive) {
      // Clean poll interval
      intervalId = setInterval(() => {
        fetchLogs();
      }, 5000); // Poll every 5s
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [pollingActive]);

  const getEventBadge = (type: string) => {
    switch (type?.toUpperCase()) {
      case "TARGET_ADDED":
        return <Badge content="TARGET_DEPLOY" variant="info" />;
      case "RECON_IMPORTED":
        return <Badge content="RECON_IMPORT" variant="success" />;
      case "FINDING_CREATED":
        return <Badge content="DEFECT_FOUND" variant="error" />;
      case "AI_REPORT_GENERATED":
        return <Badge content="AI_COMPILED" variant="warning" />;
      case "REPORT_EDITED":
        return <Badge content="REPORT_COMMIT" variant="neutral" />;
      default:
        return <Badge content="SYSTEM_EVENT" variant="neutral" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 text-left">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
            Live Intelligence Stream
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
            “Real-time system telemetry and authorized workflow auditing logs.”
          </p>
        </div>
        <div className="flex items-center gap-2 mt-3 md:mt-0 font-mono">
          <Button
            onClick={() => setPollingActive(!pollingActive)}
            size="sm"
            variant="secondary"
            className="text-[10px] uppercase tracking-widest font-bold"
          >
            {pollingActive ? (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                POLLING ACTIVE
              </span>
            ) : (
              "POLLING PAUSED"
            )}
          </Button>
          <Button onClick={fetchLogs} size="sm" className="text-[10px] uppercase tracking-widest font-bold">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* INTEL STREAM WORKSPACE */}
      <Card title="Activity Telemetry Logs" subtitle="Verified security researchers actions tracking ledger">
        {loading && logs.length === 0 ? (
          <LoadingState message="Connecting to system logging terminal..." />
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-slate-600 font-mono space-y-2">
            <Terminal className="w-10 h-10 text-slate-800 mx-auto mb-2" />
            <span className="text-xs font-bold uppercase block">No Auditable Activity Logged</span>
            <p className="text-[10px] max-w-sm mx-auto uppercase">
              System operations, reconnaissance imports, defect registers, and AI compilations are audited and tracked on this live workspace log.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[70vh]">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-slate-500 text-[10px]">
                  <th className="py-3 px-4 uppercase tracking-widest">Logged At</th>
                  <th className="py-3 px-4 uppercase tracking-widest">Event Type</th>
                  <th className="py-3 px-4 uppercase tracking-widest">Target Coordinates</th>
                  <th className="py-3 px-4 uppercase tracking-widest">Operator Node</th>
                  <th className="py-3 px-4 uppercase tracking-widest">Telemetry Description</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-b border-slate-900/50 hover:bg-[#030611] transition-colors">
                    <td className="py-3 px-4 text-slate-500 text-[10px] whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-700" />
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-4">{getEventBadge(log.eventType)}</td>
                    <td className="py-3 px-4 text-slate-400 font-bold max-w-[150px] truncate">
                      {log.targetId?.domain || "GLOBAL NODE"}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-bold whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Shield className="w-3 h-3 text-cyan-400" />
                        {log.userId?.name || "Operator Terminal"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 leading-relaxed max-w-xs md:max-w-md lg:max-w-lg">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
