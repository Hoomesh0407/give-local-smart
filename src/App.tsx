import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./i18n";
import { AuthProvider } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Home from "./pages/Home";
import LanguageSelect from "./pages/LanguageSelect";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import NewDonation from "./pages/NewDonation";
import NewRequest from "./pages/NewRequest";
import Feed from "./pages/Feed";
import Notifications from "./pages/Notifications";
import Tutorials from "./pages/Tutorials";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";
import MatchDetail from "./pages/MatchDetail";
import UserProfile from "./pages/UserProfile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function Root() {
  const seen = typeof window !== 'undefined' ? localStorage.getItem('cdc.welcomed') : '1';
  if (!seen) return <Navigate to="/welcome" replace />;
  return <Home />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-right" richColors />
        <BrowserRouter>
          <Routes>
            <Route path="/welcome" element={<LanguageSelect />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Root />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/tutorials" element={<Tutorials />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/donate/new" element={<ProtectedRoute><NewDonation /></ProtectedRoute>} />
              <Route path="/request/new" element={<ProtectedRoute><NewRequest /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/matches/:id" element={<ProtectedRoute><MatchDetail /></ProtectedRoute>} />
              <Route path="/users/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
