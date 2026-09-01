import React from "react";
import { useAuth } from "../context/AuthContext";
import { Card, Badge, Button } from "../components/UI";
import { Settings as SettingsIcon, Terminal, Shield, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-slate-900 pb-4">
        <h1 className="text-xl font-extrabold uppercase tracking-wider text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-blue-500" /> Operator Profile
        </h1>
        <p className="text-xs text-slate-500 font-mono">AUTHENTICATED NODE CREDENTIALS AND CLEARANCE METRICS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OPERATOR CARD */}
        <Card title="Operator Profile Credentials" subtitle="Authenticated node clearance" action={<Terminal className="w-4 h-4 text-slate-500 animate-pulse" />}>
          <div className="flex flex-col items-center justify-center py-6 border-b border-slate-900">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
              className="w-16 h-16 rounded-full border border-blue-500/50 p-1 mb-3 bg-slate-950"
              alt="Avatar"
            />
            <h3 className="text-base font-bold text-slate-200">{user?.name}</h3>
            <span className="text-xs text-slate-500 font-mono">{user?.email}</span>
            <Badge content={`CLEARANCE: ${user?.role || "researcher"}`} variant="success" className="mt-3" />
          </div>

          <div className="py-4 space-y-3 font-mono text-xs leading-relaxed text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">OPERATOR ID:</span>
              <span className="text-slate-300 font-bold">{user?._id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">CLEARANCE CLASS:</span>
              <span className="text-slate-300 uppercase font-bold">{user?.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">NODE STATUS:</span>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>
          </div>
        </Card>

        {/* SYSTEM CARD */}
        <Card title="Terminal Configuration" subtitle="System telemetry diagnostics" action={<Shield className="w-4 h-4 text-slate-500" />}>
          <div className="space-y-4 font-mono text-xs leading-relaxed text-left">
            <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
              <span className="text-blue-400 font-bold">RECONHUB AI CORE VER</span>
              <p className="text-slate-300">v1.0.0-stable</p>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
              <span className="text-blue-400 font-bold">DATABASE DRIVER</span>
              <p className="text-slate-300">Mongoose/MongoDB v9 & memDb fallbacks</p>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-900 rounded space-y-1">
              <span className="text-blue-400 font-bold">AI LLM MODEL</span>
              <p className="text-slate-300">OpenAI Chat completions GPT-4o-Mini (if configured)</p>
            </div>

            <div className="pt-4 border-t border-slate-900">
              <Button variant="danger" size="sm" onClick={handleLogout} className="w-full font-mono text-xs uppercase tracking-wider">
                <LogOut className="w-3.5 h-3.5 mr-1.5" /> Terminate Session
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
