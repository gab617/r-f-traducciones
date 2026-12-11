import { useState, useEffect, useRef } from "react";

export function Timer({ duration, onTimeout, running }) {
  const [remaining, setRemaining] = useState(duration);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;
  const durationRef = useRef(duration);

  useEffect(() => {
    if (duration !== durationRef.current) {
      durationRef.current = duration;
      setRemaining(duration);
    }
  }, [duration]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        const next = +(prev - 0.1).toFixed(1);
        if (next <= 0) {
          clearInterval(id);
          setTimeout(() => onTimeoutRef.current?.(), 0);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  const pct = duration > 0 ? (remaining / duration) * 100 : 0;
  const color =
    pct > 50 ? "bg-green-500" : pct > 25 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="w-full" aria-label="Temporizador">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
          Tiempo restante
        </span>
        <span className={`rounded-full border px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${
          remaining <= 5
            ? "border-red-300/30 bg-red-500/15 text-red-200 animate-pulse"
            : "border-white/10 bg-white/5 text-white/80"
        }`}>
          ⏱ {Math.ceil(remaining)} s
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Tiempo restante"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={Math.ceil(remaining)}
        className="h-2.5 w-full overflow-hidden rounded-full bg-gray-700/80 ring-1 ring-white/10"
      >
        <div
          className={`h-full rounded-full transition-all duration-100 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
