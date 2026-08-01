import { memo, useId } from "react";
import PropTypes from "prop-types";
import { LUNAR_CYCLE_DAYS } from "../data/moonPhases.js";

const R = 48;
const MOON_TEXTURE = "/moon-full.jpg";

function litPath(theta) {
  const cosT = Math.cos(theta);
  const rx = Math.abs(cosT) * R;
  if (theta < Math.PI) {
    const sweep = cosT >= 0 ? 1 : 0;
    return `M 50 2 A ${rx} ${R} 0 0 ${sweep} 50 98 A ${R} ${R} 0 0 0 50 2 Z`;
  }
  const sweep = -cosT >= 0 ? 1 : 0;
  return `M 50 2 A ${rx} ${R} 0 0 ${sweep} 50 98 A ${R} ${R} 0 0 1 50 2 Z`;
}

function MoonPhaseSVGBase({ day, size = 200 }) {
  const uid = useId().replace(/:/g, "");
  const theta = (day / LUNAR_CYCLE_DAYS) * Math.PI * 2;
  const d = litPath(theta);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Fase lunar"
      className="drop-shadow-[0_0_20px_rgba(200,200,255,0.15)]"
    >
      <defs>
        <clipPath id={`${uid}-disc`}>
          <circle cx="50" cy="50" r={R} />
        </clipPath>
        <mask id={`${uid}-shadowMask`}>
          <rect x="0" y="0" width="100" height="100" fill="white" />
          <path d={d} fill="black" filter={`url(#${uid}-soften)`} />
        </mask>
        <filter id={`${uid}-soften`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <radialGradient id={`${uid}-night`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(44,48,98,0.66)" />
          <stop offset="100%" stopColor="rgba(6,7,18,0.93)" />
        </radialGradient>
        <radialGradient id={`${uid}-litFallback`} cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#f6f4ea" />
          <stop offset="100%" stopColor="#c8c5b7" />
        </radialGradient>
        <radialGradient id={`${uid}-vignette`} cx="50%" cy="50%" r="50%">
          <stop offset="82%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.32)" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="50" r={R} fill={`url(#${uid}-night)`} />
      <path d={d} fill={`url(#${uid}-litFallback)`} />

      <g clipPath={`url(#${uid}-disc)`}>
        <image
          href={MOON_TEXTURE}
          x="0"
          y="0"
          width="100"
          height="100"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <circle cx="50" cy="50" r={R} fill={`url(#${uid}-night)`} mask={`url(#${uid}-shadowMask)`} />
      <circle cx="50" cy="50" r={R} fill={`url(#${uid}-vignette)`} />
      <path
        d={d}
        fill="none"
        stroke="rgba(210,220,255,0.18)"
        strokeWidth="2"
        filter={`url(#${uid}-soften)`}
      />
    </svg>
  );
}

MoonPhaseSVGBase.propTypes = {
  day: PropTypes.number.isRequired,
  size: PropTypes.number,
};

export const MoonPhaseSVG = memo(MoonPhaseSVGBase);
