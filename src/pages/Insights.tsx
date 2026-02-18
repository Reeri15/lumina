import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Flame, Target, Brain } from "lucide-react";

const weeklyData = [
  { day: "Mon", score: 85 },
  { day: "Tue", score: 72 },
  { day: "Wed", score: 90 },
  { day: "Thu", score: 65 },
  { day: "Fri", score: 88 },
  { day: "Sat", score: 45 },
  { day: "Sun", score: 78 },
];

const categories = [
  { name: "Health & Fitness", score: 78, icon: TrendingUp, gradient: "gradient-daily" },
  { name: "Learning", score: 85, icon: Brain, gradient: "gradient-monthly" },
  { name: "Career", score: 62, icon: Target, gradient: "gradient-progress" },
  { name: "Habits", score: 91, icon: Flame, gradient: "gradient-habit" },
];

export default function Insights() {
  const avgScore = Math.round(weeklyData.reduce((a, b) => a + b.score, 0) / weeklyData.length);
  const maxScore = Math.max(...weeklyData.map((d) => d.score));

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Insights</h1>
        <p className="text-muted-foreground mt-1">Your productivity analytics.</p>
      </div>

      {/* Weekly score */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">Weekly Productivity</h2>
          <span className="ml-auto text-2xl font-heading font-bold text-gradient-progress">{avgScore}%</span>
        </div>
        <div className="flex items-end gap-2 h-32">
          {weeklyData.map((d, i) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(d.score / maxScore) * 100}%` }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="w-full rounded-t-md gradient-progress"
              />
              <span className="text-[10px] text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="grid md:grid-cols-2 gap-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`${cat.gradient} p-2 rounded-lg`}>
                <cat.icon className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold text-foreground">{cat.name}</span>
              <span className="ml-auto text-lg font-heading font-bold text-foreground">{cat.score}%</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${cat.score}%` }}
                transition={{ duration: 1, delay: i * 0.15 }}
                className={`h-full rounded-full ${cat.gradient}`}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Suggestion */}
      <div className="glass rounded-xl p-5 border border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-5 w-5 text-primary" />
          <h2 className="font-heading font-semibold text-foreground">AI Coach Suggestion</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your productivity dips on weekends. Consider scheduling 1-2 light tasks on Saturday mornings to maintain momentum. 
          Your habit consistency is excellent at 91% — keep it up! Focus this week on your Career goals which are at 62%.
        </p>
      </div>
    </motion.div>
  );
}
