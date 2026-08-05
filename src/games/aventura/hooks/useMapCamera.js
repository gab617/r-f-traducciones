import { useCallback, useEffect, useRef, useState } from "react";
import { VB_W, VB_H } from "../data/laneMath.js";

// Cámara del tablero: una ventana (viewBox) sobre el mundo.
// El MUNDO (coordenadas de caminos/paradas) es un espacio fijo; la cámara
// decide qué porción se ve. Mapas futuros más grandes solo necesitan
// extender los límites del mundo.
const WORLD = { x: 0, y: 0, w: VB_W, h: VB_H };
const MAX_SCALE = 6;
const PAN_THRESHOLD = 8;

function clampView(v) {
  const w = Math.min(WORLD.w, Math.max(WORLD.w / MAX_SCALE, v.w));
  const h = w * (WORLD.h / WORLD.w);
  const x = Math.min(WORLD.x + WORLD.w - w, Math.max(WORLD.x, v.x));
  const y = Math.min(WORLD.y + WORLD.h - h, Math.max(WORLD.y, v.y));
  return { x, y, w, h };
}

function capture(el, pointerId) {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // el puntero ya no está activo: ignorar
  }
}

export function useMapCamera() {
  const containerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const viewRef = useRef({ ...WORLD });
  const [view, setView] = useState({ ...WORLD });

  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const pinchRef = useRef(null);
  const suppressClickRef = useRef(false);

  const setContainer = useCallback((node) => {
    containerRef.current = node;
    setMounted(Boolean(node));
  }, []);

  const commit = useCallback((next) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const fit = useCallback(() => commit({ ...WORLD }), [commit]);

  // Conversión pantalla <-> mundo teniendo en cuenta el letterboxing del SVG
  // (preserveAspectRatio xMidYMax meet: contenido alineado abajo y centrado X).
  const layoutOf = useCallback(() => {
    const el = containerRef.current;
    const rect = el.getBoundingClientRect();
    const v = viewRef.current;
    const scale = Math.min(rect.width / v.w, rect.height / v.h);
    if (!(scale > 0)) {
      return { rect, scale: 1, offX: 0, offY: 0 };
    }
    const renderW = v.w * scale;
    const renderH = v.h * scale;
    return {
      rect,
      scale,
      offX: (rect.width - renderW) / 2,
      offY: rect.height - renderH,
    };
  }, []);

  const screenToUser = useCallback(
    (cx, cy) => {
      const { rect, scale, offX, offY } = layoutOf();
      const v = viewRef.current;
      return {
        x: v.x + (cx - rect.left - offX) / scale,
        y: v.y + (cy - rect.top - offY) / scale,
      };
    },
    [layoutOf]
  );

  const zoomAt = useCallback(
    (sx, sy, factor) => {
      const u = screenToUser(sx, sy);
      const { rect } = layoutOf();
      const v = viewRef.current;
      const nw = Math.max(WORLD.w / MAX_SCALE, v.w / factor);
      const nh = nw * (WORLD.h / WORLD.w);
      const nscale = Math.min(rect.width / nw, rect.height / nh);
      const noffX = (rect.width - nw * nscale) / 2;
      const noffY = rect.height - nh * nscale;
      const nx = u.x - (sx - rect.left - noffX) / nscale;
      const ny = u.y - (sy - rect.top - noffY) / nscale;
      commit(clampView({ x: nx, y: ny, w: nw, h: nh }));
    },
    [screenToUser, layoutOf, commit]
  );

  const onPointerDown = useCallback((e) => {
    suppressClickRef.current = false;
    if (e.target?.closest?.("button, a")) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      gestureRef.current = {
        mode: null,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    } else if (pointersRef.current.size === 2) {
      gestureRef.current = { mode: "pinch" };
      const [aId, bId] = [...pointersRef.current.keys()];
      capture(e.currentTarget, aId);
      capture(e.currentTarget, bId);
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        midWorld: null,
      };
    }
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      const ptr = pointersRef.current.get(e.pointerId);
      if (!ptr) return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;

      const g = gestureRef.current;
      const n = pointersRef.current.size;

      if (g?.mode === "pinch" && n === 2) {
        const [a, b] = [...pointersRef.current.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const last = pinchRef.current;
        if (last && last.dist > 0 && last.midWorld) {
          zoomAt(mid.x, mid.y, dist / last.dist);
          const l = layoutOf();
          const v = viewRef.current;
          const nx = last.midWorld.x - (mid.x - l.rect.left - l.offX) / l.scale;
          const ny = last.midWorld.y - (mid.y - l.rect.top - l.offY) / l.scale;
          commit(clampView({ ...v, x: nx, y: ny }));
        }
        pinchRef.current = { dist, mid, midWorld: screenToUser(mid.x, mid.y) };
        return;
      }

      if (n === 1) {
        if (g?.mode === "pan") {
          const l = layoutOf();
          const v = viewRef.current;
          const dx = (e.clientX - g.lastX) / l.scale;
          const dy = (e.clientY - g.lastY) / l.scale;
          g.lastX = e.clientX;
          g.lastY = e.clientY;
          commit(clampView({ ...v, x: v.x - dx, y: v.y - dy }));
        } else if (g && !g.mode) {
          if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > PAN_THRESHOLD) {
            g.mode = "pan";
            capture(e.currentTarget, e.pointerId);
            g.lastX = e.clientX;
            g.lastY = e.clientY;
          }
        }
      }
    },
    [screenToUser, zoomAt, layoutOf, commit]
  );

  const releasePointer = useCallback((e) => {
    pointersRef.current.delete(e.pointerId);
    const g = gestureRef.current;
    if (g?.mode === "pan") suppressClickRef.current = true;
    if (pointersRef.current.size === 1) {
      const [a] = [...pointersRef.current.values()];
      gestureRef.current = { mode: null, startX: a.x, startY: a.y, lastX: a.x, lastY: a.y };
    } else if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      pinchRef.current = null;
    }
  }, []);

  const onPointerUp = useCallback((e) => releasePointer(e), [releasePointer]);
  const onPointerCancel = useCallback((e) => releasePointer(e), [releasePointer]);

  // Tras un pan (arrastre), el navegador dispara un click fantasma sobre el
  // nodo/camino original: lo capturamos a nivel contenedor y lo anulamos.
  const onContainerClickCapture = useCallback((e) => {
    if (suppressClickRef.current) {
      e.stopPropagation();
      e.preventDefault();
      suppressClickRef.current = false;
    }
  }, []);

  const onWheel = useCallback(
    (e) => {
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      zoomAt(e.clientX, e.clientY, factor);
    },
    [zoomAt]
  );

  useEffect(() => {
    if (!mounted) return;
    const el = containerRef.current;
    if (!el) return;
    const handler = (e) => {
      e.preventDefault();
      onWheel(e);
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, [mounted, onWheel]);

  const zoomIn = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.5);
  }, [zoomAt]);

  const zoomOut = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.5);
  }, [zoomAt]);

  return {
    containerRef: setContainer,
    view,
    gestureHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
    onContainerClickCapture,
    zoomIn,
    zoomOut,
    fit,
  };
}
