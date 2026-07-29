import { memo } from "react";
import { PLANET_VISUALS } from "../data/visuals.jsx";
import { SaturnSVG } from "./SaturnSVG.jsx";

const PlanetBodyInner = ({ planet, depth, rotating }) => {
  const vis = PLANET_VISUALS[planet.name];

  if (planet.name === "Saturno") {
    return (
      <span
        className="block transition-all duration-300 group-hover:drop-shadow-[0_0_15px_rgba(255,200,0,0.5)]"
        style={{ transform: `scale(${depth * 1.5})` }}
      >
        <span
          className={`block ${rotating ? "animate-planet-spin" : ""}`}
          style={{ animationDuration: `${vis?.speed || 6}s` }}
        >
          <SaturnSVG />
        </span>
      </span>
    );
  }

  return (
    <span
      className={`${planet.size} relative rounded-full overflow-hidden ${planet.shadow}
        shadow-lg ring-1 ring-white/20 group-hover:ring-yellow-300/70
        group-hover:shadow-[0_0_25px_rgba(255,200,0,0.5)] transition-all duration-300`}
      style={{ transform: `scale(${depth})` }}
    >
      <span
        className={`absolute inset-0 ${rotating ? "animate-planet-spin" : ""}`}
        style={{ animationDuration: `${vis?.speed || 6}s` }}
      >
        {vis?.detail}
      </span>
      {vis?.light}
    </span>
  );
};

export const PlanetBody = memo(PlanetBodyInner);
