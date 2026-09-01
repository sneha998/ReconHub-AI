import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BrainCircuit, FileCheck2, Network, ScanSearch, ShieldCheck, Terminal } from "lucide-react";

const capabilities = [
  { icon: ScanSearch, title: "Normalize every signal", text: "Turn approved recon inputs into a clear, searchable asset inventory." },
  { icon: BrainCircuit, title: "Prioritize with context", text: "Separate observed evidence from AI interpretation and verification needs." },
  { icon: Network, title: "Map the surface", text: "Understand how scoped targets, assets, findings, and reports connect." },
  { icon: FileCheck2, title: "Report with confidence", text: "Create defensible security summaries from the data already in your workspace." },
];

export const Landing: React.FC = () => (
  <main className="min-h-screen overflow-hidden bg-[#05070a] text-slate-100 selection:bg-cyan-400/30">
    <div className="pointer-events-none fixed inset-0 opacity-40 [background-image:linear-gradient(rgba(34,211,238,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,.08)_1px,transparent_1px)] [background-size:42px_42px]" />
    <header className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
      <Link to="/" className="flex items-center gap-2 font-mono text-sm font-bold tracking-[.2em] uppercase"><ShieldCheck className="h-5 w-5 text-cyan-400" />ReconHub <span className="text-cyan-400">AI</span></Link>
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider">
        <Link className="hidden text-slate-400 hover:text-slate-100 sm:block" to="/login">Sign in</Link>
        <Link className="rounded border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 text-cyan-300 transition hover:bg-cyan-400/20" to="/register">Launch ReconHub</Link>
      </div>
    </header>

    <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-[1.1fr_.9fr] lg:pt-24">
      <div>
        <p className="mb-5 font-mono text-xs font-semibold tracking-[.22em] text-emerald-400 uppercase">Authorized security intelligence workspace</p>
        <h1 className="max-w-3xl text-5xl font-black leading-[.96] tracking-tight sm:text-6xl lg:text-7xl">Reconnaissance,<br /><span className="text-cyan-400">Reimagined.</span></h1>
        <p className="mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">Turn scattered authorized reconnaissance data into understandable, prioritized security intelligence — powered by AI.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/register" className="inline-flex items-center gap-2 rounded bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300">Launch ReconHub <ArrowRight className="h-4 w-4" /></Link>
          <a href="#workflow" className="rounded border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white">See how it works</a>
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-400" />Only owned, explicitly authorized, and educational-lab targets.</p>
      </div>

      <div className="relative border border-cyan-400/20 bg-[#0b1118] p-1 shadow-[0_0_80px_rgba(34,211,238,.08)]">
        <div className="border border-slate-800 bg-[#080b10] p-5 font-mono text-xs">
          <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-3 text-slate-500"><span>RECON ENGINE // DEMO</span><span className="flex items-center gap-1 text-emerald-400"><i className="h-1.5 w-1.5 rounded-full bg-emerald-400" />READY</span></div>
          <p className="text-cyan-300">$ scope.verify --target demo.reconhub.local</p>
          <p className="mt-2 text-slate-500">authorization: <span className="text-emerald-400">confirmed</span></p>
          <p className="mt-4 text-slate-300">[01] collecting approved telemetry</p><div className="my-2 h-1.5 overflow-hidden bg-slate-800"><div className="h-full w-4/5 bg-cyan-400" /></div>
          <p className="text-slate-300">[02] normalizing assets <span className="text-emerald-400">complete</span></p>
          <p className="mt-4 text-slate-500">assets: <span className="text-slate-200">24</span> &nbsp; findings: <span className="text-amber-300">7</span> &nbsp; source: <span className="text-cyan-300">DEMO</span></p>
        </div>
      </div>
    </section>

    <section id="workflow" className="relative border-y border-slate-900 bg-[#080b10]/80 py-16"><div className="mx-auto max-w-7xl px-6"><p className="font-mono text-xs tracking-[.2em] text-cyan-400 uppercase">The intelligence pipeline</p><div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-sm font-bold text-slate-300">{["RECON", "NORMALIZE", "CORRELATE", "ANALYZE", "PRIORITIZE", "VISUALIZE", "REPORT"].map((step, i) => <React.Fragment key={step}><span>{step}</span>{i < 6 && <ArrowRight className="h-4 w-4 text-cyan-500" />}</React.Fragment>)}</div></div></section>

    <section className="relative mx-auto max-w-7xl px-6 py-24"><div className="max-w-2xl"><p className="font-mono text-xs tracking-[.2em] text-emerald-400 uppercase">One workspace. Every signal.</p><h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">From raw data to real insight.</h2></div><div className="mt-12 grid gap-px border border-slate-800 bg-slate-800 sm:grid-cols-2">{capabilities.map(({ icon: Icon, title, text }) => <article key={title} className="bg-[#0d1117] p-7"><Icon className="h-5 w-5 text-cyan-400" /><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">{text}</p></article>)}</div></section>

    <footer className="relative border-t border-slate-900 px-6 py-8 text-center font-mono text-xs text-slate-500"><Terminal className="mr-2 inline h-4 w-4 text-cyan-500" />RECONHUB AI — DEFENSIVE ANALYSIS FOR AUTHORIZED SCOPE ONLY</footer>
  </main>
);

export default Landing;
