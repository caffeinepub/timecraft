import { useEffect, useRef, useState } from "react";

interface TimeState {
  hours: number;
  minutes: number;
  seconds: number;
  date: string;
  ampm: string;
  displayHours: number;
}

function getTimeState(): TimeState {
  const now = new Date();
  const h = now.getHours();
  return {
    hours: h,
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    date: now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    ampm: h >= 12 ? "PM" : "AM",
    displayHours: h % 12 === 0 ? 12 : h % 12,
  };
}

function AnalogClock({ time }: { time: TimeState }) {
  const cx = 150;
  const cy = 150;

  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const pt = (r: number, angle: number) => ({
    x: cx + r * Math.cos(toRad(angle)),
    y: cy + r * Math.sin(toRad(angle)),
  });

  const secAngle = time.seconds * 6;
  const minAngle = time.minutes * 6 + time.seconds * 0.1;
  const hourAngle = (time.hours % 12) * 30 + time.minutes * 0.5;

  const secTip = pt(115, secAngle);
  const secTail = pt(-20, secAngle);
  const minTip = pt(95, minAngle);
  const minTail = pt(-15, minAngle);
  const hourTip = pt(65, hourAngle);
  const hourTail = pt(-12, hourAngle);

  const tickMarks = Array.from({ length: 60 }, (_, i) => {
    const angle = i * 6;
    const isHour = i % 5 === 0;
    const inner = pt(isHour ? 112 : 120, angle);
    const outer = pt(130, angle);
    return { inner, outer, isHour, key: i };
  });

  const hourNumbers = Array.from({ length: 12 }, (_, i) => {
    const angle = (i + 1) * 30;
    const pos = pt(100, angle);
    return { pos, num: i + 1, key: i };
  });

  return (
    <svg
      viewBox="0 0 300 300"
      className="w-full max-w-[280px] mx-auto"
      role="img"
      aria-label={`Analog clock showing ${time.displayHours}:${String(time.minutes).padStart(2, "0")} ${time.ampm}`}
    >
      <title>Analog Clock</title>
      <circle
        cx={cx}
        cy={cy}
        r="145"
        fill="oklch(var(--card))"
        stroke="oklch(var(--border))"
        strokeWidth="2"
      />
      <circle cx={cx} cy={cy} r="140" fill="oklch(var(--card))" />
      {tickMarks.map(({ inner, outer, isHour, key }) => (
        <line
          key={key}
          x1={outer.x}
          y1={outer.y}
          x2={inner.x}
          y2={inner.y}
          stroke={
            isHour
              ? "oklch(var(--foreground))"
              : "oklch(var(--muted-foreground) / 0.5)"
          }
          strokeWidth={isHour ? 2.5 : 1}
          strokeLinecap="round"
        />
      ))}
      {hourNumbers.map(({ pos, num, key }) => (
        <text
          key={key}
          x={pos.x}
          y={pos.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="13"
          fontWeight="600"
          fill="oklch(var(--foreground))"
          style={{ fontFamily: "var(--clock-font)" }}
        >
          {num}
        </text>
      ))}
      <line
        x1={hourTail.x}
        y1={hourTail.y}
        x2={hourTip.x}
        y2={hourTip.y}
        stroke="oklch(var(--foreground))"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1={minTail.x}
        y1={minTail.y}
        x2={minTip.x}
        y2={minTip.y}
        stroke="oklch(var(--foreground))"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1={secTail.x}
        y1={secTail.y}
        x2={secTip.x}
        y2={secTip.y}
        stroke="oklch(var(--primary))"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 3px oklch(var(--primary) / 0.6))" }}
      />
      <circle cx={cx} cy={cy} r="5" fill="oklch(var(--primary))" />
      <circle cx={cx} cy={cy} r="2.5" fill="oklch(var(--card))" />
    </svg>
  );
}

export default function Clock() {
  const [time, setTime] = useState<TimeState>(getTimeState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTime(getTimeState());
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div data-ocid="clock.panel" className="flex flex-col items-center gap-8">
      <div className="w-full card-elevated bg-card rounded-2xl p-8">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1 flex items-center justify-center">
            <div className="relative w-full max-w-[280px]">
              <AnalogClock time={time} />
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center lg:items-start gap-4">
            <div className="flex items-end gap-3">
              <span
                className="clock-font neon-text font-bold leading-none"
                style={{ fontSize: "clamp(3rem, 8vw, 4.5rem)" }}
              >
                {pad(time.displayHours)}:{pad(time.minutes)}:{pad(time.seconds)}
              </span>
              <span className="text-2xl font-semibold text-primary mb-1">
                {time.ampm}
              </span>
            </div>
            <p className="text-muted-foreground text-lg font-medium">
              {time.date}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-muted-foreground">Live</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {(
          [
            { label: "Hour", value: pad(time.displayHours), sub: time.ampm },
            { label: "Minute", value: pad(time.minutes), sub: "min" },
            { label: "Second", value: pad(time.seconds), sub: "sec" },
          ] as const
        ).map(({ label, value, sub }) => (
          <div
            key={label}
            className="card-elevated bg-card rounded-xl p-5 flex flex-col items-center gap-1"
          >
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              [{label}]
            </span>
            <span className="clock-font neon-text text-4xl font-bold text-foreground">
              {value}
            </span>
            <span className="text-xs text-muted-foreground">{sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
