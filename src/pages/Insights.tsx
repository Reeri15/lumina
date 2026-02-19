import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Flame, Target, Brain } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function Insights() {
  const { user } = useAuth();
  const [taskCount, setTaskCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [goalCount, setGoalCount] = useState(0);
  const [avgGoalProgress, setAvgGoalProgress] = useState(0);
  const [habitCount, setHabitCount] = useState(0);
  const [habitCompletedCount, setHabitCompletedCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [t, g, h] = await Promise.all([
        supabase.from("tasks").select("*").eq("user_id", user.id),
        supabase.from("goals").select("*").eq("user_id", user.id),
        supabase.from("habits").select("*").eq("user_id", user.id),
      ]);
      if (t.data) { setTaskCount(t.data.length); setCompletedCount(t.data.filter((x: any) => x.status === "completed").length); }
      if (g.data) { setGoalCount(g.data.length); setAvgGoalProgress(g.data.length > 0 ? Math.round(g.data.reduce((a: number, b: any) => a + b.current_progress, 0) / g.data.length) : 0); }
      if (h.data) { setHabitCount(h.data.length); setHabitCompletedCount(h.data.filter((x: any) => x.completed_today).length); }
    };
    load();
  }, [user]);

  const taskRate = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;
  const habitRate = habitCount > 0 ? Math.round((habitCompletedCount / habitCount) * 100) : 0;

  const categories = [
    { name: "Task Completion", score: taskRate, icon: TrendingUp, gradient: "gradient-daily" },
    { name: "Goal Progress", score: avgGoalProgress, icon: Target, gradient: "gradient-progress" },
    { name: "Habit Consistency", score: habitRate, icon: Flame, gradient: "gradient-habit" },
  ];

  const avgScore = categories.length > 0 ? Math.round(categories.reduce((a, b) => a + b.score, 0) / categories.length) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Insights</h1>
        <p className="text-muted-foreground mt-1">Your productivity analytics.</p>
      </div>

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">Overall Score</h2>
          <span className="ml-auto text-2xl font-heading font-bold text-gradient-progress">{avgScore}%</span>
        </div>
        <div className="h-3 rounded-full bg-secondary overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${avgScore}%` }} transition={{ duration: 1 }} className="h-full rounded-full gradient-progress" />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {categories.map((cat, i) => (
          <motion.div key={cat.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`${cat.gradient} p-2 rounded-lg`}>
                <cat.icon className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold text-foreground">{cat.name}</span>
              <span className="ml-auto text-lg font-heading font-bold text-foreground">{cat.score}%</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${cat.score}%` }} transition={{ duration: 1, delay: i * 0.15 }} className={`h-full rounded-full ${cat.gradient}`} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass rounded-xl p-5 border border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">Summary</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          You have {taskCount} tasks ({completedCount} completed), {goalCount} active goals at {avgGoalProgress}% average progress, and {habitCount} habits ({habitCompletedCount} completed today).
          {habitRate >= 80 ? " Great habit consistency! Keep it up!" : habitCount > 0 ? " Try to improve your habit completion rate." : " Add some habits to start tracking!"}
        </p>
      </div>
    </motion.div>
  );
}
