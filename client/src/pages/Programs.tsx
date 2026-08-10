import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Edit2, Trash2, Globe, ExternalLink } from "lucide-react";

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* COLUMN 1: Programs List */}
      <div className="col-span-1 space-y-4">
        <Card title="Program Workspace" action={
          <Button size="sm" onClick={handleOpenAdd} className="font-mono text-xs uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5 mr-1" /> Deploy
          </Button>
        }>
          <div className="space-y-3 mb-4">
            <Input
              placeholder="Search target programs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="search"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "", label: "ALL STATUSES" },
                { value: "Active", label: "ACTIVE" },
                { value: "Paused", label: "PAUSED" },
                { value: "Archived", label: "ARCHIVED" },
              ]}
              id="statusFilter"
            />
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {loading && programs.length === 0 ? (
              <LoadingState />
            ) : programs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-6">No matching programs deployed.</p>
            ) : (
              programs.map((prog) => (
                <div
                  key={prog._id}
                  onClick={() => handleSelectProgram(prog)}
                  className={`p-3.5 rounded border transition-all cursor-pointer text-left space-y-1 ${
                    selectedProgram?._id === prog._id
                      ? "bg-slate-900 border-blue-500 shadow-lg"
                      : "bg-slate-950 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider leading-snug">{prog.name}</h4>
                    <div className="flex gap-1 shrink-0">{getPriorityBadge(prog.priority)}</div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono uppercase">
                    <span>{prog.company}</span>
                    <span>{prog.platform}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* COLUMN 2 & 3: Master Program Detail View */}
      <div className="col-span-1 lg:col-span-2">
        {selectedProgram ? (
          <div className="space-y-6">
            <Card
              title={selectedProgram.name}
              subtitle={`Operator deployment profile: ${selectedProgram.company}`}
              action={
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedProgram)}>
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(selectedProgram._id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Decom
                  </Button>
                </div>
              }
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-950/40 rounded border border-slate-900 font-mono text-xs mb-6">
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Platform Node</span>
                  <span className="text-slate-200 font-bold uppercase">{selectedProgram.platform}</span>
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
                  <span className="text-blue-400 font-bold">{selectedProgram.rewardRange || "N/A"}</span>
                </div>
              </div>

              {selectedProgram.URL && (
                <div className="mb-4 text-xs font-mono">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">Target Coordinates</span>
                  <a
                    href={selectedProgram.URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-500 hover:underline inline-flex items-center gap-1.5"
                  >
                    {selectedProgram.URL} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="mb-6 space-y-1">
                <span className="text-slate-500 block uppercase tracking-wider text-[9px]">Testing scope configurations</span>
                <pre className="bg-slate-950 p-3 rounded text-xs border border-slate-900 overflow-x-auto text-slate-300 font-mono leading-relaxed max-h-40 whitespace-pre-wrap text-left">
                  {selectedProgram.scope || "No scope coordinates cataloged."}
                </pre>
              </div>

              {selectedProgram.notes && (
                <div className="space-y-1 text-left">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px]">Administrative Directives</span>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedProgram.notes}</p>
                </div>
              )}
            </Card>

            <Card title="Program Targets Telemetry" subtitle="Registered assets under scope">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500">
                      <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Target domain</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Type</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Scope</th>
                      <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {targets.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500">
                          No targets defined for this program node. Navigate to Targets to add one.
                        </td>
                      </tr>
                    ) : (
                      targets.map((t) => (
                        <tr key={t._id} className="border-b border-slate-900/50 hover:bg-slate-900/30">
                          <td className="py-2.5 px-3 text-slate-200 font-bold">{t.domain}</td>
                          <td className="py-2.5 px-3 uppercase text-[10px] text-slate-400">{t.type}</td>
                          <td className="py-2.5 px-3">
                            <span className={t.scope === "In-Scope" ? "text-emerald-500" : "text-red-500"}>
                              {t.scope}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="text-[10px] bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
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
            <Globe className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <h4 className="text-sm font-bold text-slate-300">Select a Program Profile</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Select a deployed telemetry program from the workspace side panel to fetch scopes, assets, findings, and reports.
            </p>
          </Card>
        )}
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

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Scope configs (Comma Separated)</label>
            <textarea
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all h-20"
              placeholder="*.acme.com, api.acme.com, staging.acme.com"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Administrative Directives</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all h-20"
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

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Scope configs</label>
            <textarea
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none transition-all h-20"
            />
          </div>

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Administrative Directives</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none transition-all h-20"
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
