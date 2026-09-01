import React, { createContext, useContext, useState, useEffect } from "react";
import { AlertTriangle, Loader2, X, CheckCircle, Info } from "lucide-react";

// ==========================================
// BUTTON
// ==========================================
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  disabled,
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-medium rounded transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const variants = {
    primary: "bg-emerald-600 hover:bg-emerald-500 text-[#04110D] focus:ring-emerald-500 border border-transparent",
    secondary: "bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 focus:ring-blue-500",
    danger: "bg-red-950 hover:bg-red-900 text-red-300 border border-red-900 focus:ring-red-500",
    success: "bg-emerald-600 hover:bg-emerald-500 text-[#04110D] focus:ring-emerald-500 border border-transparent",
    accent: "bg-blue-600 hover:bg-blue-500 text-white focus:ring-blue-500 border border-transparent",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-300 focus:ring-slate-500 border border-transparent",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
};

// ==========================================
// CARD
// ==========================================
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  action,
  className = "",
  ...props
}) => {
  return (
    <div
      className={`bg-slate-900/60 border border-slate-800/80 rounded-lg p-5 shadow-lg ${className}`}
      {...props}
    >
      {(title || subtitle || action) && (
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800/80">
          <div>
            {title && <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

// ==========================================
// BADGE
// ==========================================
interface BadgeProps {
  content: string;
  variant?: "info" | "success" | "warning" | "error" | "neutral" | "critical";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  content,
  variant = "neutral",
  className = "",
}) => {
  const styles = {
    neutral: "bg-slate-800 text-slate-300 border border-slate-700",
    info: "bg-blue-950/80 text-blue-400 border border-blue-800/60",
    success: "bg-emerald-950/80 text-emerald-400 border border-emerald-800/60",
    warning: "bg-yellow-950/80 text-yellow-400 border border-yellow-800/60",
    error: "bg-red-950/80 text-red-400 border border-red-800/60",
    critical: "bg-purple-950/80 text-purple-400 border border-purple-800/60 animate-pulse",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tracking-wide uppercase ${styles[variant]} ${className}`}
    >
      {content}
    </span>
  );
};

// ==========================================
// INPUT & SELECT
// ==========================================
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = "",
  id,
  ...props
}) => {
  return (
    <div className="w-full mb-4">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  error,
  className = "",
  id,
  ...props
}) => {
  return (
    <div className="w-full mb-4">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none transition-all ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-slate-950 text-slate-100">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

// ==========================================
// MODAL & CONFIRM DIALOG
// ==========================================
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className={`relative bg-slate-900 border border-slate-800 rounded-lg w-full ${sizeClasses[size]} shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-100 transition-colors p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

interface ConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  loading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="text-center p-3">
        <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <p className="text-sm text-slate-300 mb-6">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            Confirm Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// ==========================================
// STATES (LOADING, EMPTY, ERROR)
// ==========================================
export const LoadingState: React.FC<{ message?: string }> = ({
  message = "Loading Command Center state...",
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; message: string; action?: React.ReactNode }> = ({
  title,
  message,
  action,
}) => {
  return (
    <div className="border border-dashed border-slate-800 rounded-lg p-10 text-center flex flex-col items-center justify-center bg-slate-900/30">
      <Info className="w-10 h-10 text-slate-600 mb-3" />
      <h4 className="text-sm font-bold text-slate-300 mb-1">{title}</h4>
      <p className="text-xs text-slate-500 max-w-sm mb-5 leading-relaxed">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export const ErrorState: React.FC<{ message: string; retry?: () => void }> = ({
  message,
  retry,
}) => {
  return (
    <div className="border border-red-900 bg-red-950/20 rounded-lg p-6 text-center flex flex-col items-center justify-center max-w-xl mx-auto my-6">
      <AlertTriangle className="w-10 h-10 text-red-500 mb-3" />
      <h4 className="text-sm font-bold text-red-400 mb-1">Load Failure</h4>
      <p className="text-xs text-red-300 mb-4">{message}</p>
      {retry && (
        <Button variant="danger" size="sm" onClick={retry}>
          Retry Connection
        </Button>
      )}
    </div>
  );
};

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
export type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = (message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start justify-between p-4 rounded-md shadow-2xl border pointer-events-auto ${
              t.type === "success"
                ? "bg-slate-900 border-emerald-500 text-emerald-400"
                : t.type === "error"
                ? "bg-slate-900 border-red-500 text-red-400"
                : "bg-slate-900 border-blue-500 text-blue-400"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {t.type === "success" ? (
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : t.type === "error" ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              ) : (
                <Info className="w-4 h-4 shrink-0 text-blue-400" />
              )}
              <span className="text-xs font-semibold leading-normal">{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-slate-100 transition-colors ml-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// ==========================================
// SLIDER
// ==========================================
interface SliderProps {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  className?: string;
  id?: string;
}

export const Slider: React.FC<SliderProps> = ({ label, value, onChange, min = 0, max = 10, className = "", id }) => {
  return (
    <div className={`w-full mb-4 ${className}`}>
      {(label || value !== undefined) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <label htmlFor={id} className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>}
          <span className="text-xs font-mono text-blue-400 tabular-nums">{value}</span>
        </div>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
      />
    </div>
  );
};

// ==========================================
// TABS
// ==========================================
interface Tab {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (key: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex items-center gap-1 border-b border-slate-800/80 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
            activeTab === tab.key
              ? "text-blue-400 border-b-2 border-blue-500 bg-blue-950/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border-b-2 border-transparent"
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};

// ==========================================
// DATA TABLE
// ==========================================
interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  selectedId?: string;
  emptyMessage?: string;
}

export function DataTable<T>({ columns, data, keyExtractor, onRowClick, selectedId, emptyMessage = "No data available" }: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800/80">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-800/80 bg-slate-950/40">
            {columns.map((col) => (
              <th key={col.key} className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-10 text-center text-xs text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-slate-900/50 transition-colors ${
                  onRowClick ? "cursor-pointer hover:bg-slate-900/40" : ""
                } ${selectedId === keyExtractor(row) ? "bg-blue-950/20" : ""}`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="py-3 px-4 text-xs text-slate-300 align-middle">
                    {col.render ? col.render(row) : (row as any)[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// RISK SLIDER GROUP
// ==========================================
interface RiskSlidersProps {
  values: {
    confidentiality: number;
    integrity: number;
    availability: number;
    exploitability: number;
  };
  onChange: (key: string, val: number) => void;
}

export const RiskSliders: React.FC<RiskSlidersProps> = ({ values, onChange }) => {
  return (
    <div className="space-y-2">
      <Slider label="Impact on Confidentiality" value={values.confidentiality} onChange={(val) => onChange("confidentiality", val)} />
      <Slider label="Impact on Integrity" value={values.integrity} onChange={(val) => onChange("integrity", val)} />
      <Slider label="Impact on Availability" value={values.availability} onChange={(val) => onChange("availability", val)} />
      <Slider label="Exploitability" value={values.exploitability} onChange={(val) => onChange("exploitability", val)} />
    </div>
  );
};
