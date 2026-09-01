import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Input, Select, useToast } from "../components/UI";
import api from "../services/api";
import { ShieldAlert, Key, Mail, User as UserIcon } from "lucide-react";

export const Register: React.FC = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("researcher");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name || !email || !password) {
      setErrorMsg("Please fill out all required credentials to create an operator.");
      return;
    }

    setLoading(true);
    try {
      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;
      const res = await api.post("/auth/register", { name, email, password, role, avatar });
      const { token, ...userData } = res.data;

      login(token, userData);
      toast("Registration Succeeded. System Access Activated.");
      navigate("/dashboard");
    } catch (err: any) {
      console.error("Registration failure:", err);
      setErrorMsg(err.response?.data?.message || "Registration Failed. Node could not be registered.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.3))] bg-[length:100%_4px] pointer-events-none opacity-20" />

      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-lg p-8 shadow-2xl relative z-10 backdrop-blur-md">
        <div className="text-center mb-6">
          <ShieldAlert className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-slate-100 uppercase tracking-widest">
            Register Node
          </h2>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1 uppercase">
            Deploy New Operator Profile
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
              label="Operator Full Name"
              type="text"
              placeholder="Alex Securitas"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="pl-10"
              id="name"
            />
            <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-[35px]" />
          </div>

          <div className="relative">
            <Input
              label="Operator Email Address"
              type="email"
              placeholder="alex@reconhub.ai"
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
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="pl-10"
              id="password"
            />
            <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-[35px]" />
          </div>

          <Select
            label="Operator Clearance"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={loading}
            options={[
              { value: "researcher", label: "RESEARCHER LEVEL CLEARANCE" },
              { value: "admin", label: "ADMINISTRATOR ROOT CONTROL" },
            ]}
            id="role"
          />

          <Button type="submit" className="w-full uppercase font-bold tracking-widest text-xs py-2.5" loading={loading}>
            Deploy Operator Profile
          </Button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-400 border-t border-slate-800/80 pt-5">
          Already registered?{" "}
          <Link to="/login" className="text-blue-500 hover:text-blue-400 font-bold uppercase tracking-wider text-[11px]">
            Authenticate
          </Link>
        </div>
      </div>
    </div>
  );
};
