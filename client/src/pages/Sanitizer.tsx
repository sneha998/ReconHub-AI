import React, { useState } from "react";
import api from "../services/api";
import { Card, Button, useToast, Badge } from "../components/UI";
import { Download, Clipboard, RefreshCw, Sparkles } from "lucide-react";

interface SanitizeMetrics {
  originalCount: number;
  uniqueCount: number;
  duplicateCount: number;
  invalidCount: number;
}

export const Sanitizer: React.FC = () => {
  const { toast } = useToast();

  const [inputText, setInputText] = useState("");
  const [cleanedOutput, setCleanedOutput] = useState<string[]>([]);
  const [stats, setStats] = useState<SanitizeMetrics | null>(null);
  const [processing, setProcessing] = useState(false);

  // Parse input pasted or uploaded
  const handleSanitize = async () => {
    if (!inputText.trim()) {
      toast("Please provide pasted text or upload a scan output.", "error");
      return;
    }

    try {
      setProcessing(true);

      // Let's send the text to our robust sanitization API!
      const res = await api.post("/recon/sanitize", { rawText: inputText });

      setCleanedOutput(res.data.cleaned);
      setStats({
        originalCount: res.data.originalCount,
        uniqueCount: res.data.uniqueCount,
        duplicateCount: res.data.duplicateCount,
        invalidCount: res.data.invalidCount,
      });

      toast("Reconnaissance dataset sanitized and validated successfully.");
    } catch (err: any) {
      toast(err.response?.data?.message || "Failed to sanitize dataset.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setInputText(event.target.result as string);
          toast(`Loaded payload "${file.name}" for sanitization.`);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCopy = () => {
    if (cleanedOutput.length === 0) return;
    navigator.clipboard.writeText(cleanedOutput.join("\n"));
    toast("Copied cleaned dataset to clipboard!");
  };

  const handleDownloadTxt = () => {
    if (cleanedOutput.length === 0) return;
    const blob = new Blob([cleanedOutput.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "recon_sanitized_output.txt");
    link.click();
  };

  const handleDownloadCsv = () => {
    if (cleanedOutput.length === 0) return;
    const csvContent = "domain\n" + cleanedOutput.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "recon_sanitized_output.csv");
    link.click();
  };

  const handleExportJson = () => {
    if (cleanedOutput.length === 0) return;
    const jsonContent = JSON.stringify({ domains: cleanedOutput }, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "recon_sanitized_output.json");
    link.click();
  };

  const handleReset = () => {
    setInputText("");
    setCleanedOutput([]);
    setStats(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-4 text-left">
        <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 font-mono">
          Recon Sanitizer
        </h1>
        <p className="text-xs text-slate-500 font-mono uppercase mt-1 tracking-wider">
          “Fast, client-side & API-driven data normalization, domain validation, and deduplication engine.”
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        {/* INPUT PANEL */}
        <div className="space-y-4">
          <Card
            title="Raw Workspace Input"
            subtitle="Paste domains, IPs, URLs, or upload raw scan files"
            action={
              <div className="relative cursor-pointer bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded px-2.5 py-1 text-[9px] font-mono text-slate-400 font-bold uppercase transition-all">
                <span>Upload File</span>
                <input
                  type="file"
                  accept=".txt,.csv,.json"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                />
              </div>
            }
          >
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full h-80 bg-slate-950 border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-700 focus:outline-none transition-all leading-relaxed"
              placeholder={`example.com\n  api.example.com\nHTTP://ADMIN.EXAMPLE.COM/\napi.example.com (duplicate)`}
            />

            <div className="flex gap-2 mt-3">
              <Button onClick={handleSanitize} className="flex-1 font-mono uppercase tracking-widest text-[10px] py-2.5" disabled={processing}>
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                {processing ? "Sanitizing..." : "Normalize & Deduplicate"}
              </Button>
              <Button onClick={handleReset} variant="secondary" size="sm" className="font-mono uppercase tracking-wider text-[10px]" disabled={processing}>
                <RefreshCw className="w-3.5 h-3.5 mr-1" /> Reset
              </Button>
            </div>
          </Card>
        </div>

        {/* OUTPUT PANEL */}
        <div className="space-y-4">
          <Card
            title="Sanitized Dataset Output"
            subtitle="De-duplicated and validated output data"
            action={
              cleanedOutput.length > 0 && (
                <div className="flex gap-1.5">
                  <button onClick={handleCopy} className="p-1 bg-slate-900 border border-slate-800 rounded hover:text-cyan-400 transition-colors" title="Copy dataset">
                    <Clipboard className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button onClick={handleDownloadTxt} className="p-1 bg-slate-900 border border-slate-800 rounded hover:text-cyan-400 transition-colors" title="Download TXT">
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              )
            }
          >
            <div className="relative">
              <textarea
                readOnly
                value={cleanedOutput.join("\n")}
                className="w-full h-80 bg-[#030611] border border-slate-900 rounded-xl p-4 text-xs font-mono text-emerald-400 focus:outline-none transition-all leading-relaxed placeholder-slate-800"
                placeholder="Cleaned domains/assets output..."
              />

              {stats && (
                <div className="absolute top-3 right-3 flex flex-col gap-1.5 text-right font-mono text-[9px] font-bold">
                  <Badge content="NORMALIZED" variant="success" />
                </div>
              )}
            </div>

            {/* STATISTICS */}
            {stats ? (
              <div className="grid grid-cols-4 gap-2.5 mt-3 text-center font-mono animate-in fade-in zoom-in-95 duration-200">
                <div className="bg-slate-950/40 border border-slate-900 p-2.5 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase block font-bold">Original</span>
                  <span className="text-sm font-bold text-slate-300 block mt-1">{stats.originalCount}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-2.5 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase block font-bold">Unique</span>
                  <span className="text-sm font-bold text-emerald-400 block mt-1">{stats.uniqueCount}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-2.5 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase block font-bold">Duplicates</span>
                  <span className="text-sm font-bold text-amber-500 block mt-1">{stats.duplicateCount}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-2.5 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase block font-bold">Invalid</span>
                  <span className="text-sm font-bold text-red-500 block mt-1">{stats.invalidCount}</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2.5 mt-3 text-center text-slate-700 font-mono">
                <div className="bg-slate-950/10 border border-slate-900/60 p-2.5 rounded-xl">
                  <span className="text-[8px] uppercase block font-bold">Original</span>
                  <span className="text-sm font-bold block mt-1">-</span>
                </div>
                <div className="bg-slate-950/10 border border-slate-900/60 p-2.5 rounded-xl">
                  <span className="text-[8px] uppercase block font-bold">Unique</span>
                  <span className="text-sm font-bold block mt-1">-</span>
                </div>
                <div className="bg-slate-950/10 border border-slate-900/60 p-2.5 rounded-xl">
                  <span className="text-[8px] uppercase block font-bold">Duplicates</span>
                  <span className="text-sm font-bold block mt-1">-</span>
                </div>
                <div className="bg-slate-950/10 border border-slate-900/60 p-2.5 rounded-xl">
                  <span className="text-[8px] uppercase block font-bold">Invalid</span>
                  <span className="text-sm font-bold block mt-1">-</span>
                </div>
              </div>
            )}

            {cleanedOutput.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                <Button variant="secondary" size="sm" onClick={handleDownloadTxt} className="font-mono text-[9px] uppercase tracking-wider">
                  <Download className="w-3 h-3 mr-1" /> TXT
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownloadCsv} className="font-mono text-[9px] uppercase tracking-wider">
                  <Download className="w-3 h-3 mr-1" /> CSV
                </Button>
                <Button variant="secondary" size="sm" onClick={handleExportJson} className="font-mono text-[9px] uppercase tracking-wider">
                  <Download className="w-3 h-3 mr-1" /> JSON
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
