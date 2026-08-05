/* eslint-disable react/prop-types */
import { useState, useRef } from "react";

function StoryView({ scene, lane, tone = "lane", actionLabel = "Continuar ▶", onContinue }) {
  const frames = scene.frames || [];
  const [frameIdx, setFrameIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const prevScene = useRef(scene);
  if (prevScene.current !== scene) {
    prevScene.current = scene;
    setFrameIdx(0);
    setImgFailed(false);
  }
  const frame = frames[Math.min(frameIdx, frames.length - 1)];
  const showImg = frame.img && !imgFailed;
  const last = frameIdx >= frames.length - 1;

  const next = () => {
    setImgFailed(false);
    setFrameIdx((i) => Math.min(i + 1, frames.length - 1));
  };

  const btnStyle =
    tone === "success"
      ? { background: "#34d399", boxShadow: "0 4px 18px rgba(52,211,153,.45)" }
      : tone === "danger"
      ? { background: "#fb7185", boxShadow: "0 4px 18px rgba(251,113,133,.45)" }
      : { background: lane.color, boxShadow: `0 4px 18px ${lane.glow}` };

  return (
    <div>
      <div key={frameIdx} className="aventura-content-in">
        {showImg ? (
          <div className="mb-3 -mx-4 overflow-hidden bg-black/40">
            <img
              src={frame.img}
              alt="escena"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-64 sm:h-56 w-full object-cover"
            />
          </div>
        ) : (
          <div className="mb-3 grid h-64 sm:h-56 place-items-center rounded-xl border border-white/10 bg-black/40">
            <span className="text-6xl drop-shadow-lg">{frame.emoji || "📜"}</span>
          </div>
        )}

        <p className="mb-4 text-sm text-white/85 leading-relaxed">{frame.text}</p>
      </div>

      {frames.length > 1 && (
        <div className="mb-2 flex justify-center gap-1.5">
          {frames.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === frameIdx ? "w-5 bg-white/80" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
      )}

      <button
        onClick={last ? onContinue : next}
        className="w-full rounded-xl py-2.5 text-sm font-bold text-black transition-transform active:scale-[0.98]"
        style={btnStyle}
      >
        {last ? actionLabel : "Siguiente ▶"}
      </button>
    </div>
  );
}

export default StoryView;
