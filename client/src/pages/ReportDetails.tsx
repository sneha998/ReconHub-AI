import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { Card, Badge, LoadingState, ErrorState, useToast, Button, Input, Select } from "../components/UI";
import { Edit3, Copy, Download, ArrowLeft, AlertTriangle } from "lucide-react";

interface Report {
  _id: string;
  title: string;
  findingId?: any;
  targetId: any;
  programId: any;
  vulnerabilityType: string;
  severity: string;
  reportContent: string;
  isAIGenerated: boolean;
  status: "Draft" | "Submitted" | "Archived";
  createdAt: string;
}

export const ReportDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [editedTitle, setEditedTitle] = useState("");
  const [editedStatus, setEditedStatus] = useState<"Draft" | "Submitted" | "Archived">("Draft");
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchReport = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/reports/${id}`);
      setReport(res.data);
      setEditedContent(res.data.reportContent);
      setEditedTitle(res.data.title);
      setEditedStatus(res.data.status);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleSave = async () => {
    if (!report) return;
    setSaveLoading(true);
    try {
      const res = await api.put(`/reports/${report._id}`, {
        title: editedTitle,
        reportContent: editedContent,
        status: editedStatus,
      });
      toast("Report draft changes saved.");
      setReport(res.data);
      setEditMode(false);
    } catch (err) {
      toast("Failed to save report.", "error");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedContent);
    toast("Report content copied to clipboard.");
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([editedContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.md`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Markdown draft downloaded successfully.");
  };

  if (loading) return <LoadingState message="Loading report draft..." />;
  if (error) return <ErrorState message={error} retry={fetchReport} />;
  if (!report) return <ErrorState message="Report not found." />;

  const getStatusBadge = (stat: string) => {
    switch (stat) {
      case "Draft": return <Badge content="Draft" variant="neutral" />;
      case "Submitted": return <Badge content="Submitted" variant="success" />;
      case "Archived": return <Badge content="Archived" variant="neutral" />;
      default: return <Badge content={stat} variant="neutral" />;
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
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100">{report.title}</h1>
          <p className="text-xs text-slate-500 mt-1 font-mono">Report draft terminal and markdown payload</p>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(report.status)}
          {report.isAIGenerated && <Badge content="AI Generated" variant="info" />}
        </div>
      </div>

      {/* MANDATORY WARNING */}
      <div className="bg-amber-950/20 border border-amber-800/60 rounded p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-400">Operator Validation Warning</h4>
          <p className="text-[10px] text-slate-300 font-sans mt-0.5 leading-relaxed font-mono">
            AI-generated content must be manually verified before submission. Double-check all coordinates, claims, and steps.
          </p>
        </div>
      </div>

      <Card
        title={editMode ? "Report Draft Terminal" : report.title}
        subtitle={editMode ? "Editing active coordinates" : `Source: ${report.isAIGenerated ? "AI Generated Draft" : "Standard Template"}`}
        action={
          <div className="flex gap-2">
            {editMode ? (
              <>
                <Button variant="success" size="sm" onClick={handleSave} loading={saveLoading}>
                  <span className="mr-1">Save</span> Save
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setEditMode(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" size="sm" onClick={() => setEditMode(true)}>
                  <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit Content
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  <Copy className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleDownload}>
                  <Download className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        }
      >
        {editMode ? (
          <div className="space-y-4">
            <Input label="Report Title" value={editedTitle} onChange={(e) => setEditedTitle(e.target.value)} id="editedTitle" />
            <Select
              label="Draft status flag"
              value={editedStatus}
              onChange={(e: any) => setEditedStatus(e.target.value)}
              options={[
                { value: "Draft", label: "Draft" },
                { value: "Submitted", label: "Submitted" },
                { value: "Archived", label: "Archived" },
              ]}
              id="editedStatus"
            />
            <div className="w-full mb-4">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Markdown Payload Editor</label>
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded p-4 text-xs text-blue-400 font-mono h-[50vh] focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed text-left"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1 text-left">
            <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono mb-2">RAW Markdown Draft coordinates</span>
            <div className="bg-slate-950/80 border border-slate-900 rounded-lg p-5 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap overflow-y-auto max-h-[60vh] text-left">
              {editedContent}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ReportDetails;
