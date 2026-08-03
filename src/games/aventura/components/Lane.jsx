/* eslint-disable react/prop-types */

import Node from "./Node.jsx";

function LaneGlow({ lane, active }) {
  return (
    <>
      {/* aura exterior */}

      <path
        d={lane.path}
        fill="none"
        stroke={lane.glow || lane.color}
        strokeWidth="8"
        strokeLinecap="round"
        opacity={active ? ".22" : ".08"}
        filter="url(#blur)"
      />

      {/* aura media */}

      <path
        d={lane.path}
        fill="none"
        stroke={lane.color}
        strokeWidth="3"
        strokeLinecap="round"
        opacity={active ? ".45" : ".18"}
      />
    </>
  );
}

function LaneParticles({ lane, particles }) {
  return (
    <g pointerEvents="none">
      {particles.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r=".45"
          fill={lane.particle || lane.color}
          opacity=".7"
          className="aventura-particle"
        />
      ))}
    </g>
  );
}

// Zona táctil del camino: se renderiza en una capa INFERIOR a los nodos,
// para que tocar una parada nunca active el cambio de camino.
export function LaneTouch({ lane, blocked, onLaneTap }) {
  return (
    <g className={blocked ? "opacity-30 grayscale" : undefined}>
      <path
        d={lane.path}
        fill="none"
        stroke="transparent"
        strokeWidth="8"
        className="cursor-pointer"
        onClick={() => onLaneTap(lane)}
      />
    </g>
  );
}

export function LaneVisual({ lane, active, blocked, distance, nNodes, laneParticles }) {
  const traveledPct = Math.max(0.01, (distance / (nNodes + 1)) * 100);

  return (
    <g
      className={blocked ? "opacity-30 grayscale" : active ? "" : "opacity-70"}
      pointerEvents="none"
    >
      {/* brillo */}

      <LaneGlow lane={lane} active={active} />

      {/* partículas */}

      {active && <LaneParticles lane={lane} particles={laneParticles} />}

      {/* camino recorrido */}

      {active && (
        <path
          d={lane.path}
          fill="none"
          stroke={lane.glow || lane.color}
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${traveledPct} 100`}
          className="aventura-energy"
        />
      )}

      {/* camino principal */}

      <path
        d={lane.path}
        fill="none"
        stroke={lane.color}
        strokeWidth={active ? "1.4" : "1"}
        strokeLinecap="round"
        opacity={active ? ".95" : ".55"}
      />

      {/* borde brillante */}

      <path
        d={lane.path}
        fill="none"
        stroke="#ffffff"
        strokeWidth=".18"
        strokeDasharray=".5 3"
        opacity={active ? ".8" : ".25"}
        className="aventura-flow"
      />
    </g>
  );
}

export function LaneNodes({
  lane,
  active,
  selectedId,
  blocked,
  distance,
  trail,
  nNodes,
  failedByLane,
  onNodeTap,
}) {
  const finished = distance >= nNodes;

  const sameHeightIdx = distance - 1;

  const reachable = active || Boolean(selectedId);

  return (
    <g className={blocked ? "opacity-30 grayscale" : active ? "" : "opacity-70"}>
      {/* nodos */}

      {lane.nodes.map((n, idx) => (
        <Node
          key={idx}
          n={n}
          color={lane.color}
          active={active}
          reached={idx < distance}
          marked={trail[idx] === lane.id}
          isNext={active && !finished && idx === distance}
          pending={
            !finished &&
            reachable &&
            !blocked &&
            idx === sameHeightIdx &&
            trail[idx] !== lane.id
          }
          failed={failedByLane?.[lane.id]?.includes(idx)}
          laneColor={lane.color}
          onTap={() => onNodeTap(lane, idx)}
        />
      ))}
    </g>
  );
}
