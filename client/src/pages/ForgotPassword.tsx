import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Input, useToast } from "../components/UI";
import { ShieldAlert, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export const ForgotPassword: React.FC = () => {
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      toast("Security Recovery OTP Sent.", "info");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.3))] bg-[length:100%_4px] pointer-events-none opacity-20" />

      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-lg p-8 shadow-2xl relative z-10 backdrop-blur-md">
        <div className="text-center mb-6">
          <ShieldAlert className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-slate-100 uppercase tracking-widest">
            Key Recovery
          </h2>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1 uppercase">
            Recover Terminal Access Path
          </p>
        </div>

        {submitted ? (
          <div className="space-y-6 text-center">
            <div className="bg-emerald-950/20 border border-emerald-800/80 rounded p-4 flex flex-col items-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-3" />
              <p className="text-xs text-emerald-400 font-mono text-center">
                RECOVERY SIGNAL BROADCASTED SUCCESSFULLY. PLEASE CHECK YOUR OPERATOR INBOX AT <span className="font-bold underline">{email}</span> FOR CREDENTIAL OVERRIDE METRICS.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-100 uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Verification Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              ENTER SIGNED OPERATOR EMAIL. AN AUTHENTICATED ACCESS SIGNALLER WILL BE TRANSMITTED TO YOUR CORRESPONDING DOMAIN TO RESTORE ACCESS.
            </p>

            <div className="relative pt-2">
              <Input
                label="Signed Email"
                type="email"
                placeholder="operator@reconhub.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="pl-10"
                id="email"
                required
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-[43px]" />
            </div>

            <Button type="submit" className="w-full uppercase font-bold tracking-widest text-xs py-2.5" loading={loading}>
              Broadcast Override Signal
            </Button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 font-mono text-[10px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> CANCEL BROADCAST AND RETURN
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
