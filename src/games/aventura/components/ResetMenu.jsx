/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";

function ResetMenu({ open, onClose, onResetRun, onResetAll }) {
  const [step, setStep] = useState(null);

  useEffect(() => {
    if (!open) setStep(null);
  }, [open]);

  if (!open) return null;

  const baseBtn =
    "w-full rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-[0.98] border";

  if (step === "run") {
    return (
      <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 backdrop-blur-sm p-4">
        <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#141b3d] p-5 text-center">
          <div className="text-3xl mb-2">↺</div>
          <p className="font-bold text-white text-sm">¿Reiniciar el recorrido?</p>
          <p className="text-xs text-white/60 mt-1 mb-4">
            La distancia vuelve a la parada 1, se descartan las preguntas y se reponen las vidas.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onClose} className={`${baseBtn} border-white/10 bg-white/5 text-white/80 hover:bg-white/10`}>
              Cancelar
            </button>
            <button
              onClick={onResetRun}
              className={`${baseBtn} border-rose-400/40 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30`}
            >
              Reiniciar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "all") {
    return (
      <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 backdrop-blur-sm p-4">
        <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#141b3d] p-5 text-center">
          <div className="text-3xl mb-2">⟲</div>
          <p className="font-bold text-white text-sm">¿Reiniciar toda la aventura?</p>
          <p className="text-xs text-white/60 mt-1 mb-4">
            Se borra todo el progreso, las vidas, el score y volvés a elegir el estilo de juego.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onClose} className={`${baseBtn} border-white/10 bg-white/5 text-white/80 hover:bg-white/10`}>
              Cancelar
            </button>
            <button
              onClick={onResetAll}
              className={`${baseBtn} border-rose-400/40 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30`}
            >
              Reiniciar todo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#141b3d] p-4">
        <p className="text-sm font-bold text-white mb-3">¿Qué querés reiniciar?</p>
        <div className="grid gap-2">
          <button
            onClick={() => setStep("run")}
            className={`${baseBtn} border-white/10 bg-white/5 text-white/90 hover:bg-white/10 text-left`}
          >
            ↺ Reiniciar recorrido
            <span className="block text-[10px] font-normal text-white/50 mt-0.5">
              Vuelve a la parada 1 y repone las vidas
            </span>
          </button>
          <button
            onClick={() => setStep("all")}
            className={`${baseBtn} border-white/10 bg-white/5 text-white/90 hover:bg-white/10 text-left`}
          >
            ⟲ Reiniciar aventura completa
            <span className="block text-[10px] font-normal text-white/50 mt-0.5">
              Borra todo y volvés a elegir el estilo de juego
            </span>
          </button>
          <button onClick={onClose} className={`${baseBtn} border-white/5 bg-transparent text-white/50 hover:text-white/80`}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetMenu;
