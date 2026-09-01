import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { Card, Badge, LoadingState, ErrorState } from "../components/UI";
import { ArrowLeft } from "lucide-react";

interface Finding {
  _id: string;
  title: string;
  targetId: any;
  programId: any;
  severity: string;
  description: string;
  impact?: string;
  evidence?: string;
  affectedEndpoint?: string;
  reproductionSteps?: string;
  remediation?: string;
  status: string;
  createdAt: string;
}

export const FindingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [finding, setFinding] = useState<Finding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFinding = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/findings/${id}`);
      setFinding(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load finding details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinding();
  }, [id]);

  if (loading) return <LoadingState message="Loading finding telemetry..." />;
  if (error) return <ErrorState message={error} retry={fetchFinding} />;
  if (!finding) return <ErrorState message="Finding not found." />;

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case "Critical": return <Badge content="Critical" variant="critical" />;
      case "High": return <Badge content="High" variant="error" />;
      case "Medium": return <Badge content="Medium" variant="warning" />;
      case "Low": return <Badge content="Low" variant="neutral" />;
      default: return <Badge content="Info" variant="info" />;
    }
  };

  const getStatusBadge = (stat: string) => {
    switch (stat) {
      case "Draft": return <Badge content="Draft" variant="neutral" />;
      case "Open": return <Badge content="Open" variant="info" />;
      case "Reported": return <Badge content="Reported" variant="warning" />;
      case "Resolved": return <Badge content="Resolved" variant="success" />;
      default: return <Badge content="Closed" variant="neutral" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center gap-4 border-b border-slate-900 pb-5">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100">{finding.title}</h1>
          <p className="text-xs text-slate-500 mt-1 font-mono">Vulnerability finding telemetry and proof-of-concept review</p>
        </div>
        <div className="flex items-center gap-2">
          {getSeverityBadge(finding.severity)}
          {getStatusBadge(finding.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Target Asset</p>
          <p className="text-sm text-slate-200 font-mono">{finding.targetId?.domain || finding.targetId || "Direct"}</p>
        </Card>
        <Card className="space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Program</p>
          <p className="text-sm text-slate-200 font-bold uppercase truncate">{finding.programId?.name || finding.programId || "Direct"}</p>
        </Card>
        <Card className="space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Affected Endpoint</p>
          <p className="text-sm text-slate-200 font-mono">{finding.affectedEndpoint || "—"}</p>
        </Card>
        <Card className="space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Created</p>
          <p className="text-sm text-slate-200 font-mono">{new Date(finding.createdAt).toLocaleDateString()}</p>
        </Card>
      </div>

      <div className="space-y-6 text-left">
        <Card title="Vulnerability Description">
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{finding.description}</p>
        </Card>

        {finding.impact && (
          <Card title="Severity & Technical Impact">
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{finding.impact}</p>
          </Card>
        )}

        {finding.evidence && (
          <Card title="Technical Evidence / Proof-of-Concept">
            <pre className="bg-slate-950 p-4 rounded border border-slate-900 text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap text-left">
              {finding.evidence}
            </pre>
          </Card>
        )}

        {finding.reproductionSteps && (
          <Card title="Detailed Steps to Reproduce">
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-mono">{finding.reproductionSteps}</p>
          </Card>
        )}

        {finding.remediation && (
          <Card title="Remediation / Mitigation">
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{finding.remediation}</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FindingDetails;
