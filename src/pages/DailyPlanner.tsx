import { useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Plus,
  CheckCircle2,
  Trash2,
  GripVertical,
  Clock,
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  done: boolean;
  time?: string;
}

const initialTasks: Task[] = [
  { id: "1", title: "Review project proposal", priority: "high", done: false, time: "09:00" },
  { id: "2", title: "Morning meditation", priority: "medium", done: true, time: "07:00" },
  { id: "3", title: "Team standup meeting", priority: "high", done: false, time: "10:00" },
  { id: "4", title: "Read 20 pages", priority: "low", done: false, time: "12:00" },
  { id: "5", title: "Update portfolio site", priority: "medium", done: false, time: "14:00" },
  { id: "6", title: "Gym session", priority: "high", done: false, time: "17:00" },
  { id: "7", title: "Plan tomorrow's priorities", priority: "low", done: false, time: "21:00" },
];

const priorityStyles = {
  high: "gradient-daily text-primary-foreground",
  medium: "gradient-monthly text-primary-foreground",
  low: "bg-secondary text-secondary-foreground",
};

export default function DailyPlanner() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("medium");

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        title: newTask,
        priority: newPriority,
        done: false,
      },
    ]);
    setNewTask("");
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-3xl mx-auto"
    >
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
          Daily Planner
        </h1>
        <p className="text-muted-foreground mt-1">
          {completedCount}/{tasks.length} tasks completed
        </p>
      </div>

      {/* Progress */}
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8 }}
          className="h-full rounded-full gradient-progress"
        />
      </div>

      {/* Add task */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Add a new task..."
          className="flex-1 bg-secondary rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:border-primary/50 focus:outline-none transition-colors"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as Task["priority"])}
          className="bg-secondary rounded-lg px-3 py-2.5 text-sm text-foreground border border-border focus:outline-none"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button
          onClick={addTask}
          className="gradient-progress text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {/* Task list */}
      <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="space-y-2">
        <AnimatePresence>
          {tasks.map((task) => (
            <Reorder.Item
              key={task.id}
              value={task}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              whileHover={{ x: 4 }}
              className={`flex items-center gap-3 p-3 rounded-lg border border-border bg-card cursor-grab active:cursor-grabbing ${
                task.done ? "opacity-60" : ""
              }`}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              <button onClick={() => toggleTask(task.id)} className="shrink-0">
                <div
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    task.done
                      ? "gradient-progress border-transparent"
                      : "border-muted-foreground/30 hover:border-primary/50"
                  }`}
                >
                  {task.done && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                </div>
              </button>
              <span className={`text-sm flex-1 ${task.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {task.title}
              </span>
              {task.time && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {task.time}
                </span>
              )}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityStyles[task.priority]}`}>
                {task.priority}
              </span>
              <button onClick={() => deleteTask(task.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors">
                <Trash2 className="h-4 w-4" />
              </button>
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
    </motion.div>
  );
}
