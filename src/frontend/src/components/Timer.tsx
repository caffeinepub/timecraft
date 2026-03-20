import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { playTimerDoneSound } from "@/utils/sound";
import { useEffect, useRef, useState } from "react";

const PRESETS = [
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "15 min", seconds: 900 },
  { label: "30 min", seconds: 1800 },
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function Timer() {
  const [totalSeconds, setTotalSeconds] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [inputH, setInputH] = useState("0");
  const [inputM, setInputM] = useState("5");
  const [inputS, setInputS] = useState("0");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const endTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startTimer = () => {
    if (remaining <= 0) return;
    endTimeRef.current = Date.now() + remaining * 1000;
    intervalRef.current = setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      );
      setRemaining(left);
      if (left <= 0) {
        clearInterval(intervalRef.current!);
        setRunning(false);
        setDone(true);
        playTimerDoneSound();
      }
    }, 200);
    setRunning(true);
    setDone(false);
  };

  const pauseTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  };

  const resetTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setDone(false);
    setRemaining(totalSeconds);
  };

  const applyInput = () => {
    const secs =
      (Number.parseInt(inputH) || 0) * 3600 +
      (Number.parseInt(inputM) || 0) * 60 +
      (Number.parseInt(inputS) || 0);
    if (secs > 0) {
      setTotalSeconds(secs);
      setRemaining(secs);
      setDone(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      setRunning(false);
    }
  };

  const applyPreset = (seconds: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setDone(false);
    setTotalSeconds(seconds);
    setRemaining(seconds);
    setInputH("0");
    setInputM(String(Math.floor(seconds / 60)));
    setInputS("0");
  };

  const progress =
    totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0;
  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;

  return (
    <div data-ocid="timer.panel" className="flex flex-col gap-6">
      <div
        className={`card-elevated bg-card rounded-2xl p-8 flex flex-col items-center gap-6 transition-all ${
          done ? "flash-alert ring-2 ring-destructive" : ""
        }`}
      >
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          [Timer]
        </span>

        <div className="relative w-48 h-48">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 100 100"
            role="img"
            aria-label={`Timer: ${pad(h)}:${pad(m)}:${pad(s)} remaining`}
          >
            <title>Timer Progress</title>
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="oklch(var(--muted))"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="oklch(var(--primary))"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={String(2 * Math.PI * 44)}
              strokeDashoffset={String(2 * Math.PI * 44 * (1 - progress / 100))}
              style={{
                transition: "stroke-dashoffset 0.3s ease",
                filter: "drop-shadow(0 0 4px oklch(var(--primary) / 0.5))",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`clock-font neon-text font-bold tabular-nums ${
                done ? "text-destructive" : "text-foreground"
              }`}
              style={{ fontSize: "clamp(1.8rem, 5vw, 2.4rem)" }}
            >
              {pad(h)}:{pad(m)}:{pad(s)}
            </span>
            {done && (
              <span className="text-xs font-bold text-destructive mt-1 animate-pulse">
                Done!
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-3 flex-wrap justify-center">
          <Button
            data-ocid="timer.primary_button"
            type="button"
            onClick={running ? pauseTimer : startTimer}
            disabled={remaining === 0 && !done}
            className="min-w-[100px] bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-full px-6"
          >
            {running
              ? "Pause"
              : remaining < totalSeconds && !done
                ? "Resume"
                : "Start"}
          </Button>
          <Button
            data-ocid="timer.delete_button"
            type="button"
            onClick={resetTimer}
            variant="destructive"
            className="min-w-[80px] rounded-full px-6 font-semibold"
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="card-elevated bg-card rounded-2xl p-6 flex flex-col gap-4">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          Set Duration
        </span>
        <div className="flex gap-2 flex-wrap">
          {PRESETS.map(({ label, seconds }) => (
            <button
              key={label}
              type="button"
              data-ocid="timer.tab"
              onClick={() => applyPreset(seconds)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                totalSeconds === seconds
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-primary/20"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col gap-1 items-center">
            <Input
              data-ocid="timer.input"
              type="number"
              min="0"
              max="23"
              value={inputH}
              onChange={(e) => setInputH(e.target.value)}
              className="w-16 text-center clock-font font-bold text-lg"
              aria-label="Hours"
            />
            <span className="text-xs text-muted-foreground">hr</span>
          </div>
          <span className="text-2xl font-bold text-muted-foreground mb-4">
            :
          </span>
          <div className="flex flex-col gap-1 items-center">
            <Input
              type="number"
              min="0"
              max="59"
              value={inputM}
              onChange={(e) => setInputM(e.target.value)}
              className="w-16 text-center clock-font font-bold text-lg"
              aria-label="Minutes"
            />
            <span className="text-xs text-muted-foreground">min</span>
          </div>
          <span className="text-2xl font-bold text-muted-foreground mb-4">
            :
          </span>
          <div className="flex flex-col gap-1 items-center">
            <Input
              type="number"
              min="0"
              max="59"
              value={inputS}
              onChange={(e) => setInputS(e.target.value)}
              className="w-16 text-center clock-font font-bold text-lg"
              aria-label="Seconds"
            />
            <span className="text-xs text-muted-foreground">sec</span>
          </div>
          <Button
            data-ocid="timer.submit_button"
            type="button"
            onClick={applyInput}
            className="ml-2 bg-primary text-primary-foreground rounded-full px-5 font-semibold hover:opacity-90"
          >
            Set
          </Button>
        </div>
      </div>
    </div>
  );
}
