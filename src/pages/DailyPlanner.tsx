import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Plus, CheckCircle2, Trash2, GripVertical, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Task {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  status: string;
  time?: string;
  description?: string;
  position: number;
}

const priorityStyles = {
  high: "gradient-daily text-primary-foreground",
  medium: "gradient-monthly text-primary-foreground",
  low: "bg-secondary text-secondary-foreground",
};

export default function DailyPlanner() {
  const { user, addXP } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("medium");
  const [newTime, setNewTime] = useState("");

  const fetchTasks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("position", { ascending: true });
    if (data) setTasks(data.map((t: any) => ({ ...t, priority: t.priority as Task["priority"] })));
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, [user]);

  const addTask = async () => {
    if (!newTitle.trim() || !user) return;
    const { data, error } = await supabase
      .from("tasks")
      .insert({ user_id: user.id, title: newTitle, priority: newPriority, time: newTime || null, position: tasks.length } as any)
      .select()
      .single();
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    if (data) setTasks([...tasks, { ...(data as any), priority: (data as any).priority as Task["priority"] }]);
    setNewTitle(""); setNewTime(""); setModalOpen(false);
    toast({ title: "Task added!" });
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const newStatus = task.status === "completed" ? "pending" : "completed";
    await supabase.from("tasks").update({ status: newStatus } as any).eq("id", id);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
    if (newStatus === "completed") {
      await addXP(10);
      toast({ title: "+10 XP! Task completed 🎉" });
    }
  };

  const deleteTask = async (id: string) => {
    await supabase.from("tasks").delete().eq("id", id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading tasks...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Daily Planner</h1>
          <p className="text-muted-foreground mt-1">{completedCount}/{tasks.length} tasks completed</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="gradient-progress text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2 min-h-[44px]">
          <Plus className="h-4 w-4" /> Add Task
        </button>
      </div>

      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full gradient-progress" />
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No tasks yet. Add your first task to get started!</p>
        </div>
      ) : (
        <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="space-y-2">
          <AnimatePresence>
            {tasks.map((task) => (
              <Reorder.Item key={task.id} value={task} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20, height: 0 }} whileHover={{ x: 4 }}
                className={`flex items-center gap-3 p-3 rounded-lg border border-border bg-card cursor-grab active:cursor-grabbing ${task.status === "completed" ? "opacity-60" : ""}`}>
                <GripVertical className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <button onClick={() => toggleTask(task.id)} className="shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center">
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${task.status === "completed" ? "gradient-progress border-transparent" : "border-muted-foreground/30 hover:border-primary/50"}`}>
                    {task.status === "completed" && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                  </div>
                </button>
                <span className={`text-sm flex-1 ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</span>
                {task.time && <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{task.time}</span>}
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityStyles[task.priority]}`}>{task.priority}</span>
                <button onClick={() => deleteTask(task.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center">
                  <Trash2 className="h-4 w-4" />
                </button>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Task</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <input type="text" placeholder="Task title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTask()}
              className="w-full bg-secondary rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:border-primary/50 focus:outline-none min-h-[44px]" />
            <div className="flex gap-2">
              <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as Task["priority"])}
                className="flex-1 bg-secondary rounded-lg px-3 py-3 text-sm text-foreground border border-border focus:outline-none min-h-[44px]">
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)}
                className="flex-1 bg-secondary rounded-lg px-3 py-3 text-sm text-foreground border border-border focus:outline-none min-h-[44px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={addTask} className="gradient-progress text-primary-foreground">Add Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
