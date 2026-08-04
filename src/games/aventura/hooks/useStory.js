import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { storyRepository } from "../data/storyRepository.js";

const LS_KEY = "aventura.storyMode";

function readMode() {
  try {
    return localStorage.getItem(LS_KEY) === "1";
  } catch {
    return false;
  }
}

export function useStory({ map }) {
  const [mode, setMode] = useState(readMode);
  const seenRef = useRef(new Set());
  const failsRef = useRef(new Map());

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, mode ? "1" : "0");
    } catch {
      /* localStorage deshabilitado (p. ej. modo incógnito) */
    }
  }, [mode]);

  const toggleMode = useCallback(() => setMode((m) => !m), []);

  const keyOf = useCallback((lane, idx) => `${lane.id}:${idx}`, []);

  const hasSeen = useCallback((lane, idx) => seenRef.current.has(keyOf(lane, idx)), [keyOf]);
  const markSeen = useCallback((lane, idx) => seenRef.current.add(keyOf(lane, idx)), [keyOf]);

  const getFails = useCallback((lane, idx) => failsRef.current.get(keyOf(lane, idx)) || 0, [keyOf]);
  const isFailed = useCallback((lane, idx) => getFails(lane, idx) > 0, [getFails]);
  const addFail = useCallback(
    (lane, idx) => failsRef.current.set(keyOf(lane, idx), getFails(lane, idx) + 1),
    [keyOf, getFails]
  );
  const clearFails = useCallback((lane, idx) => failsRef.current.delete(keyOf(lane, idx)), [keyOf]);

  const resetLane = useCallback((lane) => {
    const prefix = lane.id + ":";
    for (const k of [...failsRef.current.keys()]) {
      if (k.startsWith(prefix)) failsRef.current.delete(k);
    }
  }, []);

  const resetAll = useCallback(() => {
    seenRef.current.clear();
    failsRef.current.clear();
  }, []);

  const resolve = useCallback(
    (event, lane, ctx) => storyRepository.resolve({ mapId: map.id, lane, event, ctx }),
    [map.id]
  );

  return useMemo(
    () => ({
      mode,
      toggleMode,
      hasSeen,
      markSeen,
      getFails,
      isFailed,
      addFail,
      clearFails,
      resetLane,
      resetAll,
      resolve,
    }),
    [mode, toggleMode, hasSeen, markSeen, getFails, isFailed, addFail, clearFails, resetLane, resetAll, resolve]
  );
}
