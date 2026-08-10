import React, { createContext, useContext, useState, useEffect } from "react";
import { AlertTriangle, Loader2, X, CheckCircle, Info } from "lucide-react";

// ==========================================
// BUTTON (Rounded but not overly pill-shaped, premium SaaS look)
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
  const baseStyle = "inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-cyber-cyan disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tracking-wide";

  const variants = {
    primary: "bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold shadow-cyber hover:shadow-[0_0_20px_rgba(6,182,212,0.35)] border border-transparent",
    secondary: "bg-[#0b1329] hover:bg-[#121c38] text-cyan-400 border border-cyan-950 hover:border-cyan-800/80 shadow-[0_0_15px_rgba(6,182,212,0.05)]",
    danger: "bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-900/50 focus:ring-red-500",
    success: "bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-400 border border-emerald-900/50 focus:ring-emerald-500",
    accent: "bg-purple-950/30 hover:bg-purple-900/40 text-purple-400 border border-purple-900/50 focus:ring-purple-500",
    ghost: "bg-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-100 border border-transparent",
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider",
    md: "px-4.5 py-2 text-xs font-mono uppercase tracking-wider",
    lg: "px-5.5 py-2.5 text-sm uppercase tracking-wider",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
      {children}
    </button>
  );
};

// ==========================================
// CARD (16-20px radius, subtle border, light glow, dark surface)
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
      className={`bg-[#060a13]/90 border border-slate-900 rounded-2xl p-5.5 shadow-cyber hover:border-slate-800/80 transition-all duration-300 relative ${className}`}
      {...props}
    >
      {(title || subtitle || action) && (
        <div className="flex items-center justify-between mb-4.5 pb-3.5 border-b border-slate-900/80">
          <div>
            {title && (
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                {title}
              </h3>
            )}
            {subtitle && <p className="text-[10px] text-slate-500 font-mono uppercase mt-1 tracking-wider">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

// ==========================================
// BADGE (CRITICAL, HIGH, MEDIUM, LOW, INFO)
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
    neutral: "bg-slate-950/80 text-slate-400 border border-slate-800/80",
    info: "bg-cyan-950/40 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]",
    success: "bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]",
    warning: "bg-amber-950/40 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]",
    error: "bg-red-950/40 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]",
    critical: "bg-purple-950/40 text-purple-400 border border-purple-500/30 animate-pulse shadow-[0_0_12px_rgba(168,85,247,0.15)]",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded font-mono text-[9px] font-bold uppercase tracking-widest ${styles[variant]} ${className}`}
    >
      {content}
    </span>
  );
};

// ==========================================
// INPUT & SELECT (Sleek minimalist glow focus states)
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
    <div className="w-full mb-4.5">
      {label && (
        <label htmlFor={id} className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-700 font-mono focus:outline-none transition-all duration-150 ${className}`}
        {...props}
      />
      {error && <p className="text-[10px] text-red-500 mt-1 font-mono uppercase tracking-wider">{error}</p>}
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
    <div className="w-full mb-4.5">
      {label && (
        <label htmlFor={id} className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest font-mono">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full bg-[#030611] border border-slate-900 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-3.5 py-2 text-xs text-slate-100 font-mono focus:outline-none transition-all duration-150 ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-slate-950 text-slate-100">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-[10px] text-red-500 mt-1 font-mono uppercase tracking-wider">{error}</p>}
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
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} />

      <div className={`relative bg-[#060a13] border border-slate-800 rounded-2xl w-full ${sizeClasses[size]} shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150`}>
        <div className="flex items-center justify-between px-5.5 py-4 border-b border-slate-900 bg-slate-950/20">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping" />
            {title}
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-100 transition-colors p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5.5 overflow-y-auto flex-1">{children}</div>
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
      <div className="text-center p-3 font-mono">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4 animate-pulse" />
        <p className="text-xs text-slate-300 mb-6 leading-relaxed uppercase">{message}</p>
        <div className="flex items-center justify-center gap-3.5">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            Purge data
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
    <div className="flex flex-col items-center justify-center p-12 text-center font-mono">
      <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-4" />
      <p className="text-xs text-cyan-500/80 uppercase tracking-widest animate-pulse">{message}</p>
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; message: string; action?: React.ReactNode }> = ({
  title,
  message,
  action,
}) => {
  return (
    <div className="border border-dashed border-slate-800 rounded-2xl p-10 text-center flex flex-col items-center justify-center bg-slate-950/20 font-mono">
      <Info className="w-8 h-8 text-slate-600 mb-3" />
      <h4 className="text-xs font-bold text-slate-300 mb-1 uppercase tracking-wider">{title}</h4>
      <p className="text-[10px] text-slate-500 max-w-sm mb-5 leading-relaxed uppercase">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export const ErrorState: React.FC<{ message: string; retry?: () => void }> = ({
  message,
  retry,
}) => {
  return (
    <div className="border border-red-900 bg-red-950/15 rounded-2xl p-6 text-center flex flex-col items-center justify-center max-w-xl mx-auto my-6 font-mono">
      <AlertTriangle className="w-8 h-8 text-red-500 mb-3" />
      <h4 className="text-xs font-bold text-red-400 mb-1 uppercase tracking-wider">Telemetry Link Failure</h4>
      <p className="text-[10px] text-red-300/80 mb-4 uppercase">{message}</p>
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
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none font-mono">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start justify-between p-4 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.6)] border pointer-events-auto ${
              t.type === "success"
                ? "bg-[#060a13] border-emerald-500/30 text-emerald-400"
                : t.type === "error"
                ? "bg-[#060a13] border-red-500/30 text-red-400"
                : "bg-[#060a13] border-cyan-500/30 text-cyan-400"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {t.type === "success" ? (
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
              ) : t.type === "error" ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 animate-bounce" />
              ) : (
                <Info className="w-4 h-4 shrink-0 text-cyan-400 animate-pulse" />
              )}
              <span className="text-[10px] font-bold leading-normal uppercase tracking-wider">{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-500 hover:text-slate-100 transition-colors ml-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
