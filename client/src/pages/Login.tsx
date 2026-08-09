import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Input, useToast } from "../components/UI";
import api from "../services/api";
import { ShieldAlert, Key, Mail, Eye, EyeOff } from "lucide-react";

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Email and security passphrase are required credentials.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, ...userData } = res.data;

      login(token, userData);
      toast("Access Granted. Telemetry Uplink Established.");
      navigate("/");
    } catch (err: any) {
      console.error("Login failure:", err);
      setErrorMsg(err.response?.data?.message || "Verification Failed. Stale or invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.3))] bg-[length:100%_4px] pointer-events-none opacity-20" />

      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-lg p-8 shadow-2xl relative z-10 backdrop-blur-md">
        <div className="text-center mb-8">
          <ShieldAlert className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-slate-100 uppercase tracking-widest">
            Recon<span className="text-blue-500">Hub</span> AI
          </h2>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1 uppercase">
            Bug Bounty Recon Command Center
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-950/40 border border-red-800/80 rounded p-3 mb-6 flex items-start gap-2.5">
            <span className="text-red-400 text-xs font-mono">ERROR: {errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              label="Operator Email"
              type="email"
              placeholder="operator@reconhub.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="pl-10"
              id="email"
            />
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-[35px]" />
          </div>

          <div className="relative">
            <Input
              label="Security Passphrase"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="pl-10 pr-10"
              id="password"
            />
            <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-[35px]" />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[32px] text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-500 font-mono text-[10px]">SECURITY LEVEL: HIGH</span>
            <Link to="/forgot-password" className="text-blue-500 hover:text-blue-400 font-medium">
              Recover Access?
            </Link>
          </div>

          <Button type="submit" className="w-full uppercase font-bold tracking-widest text-xs py-2.5" loading={loading}>
            Authenticate Operator
          </Button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-400 border-t border-slate-800/80 pt-5">
          New operator terminal?{" "}
          <Link to="/register" className="text-blue-500 hover:text-blue-400 font-bold uppercase tracking-wider text-[11px]">
            Register Node
          </Link>
        </div>
      </div>
    </div>
  );
};
