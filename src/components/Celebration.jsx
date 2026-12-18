/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import "./Celebration.css";

const EMOJIS = ["⭐", "🌟", "✨", "🎉", "🎊", "💫", "🏆", "👏"];
const COLORS = ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#DDA0DD"];

function createParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    x: Math.random() * 100,
    size: 1 + Math.random() * 0.5,
    delay: Math.random() * 0.12,
    duration: 0.75 + Math.random() * 0.35,
    drift: (Math.random() - 0.5) * 18,
  }));
}

export function Celebration({ active, type = "correct", eventId = 0 }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }
    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      setParticles([]);
      return;
    }
    setParticles(createParticles(type === "complete" ? 12 : 7));
  }, [active, type, eventId]);

  if (!active || particles.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="celebration-particle absolute"
          style={{
            left: `${p.x}%`,
            fontSize: `${p.size}rem`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            "--drift": `${p.drift}px`,
            color: p.color,
          }}
        >
          {p.emoji}
        </div>
      ))}
    </div>
  );
}
