/* eslint-disable react/prop-types */
import { useEffect, useState, useRef } from "react";
import { Loader } from "./Loader";
import { normalizeImageUrl } from "../services/api";

const LOAD_TIMEOUT = 10000;

export default function ImagenPrincipal({
  handleImagePrincClick,
  objetoPrincipal,
  onRestart,
  categoryReward,
}) {
  const [loading, setLoading] = useState(false);
  const [imgKey, setImgKey] = useState(0);
  const [hasError, setHasError] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!objetoPrincipal) return;

    clearTimeout(timeoutRef.current);
    setHasError(false);

    if (objetoPrincipal.id === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const img = new Image();
    img.src = normalizeImageUrl(objetoPrincipal.url);

    img.onload = () => {
      clearTimeout(timeoutRef.current);
      setImgKey((k) => k + 1);
      setLoading(false);
    };

    img.onerror = () => {
      clearTimeout(timeoutRef.current);
      setHasError(true);
      setLoading(false);
    };

    timeoutRef.current = setTimeout(() => {
      if (!img.complete) {
        img.src = "";
        setHasError(true);
        setLoading(false);
      }
    }, LOAD_TIMEOUT);

    return () => clearTimeout(timeoutRef.current);
  }, [objetoPrincipal]);

  return (
    <div className="relative mx-auto mt-2 w-[95%] h-[15.5em] sm:w-[30em] sm:h-[25em]">
      {objetoPrincipal?.id === 0 && (
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-yellow-300/30 bg-gradient-to-br from-indigo-950 via-purple-900 to-amber-900 px-4 text-center shadow-2xl">
          <div className="flex flex-col items-center gap-1.5 sm:gap-3">
            <span className="text-4xl sm:text-6xl" aria-hidden="true">
              🏆
            </span>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white">
              ¡Categoría completada!
            </h2>
            <div
              className="flex max-w-full items-center gap-2 rounded-xl border border-yellow-200/20 bg-black/20 px-3 py-1.5 text-left"
              aria-live="polite"
            >
              <span
                className="reward-badge-icon text-2xl sm:text-3xl"
                aria-hidden="true"
              >
                {categoryReward?.icon || "⭐"}
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wider text-amber-200/80">
                  Insignia desbloqueada
                </p>
                <p className="truncate text-xs sm:text-sm font-extrabold text-white">
                  {categoryReward?.title || "Explorador de vocabulario"}
                </p>
                <p className="text-[9px] sm:text-[10px] text-white/70">
                  {categoryReward?.description || "¡Una categoría más conquistada!"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRestart}
              className="mt-0.5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2 text-sm sm:text-base font-bold text-gray-950 shadow-lg shadow-amber-500/30 transition-transform hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-200"
            >
              🔄 Reiniciar categoría
            </button>
          </div>
        </div>
      )}

      {objetoPrincipal?.id !== 0 && (
        <>
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-gray-900/30">
              <Loader />
            </div>
          )}

          {hasError && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-gray-900/30">
              <p className="text-sm text-white/60">Error al cargar imagen</p>
            </div>
          )}

          <div
            key={imgKey}
            className={`
              h-full w-full rounded-2xl bg-cover bg-center bg-no-repeat shadow-2xl
              transition-all duration-500 ease-out
              ${loading || hasError ? "scale-95 opacity-0" : "scale-100 opacity-100"}
              cursor-pointer ring-2 ring-white/10 hover:shadow-3xl hover:ring-yellow-400/50
            `}
            style={{
              backgroundImage: `url(${normalizeImageUrl(objetoPrincipal?.url)})`,
              animation: loading ? "none" : "fun-fade-in 0.5s ease-out",
            }}
            onClick={handleImagePrincClick}
          />
        </>
      )}
    </div>
  );
}
