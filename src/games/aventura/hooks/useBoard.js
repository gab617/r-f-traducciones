import { useCallback, useEffect, useRef, useState } from "react";
import { tokenPos } from "../data/laneMath.js";

export function useBoard({ lanes, map }) {
  const [selectedId, setSelectedId] = useState(null);
  const [distance, setDistance] = useState(0);
  const [trail, setTrail] = useState(() => Array(map.nNodes).fill(null));
  const [jumps, setJumps] = useState({});

  const tokenRef = useRef(null);
  const ghostRefs = useRef([]);
  const tokenPosRef = useRef({ x: map.start.x, y: map.start.y });
  const animRef = useRef(null);

  const selected = lanes.find((l) => l.id === selectedId) || null;
  const finished = distance >= map.nNodes;
  const celebrating = finished;

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const moveTokenTo = useCallback((tx, ty, instant = false) => {
    cancelAnimationFrame(animRef.current);
    if (instant || !tokenRef.current) {
      tokenRef.current?.setAttribute("transform", `translate(${tx} ${ty})`);
      tokenPosRef.current = { x: tx, y: ty };
      return;
    }
    const from = tokenPosRef.current;
    const start = performance.now();
    const dur = 480;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      const x = from.x + (tx - from.x) * e;
      const y = from.y + (ty - from.y) * e;
      tokenRef.current?.setAttribute("transform", `translate(${x} ${y})`);
      if (p < 1) animRef.current = requestAnimationFrame(tick);
      else tokenPosRef.current = { x: tx, y: ty };
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    setSelectedId(null);
    setDistance(0);
    setTrail(Array(map.nNodes).fill(null));
    setJumps({});
    moveTokenTo(map.start.x, map.start.y, true);
  }, [map.id, map.nNodes, map.start.x, map.start.y, moveTokenTo]);

  const positionToken = useCallback(    (lane, laneDistance) => {
      const p = tokenPos(lane, laneDistance, map);
      moveTokenTo(p.x, p.y, true);
    },
    [moveTokenTo, map]
  );

  const moveTokenCurved = useCallback((tx, ty) => {
    cancelAnimationFrame(animRef.current);
    if (!tokenRef.current) {
      tokenPosRef.current = { x: tx, y: ty };
      return;
    }
    const from = tokenPosRef.current;
    const hop = Math.max(5, Math.abs(tx - from.x) * 0.4);
    const cy = Math.max(10, (from.y + ty) / 2 - hop);
    const ghosts = ghostRefs.current;
    const history = [];
    const dur = 560;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      const x = from.x + (tx - from.x) * e;
      const y =
        (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * cy + e * e * ty;
      tokenRef.current?.setAttribute("transform", `translate(${x} ${y})`);
      history.unshift({ x, y });
      history.length = Math.min(history.length, ghosts.length + 1);
      ghosts.forEach((g, i) => {
        const pt = history[i + 1];
        if (pt && g) {
          g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
          g.setAttribute("opacity", String((1 - p) * (0.45 - i * 0.12)));
        }
      });
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        tokenPosRef.current = { x: tx, y: ty };
        ghosts.forEach((g) => {
          if (g) {
            g.setAttribute("opacity", "0");
            g.setAttribute("transform", `translate(${tx} ${ty})`);
          }
        });
      }
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  const moveLateral = useCallback(
    (target) => {
      if (!selectedId) {
        setSelectedId(target.id);
        positionToken(target, distance);
        return true;
      }
      if (target.id === selectedId) return true;
      setSelectedId(target.id);
      setJumps((prev) => ({ ...prev, [distance]: { fromId: selectedId, toId: target.id } }));
      const p = tokenPos(target, distance, map);
      moveTokenCurved(p.x, p.y);
      return true;
    },
    [selectedId, distance, positionToken, moveTokenCurved, map]
  );

  const goToNode = useCallback(
    (lane, idx) => {
      const isMeta = idx === map.nNodes - 1;
      const target = isMeta ? map.end : lane.nodes[idx];
      setDistance(idx + 1);
      setTrail((prev) => {
        const next = [...prev];
        next[idx] = lane.id;
        return next;
      });
      moveTokenTo(target.x, target.y);
    },
    [map.nNodes, map.end, moveTokenTo]
  );

  const resetRunProgress = useCallback(() => {
    setDistance(0);
    setTrail(Array(map.nNodes).fill(null));
    setJumps({});
    const lane = lanes.find((l) => l.id === selectedId);
    if (lane) positionToken(lane, 0);
    else moveTokenTo(map.start.x, map.start.y, true);
  }, [selectedId, lanes, positionToken, moveTokenTo, map.nNodes, map.start.x, map.start.y]);

  const resetAllProgress = useCallback(() => {
    setSelectedId(null);
    setDistance(0);
    setTrail(Array(map.nNodes).fill(null));
    setJumps({});
    moveTokenTo(map.start.x, map.start.y, true);
  }, [moveTokenTo, map.nNodes, map.start.x, map.start.y]);

  return {
    selectedId,
    selected,
    distance,
    trail,
    jumps,
    finished,
    celebrating,
    tokenRef,
    ghostRefs,
    moveLateral,
    goToNode,
    resetRunProgress,
    resetAllProgress,
  };
}
