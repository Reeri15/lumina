import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, CalendarRange, Target, Flame,
  BarChart3, Users, User, Settings, Menu, X, Sparkles, Calendar, LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { title: "Daily Planner", path: "/daily", icon: CalendarDays },
  { title: "Monthly Planner", path: "/monthly", icon: Calendar },
  { title: "Yearly Planner", path: "/yearly", icon: CalendarRange },
  { title: "Goals", path: "/goals", icon: Target },
  { title: "Habits", path: "/habits", icon: Flame },
  { title: "Insights", path: "/insights", icon: BarChart3 },
  { title: "Social", path: "/social", icon: Users },
  { title: "Profile", path: "/profile", icon: User },
  { title: "Settings", path: "/settings", icon: Settings },
];

export function AppSidebar({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { profile, signOut } = useAuth();

  const level = profile?.level || 1;
  const xp = profile?.xp_points || 0;
  const xpPerLevel = 500;
  const xpPercent = ((xp % xpPerLevel) / xpPerLevel) * 100;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 py-6">
        <Sparkles className="h-6 w-6 text-primary" />
        <span className="font-heading text-xl font-bold text-foreground">Lumina</span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive ? "gradient-progress text-primary-foreground glow-progress" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}>
              <item.icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-2">
        <button onClick={signOut} className="flex items-center gap-2 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all min-h-[44px]">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="glass rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="gradient-xp h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">
              {level}
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Level {level}</p>
              <p className="text-[10px] text-muted-foreground">{xp} XP</p>
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <div className="h-full gradient-xp rounded-full transition-all duration-500" style={{ width: `${xpPercent}%` }} />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden lg:flex w-60 flex-col bg-sidebar border-r border-sidebar-border fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>
      <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass text-foreground min-h-[44px] min-w-[44px]">
        <Menu className="h-5 w-5" />
      </button>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40" />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="lg:hidden fixed inset-y-0 left-0 w-64 bg-sidebar border-r border-sidebar-border z-50">
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-muted-foreground min-h-[44px] min-w-[44px] flex items-center justify-center">
                <X className="h-5 w-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <main className="flex-1 lg:ml-60">
        <div className="p-4 md:p-6 lg:p-8 pt-14 lg:pt-8">{children}</div>
      </main>
    </div>
  );
}
