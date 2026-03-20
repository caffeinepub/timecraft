import Alarm from "@/components/Alarm";
import Clock from "@/components/Clock";
import Stopwatch from "@/components/Stopwatch";
import Timer from "@/components/Timer";
import {
  Activity,
  Bell,
  Clock as ClockIcon,
  Timer as TimerIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

type Tab = "clock" | "stopwatch" | "timer" | "alarm";
type Theme = "dark" | "light" | "neon" | "retro";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "clock", label: "Clock", icon: <ClockIcon className="w-4 h-4" /> },
  {
    id: "stopwatch",
    label: "Stopwatch",
    icon: <Activity className="w-4 h-4" />,
  },
  { id: "timer", label: "Timer", icon: <TimerIcon className="w-4 h-4" /> },
  { id: "alarm", label: "Alarm", icon: <Bell className="w-4 h-4" /> },
];

const THEMES: { id: Theme; label: string; emoji: string }[] = [
  { id: "dark", label: "Dark", emoji: "🌑" },
  { id: "light", label: "Light", emoji: "☀️" },
  { id: "neon", label: "Neon", emoji: "⚡" },
  { id: "retro", label: "Retro", emoji: "📺" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("clock");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Background vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            theme === "light"
              ? "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.05) 100%)"
              : "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)",
        }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div
              className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center"
              style={{ boxShadow: "var(--neon-glow)" }}
            >
              <ClockIcon className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-lg tracking-tight clock-font neon-text">
              CHRONOS
            </span>
          </div>

          {/* Nav tabs */}
          <nav
            aria-label="Main navigation"
            className="hidden sm:flex bg-secondary rounded-full p-1 gap-0.5"
          >
            {TABS.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                data-ocid={`${id}.tab`}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeTab === id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-current={activeTab === id ? "page" : undefined}
              >
                {icon}
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* Theme selector */}
          <div
            className="hidden sm:flex bg-secondary rounded-full p-1 gap-0.5 flex-shrink-0"
            aria-label="Theme"
          >
            {THEMES.map(({ id, label, emoji }) => (
              <button
                key={id}
                type="button"
                data-ocid={`${id}.toggle`}
                onClick={() => setTheme(id)}
                aria-pressed={theme === id}
                title={label}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  theme === id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{emoji}</span>
                <span className="hidden lg:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile nav */}
        <div className="sm:hidden flex border-t border-border">
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              data-ocid={`${id}.tab`}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-semibold transition-all ${
                activeTab === id ? "text-primary" : "text-muted-foreground"
              }`}
              aria-current={activeTab === id ? "page" : undefined}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* Mobile theme row */}
        <div className="sm:hidden flex gap-1 px-4 pb-2 justify-end">
          {THEMES.map(({ id, label, emoji }) => (
            <button
              key={id}
              type="button"
              data-ocid={`${id}.toggle`}
              onClick={() => setTheme(id)}
              title={label}
              className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-all ${
                theme === id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground bg-secondary"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 z-10 relative">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {activeTab === "clock" && <Clock />}
              {activeTab === "stopwatch" && <Stopwatch />}
              {activeTab === "timer" && <Timer />}
              {activeTab === "alarm" && <Alarm />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
