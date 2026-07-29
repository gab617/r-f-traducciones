const LIGHT = (id) => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <defs>
      <radialGradient id={id} cx="30%" cy="25%" r="75%" fx="28%" fy="22%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
        <stop offset="25%" stopColor="rgba(255,255,255,0.18)" />
        <stop offset="55%" stopColor="rgba(0,0,0,0.05)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0.6)" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="50" fill={`url(#${id})`} />
  </svg>
);

const GLOW = (color) => (
  <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none">
    <circle cx="50" cy="50" r="50" fill="none" stroke={color} strokeWidth="4" opacity="0.15" />
  </svg>
);

export const PLANET_VISUALS = {
  Mercurio: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#9ca3af" />
        <circle cx="30" cy="35" r="6" fill="#6b7280" opacity="0.5" />
        <circle cx="60" cy="45" r="4" fill="#4b5563" opacity="0.4" />
        <circle cx="45" cy="65" r="8" fill="#6b7280" opacity="0.35" />
        <circle cx="20" cy="55" r="3" fill="#4b5563" opacity="0.5" />
        <circle cx="70" cy="30" r="5" fill="#6b7280" opacity="0.45" />
        <circle cx="55" cy="72" r="3" fill="#4b5563" opacity="0.4" />
        <circle cx="35" cy="20" r="2.5" fill="#6b7280" opacity="0.3" />
        <circle cx="75" cy="60" r="2" fill="#4b5563" opacity="0.35" />
        <circle cx="28" cy="48" r="5" fill="#6b7280" opacity="0.4" />
        <circle cx="62" cy="55" r="3.5" fill="#4b5563" opacity="0.3" />
      </svg>
    ),
    light: LIGHT("light-mercurio"),
    glow: GLOW("rgba(255,255,255,0.15)"),
    speed: 4,
  },
  Venus: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#f59e0b" />
        <path d="M 10 30 Q 30 20 50 35 Q 70 50 90 25" fill="none" stroke="#fef3c7" strokeWidth="8" opacity="0.25" />
        <path d="M 5 60 Q 30 45 55 55 Q 80 65 95 50" fill="none" stroke="#fef9c3" strokeWidth="6" opacity="0.2" />
        <path d="M 15 45 Q 40 35 60 48 Q 80 60 85 40" fill="none" stroke="#fbbf24" strokeWidth="5" opacity="0.15" />
        <path d="M 20 75 Q 45 65 65 72 Q 80 78 90 65" fill="none" stroke="#fef9c3" strokeWidth="4" opacity="0.15" />
        <ellipse cx="40" cy="35" rx="10" ry="6" fill="rgba(255,255,255,0.12)" transform="rotate(-15, 40, 35)" />
        <ellipse cx="60" cy="55" rx="8" ry="4" fill="rgba(255,255,255,0.1)" transform="rotate(10, 60, 55)" />
      </svg>
    ),
    light: LIGHT("light-venus"),
    glow: GLOW("rgba(255,200,100,0.2)"),
    speed: 8,
  },
  Tierra: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#3b82f6" />
        <path d="M 25 35 Q 35 25 45 38 Q 40 45 30 42 Q 25 40 25 35 Z" fill="#22c55e" opacity="0.7" />
        <path d="M 55 40 Q 70 30 75 45 Q 78 55 70 50 Q 60 48 55 40 Z" fill="#16a34a" opacity="0.65" />
        <path d="M 35 65 Q 45 55 55 68 Q 50 75 40 72 Q 35 70 35 65 Z" fill="#22c55e" opacity="0.6" />
        <path d="M 65 60 Q 75 55 80 65 Q 78 72 70 68 Q 65 65 65 60 Z" fill="#15803d" opacity="0.55" />
        <path d="M 30 50 Q 35 45 40 50 Q 38 55 32 52 Z" fill="#4ade80" opacity="0.5" />
        <path d="M 50 55 Q 55 50 60 58 Q 55 62 50 55 Z" fill="#16a34a" opacity="0.5" />
        <ellipse cx="30" cy="30" rx="14" ry="3" fill="rgba(255,255,255,0.15)" transform="rotate(-10, 30, 30)" />
        <ellipse cx="70" cy="45" rx="10" ry="2.5" fill="rgba(255,255,255,0.12)" transform="rotate(5, 70, 45)" />
        <ellipse cx="50" cy="70" rx="12" ry="2" fill="rgba(255,255,255,0.1)" transform="rotate(-5, 50, 70)" />
        <ellipse cx="45" cy="22" rx="8" ry="2" fill="rgba(255,255,255,0.12)" transform="rotate(-20, 45, 22)" />
        <ellipse cx="65" cy="55" rx="12" ry="3" fill="rgba(255,255,255,0.08)" transform="rotate(15, 65, 55)" />
      </svg>
    ),
    light: LIGHT("light-tierra"),
    glow: GLOW("rgba(96,165,250,0.25)"),
    speed: 6,
  },
  Marte: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#dc2626" />
        <path d="M 30 35 Q 50 25 65 40 Q 55 55 35 50 Q 25 45 30 35 Z" fill="#991b1b" opacity="0.5" />
        <path d="M 45 55 Q 60 45 70 60 Q 65 75 50 65 Q 40 60 45 55 Z" fill="#7f1d1d" opacity="0.4" />
        <path d="M 25 50 Q 35 45 40 55 Q 30 60 25 50 Z" fill="#991b1b" opacity="0.35" />
        <ellipse cx="50" cy="10" rx="14" ry="4" fill="rgba(255,255,255,0.5)" />
        <ellipse cx="52" cy="11" rx="10" ry="2.5" fill="rgba(255,255,255,0.6)" />
        <ellipse cx="50" cy="90" rx="12" ry="3.5" fill="rgba(255,255,255,0.4)" />
        <ellipse cx="48" cy="89" rx="8" ry="2" fill="rgba(255,255,255,0.5)" />
        <circle cx="55" cy="35" r="4" fill="#991b1b" opacity="0.3" />
        <circle cx="30" cy="60" r="3" fill="#7f1d1d" opacity="0.4" />
        <circle cx="65" cy="70" r="2.5" fill="#991b1b" opacity="0.35" />
      </svg>
    ),
    light: LIGHT("light-marte"),
    glow: GLOW("rgba(252,165,165,0.2)"),
    speed: 7,
  },
  Júpiter: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#d97706" />
        <ellipse cx="50" cy="16" rx="46" ry="6" fill="#f59e0b" opacity="0.7" />
        <ellipse cx="50" cy="25" rx="48" ry="4" fill="#d97706" opacity="0.5" />
        <ellipse cx="50" cy="33" rx="47" ry="7" fill="#fbbf24" opacity="0.6" />
        <ellipse cx="50" cy="43" rx="48" ry="5" fill="#b45309" opacity="0.45" />
        <ellipse cx="50" cy="52" rx="46" ry="6" fill="#f59e0b" opacity="0.55" />
        <ellipse cx="50" cy="60" rx="47" ry="4" fill="#d97706" opacity="0.4" />
        <ellipse cx="50" cy="68" rx="46" ry="5" fill="#92400e" opacity="0.35" />
        <ellipse cx="50" cy="76" rx="44" ry="4" fill="#f59e0b" opacity="0.4" />
        <ellipse cx="36" cy="50" rx="9" ry="5.5" fill="rgba(220,38,38,0.75)" transform="rotate(-5, 36, 50)" />
        <ellipse cx="36" cy="50" rx="5" ry="3" fill="rgba(185,28,28,0.5)" transform="rotate(-5, 36, 50)" />
        <ellipse cx="60" cy="28" rx="3" ry="1.5" fill="rgba(255,255,255,0.12)" />
        <ellipse cx="30" cy="62" rx="4" ry="2" fill="rgba(255,255,255,0.08)" />
      </svg>
    ),
    light: LIGHT("light-jupiter"),
    glow: GLOW("rgba(251,191,36,0.2)"),
    speed: 3,
  },
  Urano: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#06b6d4" />
        <ellipse cx="50" cy="22" rx="46" ry="4" fill="#67e8f9" opacity="0.2" />
        <ellipse cx="50" cy="32" rx="47" ry="3" fill="#0891b2" opacity="0.15" />
        <ellipse cx="50" cy="42" rx="46" ry="5" fill="#67e8f9" opacity="0.2" />
        <ellipse cx="50" cy="55" rx="47" ry="4" fill="#0891b2" opacity="0.15" />
        <ellipse cx="50" cy="65" rx="46" ry="3" fill="#67e8f9" opacity="0.15" />
        <ellipse cx="50" cy="75" rx="44" ry="4" fill="#0891b2" opacity="0.1" />
        <ellipse cx="50" cy="50" rx="12" ry="36" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" transform="rotate(-15, 50, 50)" />
      </svg>
    ),
    light: LIGHT("light-urano"),
    glow: GLOW("rgba(103,232,249,0.2)"),
    speed: 5,
  },
  Neptuno: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#1d4ed8" />
        <ellipse cx="50" cy="25" rx="46" ry="3" fill="#60a5fa" opacity="0.15" />
        <ellipse cx="50" cy="38" rx="47" ry="4" fill="#3b82f6" opacity="0.2" />
        <ellipse cx="50" cy="55" rx="46" ry="5" fill="#2563eb" opacity="0.15" />
        <ellipse cx="50" cy="70" rx="45" ry="3" fill="#60a5fa" opacity="0.12" />
        <ellipse cx="30" cy="50" rx="6" ry="3.5" fill="rgba(15,23,42,0.6)" transform="rotate(-3, 30, 50)" />
        <ellipse cx="30" cy="50" rx="3.5" ry="2" fill="rgba(15,23,42,0.4)" transform="rotate(-3, 30, 50)" />
        <path d="M 40 55 Q 55 48 70 52" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
        <path d="M 45 65 Q 55 60 65 63" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <path d="M 55 30 Q 60 28 65 32" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
        <ellipse cx="65" cy="42" rx="3" ry="1.5" fill="rgba(255,255,255,0.08)" />
      </svg>
    ),
    light: LIGHT("light-neptuno"),
    glow: GLOW("rgba(147,197,253,0.2)"),
    speed: 6,
  },
  Plutón: {
    detail: (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="50" cy="50" r="50" fill="#a8a29e" />
        <path d="M 35 50 Q 42 38 50 50 Q 55 58 48 60 Q 40 58 35 50 Z" fill="#d6d3d1" opacity="0.8" />
        <path d="M 38 48 Q 42 42 47 48 Q 44 52 40 50 Z" fill="#e7e5e4" opacity="0.5" />
        <circle cx="60" cy="35" r="4" fill="#78716c" opacity="0.5" />
        <circle cx="62" cy="33" r="2" fill="#78716c" opacity="0.4" />
        <circle cx="70" cy="50" r="3" fill="#78716c" opacity="0.35" />
        <circle cx="50" cy="75" r="2.5" fill="#78716c" opacity="0.4" />
        <circle cx="25" cy="55" r="2" fill="#78716c" opacity="0.3" />
        <circle cx="65" cy="65" r="1.5" fill="#78716c" opacity="0.35" />
      </svg>
    ),
    light: LIGHT("light-pluton"),
    glow: GLOW("rgba(255,255,255,0.1)"),
    speed: 10,
  },
  Saturno: {
    speed: 4,
  },
};
