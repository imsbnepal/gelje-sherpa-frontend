import React, { useEffect, useState, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/api/auth";
import logo from "/assets/images/shriti_logo.png";
import LandingPage from "./pages/LandingPage";
import { AdminLayout } from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";


// Global sidebar state
const sidebarState = {
  isOpen: false,
  toggle: () => { },
};

// Lazy-loaded components
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));

const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// for setting pages

const Security = lazy(() => import("./pages/Setting/securityPage"));
const UsersPage = lazy(() => import("./pages/users/usersPage"));
const UserProfilePage = lazy(() => import("./pages/Profile/ProfilePage"));

const FAQPage = lazy(() => import("./components/faq/FAQ"));
const ContactFeedbackPage = lazy(() => import("./components/ContactFeedback"));

const Feedback = lazy(() => import("./pages/ContactUs/feedback"));
// Create a context for sidebar state
export const SidebarContext = React.createContext(sidebarState);

const App = () => {
  const { isAuthenticated, refreshToken, setUser, logout } = useAuthStore();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Function to toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Refresh token on app load
  useEffect(() => {
    const refreshAuthToken = async () => {
      setIsLoading(true);
      if (isAuthenticated && refreshToken) {
        try {
          const data = await authApi.refreshToken({ token: refreshToken });
          setUser({
            id: data.id,
            name: data.name,
            email: data.email,
            phone: data.phone,
            verified: data.verified,
          });
        } catch (error) {
          logout();
          // Force navigation to login page
          window.location.href = "/login";
          toast("Session Expired", {
            description: "Please log in again to continue.",
            style: { backgroundColor: "red", color: "white" },
          });
          return; // Return early to avoid setting isLoading to false
        }
      }
      setIsLoading(false);
    };

    refreshAuthToken();
  }, [isAuthenticated, refreshToken, setUser, logout]);

  // Protected route wrapper
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <>{children}</>;
  };

  // Redirect authenticated users away from auth pages
  const AuthRoute = ({ children }: { children: React.ReactNode }) => {
    if (isAuthenticated) {
      return <Navigate to="/home" replace />;
    }
    return <>{children}</>;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500/30" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-indigo-500 border-r-indigo-500" />
          <div className="absolute inset-2 animate-pulse rounded-full bg-indigo-500/20" />
        </div>
      </div>
    );
  }

  return (
    <SidebarContext.Provider
      value={{
        isOpen: isSidebarOpen,
        toggle: toggleSidebar,
      }}
    >
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            <div className="relative h-12 w-12">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/30" />
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-indigo-500 border-r-indigo-500" />
              <div className="absolute inset-2 animate-pulse rounded-full bg-indigo-500/20" />
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <AuthRoute>
                <LoginPage />
              </AuthRoute>
            }
          />

          <Route
            path="/home/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* <Route index element={<Index />} /> */}
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="activity" element={<AdminDashboard />} />
            <Route path="analytics" element={<AdminDashboard />} />
            <Route path="settings" element={<Security />} />
            <Route path="faq" element={<FAQPage />} />
            <Route path="contact-feedback" element={<ContactFeedbackPage />} />
            <Route path="profile" element={<UserProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
          <Route path="feedback" element={<Feedback />} />


        </Routes>
        <Toaster position="bottom-right" richColors />
      </Suspense>
    </SidebarContext.Provider>
  );
};

export default App;
