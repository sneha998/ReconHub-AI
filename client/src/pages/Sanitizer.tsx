import React, { useState } from "react";
import api from "../services/api";
import { Button, Card, useToast } from "../components/UI";
import { Sparkles, Copy, FileText, Download, Code, RefreshCw } from "lucide-react";

export const Sanitizer: React.FC = () => {
  const { toast } = useToast();

  const [rawText, setRawText] = useState("");
  const [cleaned, setCleaned] = useState<string[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSanitizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) {
      toast("Please supply coordinates to sanitize.", "error");
      return;
    }

    setLoading(true);
    setStats(null);
    try {
      const res = await api.post("/recon/sanitize", { rawText });
      setCleaned(res.data.cleaned);
      setStats(res.data.stats);
      toast("Telemetry datasets sanitized successfully.");
    } catch (err: any) {
      toast("Dataset sanitization failure.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(cleaned.join("\n"));
    toast("Cleaned records copied to clipboard.");
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTxt = () => {
    downloadFile(cleaned.join("\n"), "recon_cleaned.txt", "text/plain");
    toast("TXT payload downloaded.");
  };

  const handleDownloadCsv = () => {
    const csvContent = "value\n" + cleaned.map(v => `"${v}"`).join("\n");
    downloadFile(csvContent, "recon_cleaned.csv", "text/csv");
    toast("CSV payload downloaded.");
  };

  const handleExportJson = () => {
    downloadFile(JSON.stringify(cleaned, null, 2), "recon_cleaned.json", "application/json");
    toast("JSON payload downloaded.");
  };

  const handleReset = () => {
    setRawText("");
    setCleaned([]);
    setStats(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-4">
        <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-500" /> Dedicated Sanitizer
        </h1>
        <p className="text-xs text-slate-500 font-mono">DEDUPLICATE, lowerCASE, VALIDATE, AND STANDARDIZE RECON TELEMETRY LISTINGS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INPUT PANEL */}
        <Card title="Raw coordinates payload" subtitle="Paste any dirty text listing (subdomains, IPs, URLs) to sanitize" action={
          <button onClick={handleReset} className="text-xs text-slate-500 hover:text-slate-300 font-mono uppercase tracking-wider flex items-center gap-1 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> Clear
          </button>
        }>
          <form onSubmit={handleSanitizeSubmit} className="space-y-4">
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste raw discoveries here...&#10;example.com&#10;API.example.com&#10;http://dev.example.com/login&#10;192.168.1.1&#10;api.example.com (duplicate)"
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded p-4 text-xs text-slate-200 placeholder-slate-700 font-mono h-80 focus:outline-none transition-all leading-relaxed text-left"
              disabled={loading}
            />
            <Button type="submit" className="w-full uppercase font-bold tracking-widest text-xs py-2.5" loading={loading}>
              Run Sanitizer Engine
            </Button>
          </form>
        </Card>

        {/* OUTPUT PANEL */}
        <Card title="Cleaned payload" subtitle="Standardized telemetry output">
          {stats ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="bg-slate-950/80 p-3 border border-slate-900 rounded">
                  <span className="text-lg font-bold text-slate-300 block">{stats.rawEntries}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-500">RAW PAYLOAD</span>
                </div>
                <div className="bg-slate-950/80 p-3 border border-slate-900 rounded">
                  <span className="text-lg font-bold text-blue-400 block">{stats.uniqueEntries}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-500">UNIQUE RECORDS</span>
                </div>
                <div className="bg-slate-950/80 p-3 border border-slate-900 rounded">
                  <span className="text-lg font-bold text-yellow-500 block">{stats.duplicatesRemoved}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-500">DUPES REMOVED</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Button variant="secondary" size="sm" onClick={handleCopy} className="text-xs uppercase font-bold tracking-wider py-2">
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownloadTxt} className="text-xs uppercase font-bold tracking-wider py-2">
                  <FileText className="w-3.5 h-3.5 mr-1" /> TXT
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownloadCsv} className="text-xs uppercase font-bold tracking-wider py-2">
                  <Download className="w-3.5 h-3.5 mr-1" /> CSV
                </Button>
                <Button variant="secondary" size="sm" onClick={handleExportJson} className="text-xs uppercase font-bold tracking-wider py-2">
                  <Code className="w-3.5 h-3.5 mr-1" /> JSON
                </Button>
              </div>

              <div className="space-y-1 text-left">
                <span className="text-slate-500 block uppercase tracking-wider text-[9px] font-mono">Clean telemetry dataset preview</span>
                <textarea
                  readOnly
                  value={cleaned.join("\n")}
                  className="w-full bg-slate-950 border border-slate-900 rounded p-4 text-xs text-blue-400 font-mono h-48 focus:outline-none leading-relaxed text-left"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-80 text-center border border-dashed border-slate-800 rounded bg-slate-900/10">
              <Sparkles className="w-10 h-10 text-slate-800 mb-2 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sanitizer Output terminal</h4>
              <p className="text-[10px] text-slate-600 max-w-xs mt-1">
                Enter dirty coordinates in the left panel to execute real-time cleaning, lowercasing, and duplicate filtration.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
