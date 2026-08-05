/* eslint-disable react/prop-types */
import { createPortal } from "react-dom";
import Lives from "./Lives.jsx";
import Options from "./Options.jsx";
import StoryView from "./StoryView.jsx";

function Scenario({
  current,
  lives,
  maxLives,
  score,
  feedback,
  selectedAnswer,
  gameOver,
  lane,
  progress,
  total,
  canLeave,
  storyPhase,
  storyScene,
  outcomeType,
  onStoryContinue,
  onAnswer,
  onRetry,
  onClose,
}) {
  if (!current && !gameOver) return null;

  const showStory = storyPhase === "story" || storyPhase === "outcome";
  const phaseLabel = storyPhase === "story" ? "Historia" : storyPhase === "outcome" ? "Desenlace" : "Escenario";
  const tone = outcomeType === "correct" || outcomeType === "ending" ? "success" : outcomeType ? "danger" : "lane";
  const actionLabel =
    storyPhase !== "outcome"
      ? "Continuar ▶"
      : outcomeType === "correct" || outcomeType === "ending"
      ? "¡Adelante! ▶"
      : outcomeType === "wrong"
      ? "Entendido"
      : "Continuar";

  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm aventura-fade-in"
      onClick={() => {
        if (!showStory) onClose();
      }}
    >
      <div
        className="min-h-full flex p-2 sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m-auto w-full max-w-lg aventura-modal-in sm:max-w-md">
          <div
            className={`w-full rounded-2xl border border-white/10 bg-[#141b3d] p-4 shadow-2xl shadow-black/60 ${
              feedback === "wrong" ? "aventura-shake border-rose-500/40" : ""
            } ${feedback === "correct" ? "aventura-correct-flash" : ""}`}
          >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-sm leading-none">{lane.emoji}</span>
              <span className="font-bold text-white/90">{lane.category}</span>
            </div>
            <div className="flex items-center gap-2">
              <Lives lives={lives} maxLives={maxLives} />
              <span className="text-xs font-bold text-white/70">⭐ {score}</span>
              <button
                onClick={onClose}
                aria-label="Cerrar escenario"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-sm font-bold text-white/70 hover:bg-white/20 hover:text-white active:scale-95 transition-all"
              >
                ✕
              </button>
            </div>
          </div>

          {gameOver ? (
            <div key="gameover" className="aventura-content-in text-center py-6">
              <div className="text-4xl mb-2">💔</div>
              <p className="font-bold text-white">¡Te quedaste sin vidas!</p>
              <p className="text-xs text-white/60 mt-1 mb-4">
                {canLeave
                  ? `El camino ${lane.short} queda bloqueado hasta que reintentes su parada.`
                  : "Reintentá la parada para volver a tener 3 vidas."}
              </p>
              <div className="grid gap-2">
                <button
                  onClick={onRetry}
                  className="w-full rounded-xl py-2.5 text-sm font-bold text-white bg-emerald-500/20 border border-emerald-400/40 hover:bg-emerald-500/30 active:scale-[0.98] transition-all"
                >
                  🔁 Reintentar parada (repone 3 vidas)
                </button>
                {canLeave && (
                  <button
                    onClick={onClose}
                    className="w-full rounded-xl py-2.5 text-sm font-bold text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 active:scale-[0.98] transition-all"
                  >
                    🚪 Ir a otro camino
                  </button>
                )}
              </div>
            </div>
          ) : showStory ? (
            <div key="story" className="aventura-content-in">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">
                  Parada {progress}/{total}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">
                  {phaseLabel}
                </span>
              </div>
              <StoryView
                scene={storyScene}
                lane={lane}
                tone={tone}
                actionLabel={actionLabel}
                onContinue={onStoryContinue}
              />
            </div>
          ) : (
            <div key="trivia" className="aventura-content-in">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">
                  Parada {progress}/{total}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">
                  Escenario
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-4 leading-snug">{current.q}</h3>

              {current.img ? (
                <div className="mb-4 overflow-hidden rounded-xl border border-white/10 bg-black/40">
                  <img
                    src={current.img}
                    alt={current.q}
                    loading="lazy"
                    className="h-48 sm:h-40 w-full object-cover"
                  />
                </div>
              ) : null}

              <Options
                options={current.options}
                disabled={feedback === "correct"}
                selectedAnswer={selectedAnswer}
                correctIdx={current.correct}
                onSelect={onAnswer}
              />

              {feedback === "wrong" && (
                <p className="mt-3 text-center text-xs font-semibold text-rose-300">
                  ❌ Fallaste · te quedan {lives} {lives === 1 ? "vida" : "vidas"}
                </p>
              )}

              <button
                onClick={onClose}
                className="mt-4 w-full rounded-xl py-2 text-xs text-white/50 hover:text-white/80 transition-colors"
              >
                Cerrar
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default Scenario;
