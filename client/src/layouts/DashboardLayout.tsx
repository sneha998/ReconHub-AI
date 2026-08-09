import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Briefcase,
  Target as TargetIcon,
  Globe,
  Sparkles,
  Bug,
  FileEdit,
  Activity,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard, bullet: "▣" },
    { name: "Programs", path: "/programs", icon: Briefcase, bullet: "◎" },
    { name: "Targets", path: "/targets", icon: TargetIcon, bullet: "◉" },
    { name: "Recon Workspace", path: "/recon", icon: Globe, bullet: "⌁" },
    { name: "Dedicated Sanitizer", path: "/sanitizer", icon: Sparkles, bullet: "✦" },
    { name: "Findings", path: "/findings", icon: Bug, bullet: "⚠" },
    { name: "AI Reports", path: "/ai-reports", icon: FileEdit, bullet: "✧" },
    { name: "Live Intel", path: "/live-intel", icon: Activity, bullet: "◌" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim() !== "") {
      navigate(`/findings?search=${encodeURIComponent(searchVal)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-200 flex overflow-hidden font-sans">
      {/* SIDEBAR - DESKTOP */}
      <aside
        className={`hidden md:flex flex-col bg-[#050811] border-r border-[#0d1527] transition-all duration-300 relative ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* LOGO AREA (Target/Circuit Abstract Logo) */}
        <div className="h-18 flex flex-col justify-center px-5 border-b border-[#0d1527] relative bg-slate-950/20">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              {/* Abstract Radar/Circuit Logo */}
              <div className="relative w-7 h-7 flex items-center justify-center shrink-0">
                <div className="absolute inset-0 rounded-full border border-cyan-500/40 animate-ping opacity-30" />
                <div className="absolute w-5 h-5 rounded-full border-2 border-cyan-500 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
              </div>
              {!sidebarCollapsed && (
                <div className="text-left">
                  <span className="font-bold text-[13px] tracking-widest text-slate-100 uppercase block leading-none font-mono">
                    RECONHUB<span className="text-cyan-400">.AI</span>
                  </span>
                  <span className="text-[8px] text-slate-500 font-mono tracking-widest uppercase block mt-1">
                    COMMAND CENTRE
                  </span>
                </div>
              )}
            </Link>
            {!sidebarCollapsed && (
              <button
                onClick={() => setSidebarCollapsed(true)}
                className="text-slate-500 hover:text-slate-200 p-1 rounded hover:bg-slate-950/40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>
          {sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="absolute right-[-10px] top-7 bg-cyan-600 hover:bg-cyan-500 text-slate-950 p-0.5 rounded-full border border-slate-950 z-20 cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest font-mono transition-all duration-150 ${
                  isActive
                    ? "bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 shadow-cyber"
                    : "text-slate-500 hover:text-slate-200 hover:bg-slate-950/40 border border-transparent"
                }`
              }
            >
              <span className="text-xs shrink-0 text-cyan-500/80">{item.bullet}</span>
              {!sidebarCollapsed && <span>{item.name}</span>}
            </NavLink>
          ))}

          <div className="border-t border-[#0d1527] my-4 pt-4" />

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest font-mono transition-all duration-150 ${
                isActive
                  ? "bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 shadow-cyber"
                  : "text-slate-500 hover:text-slate-200 hover:bg-slate-950/40 border border-transparent"
              }`
            }
          >
            <SettingsIcon className="w-4 h-4 shrink-0 text-slate-500" />
            {!sidebarCollapsed && <span>Settings</span>}
          </NavLink>
        </nav>

        {/* BOTTOM USER TERMINAL SECTION */}
        <div className="p-4.5 border-t border-[#0d1527] bg-[#03060f]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=sneha`}
                alt="Sneha profile avatar"
                className="w-8.5 h-8.5 rounded-lg border border-cyan-500/30 bg-[#030611] p-0.5 object-cover"
              />
              {!sidebarCollapsed && (
                <div className="text-left font-mono">
                  <span className="text-[11px] font-bold text-slate-200 block">Sneha</span>
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider block">Security Researcher</span>
                  <span className="text-[8px] text-emerald-400 flex items-center gap-1 font-bold mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" /> ONLINE
                  </span>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                onClick={handleLogout}
                className="text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-red-950/10 cursor-pointer transition-colors"
                title="Disconnect node"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* MOBILE DISPLAY HEADER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOP NAVBAR */}
        <header className="h-16 bg-[#050811] border-b border-[#0d1527] flex items-center justify-between px-5 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Global Search with ⌘ K */}
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Global telemetry search..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="bg-[#030611] border border-slate-900 rounded-lg pl-9.5 pr-14 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 w-64 font-mono transition-all"
              />
              <span className="absolute right-3.5 text-[9px] font-mono text-slate-600 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-900 pointer-events-none select-none">
                ⌘ K
              </span>
            </form>
          </div>

          {/* TELEMETRY STATUS */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 border border-emerald-950 bg-emerald-950/10 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-widest">
                Uplink Secured
              </span>
            </div>

            {/* Notification Bell */}
            <button className="text-slate-400 hover:text-slate-100 relative p-1.5 rounded hover:bg-slate-950/40 cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
            </button>
          </div>
        </header>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative bg-[#050811] w-64 max-w-xs flex flex-col border-r border-[#0d1527] animate-in slide-in-from-left duration-200">
              <div className="h-16 flex items-center justify-between px-5 border-b border-slate-900 bg-slate-950/20">
                <span className="font-bold text-xs tracking-widest text-slate-100 uppercase font-mono">
                  RECONHUB<span className="text-cyan-400">.AI</span>
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* NAV */}
              <nav className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto">
                {menuItems.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest font-mono transition-all duration-150 ${
                        isActive ? "bg-cyan-950/40 border border-cyan-500/20 text-cyan-400" : "text-slate-400 hover:bg-slate-950/40"
                      }`
                    }
                  >
                    <span className="text-xs shrink-0 text-cyan-500">{item.bullet}</span>
                    <span>{item.name}</span>
                  </NavLink>
                ))}
              </nav>

              {/* LOGOUT */}
              <div className="p-4 border-t border-slate-900 bg-slate-950/40">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest font-mono text-red-400 hover:bg-red-950/20 w-full transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Disconnect node</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN BODY PORTAL */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-[#02040a]">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
