import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Target, Flame, TrendingUp, Zap, CalendarDays, Plus, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const containerVariants = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [habits, setHabits] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [t, g, h] = await Promise.all([
        supabase.from("tasks").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("goals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(3),
        supabase.from("habits").select("*").eq("user_id", user.id),
      ]);
      if (t.data) setTasks(t.data);
      if (g.data) setGoals(g.data);
      if (h.data) setHabits(h.data);
    };
    load();
  }, [user]);

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const totalTasks = tasks.length;
  const activeGoals = goals.length;
  const maxStreak = habits.length > 0 ? Math.max(...habits.map((h: any) => h.streak_count)) : 0;
  const habitsCompleted = habits.filter((h: any) => h.completed_today).length;
  const habitRate = habits.length > 0 ? Math.round((habitsCompleted / habits.length) * 100) : 0;

  const xpPerLevel = 500;
  const level = profile?.level || 1;
  const xp = profile?.xp_points || 0;
  const xpInLevel = xp % xpPerLevel;
  const xpPercent = (xpInLevel / xpPerLevel) * 100;

  const stats = [
    { label: "Tasks Today", value: `${completedTasks}/${totalTasks}`, icon: CheckCircle2, gradient: "gradient-daily", glow: "glow-daily" },
    { label: "Active Goals", value: `${activeGoals}`, icon: Target, gradient: "gradient-yearly", glow: "glow-yearly" },
    { label: "Best Streak", value: `${maxStreak} 🔥`, icon: Flame, gradient: "gradient-habit", glow: "" },
    { label: "Habit Rate", value: `${habitRate}%`, icon: TrendingUp, gradient: "gradient-progress", glow: "glow-progress" },
  ];

  const priorityClass = (p: string) => p === "high" ? "gradient-daily text-primary-foreground" : p === "medium" ? "gradient-monthly text-primary-foreground" : "bg-secondary text-secondary-foreground";

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
          Good morning{profile?.name ? `, ${profile.name}` : ""} ✨
        </h1>
        <p className="text-muted-foreground mt-1">Here's your life at a glance.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <motion.div key={stat.label} whileHover={{ scale: 1.03, y: -2 }} className={`${stat.gradient} ${stat.glow} rounded-xl p-4 md:p-5 transition-shadow`}>
            <stat.icon className="h-5 w-5 text-primary-foreground/80 mb-2" />
            <p className="text-2xl md:text-3xl font-heading font-bold text-primary-foreground">{stat.value}</p>
            <p className="text-xs text-primary-foreground/70 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              <h2 className="font-heading font-semibold text-foreground">Recent Tasks</h2>
            </div>
            <Link to="/daily" className="text-xs text-primary flex items-center gap-1 hover:underline">View all <ArrowRight className="h-3 w-3" /></Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No tasks yet. Go to Daily Planner to add some!</p>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <motion.div key={task.id} whileHover={{ x: 4 }} className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${task.status === "completed" ? "bg-secondary/50" : "bg-secondary/30 hover:bg-secondary/50"}`}>
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${task.status === "completed" ? "gradient-progress border-transparent" : "border-muted-foreground/30"}`}>
                    {task.status === "completed" && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                  </div>
                  <span className={`text-sm flex-1 ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityClass(task.priority)}`}>{task.priority}</span>
                </motion.div>
              ))}
            </div>
          )}
          <Link to="/daily" className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-dashed border-border text-muted-foreground text-sm hover:text-foreground hover:border-primary/50 transition-colors min-h-[44px]">
            <Plus className="h-4 w-4" /> Add Task
          </Link>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-accent" />
              <h2 className="font-heading font-semibold text-foreground">Goals</h2>
            </div>
            <Link to="/goals" className="text-xs text-primary flex items-center gap-1 hover:underline">View all <ArrowRight className="h-3 w-3" /></Link>
          </div>
          {goals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No goals yet.</p>
          ) : (
            <div className="space-y-5">
              {goals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-foreground">{goal.title}</span>
                    <span className="text-xs text-muted-foreground">{goal.current_progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${goal.current_progress}%` }} transition={{ duration: 1, ease: "easeOut" }} className="h-full rounded-full gradient-progress" />
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 block">{goal.category}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="glass rounded-xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <Zap className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">Level {level}</h2>
          <span className="text-xs text-muted-foreground ml-auto">{xp} / {level * xpPerLevel} XP</span>
        </div>
        <div className="h-3 rounded-full bg-secondary overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${xpPercent}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full rounded-full gradient-xp animate-glow-pulse" />
        </div>
      </motion.div>
    </motion.div>
  );
}
