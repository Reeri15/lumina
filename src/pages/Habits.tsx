import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame, CheckCircle2, Plus, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Habit {
  id: string;
  title: string;
  streak_count: number;
  completed_today: boolean;
  frequency: string;
  difficulty: "easy" | "medium" | "hard";
}

const difficultyColors = {
  easy: "bg-secondary text-secondary-foreground",
  medium: "gradient-monthly text-primary-foreground",
  hard: "gradient-daily text-primary-foreground",
};

function MiniStreak({ streak }: { streak: number }) {
  const days = Array.from({ length: 7 }, (_, i) => i < Math.min(streak, 7));
  return (
    <div className="flex gap-1">
      {days.map((active, i) => (
        <div key={i} className={`h-3 w-3 rounded-sm ${active ? "gradient-progress" : "bg-secondary"}`} />
      ))}
    </div>
  );
}

export default function Habits() {
  const { user, addXP } = useAuth();
  const { toast } = useToast();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDifficulty, setNewDifficulty] = useState<Habit["difficulty"]>("medium");

  const fetchHabits = async () => {
    if (!user) return;
    const { data } = await supabase.from("habits").select("*").eq("user_id", user.id).order("created_at", { ascending: true });
    if (data) setHabits(data.map((h: any) => ({ ...h, difficulty: h.difficulty as Habit["difficulty"] })));
    setLoading(false);
  };

  useEffect(() => { fetchHabits(); }, [user]);

  const addHabit = async () => {
    if (!newTitle.trim() || !user) return;
    const { data, error } = await supabase.from("habits")
      .insert({ user_id: user.id, title: newTitle, difficulty: newDifficulty } as any)
      .select().single();
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    if (data) setHabits([...habits, { ...(data as any), difficulty: (data as any).difficulty as Habit["difficulty"] }]);
    setNewTitle(""); setModalOpen(false);
    toast({ title: "Habit created!" });
  };

  const toggleHabit = async (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    const nowCompleted = !habit.completed_today;
    const newStreak = nowCompleted ? habit.streak_count + 1 : Math.max(0, habit.streak_count - 1);
    
    await supabase.from("habits").update({
      completed_today: nowCompleted,
      streak_count: newStreak,
      last_completed: nowCompleted ? new Date().toISOString() : null,
    } as any).eq("id", id);
    
    setHabits((prev) => prev.map((h) => h.id === id ? { ...h, completed_today: nowCompleted, streak_count: newStreak } : h));
    if (nowCompleted) {
      await addXP(5);
      toast({ title: "+5 XP! Habit completed 🔥" });
    }
  };

  const completedCount = habits.filter((h) => h.completed_today).length;

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading habits...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Habits</h1>
          <p className="text-muted-foreground mt-1">{completedCount}/{habits.length} completed today</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="gradient-habit text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2 min-h-[44px]">
          <Plus className="h-4 w-4" /> New Habit
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground"><p>No habits yet. Start building your streaks!</p></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {habits.map((habit, i) => (
            <motion.div key={habit.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ scale: 1.02 }}
              className={`bg-card border rounded-xl p-4 flex items-center gap-4 transition-all ${habit.completed_today ? "border-primary/30 glow-progress" : "border-border"}`}>
              <button onClick={() => toggleHabit(habit.id)} className="shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center">
                <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all ${habit.completed_today ? "gradient-progress border-transparent" : "border-muted-foreground/30 hover:border-primary/50"}`}>
                  {habit.completed_today ? <CheckCircle2 className="h-5 w-5 text-primary-foreground" /> : <Zap className="h-4 w-4 text-muted-foreground/50" />}
                </div>
              </button>
              <div className="flex-1 min-w-0">
                <h3 className={`font-semibold text-sm ${habit.completed_today ? "text-muted-foreground line-through" : "text-foreground"}`}>{habit.title}</h3>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="flex items-center gap-1">
                    <Flame className={`h-3.5 w-3.5 ${habit.streak_count >= 7 ? "text-destructive animate-streak-flame" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground font-medium">{habit.streak_count} day streak</span>
                  </div>
                  <MiniStreak streak={habit.streak_count} />
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${difficultyColors[habit.difficulty]}`}>{habit.difficulty}</span>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Habit</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <input type="text" placeholder="Habit title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-secondary rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:border-primary/50 focus:outline-none min-h-[44px]" />
            <select value={newDifficulty} onChange={(e) => setNewDifficulty(e.target.value as Habit["difficulty"])}
              className="w-full bg-secondary rounded-lg px-3 py-3 text-sm text-foreground border border-border focus:outline-none min-h-[44px]">
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={addHabit} className="gradient-habit text-primary-foreground">Add Habit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
