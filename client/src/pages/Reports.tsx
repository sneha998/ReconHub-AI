import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Card, Button, LoadingState, ConfirmDialog, useToast } from "../components/UI";
import { Sparkles, Clipboard, Download, Edit2, Check, RefreshCw, AlertTriangle, Terminal } from "lucide-react";

interface Report {
  _id: string;
  findingId: {
    _id: string;
    title: string;
  } | any;
  targetId: {
    _id: string;
    domain: string;
    type: string;
  } | any;
  programId: {
    _id: string;
    name: string;
    company: string;
  } | any;
  reportContent: string;
  createdAt: string;
}

export const Reports: React.FC = () => {
  const { toast } = useToast();

  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [regenerating, setRegenerating] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [reportDeleteId, setReportDeleteId] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get("/reports");
      setReports(res.data);
      if (res.data.length > 0 && !selectedReport) {
        setSelectedReport(res.data[0]);
        setEditContent(res.data[0].reportContent);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSelectReport = (r: Report) => {
    setSelectedReport(r);
    setEditContent(r.reportContent);
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!selectedReport) return;
    try {
      const res = await api.put(`/reports/${selectedReport._id}`, {
        reportContent: editContent,
      });
      toast("Report changes committed successfully.");
      setSelectedReport(res.data);
      setReports(reports.map(r => r._id === res.data._id ? res.data : r));
      setIsEditing(false);
    } catch (err) {
      toast("Failed to update report content.", "error");
    }
  };

  const handleRegenerate = async () => {
    if (!selectedReport) return;
    try {
      setRegenerating(true);
      toast("Querying OpenAI API node to regenerate draft... Please wait.");

      const findingId = selectedReport.findingId?._id || selectedReport.findingId;
      if (!findingId) {
        toast("Associated finding ID coordinates are missing.", "error");
        return;
      }

      const res = await api.post("/reports/generate", { findingId });
      toast("New AI report compiled successfully.");

      // Update selected report and list
      setSelectedReport(res.data);
      setEditContent(res.data.reportContent);
      setIsEditing(false);

      // Refresh list
      const listRes = await api.get("/reports");
      setReports(listRes.data);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to regenerate report.", "error");
    } finally {
      setRegenerating(false);
    }
  };

  const handleOpenDelete = (id: string) => {
    setReportDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteReport = async () => {
    try {
      await api.delete(`/reports/${reportDeleteId}`);
      setReports(reports.filter(r => r._id !== reportDeleteId));
      if (selectedReport?._id === reportDeleteId) {
        setSelectedReport(null);
        setEditContent("");
      }
      setIsDeleteOpen(false);
      toast("Report coordinate decommissioned.");
    } catch (err) {
      toast("Failed to decommission report.", "error");
    }
  };

  const handleCopy = () => {
    if (!selectedReport) return;
    navigator.clipboard.writeText(editContent);
    toast("Copied Markdown report to clipboard!");
  };

  const handleDownload = () => {
    if (!selectedReport) return;
    const blob = new Blob([editContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    const findingTitle = selectedReport.findingId?.title || "Vulnerability";
    const fileName = `ReconHub_Report_${findingTitle.replace(/\s+/g, "_")}.md`;

    link.setAttribute("download", fileName);
    link.click();
    toast("Markdown report downloaded successfully.");
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-4 text-left">
        <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
          AI Report Workspace
        </h1>
        <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
          “Compile and manage professional markdown bug bounty submissions.”
        </p>
      </div>

      {/* DISK WARNING BOX */}
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3 text-left font-mono">
        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest block">AI-Assisted Content Notice</span>
          <p className="text-[10px] text-slate-400 leading-relaxed uppercase">
            AI-generated vulnerability reports must be manually audited and verified by an authorized cybersecurity engineer before submission. The AI does not invent evidence, and you must review references, payloads, and remediation coordinates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        {/* REPORT LIST PANEL */}
        <div className="col-span-1 space-y-4">
          <Card title="Generated Drafts" subtitle="Index of compiled cybersecurity submissions">
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {loading && reports.length === 0 ? (
                <LoadingState />
              ) : reports.length === 0 ? (
                <p className="text-xs text-slate-500 font-mono text-center py-8">No AI reports compiled. Go to Findings tab and click Generate AI Report.</p>
              ) : (
                reports.map((r) => (
                  <div
                    key={r._id}
                    onClick={() => handleSelectReport(r)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      selectedReport?._id === r._id
                        ? "bg-[#0b1329]/80 border-cyan-500/40 shadow-cyber"
                        : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <span className="text-[8px] text-cyan-400 font-mono uppercase font-bold tracking-widest">REPORT COMPILED</span>
                    <h4 className="text-xs font-bold text-slate-200 uppercase line-clamp-1">
                      {r.findingId?.title || "Vulnerability Submission Draft"}
                    </h4>
                    <div className="flex items-center justify-between text-[8px] text-slate-500 font-mono uppercase mt-1">
                      <span>{r.targetId?.domain || "Target Node"}</span>
                      <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* EDITOR / VIEWER HUB */}
        <div className="col-span-1 lg:col-span-2">
          {selectedReport ? (
            <div className="space-y-6">
              <Card
                title={selectedReport.findingId?.title || "Vulnerability Submission Draft"}
                subtitle={`Target Asset: ${selectedReport.targetId?.domain || "Direct Node"}`}
                action={
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <Button onClick={handleSaveEdit} size="sm" className="bg-emerald-500 text-slate-950 font-bold font-mono text-[9px] uppercase tracking-widest">
                        <Check className="w-3.5 h-3.5 mr-1" /> Commit Changes
                      </Button>
                    ) : (
                      <Button onClick={() => setIsEditing(true)} size="sm" variant="secondary" className="font-mono text-[9px] uppercase tracking-widest">
                        <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit content
                      </Button>
                    )}
                    <Button onClick={handleRegenerate} disabled={regenerating} variant="secondary" size="sm" className="font-mono text-[9px] uppercase tracking-widest">
                      <RefreshCw className={`w-3.5 h-3.5 mr-1 ${regenerating ? 'animate-spin' : ''}`} /> {regenerating ? "Compiling..." : "Regen AI"}
                    </Button>
                    <Button onClick={() => handleOpenDelete(selectedReport._id)} variant="ghost" size="sm" className="text-red-400 hover:text-red-300 font-mono text-[9px] uppercase tracking-widest">
                      Purge
                    </Button>
                  </div>
                }
              >
                {/* TOOLBAR CONTROLS */}
                <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-900 mb-4 font-mono text-[10px]">
                  <span className="text-slate-500 uppercase tracking-widest">MARKDOWN COORDINATE SOURCE</span>
                  <div className="flex items-center gap-2">
                    <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors">
                      <Clipboard className="w-3.5 h-3.5" /> Copy Code
                    </button>
                    <button onClick={handleDownload} className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors">
                      <Download className="w-3.5 h-3.5" /> Export Markdown
                    </button>
                  </div>
                </div>

                {/* CONTENT AREA */}
                {isEditing ? (
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full h-[60vh] bg-[#030611] border border-slate-900 rounded-2xl p-6 text-xs font-mono text-cyan-400 focus:outline-none transition-all leading-relaxed"
                  />
                ) : (
                  <pre className="w-full h-[60vh] bg-[#030611] border border-slate-900 rounded-2xl p-6 text-xs font-mono text-slate-300 leading-relaxed overflow-y-auto text-left whitespace-pre-wrap selection:bg-cyan-500/20">
                    {editContent}
                  </pre>
                )}
              </Card>
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
              <Terminal className="w-10 h-10 text-slate-800 mb-3 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select AI Submission Draft</h4>
              <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-normal uppercase">
                Select an active AI compiled report coordinates profile on the left side ledger to view, modify, export Markdown files or request an AI regeneration cycle.
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteReport}
        title="Purge AI Report coordinates"
        message="DANGER WARNING: This action cannot be reversed. Deleting this compiled draft report coordinates profile will permanently purge the markdown logs from the database."
      />
    </div>
  );
};
