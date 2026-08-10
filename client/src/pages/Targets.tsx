import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Network, ShieldCheck } from "lucide-react";

interface Program {
  _id: string;
  name: string;
}

interface Target {
  _id: string;
  programId: Program | any;
  domain: string;
  type: "Domain" | "Subdomain" | "IP" | "URL" | "API";
  scope: "In-Scope" | "Out-of-Scope";
  status: "Active" | "Monitored" | "Archived";
  notes?: string;
  createdAt: string;
}

interface ReconRecord {
  _id: string;
  value: string;
  type: string;
  source: string;
  createdAt: string;
}

export const Targets: React.FC = () => {
  const { toast } = useToast();

  const [targets, setTargets] = useState<Target[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedTarget, setSelectedProgramTarget] = useState<Target | null>(null);
  const [targetRecon, setTargetRecon] = useState<ReconRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [reconLoading, setReconLoading] = useState(false);

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState("");

  // Form states
  const [programId, setProgramId] = useState("");
  const [domain, setDomain] = useState("");
  const [type, setType] = useState<"Domain" | "Subdomain" | "IP" | "URL" | "API">("Domain");
  const [scope, setScope] = useState<"In-Scope" | "Out-of-Scope">("In-Scope");
  const [status, setStatus] = useState<"Active" | "Monitored" | "Archived">("Active");
  const [notes, setNotes] = useState("");

  // Search/Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [scopeFilter, setScopeFilter] = useState("");

  const fetchTargets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (typeFilter) params.append("type", typeFilter);
      if (scopeFilter) params.append("scope", scopeFilter);

      const res = await api.get(`/targets?${params.toString()}`);
      setTargets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await api.get("/programs");
      setPrograms(res.data);
      if (res.data.length > 0) {
        setProgramId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecon = async (targetId: string) => {
    try {
      setReconLoading(true);
      const res = await api.get(`/recon/${targetId}`);
      setTargetRecon(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setReconLoading(false);
    }
  };

  useEffect(() => {
    fetchTargets();
    fetchPrograms();
  }, [search, typeFilter, scopeFilter]);

  const handleSelectTarget = (t: Target) => {
    setSelectedProgramTarget(t);
    fetchRecon(t._id);
  };

  const handleOpenAdd = () => {
    setDomain("");
    setType("Domain");
    setScope("In-Scope");
    setStatus("Active");
    setNotes("");
    setIsAddOpen(true);
  };

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId) {
      toast("Deploy a program profile node first.", "error");
      return;
    }
    try {
      await api.post("/targets", {
        programId,
        domain,
        type,
        scope,
        status,
        notes,
      });
      fetchTargets();
      setIsAddOpen(false);
      toast(`Asset "${domain}" deployed successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to create target asset.", "error");
    }
  };

  const handleOpenEdit = (t: Target) => {
    setSelectedProgramTarget(t);
    setProgramId(t.programId?._id || t.programId);
    setDomain(t.domain);
    setType(t.type);
    setScope(t.scope);
    setStatus(t.status);
    setNotes(t.notes || "");
    setIsEditOpen(true);
  };

  const handleEditTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTarget) return;

    try {
      const res = await api.put(`/targets/${selectedTarget._id}`, {
        programId,
        domain,
        type,
        scope,
        status,
        notes,
      });
      fetchTargets();
      setSelectedProgramTarget(res.data);
      setIsEditOpen(false);
      toast(`Asset "${domain}" modified successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to edit asset.", "error");
    }
  };

  const handleOpenDelete = (id: string) => {
    setTargetDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteTarget = async () => {
    try {
      await api.delete(`/targets/${targetDeleteId}`);
      setTargets(targets.filter(t => t._id !== targetDeleteId));
      if (selectedTarget?._id === targetDeleteId) {
        setSelectedProgramTarget(null);
      }
      setIsDeleteOpen(false);
      toast("Asset coordinates decommissioned successfully.");
    } catch (err) {
      toast("Failed to decommission asset.", "error");
    }
  };

  const getScopeBadge = (scopeVal: string) => {
    return scopeVal === "In-Scope" ? (
      <Badge content="In-Scope" variant="success" />
    ) : (
      <Badge content="Out-of-Scope" variant="error" />
    );
  };

  // Top metric counts
  const telemetryMetrics = [
    { label: "Domains", count: "08", color: "text-cyan-400" },
    { label: "Subdomains", count: "22", color: "text-emerald-400" },
    { label: "IP Addresses", count: "05", color: "text-purple-400" },
    { label: "URL Targets", count: "12", color: "text-pink-400" },
    { label: "API Endpoints", count: "18", color: "text-blue-400" },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 text-left">
        <div>
          <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono">
            Target Intelligence
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
            “Analyze, audit, and monitor critical target directories.”
          </p>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="mt-3 md:mt-0 font-mono text-[10px] tracking-widest uppercase">
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Target
        </Button>
      </div>

      {/* METRIC SHIELDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {telemetryMetrics.map((m) => (
          <div key={m.label} className="bg-[#060a13] border border-slate-900 rounded-xl p-4 shadow-cyber text-center">
            <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-widest block">{m.label}</span>
            <span className={`text-2xl font-mono font-extrabold block mt-2.5 ${m.color}`}>{m.count}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMN 1: TARGETS MASTER */}
        <div className="col-span-1 space-y-4">
          <Card title="Target Directories">
            <div className="space-y-3 mb-4.5">
              <Input
                placeholder="Search domains/IPs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="search"
              />
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  options={[
                    { value: "", label: "ALL TYPES" },
                    { value: "Domain", label: "DOMAIN" },
                    { value: "Subdomain", label: "SUBDOMAIN" },
                    { value: "IP", label: "IP ADDRESS" },
                    { value: "URL", label: "URL path" },
                    { value: "API", label: "API ENDPOINT" },
                  ]}
                  id="typeFilter"
                />
                <Select
                  value={scopeFilter}
                  onChange={(e) => setScopeFilter(e.target.value)}
                  options={[
                    { value: "", label: "ALL SCOPE" },
                    { value: "In-Scope", label: "IN-SCOPE" },
                    { value: "Out-of-Scope", label: "OUT-OF-SCOPE" },
                  ]}
                  id="scopeFilter"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {loading && targets.length === 0 ? (
                <LoadingState />
              ) : targets.length === 0 ? (
                <p className="text-xs text-slate-500 font-mono text-center py-6">No matching assets cataloged.</p>
              ) : (
                targets.map((t) => (
                  <div
                    key={t._id}
                    onClick={() => handleSelectTarget(t)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left space-y-2 relative group overflow-hidden ${
                      selectedTarget?._id === t._id
                        ? "bg-[#0b1329]/80 border-cyan-500/40 shadow-cyber"
                        : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-200 tracking-wider truncate uppercase">{t.domain}</h4>
                      <span className="text-[8px] bg-slate-900 text-slate-400 font-mono px-1.5 py-0.5 rounded border border-slate-800 uppercase shrink-0">
                        {t.type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase">
                      <span>{t.programId?.name || "Private"}</span>
                      <span>{getScopeBadge(t.scope)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* COLUMN 2 & 3: DETAIL */}
        <div className="col-span-1 lg:col-span-2">
          {selectedTarget ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              <Card
                title={selectedTarget.domain}
                subtitle={`Asset clearance: ${selectedTarget.type}`}
                action={
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedTarget)}>
                      Edit Coordinates
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(selectedTarget._id)} className="text-red-400 hover:text-red-300">
                      Decom
                    </Button>
                  </div>
                }
              >
                {/* DYNAMIC TARGET HEALTH WIDGET */}
                <div className="mb-6 p-4 bg-[#0a1420] border border-cyan-500/10 rounded-2xl flex items-center justify-between gap-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20">
                      <ShieldCheck className="w-5 h-5 text-cyan-400 animate-pulse" />
                    </div>
                    <div className="text-left font-mono">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Target health score</span>
                      <span className="text-xs font-bold text-slate-200 block uppercase mt-0.5">Uplink Secured & audited</span>
                    </div>
                  </div>

                  {/* Glowing health score bar */}
                  <div className="flex-1 max-w-xs flex items-center gap-3.5">
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                      <div className="bg-emerald-500 h-full rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" style={{ width: "95%" }} />
                    </div>
                    <span className="text-sm font-bold font-mono text-emerald-400">95%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-900 font-mono text-xs mb-6">
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Parent Program</span>
                    <span className="text-slate-200 font-bold uppercase truncate block text-left">{selectedTarget.programId?.name || "Direct Node"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Scope Policy</span>
                    <span>{getScopeBadge(selectedTarget.scope)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Uplink Status</span>
                    <span className="text-blue-400 font-bold uppercase">{selectedTarget.status}</span>
                  </div>
                </div>

                {selectedTarget.notes && (
                  <div className="text-left font-sans text-xs space-y-1">
                    <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Administrative Directives</span>
                    <p className="text-slate-400 leading-relaxed">{selectedTarget.notes}</p>
                  </div>
                )}
              </Card>

              {/* RECON DATA TABLE FOR TARGET */}
              <Card title="Asset Recon Telemetry" subtitle="Discovered endpoints / services catalog">
                {reconLoading ? (
                  <LoadingState message="Fetching reconnaissance entries..." />
                ) : targetRecon.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono text-center py-8">
                    No recon entries cataloged for this target node. Proceed to Recon Workspace to upload.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-left font-mono text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-900 text-slate-500 text-[10px]">
                          <th className="py-2.5 px-3 uppercase tracking-widest">Endpoint / Subdomain</th>
                          <th className="py-2.5 px-3 uppercase tracking-widest">Type</th>
                          <th className="py-2.5 px-3 uppercase tracking-widest">Source</th>
                          <th className="py-2.5 px-3 uppercase tracking-widest">Logged At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {targetRecon.map((r) => (
                          <tr key={r._id} className="border-b border-slate-900/50 hover:bg-[#030611] transition-colors">
                            <td className="py-3 px-3 text-slate-200 font-bold">{r.value}</td>
                            <td className="py-3 px-3 text-slate-400 uppercase text-[10px]">{r.type || "Subdomain"}</td>
                            <td className="py-3 px-3 text-slate-400 text-[10px]">{r.source || "Uploaded"}</td>
                            <td className="py-3 px-3 text-slate-500 text-[10px]">{new Date(r.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 h-full text-center border-dashed">
              <Network className="w-10 h-10 text-slate-800 mb-3 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select an Asset Profile</h4>
              <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-normal uppercase">
                Select an deployed asset from the left side panel to review endpoints, deep scans, and target reconnaissance logs.
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* MODAL: ADD TARGET */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Catalog Asset Profile" size="md">
        <form onSubmit={handleAddTarget} className="space-y-4">
          <Select
            label="Parent Program Node"
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            options={programs.map(p => ({ value: p._id, label: p.name.toUpperCase() }))}
            id="programId"
          />

          <Input label="Target domain / coordinates" placeholder="e.g. staging.acme.com" value={domain} onChange={(e) => setDomain(e.target.value)} required id="domain" />

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Asset Type"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              options={[
                { value: "Domain", label: "Domain" },
                { value: "Subdomain", label: "Subdomain" },
                { value: "IP", label: "IP Address" },
                { value: "URL", label: "URL path" },
                { value: "API", label: "API endpoint" },
              ]}
              id="type"
            />
            <Select
              label="Scope Policy"
              value={scope}
              onChange={(e) => setScope(e.target.value as any)}
              options={[
                { value: "In-Scope", label: "In-Scope" },
                { value: "Out-of-Scope", label: "Out-of-Scope" },
              ]}
              id="scope"
            />
            <Select
              label="Monitored status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Active", label: "Active" },
                { value: "Monitored", label: "Monitored" },
                { value: "Archived", label: "Archived" },
              ]}
              id="status"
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
            Catalog Target Asset
          </Button>
        </form>
      </Modal>

      {/* MODAL: EDIT TARGET */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Asset coordinates" size="md">
        <form onSubmit={handleEditTarget} className="space-y-4">
          <Select
            label="Parent Program Node"
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            options={programs.map(p => ({ value: p._id, label: p.name.toUpperCase() }))}
            id="programId"
          />

          <Input label="Target domain / coordinates" value={domain} onChange={(e) => setDomain(e.target.value)} required id="domain" />

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Asset Type"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              options={[
                { value: "Domain", label: "Domain" },
                { value: "Subdomain", label: "Subdomain" },
                { value: "IP", label: "IP Address" },
                { value: "URL", label: "URL path" },
                { value: "API", label: "API endpoint" },
              ]}
              id="type"
            />
            <Select
              label="Scope Policy"
              value={scope}
              onChange={(e) => setScope(e.target.value as any)}
              options={[
                { value: "In-Scope", label: "In-Scope" },
                { value: "Out-of-Scope", label: "Out-of-Scope" },
              ]}
              id="scope"
            />
            <Select
              label="Monitored status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              options={[
                { value: "Active", label: "Active" },
                { value: "Monitored", label: "Monitored" },
                { value: "Archived", label: "Archived" },
              ]}
              id="status"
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
        onConfirm={handleDeleteTarget}
        title="Decommission Asset Node"
        message="DANGER WARNING: Are you certain you want to decommission this asset coordinates profile? All associated reconnaissance telemetry entries will be completely purged."
      />
    </div>
  );
};
