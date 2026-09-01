import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Card, LoadingState, Badge, Button } from "../components/UI";
import { ShieldAlert, Search, ExternalLink, AlertTriangle } from "lucide-react";

interface CVE {
  id: string;
  description: string;
  severity: string;
  cvssScore: number | null;
  published: string;
  modified: string;
  references: string[];
}

export const CVEFeed: React.FC = () => {
  const [cves, setCVEs] = useState<CVE[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [degraded, setDegraded] = useState(false);
  const [source, setSource] = useState<"NVD_LIVE" | "NVD_CACHE" | "">("");
  const [query, setQuery] = useState("apache");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchCVEs = async (q: string) => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/cve/latest?keyword=${encodeURIComponent(q)}&resultsPerPage=20`);
      if (res.data.success) {
        setCVEs(res.data.data);
        setDegraded(res.data.degraded === true);
        setSource(res.data.source);
      } else {
        setCVEs([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch CVE feed.");
      setCVEs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCVEs(query);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setQuery(searchQuery.trim());
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL": return <Badge content="Critical" variant="critical" />;
      case "HIGH": return <Badge content="High" variant="error" />;
      case "MEDIUM": return <Badge content="Medium" variant="warning" />;
      case "LOW": return <Badge content="Low" variant="success" />;
      default: return <Badge content={severity} variant="neutral" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-blue-500" />
            CVE Feed
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-mono tracking-wide">National Vulnerability Database live intelligence</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            degraded
              ? "bg-amber-950/40 text-amber-400 border-amber-800/60"
              : "bg-emerald-950/40 text-emerald-400 border-emerald-800/60"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
              degraded ? "bg-amber-500" : "bg-emerald-500"
            }`} />
            {degraded ? "Degraded" : "Connected"}
          </span>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            Source: {source || "NVD"}
          </span>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CVEs..."
              className="w-64 bg-slate-950 border border-slate-800 rounded-md pl-9 pr-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>
          <Button type="submit" size="sm" className="font-mono text-xs uppercase tracking-wider">Search</Button>
        </form>
      </div>

      {error && (
        <div className="bg-amber-950/20 border border-amber-800/60 rounded p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">CVE Feed Unavailable</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <Card title={`Latest CVEs (${query})`} subtitle="Real-time vulnerability intelligence from NVD">
        {loading ? (
          <LoadingState message="Fetching CVE intelligence..." />
        ) : cves.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-xs text-slate-500 font-mono">No CVE records found for this query.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            {cves.map((cve) => (
              <div key={cve.id} className="bg-slate-950/80 border border-slate-900/60 rounded p-4 text-left hover:border-slate-800 transition-colors">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-400 font-mono">{cve.id}</span>
                    {getSeverityBadge(cve.severity)}
                  </div>
                  {cve.cvssScore && (
                    <span className="text-xs font-mono text-slate-400">CVSS: {cve.cvssScore.toFixed(1)}</span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-2 line-clamp-2">{cve.description}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Published: {new Date(cve.published).toLocaleDateString()}</span>
                  {cve.references.length > 0 && (
                    <a href={cve.references[0]} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-400 inline-flex items-center gap-1">
                      Reference <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default CVEFeed;
