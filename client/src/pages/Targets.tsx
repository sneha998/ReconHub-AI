import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Button, Card, Input, Select, Badge, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Edit2, Trash2, Network } from "lucide-react";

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
  authorizationConfirmed?: boolean;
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
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false);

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
    setAuthorizationConfirmed(false);
    setIsAddOpen(true);
  };

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId) {
      toast("Deploy a program profile node first.", "error");
      return;
    }
    if (!authorizationConfirmed) {
      toast("Confirm target ownership or authorization before continuing.", "error");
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
        authorizationConfirmed,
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* COLUMN 1: TARGETS MASTER */}
      <div className="col-span-1 space-y-4">
        <Card title="Assets telemetry" action={
          <Button size="sm" onClick={handleOpenAdd} className="font-mono text-xs uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Asset
          </Button>
        }>
          <div className="space-y-3 mb-4">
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

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {loading && targets.length === 0 ? (
              <LoadingState />
            ) : targets.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-6">No matching assets cataloged.</p>
            ) : (
              targets.map((t) => (
                <div
                  key={t._id}
                  onClick={() => handleSelectTarget(t)}
                  className={`p-3.5 rounded border transition-all cursor-pointer text-left space-y-1.5 ${
                    selectedTarget?._id === t._id
                      ? "bg-slate-900 border-blue-500 shadow-lg"
                      : "bg-slate-950 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-200 tracking-wider truncate uppercase">{t.domain}</h4>
                    <span className="text-[9px] bg-slate-900 text-slate-400 font-mono px-1 py-0.5 rounded border border-slate-800 uppercase shrink-0">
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
          <div className="space-y-6">
            <Card
              title={selectedTarget.domain}
              subtitle={`Asset clearance: ${selectedTarget.type}`}
              action={
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(selectedTarget)}>
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(selectedTarget._id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Decom
                  </Button>
                </div>
              }
            >
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-950/40 rounded border border-slate-900 font-mono text-xs mb-6">
                <div>
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-0.5">Parent Program</span>
                  <span className="text-slate-200 font-bold uppercase">{selectedTarget.programId?.name || "Direct Node"}</span>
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
                      <tr className="border-b border-slate-900 text-slate-500">
                        <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Endpoint / Subdomain</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Type</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Source</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Logged At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {targetRecon.map((r) => (
                        <tr key={r._id} className="border-b border-slate-900/50 hover:bg-slate-900/30">
                          <td className="py-2.5 px-3 text-slate-200 font-bold">{r.value}</td>
                          <td className="py-2.5 px-3 text-slate-400 uppercase text-[10px]">{r.type || "Subdomain"}</td>
                          <td className="py-2.5 px-3 text-slate-400 text-[10px]">{r.source || "Uploaded"}</td>
                          <td className="py-2.5 px-3 text-slate-500 text-[10px]">{new Date(r.createdAt).toLocaleDateString()}</td>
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
            <Network className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <h4 className="text-sm font-bold text-slate-300">Select an Asset Profile</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Select a deployed asset from the left side panel to review endpoints, deep scans, and target reconnaissance logs.
            </p>
          </Card>
        )}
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

          <div className="w-full mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Administrative Directives</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all h-20"
              placeholder="Supply internal test directives here..."
            />
          </div>

          <label className="flex items-start gap-3 rounded border border-amber-900/60 bg-amber-950/20 p-3 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={authorizationConfirmed}
              onChange={(e) => setAuthorizationConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-cyan-500"
            />
            <span>
              I confirm that I own this target or have explicit authorization to test it. ReconHub only accepts authorized and educational-lab targets.
            </span>
          </label>

          <Button type="submit" disabled={!authorizationConfirmed} className="w-full font-bold uppercase tracking-wider text-xs py-2.5">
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
        onConfirm={handleDeleteTarget}
        title="Decommission Asset Node"
        message="DANGER WARNING: Are you certain you want to decommission this asset coordinates profile? All associated reconnaissance telemetry entries will be completely purged."
      />
    </div>
  );
};
