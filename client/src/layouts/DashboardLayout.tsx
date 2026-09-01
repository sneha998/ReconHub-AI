import React, { useState, useEffect, useCallback } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  LayoutDashboard,
  Briefcase,
  FileEdit,
  Sparkles,
  Bug,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  Globe,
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Target Programs", path: "/programs", icon: Briefcase },
    { name: "Targets", path: "/targets", icon: Globe },
    { name: "Recon Workspace", path: "/recon", icon: FileEdit },
    { name: "Sanitizer", path: "/sanitizer", icon: Sparkles },
    { name: "Findings", path: "/findings", icon: Bug },
    { name: "Reports", path: "/reports", icon: FileEdit },
    { name: "CVE Feed", path: "/cve", icon: ShieldAlert },
    { name: "Activity", path: "/activity", icon: Activity },
    { name: "Profile", path: "/profile", icon: Shield },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const [cveStatus, setCveStatus] = useState<"connected" | "degraded">("degraded");

  useEffect(() => {
    const checkCve = async () => {
      try {
        const res = await api.get("/cve/latest?keyword=apache&resultsPerPage=1");
        if (res.data?.success) {
          setCveStatus(res.data.degraded ? "degraded" : "connected");
        } else {
          setCveStatus("degraded");
        }
      } catch {
        setCveStatus("degraded");
      }
    };
    checkCve();
    const id = setInterval(checkCve, 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get("/notifications");
        const data = Array.isArray(res.data) ? res.data : [];
        setNotifications(data);
        setUnreadCount(data.filter((n: any) => !n.read).length);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
        setNotifications([]);
        setUnreadCount(0);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex overflow-hidden">
      {/* SIDEBAR - DESKTOP */}
      <aside
        className={`hidden md:flex flex-col bg-slate-950 border-r border-slate-900 transition-all duration-300 relative ${
          sidebarCollapsed ? "w-[72px]" : "w-[272px]"
        }`}
      >
        {/* LOGO AREA */}
        <div className="h-16 flex items-center px-5 border-b border-slate-900 justify-between">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-blue-500 shrink-0" />
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-xs tracking-widest text-slate-100 uppercase leading-tight">
                  Recon<span className="text-blue-500">Hub</span> AI
                </span>
                <span className="text-[9px] text-slate-500 font-mono tracking-wider">v1.0.0-stable</span>
              </div>
            )}
          </Link>
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-slate-400 hover:text-slate-100 p-1 rounded hover:bg-slate-900 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* COLLAPSE BUTTON WHEN COLLAPSED */}
        {sidebarCollapsed && (
          <div className="flex justify-center py-3 border-b border-slate-900">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-slate-400 hover:text-slate-100 p-1 rounded hover:bg-slate-900 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-all duration-150 group ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* BOTTOM STATUS */}
        <div className="p-4 border-t border-slate-900">
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="SESSION: ENCRYPTED & LIVE" />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Session: Encrypted & Live</span>
            </div>
          )}
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOPBAR */}
        <header className="h-16 bg-slate-950 border-b border-slate-900 flex items-center justify-between px-4 md:px-6 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Global Search Trigger */}
            <button
              onClick={openSearch}
              className="hidden sm:flex items-center gap-2 bg-slate-900/60 border border-slate-800 rounded-md px-3 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-all w-64 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Search targets, IPs, reports, tools...</span>
              <kbd className="ml-auto text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
            </button>
          </div>

          {/* USER INFO & METRICS */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 mr-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">CVE Feed:</span>
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                cveStatus === "connected"
                  ? "bg-emerald-950/40 text-emerald-400 border-emerald-800/60"
                  : "bg-amber-950/40 text-amber-400 border-amber-800/60"
              }`}>
                <span className={`w-1 h-1 rounded-full animate-pulse ${
                  cveStatus === "connected" ? "bg-emerald-500" : "bg-amber-500"
                }`} />
                {cveStatus === "connected" ? "Connected" : "Degraded"}
              </span>
            </div>

            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="text-slate-400 hover:text-slate-100 relative p-1.5 rounded hover:bg-slate-900 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-10 w-80 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Notifications</span>
                    <button onClick={() => setNotificationsOpen(false)} className="text-slate-400 hover:text-slate-100 cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">No notifications.</p>
                  ) : (
                    <div className="divide-y divide-slate-800">
                      {notifications.slice(0, 10).map((n: any) => (
                        <div
                          key={n._id}
                          className={`p-3 text-left hover:bg-slate-800/40 transition-colors cursor-pointer ${n.read ? "opacity-60" : ""}`}
                          onClick={async () => {
                            if (!n.read) {
                              try {
                                await api.patch(`/notifications/${n._id}/read`);
                                setNotifications(notifications.map((notif: any) => notif._id === n._id ? { ...notif, read: true } : notif));
                                setUnreadCount((prev: number) => Math.max(0, prev - 1));
                              } catch (err) {
                                console.error(err);
                              }
                            }
                            if (n.link) navigate(n.link);
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{n.title}</span>
                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1" />}
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed line-clamp-2">{n.message}</p>
                          <span className="text-[10px] text-slate-600 font-mono mt-1 block">{new Date(n.createdAt).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-900">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-200">{user?.name || "Ethical Researcher"}</span>
                <span className="text-[10px] text-slate-500 capitalize tracking-widest font-mono">
                  {user?.role || "researcher"}
                </span>
              </div>
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name || "Recon"}`}
                alt="Researcher terminal"
                className="w-8 h-8 rounded-full border border-blue-500/30 bg-[#030712] p-0.5 object-cover"
              />
            </div>
          </div>
        </header>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative bg-slate-950 w-64 max-w-xs flex flex-col border-r border-slate-900 animate-in slide-in-from-left duration-200">
              <div className="h-16 flex items-center justify-between px-5 border-b border-slate-900">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-5 h-5 text-blue-500" />
                  <span className="font-bold text-xs tracking-widest text-slate-100 uppercase">
                    Recon<span className="text-blue-500">Hub</span> AI
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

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
        <main className="flex-1 overflow-y-auto bg-[#030712]">
          <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>

        {/* SEARCH COMMAND PALETTE */}
        {searchOpen && <SearchCommand onClose={() => setSearchOpen(false)} />}
      </div>
    </div>
  );
};

// ==========================================
// SEARCH COMMAND PALETTE
// ==========================================
type SearchHitType = "program" | "asset" | "finding" | "report";

interface SearchItem {
  key: string;
  label: string;
  type: SearchHitType;
  icon: React.ReactNode;
  href?: string;
}

const STATIC_TOOLS: SearchItem[] = [
  { key: "tool-sanitizer", label: "Recon Sanitizer", type: "program", icon: <Sparkles className="w-4 h-4" />, href: "/sanitizer" },
  { key: "tool-workspace", label: "Recon Workspace", type: "program", icon: <FileEdit className="w-4 h-4" />, href: "/recon" },
  { key: "tool-reports", label: "Report Builder", type: "program", icon: <FileEdit className="w-4 h-4" />, href: "/reports/builder" },
  { key: "tool-cve", label: "CVE Feed", type: "program", icon: <ShieldAlert className="w-4 h-4" />, href: "/cve" },
  { key: "tool-findings", label: "Findings Workspace", type: "program", icon: <Bug className="w-4 h-4" />, href: "/findings" },
  { key: "tool-activity", label: "Activity Log", type: "program", icon: <Activity className="w-4 h-4" />, href: "/activity" },
];

const TYPE_LABELS: Record<SearchHitType, string> = {
  program: "Programs",
  asset: "Assets",
  finding: "Findings",
  report: "Reports",
};

const TYPE_ICONS: Record<SearchHitType, React.ReactNode> = {
  program: <Briefcase className="w-4 h-4" />,
  asset: <Globe className="w-4 h-4" />,
  finding: <Bug className="w-4 h-4" />,
  report: <FileEdit className="w-4 h-4" />,
};

const hitToItem = (h: any): SearchItem => {
  if (h.type === "program") {
    return {
      key: `p-${h._id}`,
      label: h.name,
      type: "program",
      icon: TYPE_ICONS.program,
      href: `/targets/${h._id}`,
    };
  }
  if (h.type === "asset") {
    return {
      key: `a-${h._id}`,
      label: h.domain,
      type: "asset",
      icon: TYPE_ICONS.asset,
      href: `/targets`,
    };
  }
  if (h.type === "finding") {
    return {
      key: `f-${h._id}`,
      label: h.title,
      type: "finding",
      icon: TYPE_ICONS.finding,
      href: `/findings`,
    };
  }
  return {
    key: `r-${h._id}`,
    label: h.title,
    type: "report",
    icon: TYPE_ICONS.report,
    href: `/reports`,
  };
};

interface SearchCommandProps {
  onClose: () => void;
}

const SearchCommand: React.FC<SearchCommandProps> = ({ onClose }) => {
  const [query, setQuery] = useState("");
  const [remoteResults, setRemoteResults] = useState<any>({ programs: [], assets: [], findings: [], reports: [] });
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setRemoteResults({ programs: [], assets: [], findings: [], reports: [] });
      return;
    }
    let active = true;
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query.trim())}`);
        if (active && res.data?.success) setRemoteResults(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setSearching(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(t); };
  }, [query]);

  const dynamicItems: SearchItem[] = ([] as SearchItem[]).concat(
    remoteResults.programs?.map(hitToItem) || [],
    remoteResults.assets?.map(hitToItem) || [],
    remoteResults.findings?.map(hitToItem) || [],
    remoteResults.reports?.map(hitToItem) || [],
  );
  const itemsToShow = query.trim() ? dynamicItems : STATIC_TOOLS;

  const grouped = itemsToShow.reduce<Record<string, SearchItem[]>>((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const handleSelect = (item: SearchItem) => {
    if (item.href) navigate(item.href);
    onClose();
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search targets, IPs, CVEs, programs, findings..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {searching && <span className="text-[10px] text-slate-500 font-mono animate-pulse">SCANNING...</span>}
          <kbd className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded font-mono border border-slate-700">ESC</kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {Object.entries(grouped).length === 0 && (
            <p className="text-center text-xs text-slate-500 py-8">
              {query.trim() ? "No results found." : "Type to search programs, assets, findings, reports."}
            </p>
          )}

          {Object.entries(grouped).map(([type, items]) => (
            <div key={type} className="mb-2">
              <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {TYPE_LABELS[type as SearchHitType] || "Tools"}
              </div>
              {items.map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm text-slate-300 hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <span className="text-slate-500 shrink-0">{item.icon}</span>
                  <span className="font-mono text-xs truncate">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="px-4 py-2 border-t border-slate-800 flex items-center gap-4 text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5"><kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">↵</kbd> Open</span>
          <span className="flex items-center gap-1.5"><kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
};

export { SearchCommand };
