import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/UI";
import { DashboardLayout } from "./layouts/DashboardLayout";

// Pages
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { Dashboard } from "./pages/Dashboard";
import { TargetPrograms } from "./pages/TargetPrograms";
import { Targets } from "./pages/Targets";
import { TargetDetails } from "./pages/TargetDetails";
import { ReportBuilder } from "./pages/ReportBuilder";
import { Reports } from "./pages/Reports";
import { ReportDetails } from "./pages/ReportDetails";
import { ReconWorkspace } from "./pages/ReconWorkspace";
import { ReconSanitizer } from "./pages/ReconSanitizer";
import { Findings } from "./pages/Findings";
import { FindingDetails } from "./pages/FindingDetails";
import { CVEFeed } from "./pages/CVEFeed";
import { ActivityLog } from "./pages/ActivityLog";
import { Settings } from "./pages/Settings";
import { Profile } from "./pages/Profile";
import { NotFound } from "./pages/NotFound";
import { Landing } from "./pages/Landing";

// Route guards
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center font-mono text-xs">
        CONNECTING SECURE UPLINK TO COMMAND NODE...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center font-mono text-xs">
        CONNECTING SECURE UPLINK TO COMMAND NODE...
      </div>
    );
  }

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

            {/* Protected Workspace Command Center Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/programs" element={<ProtectedRoute><TargetPrograms /></ProtectedRoute>} />
            <Route path="/targets" element={<ProtectedRoute><Targets /></ProtectedRoute>} />
            <Route path="/targets/:programId" element={<ProtectedRoute><TargetDetails /></ProtectedRoute>} />
            <Route path="/recon" element={<ProtectedRoute><ReconWorkspace /></ProtectedRoute>} />
            <Route path="/sanitizer" element={<ProtectedRoute><ReconSanitizer /></ProtectedRoute>} />
            <Route path="/findings" element={<ProtectedRoute><Findings /></ProtectedRoute>} />
            <Route path="/findings/:id" element={<ProtectedRoute><FindingDetails /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/reports/builder" element={<ProtectedRoute><ReportBuilder /></ProtectedRoute>} />
            <Route path="/reports/:id" element={<ProtectedRoute><ReportDetails /></ProtectedRoute>} />
            <Route path="/cve" element={<ProtectedRoute><CVEFeed /></ProtectedRoute>} />
            <Route path="/activity" element={<ProtectedRoute><ActivityLog /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
