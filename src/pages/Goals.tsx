import { useState } from "react";
import { motion } from "framer-motion";
import { Target, Plus, Trophy } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  category: string;
  progress: number;
  target: string;
  deadline: string;
}

const initialGoals: Goal[] = [
  { id: "1", title: "Learn TypeScript", category: "Learning", progress: 72, target: "Complete course", deadline: "Mar 2026" },
  { id: "2", title: "Run 100km", category: "Fitness", progress: 45, target: "100 km", deadline: "Feb 2026" },
  { id: "3", title: "Save $5,000", category: "Finance", progress: 88, target: "$5,000", deadline: "Jun 2026" },
  { id: "4", title: "Read 24 books", category: "Personal", progress: 33, target: "24 books", deadline: "Dec 2026" },
  { id: "5", title: "Launch side project", category: "Career", progress: 15, target: "MVP shipped", deadline: "Apr 2026" },
];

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
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#progressGrad)"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        strokeDasharray={circ}
      />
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
  const [goals] = useState<Goal[]>(initialGoals);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Goals</h1>
          <p className="text-muted-foreground mt-1">Track your progress toward what matters.</p>
        </div>
        <button className="gradient-progress text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Goal
        </button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {goals.map((goal, i) => (
          <motion.div
            key={goal.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="bg-card border border-border rounded-xl p-5 flex flex-col"
          >
            <div className="flex items-start gap-4">
              <div className="relative">
                <ProgressRing progress={goal.progress} />
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground rotate-0">
                  {goal.progress}%
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-semibold text-foreground truncate">{goal.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">Target: {goal.target}</p>
                <p className="text-xs text-muted-foreground">Due: {goal.deadline}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${categoryColors[goal.category] || "bg-secondary text-secondary-foreground"} text-primary-foreground`}>
                {goal.category}
              </span>
              {goal.progress >= 80 && <Trophy className="h-4 w-4 text-primary animate-glow-pulse" />}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
