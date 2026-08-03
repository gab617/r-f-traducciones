export const VB_W = 100;
export const VB_H = 134;

export const DANGER = {
  safe: "#34d399",
  mid: "#fbbf24",
  hostile: "#ef4444",
};

export function dangerAt(y, startY, endY) {
  return Math.min(1, Math.max(0, (startY - y) / (startY - endY)));
}

export function dangerColor(y, startY, endY) {
  const t = dangerAt(y, startY, endY);
  if (t < 0.35) return DANGER.safe;
  if (t < 0.7) return DANGER.mid;
  return DANGER.hostile;
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

export function pointOnLane(lane, t) {
  const n = lane.segments.length;
  const scaled = Math.max(0, Math.min(t, 1)) * n;
  const idx = Math.min(Math.floor(scaled), n - 1);
  return cubicPoint(...lane.segments[idx], scaled - idx);
}

export function laneNodes(lane, nNodes) {
  return Array.from({ length: nNodes }, (_, i) => pointOnLane(lane, (i + 1) / (nNodes + 1)));
}

export function tokenPos(lane, progress, { end, nNodes }) {
  if (progress >= nNodes) return end;
  if (progress <= 0) return lane.segments[0][0];
  return lane.nodes[progress - 1];
}

export function samplePoints(fn, from, to, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push(fn(t));
  }
  return pts;
}

export function buildSegments(points) {
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    segs.push([p, p, p, q]);
  }
  return segs;
}

export function buildPath(points) {
  return points
    .map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");
}
