import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { playBeep } from "@/utils/sound";
import { useEffect, useRef, useState } from "react";

function formatTime(ms: number, showMs = true): string {
  const totalMs = Math.floor(ms);
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const centis = Math.floor((totalMs % 1000) / 10);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (showMs) {
    return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(centis)}`;
  }
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<
    { id: number; time: number; delta: number }[]
  >([]);
  const lapCounterRef = useRef(0);

  const startTimeRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLapTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const start = () => {
    if (running) return;
    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(accumulatedRef.current + (Date.now() - startTimeRef.current));
    }, 50);
    setRunning(true);
  };

  const pause = () => {
    if (!running) return;
    accumulatedRef.current += Date.now() - startTimeRef.current;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  };

  const reset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    accumulatedRef.current = 0;
    lastLapTimeRef.current = 0;
    lapCounterRef.current = 0;
  };

  const lap = () => {
    if (!running) return;
    const current =
      accumulatedRef.current + (Date.now() - startTimeRef.current);
    const delta = current - lastLapTimeRef.current;
    lastLapTimeRef.current = current;
    lapCounterRef.current += 1;
    playBeep(660, 0.08);
    setLaps((prev) => [
      { id: lapCounterRef.current, time: current, delta },
      ...prev,
    ]);
  };

  return (
    <div data-ocid="stopwatch.panel" className="flex flex-col gap-6">
      <div className="card-elevated bg-card rounded-2xl p-8 flex flex-col items-center gap-6">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          [Stopwatch]
        </span>
        <div
          className="clock-font neon-text font-bold text-foreground tabular-nums"
          style={{ fontSize: "clamp(2.5rem, 8vw, 3.5rem)" }}
        >
          {formatTime(elapsed)}
        </div>
        <div className="flex gap-3 flex-wrap justify-center">
          <Button
            data-ocid="stopwatch.primary_button"
            type="button"
            onClick={running ? pause : start}
            className="min-w-[100px] bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-full px-6"
          >
            {running ? "Pause" : elapsed > 0 ? "Resume" : "Start"}
          </Button>
          <Button
            data-ocid="stopwatch.secondary_button"
            type="button"
            onClick={lap}
            disabled={!running}
            variant="secondary"
            className="min-w-[80px] rounded-full px-6 font-semibold"
          >
            Lap
          </Button>
          <Button
            data-ocid="stopwatch.delete_button"
            type="button"
            onClick={reset}
            variant="destructive"
            className="min-w-[80px] rounded-full px-6 font-semibold"
          >
            Reset
          </Button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="card-elevated bg-card rounded-2xl p-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            [Lap Times] — {laps.length} laps
          </h3>
          <ScrollArea className="h-64">
            <div className="flex flex-col gap-2">
              {laps.map(({ id, time, delta }, i) => (
                <div
                  key={id}
                  data-ocid={`stopwatch.item.${i + 1}`}
                  className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-secondary/50"
                >
                  <span className="text-sm font-semibold text-muted-foreground">
                    Lap {laps.length - i}
                  </span>
                  <span className="clock-font text-sm font-bold text-primary">
                    +{formatTime(delta)}
                  </span>
                  <span className="clock-font text-sm text-muted-foreground">
                    {formatTime(time)}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {laps.length === 0 && (
        <div
          data-ocid="stopwatch.empty_state"
          className="text-center py-8 text-muted-foreground text-sm"
        >
          Press <span className="text-primary font-semibold">Lap</span> while
          running to record splits
        </div>
      )}
    </div>
  );
}
