import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, CheckCircle2, Plus, Zap } from "lucide-react";

interface Habit {
  id: string;
  title: string;
  streak: number;
  completedToday: boolean;
  frequency: string;
  difficulty: "easy" | "medium" | "hard";
}

const initialHabits: Habit[] = [
  { id: "1", title: "Meditate 10 min", streak: 14, completedToday: true, frequency: "Daily", difficulty: "easy" },
  { id: "2", title: "Exercise 30 min", streak: 7, completedToday: false, frequency: "Daily", difficulty: "hard" },
  { id: "3", title: "Read 20 pages", streak: 21, completedToday: false, frequency: "Daily", difficulty: "medium" },
  { id: "4", title: "Drink 2L water", streak: 30, completedToday: true, frequency: "Daily", difficulty: "easy" },
  { id: "5", title: "Journal", streak: 3, completedToday: false, frequency: "Daily", difficulty: "medium" },
  { id: "6", title: "No social media before noon", streak: 10, completedToday: false, frequency: "Daily", difficulty: "hard" },
];

const difficultyColors = {
  easy: "bg-secondary text-secondary-foreground",
  medium: "gradient-monthly text-primary-foreground",
  hard: "gradient-daily text-primary-foreground",
};

// Simple heatmap-style display for last 7 days
function MiniStreak({ streak }: { streak: number }) {
  const days = Array.from({ length: 7 }, (_, i) => i < Math.min(streak, 7));
  return (
    <div className="flex gap-1">
      {days.map((active, i) => (
        <div
          key={i}
          className={`h-3 w-3 rounded-sm ${active ? "gradient-progress" : "bg-secondary"}`}
        />
      ))}
    </div>
  );
}

export default function Habits() {
  const [habits, setHabits] = useState<Habit[]>(initialHabits);

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday ? h.streak + 1 : h.streak - 1,
            }
          : h
      )
    );
  };

  const completedCount = habits.filter((h) => h.completedToday).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Habits</h1>
          <p className="text-muted-foreground mt-1">
            {completedCount}/{habits.length} completed today
          </p>
        </div>
        <button className="gradient-habit text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Habit
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {habits.map((habit, i) => (
          <motion.div
            key={habit.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.02 }}
            className={`bg-card border rounded-xl p-4 flex items-center gap-4 transition-all ${
              habit.completedToday ? "border-primary/30 glow-progress" : "border-border"
            }`}
          >
            <button onClick={() => toggleHabit(habit.id)} className="shrink-0">
              <div
                className={`h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all ${
                  habit.completedToday
                    ? "gradient-progress border-transparent"
                    : "border-muted-foreground/30 hover:border-primary/50"
                }`}
              >
                {habit.completedToday ? (
                  <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
                ) : (
                  <Zap className="h-4 w-4 text-muted-foreground/50" />
                )}
              </div>
            </button>

            <div className="flex-1 min-w-0">
              <h3 className={`font-semibold text-sm ${habit.completedToday ? "text-muted-foreground line-through" : "text-foreground"}`}>
                {habit.title}
              </h3>
              <div className="flex items-center gap-3 mt-1.5">
                <div className="flex items-center gap-1">
                  <Flame className={`h-3.5 w-3.5 ${habit.streak >= 7 ? "text-destructive animate-streak-flame" : "text-muted-foreground"}`} />
                  <span className="text-xs text-muted-foreground font-medium">{habit.streak} day streak</span>
                </div>
                <MiniStreak streak={habit.streak} />
              </div>
            </div>

            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${difficultyColors[habit.difficulty]}`}>
              {habit.difficulty}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
