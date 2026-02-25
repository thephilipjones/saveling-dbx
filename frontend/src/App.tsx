import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { LandingPage } from "@/components/layout/LandingPage";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { ProfilePicker } from "@/components/auth/ProfilePicker";
import { AdultDashboard } from "@/components/dashboard/AdultDashboard";
import { ChildDashboard } from "@/components/dashboard/ChildDashboard";
import { SettingsPage } from "@/components/layout/SettingsPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/auth/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<LoginForm />} />
        <Route path="/auth/signup" element={<SignupForm />} />
        <Route
          path="/auth/profile-picker"
          element={
            <ProtectedRoute>
              <ProfilePicker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AdultDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/child/:id"
          element={
            <ProtectedRoute>
              <ChildDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
