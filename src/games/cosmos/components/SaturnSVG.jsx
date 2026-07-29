export function SaturnSVG() {
  return (
    <svg viewBox="0 0 120 60" className="w-[3.2em] h-[1.6em] overflow-visible">
      <defs>
        <clipPath id="saturn-sphere">
          <circle cx="60" cy="30" r="12" />
        </clipPath>
        <radialGradient id="saturn-light" cx="35%" cy="25%" r="75%" fx="30%" fy="20%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="30%" stopColor="rgba(255,255,255,0.1)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
        </radialGradient>
      </defs>
      <g>
        <path d="M 8 30 A 52 11 0 0 1 112 30 L 110 30 A 50 10.6 0 0 0 10 30 Z" fill="rgba(217,119,6,0.35)" />
        <path d="M 11 30 A 49 10.2 0 0 1 109 30 L 105 30 A 45 9.6 0 0 0 15 30 Z" fill="rgba(251,191,36,0.55)" />
        <path d="M 15 30 A 45 9.6 0 0 1 105 30 L 103 30 A 43 9.2 0 0 0 17 30 Z" fill="transparent" />
        <path d="M 17 30 A 43 9.2 0 0 1 103 30 L 95 30 A 35 7.2 0 0 0 25 30 Z" fill="rgba(252,211,77,0.8)" />
        <path d="M 25 30 A 35 7.2 0 0 1 95 30 L 89 30 A 29 5.8 0 0 0 31 30 Z" fill="rgba(180,83,9,0.45)" />
        <path d="M 31 30 A 29 5.8 0 0 1 89 30 L 85 30 A 25 5 0 0 0 35 30 Z" fill="rgba(120,113,108,0.25)" />
      </g>
      <g clipPath="url(#saturn-sphere)">
        <rect x="48" y="18" width="24" height="24" fill="#fcd34d" />
        <rect x="48" y="19" width="24" height="3" fill="#d97706" opacity="0.5" />
        <rect x="48" y="23" width="24" height="2.5" fill="#f59e0b" opacity="0.4" />
        <rect x="48" y="27" width="24" height="4" fill="#b45309" opacity="0.35" />
        <rect x="48" y="32" width="24" height="2" fill="#f59e0b" opacity="0.4" />
        <rect x="48" y="35" width="24" height="3" fill="#d97706" opacity="0.5" />
        <rect x="48" y="39" width="24" height="2" fill="#fbbf24" opacity="0.3" />
      </g>
      <circle cx="60" cy="30" r="12" fill="url(#saturn-light)" />
      <g>
        <path d="M 8 30 A 52 11 0 0 0 112 30 L 110 30 A 50 10.6 0 0 1 10 30 Z" fill="rgba(217,119,6,0.5)" />
        <path d="M 11 30 A 49 10.2 0 0 0 109 30 L 105 30 A 45 9.6 0 0 1 15 30 Z" fill="rgba(251,191,36,0.7)" />
        <path d="M 15 30 A 45 9.6 0 0 0 105 30 L 103 30 A 43 9.2 0 0 1 17 30 Z" fill="transparent" opacity="0.6" />
        <path d="M 17 30 A 43 9.2 0 0 0 103 30 L 95 30 A 35 7.2 0 0 1 25 30 Z" fill="rgba(252,211,77,0.9)" />
        <path d="M 25 30 A 35 7.2 0 0 0 95 30 L 89 30 A 29 5.8 0 0 1 31 30 Z" fill="rgba(180,83,9,0.55)" />
        <path d="M 31 30 A 29 5.8 0 0 0 89 30 L 85 30 A 25 5 0 0 1 35 30 Z" fill="rgba(120,113,108,0.3)" />
      </g>
    </svg>
  );
}
