import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildRoute, freshQuestion } from "../data/scenarios.js";
import { useStory } from "./useStory.js";

function freshLives(map) {
  return Object.fromEntries(map.lanes.map((l) => [l.id, map.maxLives]));
}

const STORY_HINT = "💔 Perdiste una vida · tocá la ✗ para reintentar";

export function useTrivia({ board, map }) {
  const { selected, selectedId, distance, trail, goToNode, moveLateral, resetRunProgress, resetAllProgress } = board;
  const story = useStory({ map });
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
  const [storyPhase, setStoryPhase] = useState("closed");
  const [storyScene, setStoryScene] = useState(null);
  const [pendingOutcome, setPendingOutcome] = useState(null);

  const timerRef = useRef(null);
  const hintTimerRef = useRef(null);
  const openSeqRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);
  useEffect(() => () => clearTimeout(hintTimerRef.current), []);

  useEffect(() => {
    if (!story.mode) {
      setStoryScene(null);
      setStoryPhase("trivia");
    }
  }, [story.mode]);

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

  const resetStoryFlow = useCallback(() => {
    openSeqRef.current++;
    setStoryPhase("closed");
    setStoryScene(null);
    setPendingOutcome(null);
  }, []);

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
      story.resetAll();
      resetStoryFlow();
    },
    [resetAllProgress, maxLives, map, story, resetStoryFlow]
  );

  const openScenario = useCallback(
    async (lane, target) => {
      const l = lane || selected;
      if (!l || finished || gameOverLaneId === l.id) return;
      const seq = ++openSeqRef.current;
      const idx = target ?? distance;

      if (story.isFailed(l, idx)) {
        setRouteByLane((prev) => {
          const old = prev[l.id] || buildRoute(l.pool, nNodes);
          const next = [...old];
          next[idx] = freshQuestion(l.pool, old, old[idx]?.type);
          return { ...prev, [l.id]: next };
        });
      } else {
        setRouteByLane((prev) => (prev[l.id] ? prev : { ...prev, [l.id]: buildRoute(l.pool, nNodes) }));
      }

      setTargetIdx(target ?? null);
      setSelectedAnswer(null);
      setFeedback(null);

      if (!story.mode) {
        setStoryScene(null);
        setStoryPhase("trivia");
        setModalOpen(true);
        return;
      }

      let scene = null;
      if (story.isFailed(l, idx)) {
        scene = await story.resolve("retry", l, { idx, variant: story.getFails(l, idx) });
      } else if (!story.hasSeen(l, idx)) {
        scene = await story.resolve("paradas", l, { idx });
        if (scene) story.markSeen(l, idx);
      }

      if (seq !== openSeqRef.current) return;
      setStoryScene(scene);
      setStoryPhase(scene ? "story" : "trivia");
      setModalOpen(true);
    },
    [selected, finished, gameOverLaneId, distance, nNodes, story]
  );

  const closeModal = useCallback(() => {
    openSeqRef.current++;
    setStoryPhase("closed");
    setStoryScene(null);
    setPendingOutcome(null);
    setModalOpen(false);
  }, []);

  const continueStory = useCallback(() => {
    if (storyPhase === "story") {
      setStoryScene(null);
      setStoryPhase("trivia");
      return;
    }
    if (storyPhase !== "outcome") return;
    const p = pendingOutcome;
    setStoryPhase("closed");
    setStoryScene(null);
    setPendingOutcome(null);
    if (!p) return;

    if (p.type === "correct" || p.type === "ending") {
      setModalOpen(false);
      goToNode(p.lane, p.idx);
      setTargetIdx(null);
      setSelectedAnswer(null);
      setFeedback(null);
    } else if (p.type === "wrong") {
      setModalOpen(false);
      setTargetIdx(null);
      setSelectedAnswer(null);
      setFeedback(null);
      showHint(STORY_HINT);
    } else if (p.type === "gameover") {
      setGameOverLaneId(p.lane.id);
      setTargetIdx(null);
      setSelectedAnswer(null);
      setFeedback(null);
    }
  }, [storyPhase, pendingOutcome, goToNode, showHint]);

  const answer = useCallback(
    async (optionIdx) => {
      if (!current || selectedAnswer !== null || feedback === "correct") return;
      const isCorrect = optionIdx === current.correct;
      const answerIdx = targetIdx ?? distance;
      const lane = selected;
      setSelectedAnswer(optionIdx);

      if (isCorrect) {
        setFeedback("correct");
        setScore((s) => s + 1);
        setFailedByLane((prev) => ({
          ...prev,
          [lane.id]: (prev[lane.id] || []).filter((i) => i !== answerIdx),
        }));
        story.clearFails(lane, answerIdx);

        if (story.mode || answerIdx === nNodes - 1) {
          const isLast = answerIdx === nNodes - 1;
          const scene = await story.resolve(isLast ? "ending" : "correct", lane, { idx: answerIdx });
          if (scene) {
            setStoryScene(scene);
            setPendingOutcome({ type: isLast ? "ending" : "correct", lane, idx: answerIdx });
            setStoryPhase("outcome");
            return;
          }
        }
        timerRef.current = setTimeout(() => {
          setModalOpen(false);
          goToNode(lane, answerIdx);
          setTargetIdx(null);
          setSelectedAnswer(null);
          setFeedback(null);
        }, 500);
      } else {
        setFeedback("wrong");
        const next = (style === "libre" ? livesByLane[lane.id] : livesGlobal) - 1;
        if (style === "libre") {
          setLivesByLane((prev) => ({ ...prev, [lane.id]: next }));
        } else {
          setLivesGlobal(next);
        }
        setFailedByLane((prev) => {
          const set = new Set(prev[lane.id] || []);
          set.add(answerIdx);
          return { ...prev, [lane.id]: [...set] };
        });
        const failBefore = story.getFails(lane, answerIdx);
        story.addFail(lane, answerIdx);

        if (next <= 0) {
          if (story.mode) {
            const scene = await story.resolve("gameOver", lane, { idx: answerIdx, variant: failBefore });
            if (scene) {
              setStoryScene(scene);
              setPendingOutcome({ type: "gameover", lane, idx: answerIdx });
              setStoryPhase("outcome");
              return;
            }
          }
          setGameOverLaneId(lane.id);
        } else if (story.mode) {
          const scene = await story.resolve("wrong", lane, { idx: answerIdx, variant: failBefore });
          if (scene) {
            setStoryScene(scene);
            setPendingOutcome({ type: "wrong", lane, idx: answerIdx });
            setStoryPhase("outcome");
            return;
          }
        }
        timerRef.current = setTimeout(() => {
          setModalOpen(false);
          setTargetIdx(null);
          setSelectedAnswer(null);
          setFeedback(null);
          showHint(STORY_HINT);
        }, 650);
      }
    },
    [current, selectedAnswer, feedback, style, livesGlobal, livesByLane, selected, distance, targetIdx, goToNode, showHint, story, nNodes]
  );

  const retry = useCallback(() => {
    if (!selected) return;
    const lane = selected;
    if (style === "libre") {
      setLivesByLane((prev) => ({ ...prev, [lane.id]: maxLives }));
    } else {
      setLivesGlobal(maxLives);
    }
    story.resetLane(lane);
    setRouteByLane((prev) => {
      const old = prev[lane.id] || [];
      const next = [...old];
      next[targetIdx ?? distance] = freshQuestion(lane.pool, old, old[targetIdx ?? distance]?.type);
      return { ...prev, [lane.id]: next };
    });
    setSelectedAnswer(null);
    setFeedback(null);
    setGameOverLaneId(null);
    setStoryScene(null);
    setPendingOutcome(null);
    setStoryPhase("trivia");
  }, [selected, style, maxLives, distance, targetIdx, story]);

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
    story.resetAll();
    resetStoryFlow();
  }, [resetRunProgress, maxLives, map, story, resetStoryFlow]);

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
    story.resetAll();
    resetStoryFlow();
  }, [resetAllProgress, maxLives, map, story, resetStoryFlow]);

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
    storyMode: story.mode,
    toggleStoryMode: story.toggleMode,
    storyPhase,
    storyScene,
    outcomeType: pendingOutcome?.type,
    continueStory,
  };
}
