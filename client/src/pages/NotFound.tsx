import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "../components/UI";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0)_50%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.3))] bg-[length:100%_4px] pointer-events-none opacity-20" />

      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-lg p-8 shadow-2xl relative z-10 backdrop-blur-md text-center">
        <ShieldAlert className="w-16 h-16 text-blue-500 mx-auto mb-4" />
        <h2 className="text-3xl font-extrabold text-slate-100 uppercase tracking-widest mb-2">404</h2>
        <p className="text-xs text-slate-400 font-mono tracking-widest mb-6 uppercase">
          Coordinate Not Found in ReconHub Grid
        </p>
        <p className="text-xs text-slate-500 leading-relaxed mb-8">
          The requested target node or terminal page does not exist or has been decommissioned from the command center.
        </p>
        <Link to="/">
          <Button className="w-full uppercase font-bold tracking-widest text-xs py-2.5">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Return to Command Center
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
