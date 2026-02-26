// src/App.tsx
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RequireAdmin } from "@/components/RequireAdmin";
import ChoosePlanPage from "./pages/ChoosePlanPage";
import Index from "./pages/Index";
import PricingPage from "./pages/PricingPage";
import PublicLinkPage from "./pages/PublicLinkPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import LinksPage from "./pages/LinksPage";
import QrCodePage from "./pages/QrCodePage";
import PdfCardPage from "./pages/PdfCardPage";
import SettingsPage from "./pages/SettingsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AppearancePage from "./pages/AppearancePage";
import NotFound from "./pages/NotFound";

// Admin pages (you should have created these)
import AdminOverviewPage from "./pages/AdminOverviewPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminUserDetailPage from "./pages/AdminUserDetailPage";
// If you have an AdminCouponsPage, import it too:
import AdminCouponsPage from "./pages/AdminCouponsPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public marketing / auth */}
            <Route path="/" element={<Index />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Creator dashboard (authenticated users) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/links"
              element={
                <ProtectedRoute>
                  <LinksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/qr-code"
              element={
                <ProtectedRoute>
                  <QrCodePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/pdf-card"
              element={
                <ProtectedRoute>
                  <PdfCardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/analytics"
              element={
                <ProtectedRoute>
                  <AnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/appearance"
              element={
                <ProtectedRoute>
                  <AppearancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin console (super admin) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <RequireAdmin>
                    <AdminOverviewPage />
                  </RequireAdmin>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute>
                  <RequireAdmin>
                    <AdminUsersPage />
                  </RequireAdmin>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/:id"
              element={
                <ProtectedRoute>
                  <RequireAdmin>
                    <AdminUserDetailPage />
                  </RequireAdmin>
                </ProtectedRoute>
              }
            />
            {/* If you have AdminCouponsPage, add: */}
            
            <Route
              path="/admin/coupons"
              element={
                <ProtectedRoute>
                  <RequireAdmin>
                    <AdminCouponsPage />
                  </RequireAdmin>
                </ProtectedRoute>
              }
            />

            <Route
              path="/choose-plan"
              element={
              <ProtectedRoute>
                <ChoosePlanPage />
              </ProtectedRoute>
              }
            />
           

            {/* Public profile / demo */}
            <Route path="/demo" element={<PublicLinkPage />} />
            {/* You probably also have /:username routed to PublicLinkPage elsewhere */}

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;