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

// Performance: la cámara es IMPERATIVA. Los gestos escriben el viewBox
// directo sobre el <svg> (sin setState por frame), así React no vuelve a
// renderizar AventuraBoard + BoardSVG en cada movimiento.
export function useMapCamera() {
  const containerRef = useRef(null);
  const worldRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const viewRef = useRef({ ...WORLD });

  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const pinchRef = useRef(null);
  const suppressClickRef = useRef(false);

  const setContainer = useCallback((node) => {
    containerRef.current = node;
    setMounted(Boolean(node));
  }, []);

  // Performance: la cámara se aplica como `transform` de un <g> que envuelve
  // todo el mapa, con el viewBox del <svg> FIJO. Así el pan/zoom lo compone la
  // GPU (no se re-dibuja el árbol SVG por frame, como pasaba con viewBox
  // dinámico). Con `will-change` el navegador promueve el grupo a su propia
  // capa y el pan es compositor puro.
  const applyView = useCallback((next) => {
    viewRef.current = next;
    const w = worldRef.current;
    if (w) {
      const s = VB_W / next.w;
      w.setAttribute("transform", `scale(${s}) translate(${-next.x} ${-next.y})`);
    }
  }, []);

  const fit = useCallback(() => applyView({ ...WORLD }), [applyView]);

  // Layout del área renderizada teniendo en cuenta el letterboxing del SVG
  // (preserveAspectRatio xMidYMax meet: contenido alineado abajo y centrado X).
  // `scale` = píxeles por unidad de mundo (incluye el zoom de la cámara).
  const layoutFor = useCallback((rect, v) => {
    const scaleVB = Math.min(rect.width / VB_W, rect.height / VB_H);
    if (!(scaleVB > 0)) {
      return { rect, scale: 1, offX: 0, offY: 0 };
    }
    return {
      rect,
      scale: (VB_W / v.w) * scaleVB,
      offX: (rect.width - VB_W * scaleVB) / 2,
      offY: rect.height - VB_H * scaleVB,
    };
  }, []);

  const layoutOf = useCallback(() => {
    const el = containerRef.current;
    const rect = el.getBoundingClientRect();
    return layoutFor(rect, viewRef.current);
  }, [layoutFor]);

  const screenToUser = useCallback(
    (l, cx, cy) => ({
      x: viewRef.current.x + (cx - l.rect.left - l.offX) / l.scale,
      y: viewRef.current.y + (cy - l.rect.top - l.offY) / l.scale,
    }),
    []
  );

  // Zoom manteniendo el punto bajo el cursor/dedos. `layout` opcional evita
  // un getBoundingClientRect extra cuando el llamador ya lo calculó.
  const zoomAt = useCallback(
    (sx, sy, factor, layout) => {
      const l = layout || layoutOf();
      const v = viewRef.current;
      const ux = v.x + (sx - l.rect.left - l.offX) / l.scale;
      const uy = v.y + (sy - l.rect.top - l.offY) / l.scale;
      const nw = Math.max(WORLD.w / MAX_SCALE, v.w / factor);
      const nh = nw * (WORLD.h / WORLD.w);
      const nscale = Math.min(l.rect.width / nw, l.rect.height / nh);
      const noffX = (l.rect.width - nw * nscale) / 2;
      const noffY = l.rect.height - nh * nscale;
      const nx = ux - (sx - l.rect.left - noffX) / nscale;
      const ny = uy - (sy - l.rect.top - noffY) / nscale;
      applyView(clampView({ x: nx, y: ny, w: nw, h: nh }));
    },
    [layoutOf, applyView]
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
        const l0 = layoutOf();
        if (last && last.dist > 0 && last.midWorld) {
          zoomAt(mid.x, mid.y, dist / last.dist, l0);
          // Pan con la misma geometría: el rect del container no cambió.
          const v = viewRef.current;
          const l1 = layoutFor(l0.rect, v);
          const nx = last.midWorld.x - (mid.x - l1.rect.left - l1.offX) / l1.scale;
          const ny = last.midWorld.y - (mid.y - l1.rect.top - l1.offY) / l1.scale;
          applyView(clampView({ ...v, x: nx, y: ny }));
        }
        pinchRef.current = { dist, mid, midWorld: screenToUser(l0, mid.x, mid.y) };
        return;
      }

      if (n === 1) {
        if (g?.mode === "pan") {
          // Durante el pan la vista solo cambia x/y (el zoom no cambia),
          // así que la escala px->mundo es constante: sin reflow por frame.
          const v = viewRef.current;
          const dx = (e.clientX - g.lastX) / g.panScale;
          const dy = (e.clientY - g.lastY) / g.panScale;
          g.lastX = e.clientX;
          g.lastY = e.clientY;
          applyView(clampView({ ...v, x: v.x - dx, y: v.y - dy }));
        } else if (g && !g.mode) {
          if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > PAN_THRESHOLD) {
            g.mode = "pan";
            capture(e.currentTarget, e.pointerId);
            g.lastX = e.clientX;
            g.lastY = e.clientY;
            g.panScale = layoutOf().scale;
          }
        }
      }
    },
    [layoutOf, layoutFor, zoomAt, applyView, screenToUser]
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
    worldRef,
    gestureHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
    onContainerClickCapture,
    zoomIn,
    zoomOut,
    fit,
  };
}
