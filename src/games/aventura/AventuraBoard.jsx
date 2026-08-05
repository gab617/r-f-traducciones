import { useEffect, useState } from "react";
import { useAventura } from "./hooks/useAventura.js";
import { useMapCamera } from "./hooks/useMapCamera.js";
import { Celebration } from "../../components/Celebration";
import BoardSVG from "./components/BoardSVG.jsx";
import StatusCard from "./components/StatusCard.jsx";
import Botonera from "./components/Botonera.jsx";
import LaneReference from "./components/LaneReference.jsx";
import Scenario from "./components/Scenario.jsx";
import GameSetup from "./components/GameSetup.jsx";
import ResetMenu from "./components/ResetMenu.jsx";
import VictoryScreen from "./components/VictoryScreen.jsx";
import "./aventura.css";

const GRID = `linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)`;

export function AventuraBoard() {
  const [resetOpen, setResetOpen] = useState(false);
  const [mapView, setMapView] = useState(false);
  const {
    containerRef,
    svgRef,
    initialViewBox,
    gestureHandlers,
    onContainerClickCapture,
    zoomIn,
    zoomOut,
    fit,
  } = useMapCamera();

  const {
    lanes,
    map,
    maps,
    startAdventure,
    style,
    selectedId,
    selected,
    distance,
    trail,
    jumps,
    finished,
    celebrating,
    tokenRef,
    ghostRefs,
    blockedIds,
    failedByLane,
    lives,
    score,
    feedback,
    selectedAnswer,
    gameOver,
    modalOpen,
    current,
    hint,
    handleLaneTap,
    handleNodeTap,
    openScenario,
    closeModal,
    answer,
    retry,
    resetRun,
    resetAll,
    storyMode,
    toggleStoryMode,
    storyPhase,
    storyScene,
    outcomeType,
    continueStory,
  } = useAventura();

  useEffect(() => {
    if (!finished) setMapView(false);
  }, [finished]);

  useEffect(() => {
    fit();
  }, [style, fit]);

  if (style === null) {
    return <GameSetup maps={maps} currentMapId={map.id} onStart={startAdventure} />;
  }

  const tokenFill = selected ? selected.color : "#fbbf24";
  const tokenEmoji = selected ? selected.emoji : "🧭";

  return (
    <div className="w-full mx-auto sm:max-w-xl sm:px-2 px-0 pt-1 pb-1.5 flex flex-col h-[calc(100dvh-6rem)] min-h-[440px]">
      <div
        ref={containerRef}
        {...gestureHandlers}
        onClickCapture={onContainerClickCapture}
        className="relative flex-1 min-h-0 overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50 select-none touch-none"
        style={{
          background: `${map.theme.bgGlow}, ${GRID}, ${GRID}, ${map.theme.bg}`,
          backgroundSize: "auto, auto, 5% 5%, 5% 5%, auto",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        <div className="absolute inset-x-0 top-14 bottom-0">
          <BoardSVG
            map={map}
            lanes={lanes}
            selectedId={selectedId}
            distance={distance}
            trail={trail}
            jumps={jumps}
            blockedIds={blockedIds}
            failedByLane={failedByLane}
            viewBox={initialViewBox}
            svgRef={svgRef}
            tokenRef={tokenRef}
            ghostRefs={ghostRefs}
            tokenFill={tokenFill}
            tokenEmoji={tokenEmoji}
            onLaneTap={handleLaneTap}
            onNodeTap={handleNodeTap}
          />
        </div>

        <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.55)" }} />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-1">
          <button
            onClick={zoomIn}
            aria-label="Acercar"
            className="grid h-8 w-8 place-items-center rounded-xl bg-black/60 backdrop-blur border border-white/15 text-sm text-white/90 transition-colors hover:bg-white/15 active:scale-95"
          >
            ➕
          </button>
          <button
            onClick={zoomOut}
            aria-label="Alejar"
            className="grid h-8 w-8 place-items-center rounded-xl bg-black/60 backdrop-blur border border-white/15 text-sm text-white/90 transition-colors hover:bg-white/15 active:scale-95"
          >
            ➖
          </button>
          <button
            onClick={fit}
            aria-label="Ver mapa completo"
            className="grid h-8 w-8 place-items-center rounded-xl bg-black/60 backdrop-blur border border-white/15 text-sm text-white/90 transition-colors hover:bg-white/15 active:scale-95"
          >
            ⛶
          </button>
        </div>

        <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-2 pointer-events-none">
          <div className="min-w-0">
            <StatusCard
              selected={selected}
              progress={distance}
              total={map.nNodes}
              finished={finished}
              lives={lives}
              maxLives={map.maxLives}
            />
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button
              onClick={toggleStoryMode}
              aria-label="Modo historia"
              className="flex items-center gap-1.5 rounded-xl bg-black/50 backdrop-blur px-2 py-2 text-sm border transition-colors active:scale-95"
              style={{
                borderColor: storyMode ? "rgba(52,211,153,.45)" : "rgba(255,255,255,.1)",
              }}
            >
              <span
                className={`relative h-3.5 w-6 rounded-full transition-colors ${
                  storyMode ? "bg-emerald-400" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-2.5 w-2.5 rounded-full bg-white shadow transition-transform ${
                    storyMode ? "translate-x-2.5" : ""
                  }`}
                />
              </span>
              <span className={storyMode ? "" : "opacity-60"}>📖</span>
            </button>
            <button
              onClick={() => setResetOpen(true)}
              aria-label="Reiniciar"
              className="rounded-xl bg-black/50 backdrop-blur px-2.5 py-2 text-sm text-white/85 border border-white/10 transition-colors hover:bg-white/10 active:scale-95"
            >
              ↺
            </button>
          </div>
        </div>

        {hint && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none px-4">
            <div className="rounded-full bg-black/70 backdrop-blur border border-white/15 px-4 py-2 text-xs font-semibold text-white/90 animate-pulse">
              {hint}
            </div>
          </div>
        )}

        {modalOpen && (
          <Scenario
            current={current}
            lives={lives}
            maxLives={map.maxLives}
            score={score}
            feedback={feedback}
            selectedAnswer={selectedAnswer}
            gameOver={gameOver}
            lane={selected}
            progress={distance}
            total={map.nNodes}
            canLeave={style === "libre"}
            storyPhase={storyPhase}
            storyScene={storyScene}
            outcomeType={outcomeType}
            onStoryContinue={continueStory}
            onAnswer={answer}
            onRetry={retry}
            onClose={closeModal}
          />
        )}

        <ResetMenu
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          onResetRun={() => {
            resetRun();
            setResetOpen(false);
          }}
          onResetAll={() => {
            resetAll();
            setResetOpen(false);
          }}
        />

        <VictoryScreen
          open={finished && !mapView}
          style={style}
          score={score}
          lives={lives}
          trail={trail}
          lanes={lanes}
          nNodes={map.nNodes}
          onViewMap={() => setMapView(true)}
          onResetRun={resetRun}
          onResetAll={resetAll}
        />

        {finished && mapView && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none px-4">
            <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-black/70 backdrop-blur border border-white/15 px-3 py-2">
              <button
                onClick={() => setMapView(false)}
                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white/90 border border-white/10 transition-colors hover:bg-white/20 active:scale-95"
              >
                🏆 Resultados
              </button>
              <button
                onClick={() => setResetOpen(true)}
                className="rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-200 border border-emerald-400/30 transition-colors hover:bg-emerald-500/30 active:scale-95"
              >
                ↻ Reiniciar
              </button>
            </div>
          </div>
        )}

        <Celebration active={celebrating} type="complete" />
      </div>

      <div className="shrink-0 mt-1.5 flex flex-col items-center gap-1.5">
        <LaneReference lanes={lanes} selectedId={selectedId} />

        <div className="flex justify-center">
          <Botonera
            selected={selected}
            finished={finished}
            score={score}
            onAdvance={() => openScenario(selected)}
            laneColor={selected?.color}
            laneGlow={selected?.glow}
          />
        </div>
      </div>
    </div>
  );
}
