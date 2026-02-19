import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import Dashboard from "@/pages/Dashboard";
import DailyPlanner from "@/pages/DailyPlanner";
import Goals from "@/pages/Goals";
import Habits from "@/pages/Habits";
import Insights from "@/pages/Insights";
import Auth from "@/pages/Auth";
import PlaceholderPage from "@/components/PlaceholderPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-muted-foreground">Loading...</div>
    </div>
  );

  if (!user) return <Auth />;

  return (
    <AppSidebar>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/daily" element={<DailyPlanner />} />
        <Route path="/monthly" element={<PlaceholderPage title="Monthly Planner" description="Calendar view with monthly focus goals coming soon." />} />
        <Route path="/yearly" element={<PlaceholderPage title="Yearly Planner" description="Long-term milestone planning and vision board coming soon." />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/social" element={<PlaceholderPage title="Social" description="Accountability partners and shared goals coming soon." />} />
        <Route path="/profile" element={<PlaceholderPage title="Profile" description="Your profile, achievements, and XP history coming soon." />} />
        <Route path="/settings" element={<PlaceholderPage title="Settings" description="App preferences, themes, and notifications coming soon." />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppSidebar>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
