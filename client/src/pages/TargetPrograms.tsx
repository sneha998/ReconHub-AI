import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Button, Card, LoadingState, Modal, ConfirmDialog, useToast } from "../components/UI";
import { Plus, Trash2, ExternalLink, Search } from "lucide-react";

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

export const TargetPrograms: React.FC = () => {
  const { toast } = useToast();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [deleteName, setDeleteName] = useState("");

  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [form, setForm] = useState({
    name: "",
    company: "",
    platform: "HackerOne",
    url: "",
    scope: "",
    status: "Active" as "Active" | "Paused" | "Archived",
    rewardRange: "",
    notes: "",
  });

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (platformFilter) params.append("platform", platformFilter);
      if (statusFilter) params.append("status", statusFilter);

      const res = await api.get(`/programs?${params.toString()}`);
      setPrograms(res.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, [search, platformFilter, statusFilter]);

  const handleOpenAdd = () => {
    setForm({
      name: "",
      company: "",
      platform: "HackerOne",
      url: "",
      scope: "",
      status: "Active",
      rewardRange: "",
      notes: "",
    });
    setIsAddOpen(true);
  };

  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/programs", {
        name: form.name,
        company: form.company,
        platform: form.platform,
        URL: form.url,
        scope: form.scope,
        status: form.status,
        priority: "Medium",
        rewardRange: form.rewardRange,
        notes: form.notes,
      });
      setPrograms([res.data, ...programs]);
      setIsAddOpen(false);
      toast(`Program "${form.name}" deployed successfully.`);
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to create program.", "error");
    }
  };

  const handleOpenDelete = (id: string, name: string) => {
    setDeleteId(id);
    setDeleteName(name);
    setIsDeleteOpen(true);
  };

  const handleDeleteProgram = async () => {
    try {
      await api.delete(`/programs/${deleteId}`);
      setPrograms(programs.filter((p) => p._id !== deleteId));
      setIsDeleteOpen(false);
      toast("Program decommissioned successfully.");
    } catch (err: any) {
      toast("Failed to decommission program.", "error");
    }
  };

  const handleToggleStatus = async (prog: Program) => {
    try {
      const newStatus = prog.status === "Active" ? "Paused" : "Active";
      const res = await api.put(`/programs/${prog._id}`, { ...prog, status: newStatus });
      setPrograms(programs.map((p) => (p._id === prog._id ? res.data : p)));
      toast(`Program ${newStatus === "Active" ? "resumed" : "paused"} successfully.`);
    } catch (err: any) {
      toast("Failed to update program status.", "error");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/40 text-emerald-400 border border-emerald-800/60"><span className="w-1 h-1 rounded-full bg-emerald-500" />Active</span>;
      case "Paused":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/40 text-amber-400 border border-amber-800/60"><span className="w-1 h-1 rounded-full bg-amber-500" />Paused</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400 border border-slate-700">Archived</span>;
    }
  };

  const getScopeSize = (scope?: string) => {
    if (!scope) return "—";
    if (scope.includes(",")) return `${scope.split(",").filter(Boolean).length} Assets`;
    if (scope.includes("Domain") || scope.includes("domain")) return scope.split(",").length + " Domains";
    return scope;
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100">
            Target Programs
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-mono tracking-wide">Manage your active hacking engagement scopes</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-transparent"
        >
          <Plus className="w-4 h-4" /> Add Program
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search programs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-md pl-9 pr-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
          >
            <option value="">All Platforms</option>
            <option value="HackerOne">HackerOne</option>
            <option value="Bugcrowd">Bugcrowd</option>
            <option value="Self-Hosted">Self-Hosted</option>
            <option value="Private">Private</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* TABLE */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/40">
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Program</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Platform</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Scope</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Reward</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <LoadingState message="Loading programs..." />
                  </td>
                </tr>
              ) : programs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-xs text-slate-500">
                    No matching programs found. Deploy a new program to get started.
                  </td>
                </tr>
              ) : (
                programs.map((prog) => (
                  <tr key={prog._id} className="border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors group">
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-200 uppercase tracking-wider">
                      <Link to={`/targets/${prog._id}`} className="hover:text-blue-400 transition-colors flex items-center gap-2">
                        {prog.name}
                        {prog.URL && <ExternalLink className="w-3 h-3 text-slate-600" />}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{prog.platform}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 font-mono hidden md:table-cell">{getScopeSize(prog.scope)}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 font-mono hidden sm:table-cell">{prog.rewardRange || "—"}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(prog.status)}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link to={`/targets/${prog._id}`}>
                          <button className="p-1.5 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors cursor-pointer" title="View">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleToggleStatus(prog)}
                          className="p-1.5 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors cursor-pointer"
                          title={prog.status === "Active" ? "Pause" : "Resume"}
                        >
                          {prog.status === "Active" ? (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenDelete(prog._id, prog.name)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ADD PROGRAM MODAL */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Target Program" size="md">
        <form onSubmit={handleAddProgram} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Program Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all"
              placeholder="e.g. Apple VRP"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              required
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all"
              placeholder="e.g. Apple Inc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Platform</label>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none transition-all cursor-pointer"
              >
                <option value="HackerOne">HackerOne</option>
                <option value="Bugcrowd">Bugcrowd</option>
                <option value="Self-Hosted">Self-Hosted</option>
                <option value="Private">Private</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none transition-all cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Scope Size</label>
            <input
              type="text"
              value={form.scope}
              onChange={(e) => setForm({ ...form, scope: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
              placeholder="e.g. 24 Domains, 6 Main Assets"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Maximum Reward</label>
            <input
              type="text"
              value={form.rewardRange}
              onChange={(e) => setForm({ ...form, rewardRange: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
              placeholder="e.g. Up to $100K"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">URL</label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
              placeholder="https://..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all resize-y"
              placeholder="Optional notes..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 rounded-md text-xs font-semibold text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer">
              Cancel
            </button>
            <Button type="submit" className="px-6 py-2 text-xs font-bold uppercase tracking-wider">
              Save Program
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRM */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteProgram}
        title="Delete Program"
        message={`Are you sure you want to delete "${deleteName}"? This action cannot be undone and will remove all associated data.`}
      />
    </div>
  );
};

export default TargetPrograms;
