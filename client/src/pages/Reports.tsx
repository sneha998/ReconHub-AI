import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, useToast, ConfirmDialog } from "../components/UI";
import { Sparkles, FileText, Download, Copy, Save, AlertTriangle, Edit3, Trash2 } from "lucide-react";

interface Program {
  _id: string;
  name: string;
}

interface Target {
  _id: string;
  domain: string;
}

interface Report {
  _id: string;
  title: string;
  findingId?: any;
  targetId: Target | any;
  programId: Program | any;
  vulnerabilityType: string;
  severity: string;
  reportContent: string;
  isAIGenerated: boolean;
  status: "Draft" | "Submitted" | "Archived";
  createdAt: string;
}

export const Reports: React.FC = () => {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const reportIdParam = searchParams.get("id");

  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Editor states
  const [editMode, setEditMode] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [editedTitle, setEditedContentTitle] = useState("");
  const [editedStatus, setEditedStatus] = useState<"Draft" | "Submitted" | "Archived">("Draft");

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get("/reports");
      setReports(res.data);

      if (res.data.length > 0) {
        if (reportIdParam) {
          const match = res.data.find((r: Report) => r._id === reportIdParam);
          if (match) {
            handleSelectReport(match);
          } else {
            handleSelectReport(res.data[0]);
          }
        } else {
          handleSelectReport(res.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [reportIdParam]);

  const handleSelectReport = (r: Report) => {
    setSelectedReport(r);
    setEditedContent(r.reportContent);
    setEditedContentTitle(r.title);
    setEditedStatus(r.status);
    setEditMode(false);
  };

  const handleSaveReport = async () => {
    if (!selectedReport) return;
    setSaveLoading(true);
    try {
      const res = await api.put(`/reports/${selectedReport._id}`, {
        title: editedTitle,
        reportContent: editedContent,
        status: editedStatus,
      });
      toast("Report draft changes saved.");
      setReports(reports.map(r => r._id === selectedReport._id ? res.data : r));
      setSelectedReport(res.data);
      setEditMode(false);
    } catch (err) {
      toast("Failed to save report.", "error");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleRegenerateReport = async () => {
    if (!selectedReport || !selectedReport.findingId) {
      toast("No associated finding found for regeneration.", "error");
      return;
    }
    setRegenLoading(true);
    try {
      toast("Contacting AI engine for draft regeneration...", "info");
      const res = await api.post("/reports/generate", { findingId: selectedReport.findingId._id || selectedReport.findingId });
      toast("Report regenerated successfully.");
      setSearchParams({ id: res.data._id });
    } catch (err) {
      toast("Regeneration failed.", "error");
    } finally {
      setRegenLoading(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!selectedReport) return;
    try {
      await api.delete(`/reports/${selectedReport._id}`);
      toast("Report draft deleted.");
      const updated = reports.filter(r => r._id !== selectedReport._id);
      setReports(updated);
      setSelectedReport(updated.length > 0 ? updated[0] : null);
      setIsDeleteOpen(false);
    } catch (err) {
      toast("Failed to delete report.", "error");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedContent);
    toast("Report content copied to clipboard.");
  };

  const handleDownloadMd = () => {
    if (!selectedReport) return;
    const blob = new Blob([editedContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedReport.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.md`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Markdown draft downloaded successfully.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* COLUMN 1: REPORTS LIST */}
      <div className="col-span-1 space-y-4">
        <Card title="Saved report drafts" subtitle="Telemetry reports catalog">
          <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
            {loading && reports.length === 0 ? (
              <LoadingState />
            ) : reports.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-8">No reports compiled yet.</p>
            ) : (
              reports.map((r) => (
                <div
                  key={r._id}
                  onClick={() => handleSelectReport(r)}
                  className={`p-3.5 rounded border transition-all cursor-pointer text-left space-y-1.5 ${
                    selectedReport?._id === r._id
                      ? "bg-slate-900 border-blue-500 shadow-lg"
                      : "bg-slate-950 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider truncate leading-snug">{r.title}</h4>
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase">
                    <span>{r.targetId?.domain || "Asset"}</span>
                    <span>
                      <Badge content={r.status} variant={r.status === "Submitted" ? "success" : "neutral"} />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* COLUMN 2 & 3: REPORT VIEW / EDITOR */}
      <div className="col-span-1 lg:col-span-2">
        {selectedReport ? (
          <div className="space-y-6">
            {/* MANDATORY WARNING MESSAGE */}
            <div className="bg-yellow-955 border border-yellow-800 text-yellow-400 rounded p-4 flex items-start gap-3 bg-yellow-950/25">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono">Operator Validation Warning</h4>
                <p className="text-[10px] text-slate-300 font-sans mt-0.5 leading-relaxed uppercase font-mono">
                  AI-generated content must be manually verified before submission. Double-check all coordinates, claims, and steps.
                </p>
              </div>
            </div>

            {/* DETAILS CARD */}
            <Card
              title={editMode ? "Report Draft Terminal" : selectedReport.title}
              subtitle={editMode ? "Editing active coordinates" : `Source type: ${selectedReport.isAIGenerated ? "AI Generated Draft" : "Standard Template"}`}
              action={
                <div className="flex gap-2">
                  {editMode ? (
                    <>
                      <Button variant="success" size="sm" onClick={handleSaveReport} loading={saveLoading}>
                        <Save className="w-3.5 h-3.5 mr-1" /> Save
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
                      <Button variant="accent" size="sm" onClick={handleRegenerateReport} loading={regenLoading} disabled={!selectedReport.findingId}>
                        <Sparkles className="w-3.5 h-3.5 mr-1" /> Regenerate AI
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setIsDeleteOpen(true)} className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              }
            >
              {/* EXPORTS BAR */}
              {!editMode && (
                <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-900 pb-4">
                  <Button variant="secondary" size="sm" onClick={handleCopy} className="text-xs uppercase font-bold tracking-wider">
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy Draft
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleDownloadMd} className="text-xs uppercase font-bold tracking-wider">
                    <Download className="w-3.5 h-3.5 mr-1" /> Download Markdown (.md)
                  </Button>
                </div>
              )}

              {/* DRAFT TERMINAL FORM */}
              {editMode ? (
                <div className="space-y-4">
                  <Input label="Report Title" value={editedTitle} onChange={(e) => setEditedContentTitle(e.target.value)} id="editedTitle" />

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
                /* MARKDOWN RAW CONTAINER DISPLAY */
                <div className="space-y-1 text-left">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono mb-2">RAW Markdown Draft coordinates</span>
                  <div className="bg-slate-950/80 border border-slate-900 rounded-lg p-5 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap overflow-y-auto max-h-[60vh] text-left">
                    {editedContent}
                  </div>
                </div>
              )}
            </Card>
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
            <FileText className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <h4 className="text-sm font-bold text-slate-300">Select a Report Draft</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Select an compiled draft from the left side panel to edit, regenerate via OpenAI, copy, or download Markdown deliverables.
            </p>
          </Card>
        )}
      </div>

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteReport}
        title="Delete Report Draft"
        message="DANGER WARNING: Are you certain you want to purge this report draft coordinate? This action is permanent."
      />
    </div>
  );
};
