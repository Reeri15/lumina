import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trophy, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Goal {
  id: string;
  title: string;
  category: string;
  current_progress: number;
  target_value: string;
  deadline: string | null;
}

const categoryColors: Record<string, string> = {
  Learning: "gradient-monthly",
  Fitness: "gradient-daily",
  Finance: "gradient-xp",
  Personal: "gradient-habit",
  Career: "gradient-progress",
};

function ProgressRing({ progress, size = 80 }: { progress: number; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="6" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#progressGrad)" strokeWidth="6" strokeLinecap="round"
        initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.2, ease: "easeOut" }} strokeDasharray={circ} />
      <defs>
        <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(180, 100%, 50%)" />
          <stop offset="100%" stopColor="hsl(140, 90%, 50%)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Goals() {
  const { user, addXP } = useAuth();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Personal");
  const [newTarget, setNewTarget] = useState("");
  const [newDeadline, setNewDeadline] = useState("");

  const fetchGoals = async () => {
    if (!user) return;
    const { data } = await supabase.from("goals").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setGoals(data as Goal[]);
    setLoading(false);
  };

  useEffect(() => { fetchGoals(); }, [user]);

  const addGoal = async () => {
    if (!newTitle.trim() || !user) return;
    const { data, error } = await supabase.from("goals")
      .insert({ user_id: user.id, title: newTitle, category: newCategory, target_value: newTarget, deadline: newDeadline || null } as any)
      .select().single();
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    if (data) setGoals([data as Goal, ...goals]);
    setNewTitle(""); setNewTarget(""); setNewDeadline(""); setModalOpen(false);
    toast({ title: "Goal created!" });
  };

  const updateProgress = async (id: string, increment: number) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const newProgress = Math.min(100, Math.max(0, goal.current_progress + increment));
    await supabase.from("goals").update({ current_progress: newProgress } as any).eq("id", id);
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, current_progress: newProgress } : g)));
    if (newProgress === 100 && goal.current_progress < 100) {
      await addXP(50);
      toast({ title: "+50 XP! Goal completed! 🏆" });
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading goals...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Goals</h1>
          <p className="text-muted-foreground mt-1">Track your progress toward what matters.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="gradient-progress text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2 min-h-[44px]">
          <Plus className="h-4 w-4" /> New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground"><p>No goals yet. Create your first goal!</p></div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map((goal, i) => (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ scale: 1.02, y: -2 }}
              className="bg-card border border-border rounded-xl p-5 flex flex-col">
              <div className="flex items-start gap-4">
                <div className="relative">
                  <ProgressRing progress={goal.current_progress} />
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground">{goal.current_progress}%</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-foreground truncate">{goal.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">Target: {goal.target_value || "—"}</p>
                  <p className="text-xs text-muted-foreground">Due: {goal.deadline || "—"}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${categoryColors[goal.category] || "bg-secondary text-secondary-foreground"} text-primary-foreground`}>
                  {goal.category}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateProgress(goal.id, 10)} className="p-1.5 rounded-md hover:bg-secondary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center" title="Increase progress">
                    <ChevronUp className="h-4 w-4 text-primary" />
                  </button>
                  {goal.current_progress >= 100 && <Trophy className="h-4 w-4 text-primary animate-glow-pulse" />}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Goal</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <input type="text" placeholder="Goal title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-secondary rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:border-primary/50 focus:outline-none min-h-[44px]" />
            <input type="text" placeholder="Target (e.g. 100km, $5000)" value={newTarget} onChange={(e) => setNewTarget(e.target.value)}
              className="w-full bg-secondary rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:border-primary/50 focus:outline-none min-h-[44px]" />
            <div className="flex gap-2">
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                className="flex-1 bg-secondary rounded-lg px-3 py-3 text-sm text-foreground border border-border focus:outline-none min-h-[44px]">
                <option value="Personal">Personal</option>
                <option value="Learning">Learning</option>
                <option value="Fitness">Fitness</option>
                <option value="Finance">Finance</option>
                <option value="Career">Career</option>
              </select>
              <input type="text" placeholder="Deadline (e.g. Mar 2026)" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)}
                className="flex-1 bg-secondary rounded-lg px-3 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none min-h-[44px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={addGoal} className="gradient-progress text-primary-foreground">Create Goal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
