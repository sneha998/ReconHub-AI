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
  ShieldAlert,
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
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Programs", path: "/programs", icon: Briefcase },
    { name: "Targets", path: "/targets", icon: TargetIcon },
    { name: "Recon Workspace", path: "/recon", icon: Globe },
    { name: "Dedicated Sanitizer", path: "/sanitizer", icon: Sparkles },
    { name: "Findings", path: "/findings", icon: Bug },
    { name: "AI Reports", path: "/ai-reports", icon: FileEdit },
    { name: "Live Intel", path: "/live-intel", icon: Activity },
    { name: "Settings", path: "/settings", icon: SettingsIcon },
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
    <div className="min-h-screen bg-[#030712] text-slate-100 flex overflow-hidden">
      {/* SIDEBAR - DESKTOP */}
      <aside
        className={`hidden md:flex flex-col bg-slate-950 border-r border-slate-900 transition-all duration-300 relative ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* LOGO AREA */}
        <div className="h-16 flex items-center px-5 border-b border-slate-900 justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-blue-500 shrink-0" />
            {!sidebarCollapsed && (
              <span className="font-bold text-xs tracking-widest text-slate-100 uppercase">
                Recon<span className="text-blue-500">Hub</span> AI
              </span>
            )}
          </Link>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-slate-400 hover:text-slate-100 p-1 rounded hover:bg-slate-900 cursor-pointer"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT AREA */}
        <div className="p-4 border-t border-slate-900">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded text-[11px] font-semibold uppercase tracking-wider text-red-400 hover:text-red-300 hover:bg-red-950/20 w-full transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>System Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOPBAR */}
        <header className="h-16 bg-slate-950 border-b border-slate-900 flex items-center justify-between px-5 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Global Search Bar */}
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center relative max-w-xs">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Global telemetry search..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="bg-[#030712] border border-slate-900 rounded pl-9 pr-4 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-64 transition-all"
              />
            </form>
          </div>

          {/* USER INFO & METRICS */}
          <div className="flex items-center gap-4.5">
            <button className="text-slate-400 hover:text-slate-100 relative p-1.5 rounded hover:bg-slate-900 cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
            </button>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-900">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-200">{user?.name || "Ethical Researcher"}</span>
                <span className="text-[10px] text-slate-500 capitalize tracking-widest font-mono">
                  ROLE: {user?.role || "researcher"}
                </span>
              </div>
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name || "Recon"}`}
                alt="Researcher terminal"
                className="w-8 h-8 rounded-full border border-blue-500/50 bg-[#030712] p-0.5 object-cover"
              />
            </div>
          </div>
        </header>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative bg-slate-955 w-64 max-w-xs flex flex-col border-r border-slate-900 animate-in slide-in-from-left duration-200 bg-[#030712]">
              <div className="h-16 flex items-center justify-between px-5 border-b border-slate-900">
                <span className="font-bold text-xs tracking-wider text-slate-100 uppercase">
                  Recon<span className="text-blue-500">Hub</span> AI
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* NAV */}
              <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
                {menuItems.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-all duration-150 ${
                        isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-900/60"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </NavLink>
                ))}
              </nav>

              {/* LOGOUT */}
              <div className="p-4 border-t border-slate-900">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded text-[11px] font-semibold uppercase tracking-wider text-red-400 hover:bg-red-950/20 w-full transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN DISPLAY PORT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-[#030712]">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
