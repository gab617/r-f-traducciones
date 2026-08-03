/* eslint-disable react/prop-types */

function Particles({ x, y, color }) {
  const dots = [
    [-5, -5],
    [5, -4],
    [-6, 3],
    [6, 4],
  ];

  return (
    <g pointerEvents="none">
      {dots.map(([dx, dy], i) => (
        <circle
          key={i}
          cx={x + dx}
          cy={y + dy}
          r=".45"
          fill={color}
          opacity=".6"
          className="aventura-particle"
        />
      ))}
    </g>
  );
}

function Base({ type, pos, theme }) {
  return (
    <g>
      <Particles x={pos.x} y={pos.y} color={theme.color} />

      <circle
        cx={pos.x}
        cy={pos.y}
        r="10"
        fill={theme.glow}
        filter="url(#blur)"
        className="aventura-base-glow"
      />

      <circle
        cx={pos.x}
        cy={pos.y}
        r="7"
        fill="none"
        stroke={theme.color}
        strokeWidth=".25"
        opacity=".4"
        className="aventura-ring"
      />

      <circle
        cx={pos.x}
        cy={pos.y}
        r="5.5"
        fill="none"
        stroke={theme.color}
        strokeWidth=".18"
        opacity=".25"
      />

      <circle
        cx={pos.x}
        cy={pos.y}
        r="4.8"
        fill={type === "start" ? "url(#base-start)" : "url(#base-end)"}
        stroke="white"
        strokeOpacity=".45"
        strokeWidth=".35"
      />

      <text x={pos.x} y={pos.y + 1.8} textAnchor="middle" fontSize="4.8">
        {theme.emoji}
      </text>

      <text
        x={pos.x}
        y={type === "start" ? pos.y + 9 : pos.y - 8}
        textAnchor="middle"
        fontSize="2.8"
        fill={theme.color}
        fontWeight="bold"
        letterSpacing="1"
      >
        {theme.title}
      </text>

      <text
        x={pos.x}
        y={type === "start" ? pos.y + 12 : pos.y - 11}
        textAnchor="middle"
        fontSize="2"
        fill="rgba(255,255,255,.55)"
        letterSpacing="1.5"
      >
        {theme.subtitle}
      </text>
    </g>
  );
}

export default Base;
