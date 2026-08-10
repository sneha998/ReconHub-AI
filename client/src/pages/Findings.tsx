import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Edit2, Trash2, Sparkles, Bug } from "lucide-react";

interface Program {
  _id: string;
  name: string;
}

interface Target {
  _id: string;
  domain: string;
}

interface Finding {
  _id: string;
  title: string;
  targetId: Target | any;
  programId: Program | any;
  severity: "Critical" | "High" | "Medium" | "Low" | "Informational";
  description: string;
  impact?: string;
  evidence?: string;
  affectedEndpoint?: string;
  reproductionSteps?: string;
  remediation?: string;
  status: "Draft" | "Open" | "Reported" | "Resolved" | "Closed";
  createdAt: string;
}

export const Findings: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [findings, setFindings] = useState<Finding[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);

  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState("");

  // Form states
  const [programId, setProgramId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<"Critical" | "High" | "Medium" | "Low" | "Informational">("Medium");
  const [description, setDescription] = useState("");
  const [impact, setImpact] = useState("");
  const [evidence, setEvidence] = useState("");
  const [affectedEndpoint, setAffectedEndpoint] = useState("");
  const [reproductionSteps, setReproductionSteps] = useState("");
  const [remediation, setRemediation] = useState("");
  const [status, setStatus] = useState<"Draft" | "Open" | "Reported" | "Resolved" | "Closed">("Draft");

  // Filter params
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchFindings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (severityFilter) params.append("severity", severityFilter);
      if (statusFilter) params.append("status", statusFilter);

      const res = await api.get(`/findings?${params.toString()}`);
      setFindings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgramsAndTargets = async () => {
    try {
      const pRes = await api.get("/programs");
      setPrograms(pRes.data);
      if (pRes.data.length > 0) setProgramId(pRes.data[0]._id);

      const tRes = await api.get("/targets");
      setTargets(tRes.data);
      if (tRes.data.length > 0) setTargetId(tRes.data[0]._id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFindings();
    fetchProgramsAndTargets();
  }, [search, severityFilter, statusFilter]);

  const handleSelectFinding = (f: Finding) => {
    setSelectedFinding(f);
  };

  const handleOpenAdd = () => {
    setTitle("");
    setSeverity("Medium");
    setDescription("");
    setImpact("");
    setEvidence("");
    setAffectedEndpoint("");
    setReproductionSteps("");
    setRemediation("");
    setStatus("Draft");
    setIsAddOpen(true);
  };

  const handleAddFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId || !targetId) {
      toast("Deploy a program and asset node first.", "error");
      return;
    }
    try {
      await api.post("/findings", {
        programId,
        targetId,
        title,
        severity,
        description,
        impact,
        evidence,
        affectedEndpoint,
        reproductionSteps,
        remediation,
        status,
      });
      fetchFindings();
      setIsAddOpen(false);
      toast(`Finding "${title}" cataloged successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to log finding coordinates.", "error");
    }
  };

  const handleOpenEdit = (f: Finding) => {
    setSelectedFinding(f);
    setProgramId(f.programId?._id || f.programId);
    setTargetId(f.targetId?._id || f.targetId);
    setTitle(f.title);
    setSeverity(f.severity);
    setDescription(f.description);
    setImpact(f.impact || "");
    setEvidence(f.evidence || "");
    setAffectedEndpoint(f.affectedEndpoint || "");
    setReproductionSteps(f.reproductionSteps || "");
    setRemediation(f.remediation || "");
    setStatus(f.status);
    setIsEditOpen(true);
  };

  const handleEditFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFinding) return;

    try {
      const res = await api.put(`/findings/${selectedFinding._id}`, {
        programId,
        targetId,
        title,
        severity,
        description,
        impact,
        evidence,
        affectedEndpoint,
        reproductionSteps,
        remediation,
        status,
      });
      fetchFindings();
      setSelectedFinding(res.data);
      setIsEditOpen(false);
      toast(`Finding "${title}" committed successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to update finding.", "error");
    }
  };

  const handleOpenDelete = (id: string) => {
    setTargetDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteFinding = async () => {
    try {
      await api.delete(`/findings/${targetDeleteId}`);
      setFindings(findings.filter(f => f._id !== targetDeleteId));
      if (selectedFinding?._id === targetDeleteId) {
        setSelectedFinding(null);
      }
      setIsDeleteOpen(false);
      toast("Finding coordinate purged from database.");
    } catch (err) {
      toast("Failed to purge finding coordinate.", "error");
    }
  };

  const handleGenerateAIReport = async (f: Finding) => {
    setAiLoading(true);
    try {
      toast("Initiating AI report generator node. Querying LLM...", "info");
      const res = await api.post("/reports/generate", { findingId: f._id });
      toast("AI Report created successfully. Accessing editor terminal.");
      navigate(`/ai-reports?id=${res.data._id}`);
    } catch (err) {
      console.error(err);
      toast("Failed to compile AI Report draft.", "error");
    } finally {
      setAiLoading(false);
    }
  };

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* COLUMN 1: FINDINGS MASTER */}
      <div className="col-span-1 space-y-4">
        <Card title="Findings" action={
          <Button size="sm" onClick={handleOpenAdd} className="font-mono text-xs uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5 mr-1" /> Log Finding
          </Button>
        }>
          <div className="space-y-3 mb-4">
            <Input
              placeholder="Search findings/endpoints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="search"
            />
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                options={[
                  { value: "", label: "ALL SEVERITIES" },
                  { value: "Critical", label: "CRITICAL" },
                  { value: "High", label: "HIGH" },
                  { value: "Medium", label: "MEDIUM" },
                  { value: "Low", label: "LOW" },
                  { value: "Informational", label: "INFORMATIONAL" },
                ]}
                id="severityFilter"
              />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: "", label: "ALL STATUSES" },
                  { value: "Draft", label: "DRAFT" },
                  { value: "Open", label: "OPEN" },
                  { value: "Reported", label: "REPORTED" },
                  { value: "Resolved", label: "RESOLVED" },
                  { value: "Closed", label: "CLOSED" },
                ]}
                id="statusFilter"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {loading && findings.length === 0 ? (
              <LoadingState />
            ) : findings.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-6">No matching findings registered.</p>
            ) : (
              findings.map((f) => (
                <div
                  key={f._id}
                  onClick={() => handleSelectFinding(f)}
                  className={`p-3.5 rounded border transition-all cursor-pointer text-left space-y-1.5 ${
                    selectedFinding?._id === f._id
                      ? "bg-slate-900 border-blue-500 shadow-lg"
                      : "bg-slate-950 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-200 tracking-wider truncate uppercase">{f.title}</h4>
                    <span className="shrink-0">{getSeverityBadge(f.severity)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase">
                    <span>{f.targetId?.domain || "Direct Asset"}</span>
                    <span>{getStatusBadge(f.status)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* COLUMN 2 & 3: DETAIL */}
      <div className="col-span-1 lg:col-span-2">
        {selectedFinding ? (
          <div className="space-y-6">
            <Card
              title={selectedFinding.title}
              subtitle={`Telemetry asset: ${selectedFinding.targetId?.domain || "Direct"}`}
              action={
                <div className="flex gap-2">
                  <Button variant="accent" size="sm" onClick={() => handleGenerateAIReport(selectedFinding)} loading={aiLoading} className="font-mono text-xs uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 mr-1" /> Generate AI Report
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedFinding)}>
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(selectedFinding._id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Purge
                  </Button>
                </div>
              }
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-950/40 rounded border border-slate-900 font-mono text-xs mb-6">
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Clearance level</span>
                  <span>{getSeverityBadge(selectedFinding.severity)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Tracking Status</span>
                  <span>{getStatusBadge(selectedFinding.status)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Affiliated Program</span>
                  <span className="text-slate-200 font-bold uppercase truncate block text-left">{selectedFinding.programId?.name || "Direct Node"}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Target Domain</span>
                  <span className="text-slate-200 font-bold uppercase truncate block text-left">{selectedFinding.targetId?.domain || "Direct Asset"}</span>
                </div>
              </div>

              <div className="space-y-5 text-left font-sans text-xs">
                {selectedFinding.affectedEndpoint && (
                  <div className="font-mono">
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px]">Affected Endpoint</span>
                    <span className="text-slate-300 font-bold">{selectedFinding.affectedEndpoint}</span>
                  </div>
                )}

                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Vulnerability Description</span>
                  <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded border border-slate-900/60 whitespace-pre-wrap">{selectedFinding.description}</p>
                </div>

                {selectedFinding.impact && (
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Severity & Technical Impact</span>
                    <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded border border-slate-900/60 whitespace-pre-wrap">{selectedFinding.impact}</p>
                  </div>
                )}

                {selectedFinding.evidence && (
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Technical Evidence / Proof-of-concept payload</span>
                    <pre className="bg-slate-950 p-3.5 rounded border border-slate-900 text-slate-300 font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap text-left">
                      {selectedFinding.evidence}
                    </pre>
                  </div>
                )}

                {selectedFinding.reproductionSteps && (
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Detailed steps to reproduce</span>
                    <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded border border-slate-900/60 whitespace-pre-wrap font-mono text-[11px]">{selectedFinding.reproductionSteps}</p>
                  </div>
                )}

                {selectedFinding.remediation && (
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Remediation / Mitigation</span>
                    <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded border border-slate-900/60 whitespace-pre-wrap">{selectedFinding.remediation}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
            <Bug className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <h4 className="text-sm font-bold text-slate-300">Select a Finding coordinate</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Select an identified vulnerability finding from the left list to review proof-of-concepts, reproduction steps, or trigger secure AI report generation.
            </p>
          </Card>
        )}
      </div>

      {/* MODAL: ADD FINDING */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Log Vulnerability Finding" size="lg">
        <form onSubmit={handleAddFinding} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Parent Program Node"
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              options={programs.map(p => ({ value: p._id, label: p.name.toUpperCase() }))}
              id="programId"
            />
            <Select
              label="Parent Target Asset"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              options={targets.map(t => ({ value: t._id, label: t.domain.toUpperCase() }))}
              id="targetId"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input label="Finding Title" placeholder="e.g. CSRF token bypass in update profile" value={title} onChange={(e) => setTitle(e.target.value)} required id="title" />
            </div>
            <Select
              label="Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              options={[
                { value: "Informational", label: "Informational" },
                { value: "Low", label: "Low" },
                { value: "Medium", label: "Medium" },
                { value: "High", label: "High" },
                { value: "Critical", label: "Critical" },
              ]}
              id="severity"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input label="Affected Endpoint" placeholder="e.g. /v1/user/update" value={affectedEndpoint} onChange={(e) => setAffectedEndpoint(e.target.value)} id="affectedEndpoint" />
            </div>
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Draft", label: "Draft" },
                { value: "Open", label: "Open" },
                { value: "Reported", label: "Reported" },
                { value: "Resolved", label: "Resolved" },
                { value: "Closed", label: "Closed" },
              ]}
              id="status"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Vulnerability Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-700 h-24 focus:outline-none transition-all text-left"
              placeholder="Supply a detailed description of the security issue..."
              required
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Severity & Technical Impact</label>
            <textarea
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-700 h-20 focus:outline-none transition-all text-left"
              placeholder="What could an attacker do with this?"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Technical Evidence / Payload</label>
            <textarea
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-24 focus:outline-none transition-all text-left"
              placeholder="Paste curl commands, JSON requests, or proof payload..."
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Detailed steps to reproduce</label>
            <textarea
              value={reproductionSteps}
              onChange={(e) => setReproductionSteps(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-24 focus:outline-none transition-all text-left"
              placeholder="1. Navigate to...&#10;2. Submit the payload..."
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Remediation / Mitigation</label>
            <textarea
              value={remediation}
              onChange={(e) => setRemediation(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-700 h-20 focus:outline-none transition-all text-left"
              placeholder="Implement csrf tokens..."
            />
          </div>

          <Button type="submit" className="w-full font-bold uppercase tracking-wider text-xs py-2.5">
            Log Vulnerability Finding
          </Button>
        </form>
      </Modal>

      {/* MODAL: EDIT FINDING */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Finding coordinates" size="lg">
        <form onSubmit={handleEditFinding} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Parent Program Node"
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              options={programs.map(p => ({ value: p._id, label: p.name.toUpperCase() }))}
              id="programId"
            />
            <Select
              label="Parent Target Asset"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              options={targets.map(t => ({ value: t._id, label: t.domain.toUpperCase() }))}
              id="targetId"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input label="Finding Title" value={title} onChange={(e) => setTitle(e.target.value)} required id="title" />
            </div>
            <Select
              label="Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              options={[
                { value: "Informational", label: "Informational" },
                { value: "Low", label: "Low" },
                { value: "Medium", label: "Medium" },
                { value: "High", label: "High" },
                { value: "Critical", label: "Critical" },
              ]}
              id="severity"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input label="Affected Endpoint" value={affectedEndpoint} onChange={(e) => setAffectedEndpoint(e.target.value)} id="affectedEndpoint" />
            </div>
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Draft", label: "Draft" },
                { value: "Open", label: "Open" },
                { value: "Reported", label: "Reported" },
                { value: "Resolved", label: "Resolved" },
                { value: "Closed", label: "Closed" },
              ]}
              id="status"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Vulnerability Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 h-24 focus:outline-none transition-all text-left"
              required
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Severity & Technical Impact</label>
            <textarea
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 h-20 focus:outline-none transition-all text-left"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Technical Evidence / Payload</label>
            <textarea
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 font-mono h-24 focus:outline-none transition-all text-left"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Detailed steps to reproduce</label>
            <textarea
              value={reproductionSteps}
              onChange={(e) => setReproductionSteps(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 font-mono h-24 focus:outline-none transition-all text-left"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Remediation / Mitigation</label>
            <textarea
              value={remediation}
              onChange={(e) => setRemediation(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-xs text-slate-100 h-20 focus:outline-none transition-all text-left"
            />
          </div>

          <Button type="submit" className="w-full font-bold uppercase tracking-wider text-xs py-2.5">
            Commit Coordinates
          </Button>
        </form>
      </Modal>

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteFinding}
        title="Purge Finding Coordinate"
        message="DANGER WARNING: Are you certain you want to purge this finding coordinate from history? This action is permanent."
      />
    </div>
  );
};
