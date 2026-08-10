import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Card, Button, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, ShieldAlert, Sparkles } from "lucide-react";

interface Program {
  _id: string;
  name: string;
  company: string;
}

interface Target {
  _id: string;
  domain: string;
  type: string;
  programId: string | any;
}

interface Finding {
  _id: string;
  title: string;
  targetId?: {
    _id: string;
    domain: string;
    type: string;
  } | any;
  programId?: {
    _id: string;
    name: string;
    company: string;
  } | any;
  severity: "Critical" | "High" | "Medium" | "Low" | "Informational";
  status: "Draft" | "Open" | "Reported" | "Resolved" | "Closed";
  description: string;
  impact?: string;
  evidence?: string;
  affectedEndpoint?: string;
  reproductionSteps?: string;
  remediation?: string;
  createdAt: string;
}

export const Findings: React.FC = () => {
  const { toast } = useToast();

  const [findings, setFindings] = useState<Finding[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);

  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter/Search states
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [findingDeleteId, setFindingDeleteId] = useState("");

  // Generating Report indicator
  const [generatingReport, setGeneratingReport] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [severity, setSeverity] = useState<Finding["severity"]>("Medium");
  const [status, setStatus] = useState<Finding["status"]>("Open");
  const [description, setDescription] = useState("");
  const [impact, setImpact] = useState("");
  const [evidence, setEvidence] = useState("");
  const [affectedEndpoint, setAffectedEndpoint] = useState("");
  const [reproductionSteps, setReproductionSteps] = useState("");
  const [remediation, setRemediation] = useState("");

  // Filter targets by selected program
  const filteredTargets = targets.filter(t => {
    const pId = typeof t.programId === "object" ? t.programId?._id : t.programId;
    return pId === selectedProgramId;
  });

  const fetchDependencies = async () => {
    try {
      const [programsRes, targetsRes] = await Promise.all([
        api.get("/programs"),
        api.get("/targets")
      ]);
      setPrograms(programsRes.data);
      setTargets(targetsRes.data);
    } catch (err) {
      console.error("Failed to fetch findings dependencies:", err);
    }
  };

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

  useEffect(() => {
    fetchDependencies();
    fetchFindings();
  }, [search, severityFilter, statusFilter]);

  const handleOpenAdd = () => {
    setTitle("");
    setSelectedProgramId(programs[0]?._id || "");
    setSelectedTargetId("");
    setSeverity("Medium");
    setStatus("Open");
    setDescription("");
    setImpact("");
    setEvidence("");
    setAffectedEndpoint("");
    setReproductionSteps("");
    setRemediation("");
    setIsAddOpen(true);
  };

  // Keep target updated when program changes
  useEffect(() => {
    if (isAddOpen || isEditOpen) {
      const available = targets.filter(t => {
        const pId = typeof t.programId === "object" ? t.programId?._id : t.programId;
        return pId === selectedProgramId;
      });
      if (available.length > 0) {
        // If current selectedTargetId is not in the filtered targets, reset it
        const currentValid = available.some(t => t._id === selectedTargetId);
        if (!currentValid) {
          setSelectedTargetId(available[0]._id);
        }
      } else {
        setSelectedTargetId("");
      }
    }
  }, [selectedProgramId, isAddOpen, isEditOpen, targets]);

  const handleAddFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramId) {
      toast("Please select a bug bounty program.", "error");
      return;
    }
    if (!selectedTargetId) {
      toast("Please register or select an active target coordinate first.", "error");
      return;
    }

    try {
      await api.post("/findings", {
        title,
        programId: selectedProgramId,
        targetId: selectedTargetId,
        severity,
        status,
        description,
        impact,
        evidence,
        affectedEndpoint,
        reproductionSteps,
        remediation,
      });
      fetchFindings();
      setIsAddOpen(false);
      toast(`Vulnerability finding "${title}" registered successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to create finding.", "error");
    }
  };

  const handleOpenEdit = (f: Finding) => {
    setSelectedFinding(f);
    setTitle(f.title);

    const pId = f.programId?._id || f.programId || "";
    const tId = f.targetId?._id || f.targetId || "";

    setSelectedProgramId(pId);
    setSelectedTargetId(tId);

    setSeverity(f.severity);
    setStatus(f.status);
    setDescription(f.description);
    setImpact(f.impact || "");
    setEvidence(f.evidence || "");
    setAffectedEndpoint(f.affectedEndpoint || "");
    setReproductionSteps(f.reproductionSteps || "");
    setRemediation(f.remediation || "");
    setIsEditOpen(true);
  };

  const handleEditFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFinding) return;
    if (!selectedProgramId || !selectedTargetId) {
      toast("Please select valid Program and Target nodes.", "error");
      return;
    }

    try {
      const { data } = await api.put(`/findings/${selectedFinding._id}`, {
        title,
        programId: selectedProgramId,
        targetId: selectedTargetId,
        severity,
        status,
        description,
        impact,
        evidence,
        affectedEndpoint,
        reproductionSteps,
        remediation,
      });
      fetchFindings();
      setSelectedFinding(data);
      setIsEditOpen(false);
      toast(`Finding "${title}" updated successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to edit finding.", "error");
    }
  };

  const handleOpenDelete = (id: string) => {
    setFindingDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteFinding = async () => {
    try {
      await api.delete(`/findings/${findingDeleteId}`);
      setFindings(findings.filter((f) => f._id !== findingDeleteId));
      if (selectedFinding?._id === findingDeleteId) {
        setSelectedFinding(null);
      }
      setIsDeleteOpen(false);
      toast("Vulnerability coordinate record wiped successfully.");
    } catch (err) {
      toast("Failed to delete finding record.", "error");
    }
  };

  // Triggers report build
  const handleGenerateAIReport = async (f: Finding) => {
    try {
      setGeneratingReport(true);
      toast("Querying backend report builder... Please hold.");
      await api.post("/reports/generate", { findingId: f._id });
      toast("AI Report draft built! Opening Reports Hub.");
      window.location.hash = "#/ai-reports";
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to construct AI report draft.", "error");
    } finally {
      setGeneratingReport(false);
    }
  };

  const getSeverityBadge = (sev: Finding["severity"]) => {
    switch (sev) {
      case "Critical":
        return <Badge content="CRITICAL" variant="error" />;
      case "High":
        return <Badge content="HIGH" variant="warning" />;
      case "Medium":
        return <Badge content="MEDIUM" variant="info" />;
      case "Low":
        return <Badge content="LOW" variant="success" />;
      default:
        return <Badge content="INFORMATIONAL" variant="neutral" />;
    }
  };

  const getStatusBadge = (st: Finding["status"]) => {
    switch (st) {
      case "Draft":
        return <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded uppercase">DRAFT</span>;
      case "Open":
        return <span className="text-[10px] bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 font-mono px-2 py-0.5 rounded uppercase">OPEN</span>;
      case "Reported":
        return <span className="text-[10px] bg-purple-950/40 border border-purple-800/40 text-purple-400 font-mono px-2 py-0.5 rounded uppercase">REPORTED</span>;
      case "Resolved":
        return <span className="text-[10px] bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-mono px-2 py-0.5 rounded uppercase">RESOLVED</span>;
      default:
        return <span className="text-[10px] bg-slate-900/60 border border-slate-950 text-slate-600 font-mono px-2 py-0.5 rounded uppercase">CLOSED</span>;
    }
  };

  // Severity metrics calculation from loaded list
  const getSevCount = (sev: Finding["severity"]) => findings.filter(f => f.severity === sev).length;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 text-left">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono">
            Vulnerability Findings
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
            “Catalog and register verified security defects.”
          </p>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="mt-3 md:mt-0 font-mono text-[10px] tracking-widest uppercase">
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Finding
        </Button>
      </div>

      {/* SEVERITY BREAKDOWN SHIELDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        <div className="bg-red-950/10 border border-red-500/20 rounded-xl p-3 shadow-cyber">
          <span className="text-[9px] text-red-400 font-mono uppercase font-bold tracking-widest block">Critical</span>
          <span className="text-xl font-mono font-extrabold text-red-500 block mt-1.5">{getSevCount("Critical")}</span>
        </div>
        <div className="bg-orange-950/10 border border-orange-500/20 rounded-xl p-3 shadow-cyber">
          <span className="text-[9px] text-orange-400 font-mono uppercase font-bold tracking-widest block">High</span>
          <span className="text-xl font-mono font-extrabold text-orange-500 block mt-1.5">{getSevCount("High")}</span>
        </div>
        <div className="bg-yellow-950/10 border border-yellow-500/10 rounded-xl p-3 shadow-cyber">
          <span className="text-[9px] text-yellow-400 font-mono uppercase font-bold tracking-widest block">Medium</span>
          <span className="text-xl font-mono font-extrabold text-yellow-500 block mt-1.5">{getSevCount("Medium")}</span>
        </div>
        <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-xl p-3 shadow-cyber">
          <span className="text-[9px] text-emerald-400 font-mono uppercase font-bold tracking-widest block">Low</span>
          <span className="text-xl font-mono font-extrabold text-emerald-500 block mt-1.5">{getSevCount("Low")}</span>
        </div>
        <div className="bg-slate-950/20 border border-slate-800 rounded-xl p-3 shadow-cyber">
          <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-widest block">Informational</span>
          <span className="text-xl font-mono font-extrabold text-slate-400 block mt-1.5">{getSevCount("Informational")}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMN 1: MASTER LIST */}
        <div className="col-span-1 space-y-4">
          <Card title="Audit Findings Ledger">
            <div className="space-y-3 mb-4.5">
              <Input
                placeholder="Search vulnerabilities..."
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
                    { value: "", label: "ALL STATUS" },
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

            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {loading && findings.length === 0 ? (
                <LoadingState />
              ) : findings.length === 0 ? (
                <p className="text-xs text-slate-500 font-mono text-center py-6">No matching findings registered.</p>
              ) : (
                findings.map((f) => (
                  <div
                    key={f._id}
                    onClick={() => setSelectedFinding(f)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left space-y-2 relative group overflow-hidden ${
                      selectedFinding?._id === f._id
                        ? "bg-[#0b1329]/80 border-cyan-500/40 shadow-cyber"
                        : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-200 tracking-wider uppercase line-clamp-1">{f.title}</h4>
                      <div className="shrink-0">{getSeverityBadge(f.severity)}</div>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase">
                      <span className="truncate max-w-[120px]">{f.targetId?.domain || "Direct Coordinate"}</span>
                      <span>{getStatusBadge(f.status)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* COLUMN 2 & 3: DETAILS */}
        <div className="col-span-1 lg:col-span-2">
          {selectedFinding ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              <Card
                title={selectedFinding.title}
                subtitle={`Program Target: ${selectedFinding.programId?.name || "Global Program"} / ${selectedFinding.targetId?.domain || "Direct Asset"}`}
                action={
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedFinding)}>
                      Modify
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(selectedFinding._id)} className="text-red-400 hover:text-red-300">
                      Wipe
                    </Button>
                  </div>
                }
              >
                {/* AI REPORT COMPILATION BUTTON */}
                <div className="mb-6 p-4 bg-gradient-to-r from-cyan-950/30 to-slate-950 border border-cyan-500/20 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono">ReconHub AI Report Engine</span>
                    </div>
                    <p className="text-[10px] text-slate-400 max-w-md uppercase font-mono">
                      Compile raw coordinates, endpoints, and reproduction vectors into a professional draft submission suitable for bounty programs.
                    </p>
                  </div>
                  <Button
                    onClick={() => handleGenerateAIReport(selectedFinding)}
                    disabled={generatingReport}
                    size="sm"
                    className="font-mono text-[9px] tracking-widest uppercase bg-cyan-500 text-slate-950 font-bold"
                  >
                    {generatingReport ? "Compiling..." : "Generate AI Report"}
                  </Button>
                </div>

                {/* FIELDS TELEMETRY Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-900 font-mono text-xs mb-6 text-left">
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Defect Severity</span>
                    <div>{getSeverityBadge(selectedFinding.severity)}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Ticket Status</span>
                    <div>{getStatusBadge(selectedFinding.status)}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Asset Coordinates</span>
                    <span className="text-slate-200 font-bold block truncate text-left">{selectedFinding.targetId?.domain || "Direct Coordinate"}</span>
                  </div>
                </div>

                {/* MAIN RICH INFO PANELS */}
                <div className="space-y-5 text-left font-sans text-xs">
                  {selectedFinding.affectedEndpoint && (
                    <div className="space-y-1">
                      <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Affected Endpoint / Asset Vector</span>
                      <code className="block bg-[#030611] border border-slate-900 p-2.5 rounded-lg text-rose-400 font-mono">
                        {selectedFinding.affectedEndpoint}
                      </code>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Vulnerability Description</span>
                    <p className="text-slate-300 leading-relaxed whitespace-pre-line">{selectedFinding.description}</p>
                  </div>

                  {selectedFinding.impact && (
                    <div className="space-y-1">
                      <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Asset Risk Impact</span>
                      <p className="text-slate-300 leading-relaxed whitespace-pre-line">{selectedFinding.impact}</p>
                    </div>
                  )}

                  {selectedFinding.reproductionSteps && (
                    <div className="space-y-1">
                      <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Reproduction Vector Steps</span>
                      <pre className="bg-[#030611] border border-slate-900 p-3 rounded-xl text-[11px] font-mono text-slate-300 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                        {selectedFinding.reproductionSteps}
                      </pre>
                    </div>
                  )}

                  {selectedFinding.evidence && (
                    <div className="space-y-1">
                      <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Proof of Concept Evidence</span>
                      <pre className="bg-[#030611] border border-slate-900 p-3 rounded-xl text-[11px] font-mono text-slate-300 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                        {selectedFinding.evidence}
                      </pre>
                    </div>
                  )}

                  {selectedFinding.remediation && (
                    <div className="space-y-1">
                      <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Recommended Remediation</span>
                      <p className="text-emerald-400 font-mono leading-relaxed whitespace-pre-line">{selectedFinding.remediation}</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
              <ShieldAlert className="w-10 h-10 text-slate-800 mb-3 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select an Audit Finding</h4>
              <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-normal uppercase">
                Select an active ticket from the ledger index on the left to audit coordinates, vulnerability vectors, evidence blocks, and compile AI report submissions.
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* MODAL: ADD FINDING */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register Audit Finding" size="lg">
        <form onSubmit={handleAddFinding} className="space-y-4 text-left">
          <div className="space-y-4">
            <Input label="Finding Title" placeholder="e.g. Broken Object Level Authorization" value={title} onChange={(e) => setTitle(e.target.value)} required id="title" />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Target Program"
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                options={programs.map(p => ({ value: p._id, label: `${p.company} - ${p.name}` }))}
                id="programId"
                required
              />
              <Select
                label="Scope Target Asset"
                value={selectedTargetId}
                onChange={(e) => setSelectedTargetId(e.target.value)}
                options={filteredTargets.map(t => ({ value: t._id, label: `${t.domain} (${t.type})` }))}
                id="targetId"
                required
                disabled={filteredTargets.length === 0}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Defect Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              options={[
                { value: "Critical", label: "Critical" },
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
                { value: "Informational", label: "Informational" },
              ]}
              id="severity"
            />
            <Select
              label="Ticket Status"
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
            <Input label="Affected Endpoint" placeholder="e.g. /api/v1/users/:id" value={affectedEndpoint} onChange={(e) => setAffectedEndpoint(e.target.value)} id="affectedEndpoint" />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Vulnerability Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-24 focus:outline-none transition-all leading-normal"
              placeholder="What vulnerability exists?"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Business Impact Risk</label>
              <textarea
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
                placeholder="What is the potential impact of exploitation?"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Reproduction Vector Steps</label>
              <textarea
                value={reproductionSteps}
                onChange={(e) => setReproductionSteps(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
                placeholder="1. Login to endpoint..."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Proof of Concept Evidence</label>
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
                placeholder="Supply raw payloads or curl requests here..."
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Remediation Guidelines</label>
              <textarea
                value={remediation}
                onChange={(e) => setRemediation(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
                placeholder="Specify secure fixing advice..."
              />
            </div>
          </div>

          <Button type="submit" className="w-full font-bold uppercase tracking-wider text-xs py-2.5">
            Commit Finding ticket
          </Button>
        </form>
      </Modal>

      {/* MODAL: EDIT FINDING */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Audit Finding ticket" size="lg">
        <form onSubmit={handleEditFinding} className="space-y-4 text-left">
          <div className="space-y-4">
            <Input label="Finding Title" value={title} onChange={(e) => setTitle(e.target.value)} required id="title" />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Target Program"
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                options={programs.map(p => ({ value: p._id, label: `${p.company} - ${p.name}` }))}
                id="programId"
                required
              />
              <Select
                label="Scope Target Asset"
                value={selectedTargetId}
                onChange={(e) => setSelectedTargetId(e.target.value)}
                options={filteredTargets.map(t => ({ value: t._id, label: `${t.domain} (${t.type})` }))}
                id="targetId"
                required
                disabled={filteredTargets.length === 0}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Defect Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              options={[
                { value: "Critical", label: "Critical" },
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
                { value: "Informational", label: "Informational" },
              ]}
              id="severity"
            />
            <Select
              label="Ticket Status"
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
            <Input label="Affected Endpoint" value={affectedEndpoint} onChange={(e) => setAffectedEndpoint(e.target.value)} id="affectedEndpoint" />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Vulnerability Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-24 focus:outline-none transition-all leading-normal"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Business Impact Risk</label>
              <textarea
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Reproduction Vector Steps</label>
              <textarea
                value={reproductionSteps}
                onChange={(e) => setReproductionSteps(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Proof of Concept Evidence</label>
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Remediation Guidelines</label>
              <textarea
                value={remediation}
                onChange={(e) => setRemediation(e.target.value)}
                className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
              />
            </div>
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
        title="Wipe Audit Finding record"
        message="DANGER WARNING: This action cannot be reversed. Deleting this ticket coordinates profile will permanently purge all compiled notes and findings records from the database."
      />
    </div>
  );
};
