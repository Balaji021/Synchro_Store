import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { BillingProvider } from "@/context/BillingContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Pages
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminInventory from "./pages/admin/Inventory";
import AdminVendors from "./pages/admin/Vendors";
import AdminReports from "./pages/admin/Reports";
import AdminBills from "./pages/admin/Bills";
import VoiceToText from "./pages/admin/VoiceToText";

// Vendor Pages
import VendorDashboard from "./pages/vendor/Dashboard";
import VendorBilling from "./pages/vendor/Billing";
import VendorInventory from "./pages/vendor/Inventory";
import AIToolsPage from "./pages/vendor/AIToolsPage";
import ManageBills from "./pages/vendor/ManageBills";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
        <BillingProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Login />} />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/inventory"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminInventory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/vendors"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminVendors />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminReports />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/bills"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminBills />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/voice-to-text"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <VoiceToText />
                    </ProtectedRoute>
                  }
                />

                {/* Vendor Routes */}
                <Route
                  path="/vendor"
                  element={
                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                      <VendorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vendor/billing"
                  element={
                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                      <VendorBilling />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vendor/inventory"
                  element={
                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                      <VendorInventory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vendor/ai-tools"
                  element={
                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                      <AIToolsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vendor/bills"
                  element={
                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                      <ManageBills />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </BillingProvider>
      </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
