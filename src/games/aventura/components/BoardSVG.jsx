/* eslint-disable react/prop-types */

import { LaneTouch, LaneVisual, LaneNodes } from "./Lane.jsx";
import Base from "./Base.jsx";
import { VB_W, VB_H } from "../data/laneMath.js";

function JumpBridge({ from, to, row }) {
  const p1 = from.nodes[row - 1];
  const p2 = to.nodes[row - 1];

  if (!p1 || !p2) return null;

  if (Math.abs(p2.x - p1.x) < 4) return null;

  const xm = (p1.x + p2.x) / 2;

  const d = `M ${p1.x} ${p1.y}
     C ${xm} ${p1.y},
       ${xm} ${p2.y},
       ${p2.x} ${p2.y}`;

  return (
    <g pointerEvents="none">
      <path
        d={d}
        fill="none"
        stroke={to.glow}
        strokeWidth="4"
        opacity="0.15"
        filter="url(#blur)"
      />

      <path
        d={d}
        fill="none"
        stroke={to.color}
        strokeWidth="1.2"
        strokeDasharray="1 3"
        strokeLinecap="round"
        opacity=".8"
        className="aventura-flow"
      />
    </g>
  );
}

function Stars() {
  const stars = [
    [12, 20],
    [25, 8],
    [80, 25],
    [92, 50],
    [15, 70],
    [88, 90],
    [20, 120],
    [75, 140],
  ];

  return (
    <g pointerEvents="none">
      {stars.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r=".6"
          fill="white"
          opacity=".35"
          className="aventura-star"
        />
      ))}
    </g>
  );
}

function Pines({ trees }) {
  return (
    <>
      {trees.map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="rgba(34,197,94,.14)"
          filter="url(#blur)"
        />
      ))}
    </>
  );
}

function Frontier({ y }) {
  return (
    <line
      x1="5"
      y1={y}
      x2="95"
      y2={y}
      stroke="#ef4444"
      strokeWidth="1"
      strokeDasharray="2 3"
      opacity=".4"
    />
  );
}

function StartGlow({ start, color }) {
  return (
    <circle cx={start.x} cy={start.y} r="17" fill={color} filter="url(#blur)" />
  );
}

function EndGlow({ end, color }) {
  return (
    <circle cx={end.x} cy={end.y} r="20" fill={color} filter="url(#blur)" />
  );
}

function Waves({ ys, color }) {
  return (
    <>
      {ys.map((y, i) => (
        <path
          key={i}
          d={`M 5 ${y} C 20 ${y - 4} 35 ${y + 4} 50 ${y} C 65 ${y - 4} 80 ${y + 4} 95 ${y}`}
          stroke={color}
          strokeWidth="1.2"
          fill="none"
          className="aventura-river"
        />
      ))}
    </>
  );
}

function Sparks({ dots }) {
  return (
    <>
      {dots.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 2 ? ".7" : ".9"}
          fill={i % 2 ? "#fdba74" : "#fb923c"}
          opacity=".6"
          className="aventura-particle"
        />
      ))}
    </>
  );
}

const DECOR = {
  space: ({ start, end }) => (
    <>
      <Stars />
      <ellipse
        cx="50"
        cy="10"
        rx="55"
        ry="14"
        fill="rgba(139,92,246,.12)"
        filter="url(#blur)"
      />
      <StartGlow start={start} color="rgba(34,197,94,.15)" />
      <EndGlow end={end} color="rgba(168,85,247,.15)" />
    </>
  ),
  island: ({ start, end }) => (
    <>
      <Waves ys={[32, 46, 78]} color="rgba(94,234,212,.16)" />
      <StartGlow start={start} color="rgba(34,197,94,.15)" />
      <EndGlow end={end} color="rgba(45,212,191,.16)" />
    </>
  ),
  volcano: ({ start, end }) => (
    <>
      <Sparks dots={[[38, 18], [62, 22], [46, 28], [58, 12]]} />
      <StartGlow start={start} color="rgba(34,197,94,.12)" />
      <EndGlow end={end} color="rgba(239,68,68,.16)" />
      <path
        d="M 5 118 C 20 112 35 122 50 118 C 65 112 80 122 95 118"
        stroke="rgba(251,146,60,.25)"
        strokeWidth="2"
        fill="none"
        filter="url(#blur)"
        className="aventura-river"
      />
    </>
  ),
  kingdom: ({ start, end }) => (
    <>
      <Pines trees={[[12, 98, 4], [88, 96, 4], [16, 52, 3.5], [84, 58, 3.5]]} />
      <Sparks dots={[[28, 107], [33, 109], [26, 111]]} />
      <StartGlow start={start} color="rgba(34,197,94,.15)" />
      <EndGlow end={end} color="rgba(251,191,36,.16)" />
    </>
  ),
};

function WorldDecor({ theme, start, end, frontierY }) {
  return (
    <g pointerEvents="none">
      {DECOR[theme.decorPreset]({ start, end })}
      <Frontier y={frontierY} />
      {theme.decorExtra.map((d, i) => (
        <text key={i} x={d.x} y={d.y} textAnchor="middle" fontSize={d.size}>
          {d.emoji}
        </text>
      ))}
    </g>
  );
}

function BoardSVG({
  map,
  lanes,
  selectedId,
  distance,
  trail,
  jumps,
  blockedIds,
  failedByLane,
  worldRef,

  tokenRef,
  ghostRefs,
  tokenFill,
  tokenEmoji,

  onLaneTap,
  onNodeTap,
}) {
  const { start, end, frontierY, theme } = map;

  // El camino seleccionado va al final de su capa → arriba en z-order.
  // Así su parada gana el tap sobre las paradas ajenas, y su zona táctil
  // gana sobre los caminos de los otros lanes.
  const prioritizedLanes = [...lanes].sort(
    (a, b) => Number(a.id === selectedId) - Number(b.id === selectedId)
  );

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMax meet"
      className="
 absolute
 inset-0
 w-full
 h-full
 overflow-visible
 "
    >
      <defs>
        <filter id="blur">
          <feGaussianBlur stdDeviation="2" />
        </filter>

        <filter id="bigGlow">
          <feGaussianBlur stdDeviation="4" />
        </filter>

        <linearGradient id="base-start" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.start.color} stopOpacity=".85" />
          <stop offset="100%" stopColor="#0b1220" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="base-end" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.end.color} stopOpacity=".85" />
          <stop offset="100%" stopColor="#0b1220" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* El mundo completo cuelga de este grupo: la cámara (pan/zoom) lo mueve
          con un transform, con viewBox fijo. El navegador compone el movimiento
          sin redibujar el SVG por frame. */}
      <g ref={worldRef} style={{ willChange: "transform" }}>
      <WorldDecor theme={theme} start={start} end={end} frontierY={frontierY} />

      {/* 1) caminos táctiles: capa inferior, solo capturan el tap de camino */}

      {prioritizedLanes.map((lane) => (
        <LaneTouch
          key={lane.id}
          lane={lane}
          blocked={blockedIds.includes(lane.id)}
          onLaneTap={onLaneTap}
        />
      ))}

      {/* 2) dibujo de caminos: decorativo, nunca intercepta taps */}

      {lanes.map((lane) => (
        <LaneVisual
          key={lane.id}
          lane={lane}
          active={lane.id === selectedId}
          blocked={blockedIds.includes(lane.id)}
          distance={distance}
          nNodes={map.nNodes}
          laneParticles={map.laneParticles}
        />
      ))}

      {/* 3) paradas: capa superior, siempre ganan el tap sobre los caminos */}

      {prioritizedLanes.map((lane) => (
        <LaneNodes
          key={lane.id}
          lane={lane}
          active={lane.id === selectedId}
          selectedId={selectedId}
          distance={distance}
          trail={trail}
          blocked={blockedIds.includes(lane.id)}
          nNodes={map.nNodes}
          failedByLane={failedByLane}
          onNodeTap={onNodeTap}
        />
      ))}

      {Object.entries(jumps).map(([row, j]) => {
        const from = lanes.find((l) => l.id === j.fromId);
        const to = lanes.find((l) => l.id === j.toId);
        if (!from || !to) return null;
        return <JumpBridge key={row} from={from} to={to} row={Number(row)} />;
      })}

      <Base type="start" pos={start} theme={theme.start} />
      <Base type="end" pos={end} theme={theme.end} />

      <g
        ref={tokenRef}
        transform={`translate(${start.x}
${start.y})`}
      >
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            ref={(el) => {
              ghostRefs.current[i] = el;
            }}
            r="2.6"
            fill={tokenFill}
            opacity="0"
          />
        ))}

        <circle
          r="5"
          fill={tokenFill}
          opacity=".18"
          filter="url(#bigGlow)"
          className="aventura-token-glow"
        />

        <circle r="3" fill={tokenFill} stroke="white" strokeWidth=".5" />

        <text y="1.3" textAnchor="middle" fontSize="2.5">
          {tokenEmoji}
        </text>
      </g>
      </g>
    </svg>
  );
}

export default BoardSVG;
