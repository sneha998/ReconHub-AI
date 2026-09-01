import React, { useState } from "react";
import api from "../services/api";
import { Card, useToast, Badge } from "../components/UI";
import { Sparkles, Copy, FileText, Code, RefreshCw, Terminal } from "lucide-react";

interface SanitizeResult {
  cleaned: string[];
  stats: {
    rawEntries: number;
    uniqueEntries: number;
    duplicatesRemoved: number;
    domains: number;
    ips: number;
    urls: number;
    invalidCount: number;
  };
}

export const ReconSanitizer: React.FC = () => {
  const { toast } = useToast();
  const [rawText, setRawText] = useState("");
  const [result, setResult] = useState<SanitizeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "processing" | "complete" | "error">("idle");

  const handleSanitize = async () => {
    if (!rawText.trim()) {
      toast("Please enter raw reconnaissance data to sanitize.", "error");
      return;
    }

    setLoading(true);
    setStatus("processing");
    setResult(null);

    try {
      const res = await api.post<SanitizeResult>("/recon/sanitize", { rawText });
      setResult(res.data);
      setStatus("complete");
      toast("Sanitization complete.");
    } catch (err: any) {
      setStatus("error");
      toast("Sanitization failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRawText("");
    setResult(null);
    setStatus("idle");
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.cleaned.join("\n"));
    toast("Output copied to clipboard.");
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
    if (!result) return;
    downloadFile(result.cleaned.join("\n"), "recon_cleaned.txt", "text/plain");
    toast("TXT file downloaded.");
  };

  const handleExportJson = () => {
    if (!result) return;
    downloadFile(JSON.stringify(result.cleaned, null, 2), "recon_cleaned.json", "application/json");
    toast("JSON exported.");
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-5">
        <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-500" />
          Recon Sanitizer
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-mono tracking-wide">Sanitize, de-duplicate and organize raw reconnaissance output</p>
      </div>

      {/* PIPELINE INDICATOR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {["RAW INPUT", "PARSE", "DEDUPLICATE", "FILTER", "CLEAN OUTPUT"].map((step, idx) => (
          <React.Fragment key={step}>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
              idx === 0 ? "bg-blue-950/30 text-blue-400 border-blue-800/60" :
              status === "complete" ? "bg-emerald-950/30 text-emerald-400 border-emerald-800/60" :
              status === "processing" && idx <= 2 ? "bg-blue-950/30 text-blue-400 border-blue-800/60 animate-pulse" :
              "bg-slate-900 text-slate-500 border-slate-800"
            }`}>
              {idx === 0 && <Terminal className="w-3 h-3" />}
              {step}
            </div>
            {idx < 4 && <span className="text-slate-700 text-xs">→</span>}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RAW INPUT */}
        <Card title="RAW INPUT" subtitle="Paste raw terminal logs, messy subdomain lists, Amass/Nmap output, IP addresses or tool dumps here..." action={
          <button onClick={handleReset} className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-300 font-mono uppercase tracking-wider cursor-pointer transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Clear
          </button>
        }>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`Paste raw terminal logs, messy subdomain lists, Amass/Nmap output, IP addresses or tool dumps here...\n\nexample.com\nexample.com\ndev.example.com\n192.168.1.20\n192.168.1.20`}
            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md px-4 py-3 text-xs text-slate-200 placeholder-slate-700 font-mono h-80 focus:outline-none transition-all leading-relaxed resize-y"
            disabled={loading}
          />

          <button
            onClick={handleSanitize}
            disabled={loading || !rawText.trim()}
            className="w-full mt-4 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest py-2.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border border-transparent"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                Processing...
              </>
            ) : (
              <>✦ Sanitize & De-duplicate</>
            )}
          </button>
        </Card>

        {/* CLEANED OUTPUT */}
        <Card title="CLEANED OUTPUT" subtitle="Sanitized and deduplicated reconnaissance data">
          {result ? (
            <div className="space-y-5">
              {/* STATUS */}
              <div className="flex items-center gap-2">
                <Badge content="Sanitization Complete" variant="success" />
              </div>

              {/* STATISTICS */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center">
                  <span className="text-lg font-bold text-slate-300 block font-mono">{result.stats.rawEntries}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Raw Lines</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center">
                  <span className="text-lg font-bold text-blue-400 block font-mono">{result.stats.uniqueEntries}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Unique Assets</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center">
                  <span className="text-lg font-bold text-amber-400 block font-mono">{result.stats.duplicatesRemoved}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Duplicates</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center">
                  <span className="text-lg font-bold text-red-400 block font-mono">{result.stats.invalidCount}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Invalid</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center">
                  <span className="text-lg font-bold text-emerald-400 block font-mono">{result.stats.domains}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Domains</span>
                </div>
              </div>

              {/* OUTPUT ACTIONS */}
              <div className="grid grid-cols-3 gap-2">
                <button onClick={handleCopy} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer border border-slate-800">
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button onClick={handleDownloadTxt} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer border border-slate-800">
                  <FileText className="w-3.5 h-3.5" /> Download TXT
                </button>
                <button onClick={handleExportJson} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer border border-slate-800">
                  <Code className="w-3.5 h-3.5" /> Export JSON
                </button>
              </div>

              {/* OUTPUT PREVIEW */}
              <div className="space-y-1">
                <span className="text-slate-500 block text-[10px] font-mono uppercase tracking-wider">Clean output preview</span>
                <textarea
                  readOnly
                  value={result.cleaned.join("\n")}
                  className="w-full bg-slate-950 border border-slate-900 rounded-md px-4 py-3 text-xs text-blue-400 font-mono h-48 focus:outline-none leading-relaxed resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-80 text-center border border-dashed border-slate-800 rounded-lg bg-slate-900/10">
              <Terminal className="w-10 h-10 text-slate-700 mb-3" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Awaiting Raw Input</h4>
              <p className="text-[10px] text-slate-600 max-w-xs mt-1">
                Paste raw reconnaissance data in the left panel and click "Sanitize & De-duplicate" to clean it.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ReconSanitizer;
