import { motion } from "framer-motion";
import {
  CheckCircle2,
  Target,
  Flame,
  TrendingUp,
  Zap,
  CalendarDays,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stats = [
  { label: "Tasks Today", value: "8/12", icon: CheckCircle2, gradient: "gradient-daily", glow: "glow-daily" },
  { label: "Active Goals", value: "5", icon: Target, gradient: "gradient-yearly", glow: "glow-yearly" },
  { label: "Habit Streaks", value: "14 🔥", icon: Flame, gradient: "gradient-habit", glow: "" },
  { label: "Weekly Score", value: "87%", icon: TrendingUp, gradient: "gradient-progress", glow: "glow-progress" },
];

const quickTasks = [
  { title: "Review project proposal", priority: "high", done: false },
  { title: "Morning meditation", priority: "medium", done: true },
  { title: "Team standup meeting", priority: "high", done: false },
  { title: "Read 20 pages", priority: "low", done: false },
  { title: "Update portfolio site", priority: "medium", done: false },
];

const activeGoals = [
  { title: "Learn TypeScript", progress: 72, category: "Learning" },
  { title: "Run 100km this month", progress: 45, category: "Fitness" },
  { title: "Save $5,000", progress: 88, category: "Finance" },
];

export default function Dashboard() {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
          Good morning, Explorer ✨
        </h1>
        <p className="text-muted-foreground mt-1">Here's your life at a glance.</p>
      </motion.div>

      {/* Stat cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ scale: 1.03, y: -2 }}
            className={`${stat.gradient} ${stat.glow} rounded-xl p-4 md:p-5 transition-shadow`}
          >
            <stat.icon className="h-5 w-5 text-primary-foreground/80 mb-2" />
            <p className="text-2xl md:text-3xl font-heading font-bold text-primary-foreground">
              {stat.value}
            </p>
            <p className="text-xs text-primary-foreground/70 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              <h2 className="font-heading font-semibold text-foreground">Today's Tasks</h2>
            </div>
            <Link to="/daily" className="text-xs text-primary flex items-center gap-1 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {quickTasks.map((task, i) => (
              <motion.div
                key={i}
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  task.done ? "bg-secondary/50" : "bg-secondary/30 hover:bg-secondary/50"
                }`}
              >
                <div
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    task.done
                      ? "gradient-progress border-transparent"
                      : "border-muted-foreground/30"
                  }`}
                >
                  {task.done && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                </div>
                <span
                  className={`text-sm flex-1 ${
                    task.done ? "line-through text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {task.title}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    task.priority === "high"
                      ? "gradient-daily text-primary-foreground"
                      : task.priority === "medium"
                      ? "gradient-monthly text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {task.priority}
                </span>
              </motion.div>
            ))}
          </div>
          <Link
            to="/daily"
            className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-dashed border-border text-muted-foreground text-sm hover:text-foreground hover:border-primary/50 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Task
          </Link>
        </motion.div>

        {/* Goals progress */}
        <motion.div variants={itemVariants} className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-accent" />
              <h2 className="font-heading font-semibold text-foreground">Goals</h2>
            </div>
            <Link to="/goals" className="text-xs text-primary flex items-center gap-1 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-5">
            {activeGoals.map((goal) => (
              <div key={goal.title}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-foreground">{goal.title}</span>
                  <span className="text-xs text-muted-foreground">{goal.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full gradient-progress"
                  />
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 block">{goal.category}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* XP Bar */}
      <motion.div variants={itemVariants} className="glass rounded-xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <Zap className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">Level 7 — Explorer</h2>
          <span className="text-xs text-muted-foreground ml-auto">2,450 / 3,000 XP</span>
        </div>
        <div className="h-3 rounded-full bg-secondary overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "81%" }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="h-full rounded-full gradient-xp animate-glow-pulse"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
