import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildRoute, freshQuestion } from "../data/scenarios.js";

function freshLives(map) {
  return Object.fromEntries(map.lanes.map((l) => [l.id, map.maxLives]));
}

export function useTrivia({ board, map }) {
  const { selected, selectedId, distance, trail, goToNode, moveLateral, resetRunProgress, resetAllProgress } = board;
  const maxLives = map.maxLives;
  const nNodes = map.nNodes;

  const [style, setStyle] = useState(null);
  const [routeByLane, setRouteByLane] = useState({});
  const [livesGlobal, setLivesGlobal] = useState(maxLives);
  const [livesByLane, setLivesByLane] = useState(() => freshLives(map));
  const [failedByLane, setFailedByLane] = useState({});
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [gameOverLaneId, setGameOverLaneId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [hint, setHint] = useState(null);
  const [targetIdx, setTargetIdx] = useState(null);

  const timerRef = useRef(null);
  const hintTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);
  useEffect(() => () => clearTimeout(hintTimerRef.current), []);

  useEffect(() => {
    setLivesByLane(freshLives(map));
    setLivesGlobal(maxLives);
    setFailedByLane({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map.id]);

  const laneRoute = useMemo(() => {
    if (!selected) return [];
    return routeByLane[selected.id] || buildRoute(selected.pool, nNodes);
  }, [routeByLane, selected, nNodes]);

  const current = selected ? laneRoute[targetIdx ?? distance] : null;
  const finished = selected ? distance >= nNodes : false;
  const gameOver = Boolean(gameOverLaneId && gameOverLaneId === selectedId);
  const blockedIds = useMemo(
    () => (style === "libre" ? Object.keys(livesByLane).filter((id) => livesByLane[id] <= 0) : []),
    [style, livesByLane]
  );
  const lives = style === "libre" ? (selected ? livesByLane[selected.id] : maxLives) : livesGlobal;

  const showHint = useCallback((msg) => {
    setHint(msg);
    clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => setHint(null), 1600);
  }, []);

  useEffect(() => {
    if (finished) setModalOpen(false);
  }, [finished]);

  const startGame = useCallback(
    (s) => {
      resetAllProgress();
      setStyle(s);
      setRouteByLane({});
      setLivesGlobal(maxLives);
      setLivesByLane(freshLives(map));
      setFailedByLane({});
      setScore(0);
      setGameOverLaneId(null);
      setSelectedAnswer(null);
      setFeedback(null);
      setModalOpen(false);
      setHint(null);
      setTargetIdx(null);
    },
    [resetAllProgress, maxLives, map]
  );

  const openScenario = useCallback(
    (lane, target) => {
      const l = lane || selected;
      if (!l || finished || gameOverLaneId === l.id) return;
      setRouteByLane((prev) =>
        prev[l.id] ? prev : { ...prev, [l.id]: buildRoute(l.pool, nNodes) }
      );
      setTargetIdx(target ?? null);
      setSelectedAnswer(null);
      setFeedback(null);
      setModalOpen(true);
    },
    [selected, finished, gameOverLaneId, nNodes]
  );

  const closeModal = useCallback(() => setModalOpen(false), []);

  const answer = useCallback(
    (optionIdx) => {
      if (!current || selectedAnswer !== null || feedback === "correct") return;
      const isCorrect = optionIdx === current.correct;
      const answerIdx = targetIdx ?? distance;
      const laneId = selected.id;
      setSelectedAnswer(optionIdx);
      if (isCorrect) {
        setFeedback("correct");
        setScore((s) => s + 1);
        setFailedByLane((prev) => ({
          ...prev,
          [laneId]: (prev[laneId] || []).filter((i) => i !== answerIdx),
        }));
        timerRef.current = setTimeout(() => {
          setModalOpen(false);
          goToNode(selected, answerIdx);
          setTargetIdx(null);
          setSelectedAnswer(null);
          setFeedback(null);
        }, 500);
      } else {
        setFeedback("wrong");
        const next = (style === "libre" ? livesByLane[laneId] : livesGlobal) - 1;
        if (style === "libre") {
          setLivesByLane((prev) => ({ ...prev, [laneId]: next }));
        } else {
          setLivesGlobal(next);
        }
        setFailedByLane((prev) => {
          const set = new Set(prev[laneId] || []);
          set.add(answerIdx);
          return { ...prev, [laneId]: [...set] };
        });
        if (next <= 0) {
          setGameOverLaneId(laneId);
        } else {
          timerRef.current = setTimeout(() => {
            setModalOpen(false);
            setTargetIdx(null);
            setSelectedAnswer(null);
            setFeedback(null);
            showHint("💔 Perdiste una vida · tocá la ✗ para reintentar");
          }, 650);
        }
      }
    },
    [current, selectedAnswer, feedback, style, livesGlobal, livesByLane, selected, distance, targetIdx, goToNode, showHint]
  );

  const retry = useCallback(() => {
    if (!selected) return;
    const laneId = selected.id;
    if (style === "libre") {
      setLivesByLane((prev) => ({ ...prev, [laneId]: maxLives }));
    } else {
      setLivesGlobal(maxLives);
    }
    setRouteByLane((prev) => {
      const old = prev[laneId] || [];
      const next = [...old];
      next[targetIdx ?? distance] = freshQuestion(selected.pool, old);
      return { ...prev, [laneId]: next };
    });
    setSelectedAnswer(null);
    setFeedback(null);
    setGameOverLaneId(null);
  }, [selected, style, maxLives, distance, targetIdx]);

  const resetRun = useCallback(() => {
    clearTimeout(timerRef.current);
    resetRunProgress();
    setRouteByLane({});
    setLivesGlobal(maxLives);
    setLivesByLane(freshLives(map));
    setFailedByLane({});
    setScore(0);
    setGameOverLaneId(null);
    setSelectedAnswer(null);
    setFeedback(null);
    setModalOpen(false);
    setHint(null);
    setTargetIdx(null);
  }, [resetRunProgress, maxLives, map]);

  const resetAll = useCallback(() => {
    clearTimeout(timerRef.current);
    resetAllProgress();
    setStyle(null);
    setRouteByLane({});
    setLivesGlobal(maxLives);
    setLivesByLane(freshLives(map));
    setFailedByLane({});
    setScore(0);
    setGameOverLaneId(null);
    setSelectedAnswer(null);
    setFeedback(null);
    setModalOpen(false);
    setHint(null);
    setTargetIdx(null);
  }, [resetAllProgress, maxLives, map]);

  const handleLaneTap = useCallback(
    (lane) => {
      if (lane.id === selectedId) {
        openScenario(lane);
        return;
      }
      if (blockedIds.includes(lane.id)) {
        showHint("🔒 Ese camino está perdido, reintentá su parada");
        return;
      }
      moveLateral(lane);
    },
    [selectedId, blockedIds, moveLateral, openScenario, showHint]
  );

  const handleNodeTap = useCallback(
    (lane, idx) => {
      if (lane.id === selectedId) {
        if (idx === distance && !finished) {
          openScenario(lane, null);
        } else if (idx === distance - 1 && !finished && trail[idx] !== lane.id) {
          openScenario(lane, idx);
        }
        return;
      }
      if (blockedIds.includes(lane.id)) {
        showHint("🔒 Ese camino está perdido, reintentá su parada");
        return;
      }
      moveLateral(lane);
    },
    [selectedId, distance, finished, trail, blockedIds, moveLateral, openScenario, showHint]
  );

  return {
    style,
    startGame,
    lives,
    score,
    feedback,
    selectedAnswer,
    gameOver,
    modalOpen,
    current,
    hint,
    blockedIds,
    failedByLane,
    handleLaneTap,
    handleNodeTap,
    openScenario,
    closeModal,
    answer,
    retry,
    resetRun,
    resetAll,
  };
}
