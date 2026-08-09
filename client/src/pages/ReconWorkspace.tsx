import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Button, Card, Select, useToast } from "../components/UI";
import { FileUp, Info, CheckCircle, BarChart3 } from "lucide-react";

interface Target {
  _id: string;
  domain: string;
  type: string;
}

export const ReconWorkspace: React.FC = () => {
  const { toast } = useToast();

  const [targets, setTargets] = useState<Target[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadStats, setUploadStats] = useState<any>(null);

  const fetchTargets = async () => {
    try {
      const res = await api.get("/targets");
      setTargets(res.data);
      if (res.data.length > 0) {
        setSelectedTargetId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTargets();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTargetId) {
      toast("Please select a target asset node first.", "error");
      return;
    }
    if (!file) {
      toast("Please select a valid recon telemetry file.", "error");
      return;
    }

    setLoading(true);
    setUploadStats(null);
    try {
      const formData = new FormData();
      formData.append("targetId", selectedTargetId);
      formData.append("file", file);

      const res = await api.post("/recon/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setUploadStats(res.data.stats);
      toast("Recon upload completed successfully.");
    } catch (err: any) {
      console.error(err);
      toast(err.response?.data?.message || "Recon upload and telemetry mapping failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-4">
        <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
          <FileUp className="w-5 h-5 text-blue-500" /> Recon Workspace
        </h1>
        <p className="text-xs text-slate-500 font-mono">UPLOAD, PROCESS, AND MAP SECURE SCOPE DISCOVERIES TO AUTHENTICATED TARGETS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CONTROL CARD */}
        <Card title="Upload telemetry payload" subtitle="Supports TXT, CSV, or JSON assets listings" className="col-span-1">
          {targets.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 font-mono border border-dashed border-slate-800 rounded">
              No registered target assets cataloged yet. Please set up a program and target before executing recon Ingestion.
            </div>
          ) : (
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <Select
                label="Target Coordinates"
                value={selectedTargetId}
                onChange={(e) => setSelectedTargetId(e.target.value)}
                options={targets.map(t => ({ value: t._id, label: `${t.domain.toUpperCase()} (${t.type})` }))}
                id="targetId"
              />

              <div className="w-full mb-4">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Select Payload File</label>
                <div className="border-2 border-dashed border-slate-800 rounded-lg p-5 flex flex-col items-center justify-center bg-slate-950/60 hover:bg-slate-950/90 transition-colors relative cursor-pointer group">
                  <input
                    type="file"
                    accept=".txt,.csv,.json"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <FileUp className="w-8 h-8 text-slate-500 group-hover:text-slate-300 transition-colors mb-2" />
                  <span className="text-xs text-slate-400 font-semibold truncate max-w-full">
                    {file ? file.name : "Drag & Drop or browse files"}
                  </span>
                  <span className="text-[10px] text-slate-600 font-mono mt-0.5">SIZE LIMIT: 10MB</span>
                </div>
              </div>

              <div className="p-3 bg-blue-950/10 border border-blue-900/40 rounded flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                  NOTICE: YOU MUST ONLY INGEST TELEMETRY FROM SITES THE CLIENT EXPLICITLY AUTHORIZES FOR bug bounty SCOPE ASSESSMENTS.
                </p>
              </div>

              <Button type="submit" className="w-full uppercase font-bold tracking-widest text-xs py-2.5" loading={loading}>
                Ingest telemetry
              </Button>
            </form>
          )}
        </Card>

        {/* FEEDBACK DETAILS */}
        <Card title="Telemetry Parser Summary" subtitle="Interactive database collision indicators" className="col-span-1 lg:col-span-2">
          {uploadStats ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="p-4 bg-emerald-950/20 border border-emerald-900/60 text-emerald-400 rounded flex items-start gap-3">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">Telemetry Ingestion Completed</h4>
                  <p className="text-[11px] text-slate-300 font-sans mt-0.5 leading-relaxed">
                    The uploaded list has been parsed, sanitized, normalized, and mapped to target node ID: <span className="font-mono text-emerald-400">{selectedTargetId}</span>. All database conflicts were cleanly skipped.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 border border-slate-900 rounded text-center">
                  <span className="text-2xl font-bold font-mono text-slate-100 block">{uploadStats.rawEntries}</span>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">RAW TELEMETRY</span>
                </div>
                <div className="bg-slate-950/60 p-4 border border-slate-900 rounded text-center">
                  <span className="text-2xl font-bold font-mono text-blue-400 block">{uploadStats.uniqueEntries}</span>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">UNIQUE RECORDS</span>
                </div>
                <div className="bg-slate-950/60 p-4 border border-slate-900 rounded text-center">
                  <span className="text-2xl font-bold font-mono text-yellow-500 block">{uploadStats.duplicatesRemoved}</span>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">DUPES FILTERED</span>
                </div>
                <div className="bg-slate-950/60 p-4 border border-slate-900 rounded text-center">
                  <span className="text-2xl font-bold font-mono text-emerald-500 block">{uploadStats.newRecordsAdded}</span>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">STORED IN DB</span>
                </div>
              </div>

              <div className="border border-slate-900 rounded p-4 font-mono text-xs space-y-2 leading-relaxed text-slate-400 text-left bg-slate-950/20">
                <div className="flex justify-between">
                  <span>Invalid entries ignored:</span>
                  <span className="text-red-400 font-bold">{uploadStats.invalidCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pre-existing database records:</span>
                  <span className="text-slate-200 font-bold">{uploadStats.existingInDB || 0}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center border border-dashed border-slate-800 rounded">
              <BarChart3 className="w-12 h-12 text-slate-800 mb-3 animate-pulse" />
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Awaiting payload telemetry</h4>
              <p className="text-[11px] text-slate-500 max-w-sm mt-1 leading-normal">
                Supply coordinates from subfinder, amass, assetfinder, or custom nuclei outputs in the left panel to begin ingestion.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
