import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Globe, ExternalLink } from "lucide-react";

interface Program {
  _id: string;
  name: string;
  company: string;
  platform: string;
  URL?: string;
  scope?: string;
  status: "Active" | "Paused" | "Archived";
  priority: "Low" | "Medium" | "High" | "Critical";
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

export const Programs: React.FC = () => {
  const { toast } = useToast();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetProgramId, setTargetProgramId] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [platform, setPlatform] = useState("");
  const [url, setUrl] = useState("");
  const [scope, setScope] = useState("");
  const [status, setStatus] = useState<"Active" | "Paused" | "Archived">("Active");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [rewardRange, setRewardRange] = useState("");
  const [notes, setNotes] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);

      const res = await api.get(`/programs?${params.toString()}`);
      setPrograms(res.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgramTargets = async (progId: string) => {
    try {
      const res = await api.get(`/targets?programId=${progId}`);
      setTargets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, [search, statusFilter]);

  const handleOpenAdd = () => {
    setName("");
    setCompany("");
    setPlatform("HackerOne");
    setUrl("");
    setScope("");
    setStatus("Active");
    setPriority("Medium");
    setRewardRange("");
    setNotes("");
    setIsAddOpen(true);
  };

  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/programs", {
        name,
        company,
        platform,
        URL: url,
        scope,
        status,
        priority,
        rewardRange,
        notes,
      });
      setPrograms([res.data, ...programs]);
      setIsAddOpen(false);
      toast(`Program "${name}" deployed successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to create program.", "error");
    }
  };

  const handleOpenEdit = (prog: Program) => {
    setSelectedProgram(prog);
    setName(prog.name);
    setCompany(prog.company);
    setPlatform(prog.platform);
    setUrl(prog.URL || "");
    setScope(prog.scope || "");
    setStatus(prog.status);
    setPriority(prog.priority);
    setRewardRange(prog.rewardRange || "");
    setNotes(prog.notes || "");
    setIsEditOpen(true);
  };

  const handleEditProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgram) return;

    try {
      const res = await api.put(`/programs/${selectedProgram._id}`, {
        name,
        company,
        platform,
        URL: url,
        scope,
        status,
        priority,
        rewardRange,
        notes,
      });
      setPrograms(programs.map(p => p._id === selectedProgram._id ? res.data : p));
      setSelectedProgram(res.data);
      setIsEditOpen(false);
      toast(`Program "${name}" updated successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to update program.", "error");
    }
  };

  const handleOpenDelete = (id: string) => {
    setTargetProgramId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteProgram = async () => {
    try {
      await api.delete(`/programs/${targetProgramId}`);
      setPrograms(programs.filter(p => p._id !== targetProgramId));
      if (selectedProgram?._id === targetProgramId) {
        setSelectedProgram(null);
      }
      setIsDeleteOpen(false);
      toast("Program decommissioned successfully.");
    } catch (err: any) {
      toast("Failed to decommission program.", "error");
    }
  };

  const handleSelectProgram = (prog: Program) => {
    setSelectedProgram(prog);
    fetchProgramTargets(prog._id);
  };

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case "Critical": return <Badge content="Critical" variant="critical" />;
      case "High": return <Badge content="High" variant="error" />;
      case "Medium": return <Badge content="Medium" variant="warning" />;
      default: return <Badge content="Low" variant="neutral" />;
    }
  };

  const getStatusBadge = (stat: string) => {
    switch (stat) {
      case "Active": return <Badge content="Active" variant="success" />;
      case "Paused": return <Badge content="Paused" variant="warning" />;
      default: return <Badge content="Archived" variant="neutral" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 text-left">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono">
            Program Tracker
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
            “Keep every bounty program organized in one place.”
          </p>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="mt-3 md:mt-0 font-mono text-[10px] tracking-widest uppercase">
          <Plus className="w-3.5 h-3.5 mr-1" /> New Program
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMN 1: Programs List */}
        <div className="col-span-1 space-y-4">
          <Card title="Program Node Catalog">
            <div className="space-y-3 mb-4.5">
              <Input
                placeholder="Search target programs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="search"
              />
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {["", "Active", "Paused", "Archived"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-md text-[9px] font-mono uppercase tracking-widest font-bold border transition-all cursor-pointer ${
                      statusFilter === st
                        ? "bg-[#0b1329] border-cyan-500/30 text-cyan-400"
                        : "bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {st === "" ? "ALL" : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              {loading && programs.length === 0 ? (
                <LoadingState />
              ) : programs.length === 0 ? (
                <p className="text-xs text-slate-600 font-mono text-center py-6">No matching program nodes registered.</p>
              ) : (
                programs.map((prog) => (
                  <div
                    key={prog._id}
                    onClick={() => handleSelectProgram(prog)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer text-left space-y-2 relative group overflow-hidden ${
                      selectedProgram?._id === prog._id
                        ? "bg-[#0b1329]/80 border-cyan-500/40 shadow-cyber"
                        : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest leading-snug">{prog.name}</h4>
                      <div className="flex gap-1 shrink-0">{getPriorityBadge(prog.priority)}</div>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase">
                      <span>{prog.company}</span>
                      <span>{prog.platform}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* COLUMN 2 & 3: Program details */}
        <div className="col-span-1 lg:col-span-2">
          {selectedProgram ? (
            <div className="space-y-6">
              <Card
                title={selectedProgram.name}
                subtitle={`Operator deployment profile: ${selectedProgram.company}`}
                action={
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedProgram)}>
                      Edit Coordinates
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleOpenDelete(selectedProgram._id)}>
                      Decom Node
                    </Button>
                  </div>
                }
              >
                {/* DETAILS SUMMARY GRID */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-900 font-mono text-xs mb-6">
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Platform Node</span>
                    <span className="text-cyan-400 font-bold uppercase">{selectedProgram.platform}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Status Flag</span>
                    <span>{getStatusBadge(selectedProgram.status)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Clearance</span>
                    <span>{getPriorityBadge(selectedProgram.priority)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Bounty Rewards</span>
                    <span className="text-emerald-400 font-bold">{selectedProgram.rewardRange || "N/A"}</span>
                  </div>
                </div>

                {selectedProgram.URL && (
                  <div className="mb-4.5 text-xs font-mono text-left">
                    <span className="text-slate-500 block uppercase tracking-widest text-[9px] mb-1">Target Coordinates URL</span>
                    <a
                      href={selectedProgram.URL}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 hover:underline inline-flex items-center gap-1.5"
                    >
                      {selectedProgram.URL} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* LARGE PREMIUM SCOPE VISUALIZATION PANEL */}
                <div className="mb-6 space-y-2 text-left">
                  <span className="text-slate-500 block uppercase tracking-widest text-[9px] font-mono">Scope Matrix Visualization</span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* IN SCOPE CARD */}
                    <div className="bg-[#040810] border border-emerald-950/60 rounded-xl p-4 shadow-[0_0_15px_rgba(16,185,129,0.03)]">
                      <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono tracking-widest flex items-center gap-1.5 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> IN-SCOPE
                      </span>
                      <pre className="text-[11px] text-slate-300 font-mono leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap select-all bg-slate-950/40 p-2.5 rounded border border-slate-900 text-left">
                        {selectedProgram.scope || "*.example.com\napi.example.com"}
                      </pre>
                    </div>

                    {/* OUT OF SCOPE CARD */}
                    <div className="bg-[#040810] border border-red-950/60 rounded-xl p-4 shadow-[0_0_15px_rgba(239,68,68,0.03)]">
                      <span className="text-[10px] text-red-400 font-bold uppercase font-mono tracking-widest flex items-center gap-1.5 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400" /> OUT-OF-SCOPE
                      </span>
                      <pre className="text-[11px] text-slate-300 font-mono leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap select-all bg-slate-950/40 p-2.5 rounded border border-slate-900 text-left">
                        admin.example.com
                      </pre>
                    </div>
                  </div>
                </div>

                {selectedProgram.notes && (
                  <div className="space-y-1 text-left">
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Administrative Directives</span>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedProgram.notes}</p>
                  </div>
                )}
              </Card>

              {/* TARGETS TABLE */}
              <Card title="Program Targets Telemetry" subtitle="Registered assets under scope">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 text-slate-500 text-[10px]">
                        <th className="py-2.5 px-3 uppercase tracking-widest">Target domain</th>
                        <th className="py-2.5 px-3 uppercase tracking-widest">Type</th>
                        <th className="py-2.5 px-3 uppercase tracking-widest">Scope</th>
                        <th className="py-2.5 px-3 uppercase tracking-widest">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {targets.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-500 uppercase text-[10px]">
                            No targets defined for this program node.
                          </td>
                        </tr>
                      ) : (
                        targets.map((t) => (
                          <tr key={t._id} className="border-b border-slate-900/50 hover:bg-[#030611] transition-colors">
                            <td className="py-3 px-3 text-slate-200 font-bold">{t.domain}</td>
                            <td className="py-3 px-3 uppercase text-[10px] text-slate-400">{t.type}</td>
                            <td className="py-3 px-3">
                              <span className={t.scope === "In-Scope" ? "text-emerald-400" : "text-red-400"}>
                                {t.scope}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded border border-slate-900 uppercase">
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
              <Globe className="w-10 h-10 text-slate-800 mb-3 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select a Program Profile</h4>
              <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-normal uppercase">
                Select an deployed telemetry program from the workspace side panel to fetch scopes, assets, findings, and reports.
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* MODAL: ADD PROGRAM */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Deploy Program Target Profile" size="md">
        <form onSubmit={handleAddProgram} className="space-y-4">
          <Input label="Program Profile Name" value={name} onChange={(e) => setName(e.target.value)} required id="name" />
          <Input label="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} required id="company" />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Host Platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              options={[
                { value: "HackerOne", label: "HackerOne" },
                { value: "Bugcrowd", label: "Bugcrowd" },
                { value: "Intigriti", label: "Intigriti" },
                { value: "Private/Direct", label: "Private/Direct" },
              ]}
              id="platform"
            />
            <Select
              label="Clearance Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Active", label: "Active" },
                { value: "Paused", label: "Paused" },
                { value: "Archived", label: "Archived" },
              ]}
              id="status"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority Criticality"
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              options={[
                { value: "Low", label: "Low" },
                { value: "Medium", label: "Medium" },
                { value: "High", label: "High" },
                { value: "Critical", label: "Critical" },
              ]}
              id="priority"
            />
            <Input label="Reward range" placeholder="e.g. $100 - $3000" value={rewardRange} onChange={(e) => setRewardRange(e.target.value)} id="rewardRange" />
          </div>

          <Input label="Scope coordinates URL" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} id="url" />

          <div className="w-full mb-4.5">
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">Scope configs (Comma Separated)</label>
            <textarea
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
              placeholder="*.example.com, api.example.com, staging.example.com"
            />
          </div>

          <div className="w-full mb-4.5">
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">Administrative Directives</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono h-20 focus:outline-none transition-all leading-normal"
              placeholder="Supply internal test directives here..."
            />
          </div>

          <Button type="submit" className="w-full font-bold uppercase tracking-wider text-xs py-2.5">
            Deploy Program Node
          </Button>
        </form>
      </Modal>

      {/* MODAL: EDIT PROGRAM */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Program Coordinates" size="md">
        <form onSubmit={handleEditProgram} className="space-y-4">
          <Input label="Program Profile Name" value={name} onChange={(e) => setName(e.target.value)} required id="name" />
          <Input label="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} required id="company" />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Host Platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              options={[
                { value: "HackerOne", label: "HackerOne" },
                { value: "Bugcrowd", label: "Bugcrowd" },
                { value: "Intigriti", label: "Intigriti" },
                { value: "Private/Direct", label: "Private/Direct" },
              ]}
              id="platform"
            />
            <Select
              label="Clearance Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Active", label: "Active" },
                { value: "Paused", label: "Paused" },
                { value: "Archived", label: "Archived" },
              ]}
              id="status"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority Criticality"
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              options={[
                { value: "Low", label: "Low" },
                { value: "Medium", label: "Medium" },
                { value: "High", label: "High" },
                { value: "Critical", label: "Critical" },
              ]}
              id="priority"
            />
            <Input label="Reward range" value={rewardRange} onChange={(e) => setRewardRange(e.target.value)} id="rewardRange" />
          </div>

          <Input label="Scope coordinates URL" value={url} onChange={(e) => setUrl(e.target.value)} id="url" />

          <div className="w-full mb-4.5">
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">Scope configs</label>
            <textarea
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
            />
          </div>

          <div className="w-full mb-4.5">
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">Administrative Directives</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono h-20 focus:outline-none transition-all leading-normal"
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
        onConfirm={handleDeleteProgram}
        title="Decommission Program node"
        message="DANGER WARNING: Are you certain you want to decommission this program? All associated coordinates, subdomains, IPs, and telemetry records will be purged from memory."
      />
    </div>
  );
};
