import { useEffect, useState } from "react";

const EXPRESS_HONORARY_MENTIONS = [
  {
    rank: 1,
    medal: "🥇",
    userHandle: "rena",
    englishPoints: 1424,
    mathPoints: 12,
    englishBestStreak: 158,
    mathBestStreak: 109,
  },
  {
    rank: 2,
    medal: "🥈",
    userHandle: "Ciro",
    englishPoints: 1200,
    mathPoints: 3,
    englishBestStreak: 63,
    mathBestStreak: 111,
  },
  {
    rank: 3,
    medal: "🥉",
    userHandle: "gav",
    englishPoints: 680,
    mathPoints: 19,
    englishBestStreak: 32,
    mathBestStreak: 88,
  },
];

export function ExpressHonoraryMentions() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          title="Menciones honoríficas"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label="Ver menciones honoríficas de Express"
          className="group relative grid h-12 w-12 place-items-center rounded-full border border-amber-100/80 bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-700 text-2xl shadow-lg shadow-amber-500/35 ring-2 ring-amber-200/25 transition duration-200 hover:scale-105 hover:shadow-amber-400/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
        >
          <span
            aria-hidden="true"
            className="leading-none drop-shadow-[0_1px_3px_rgba(255,255,255,0.8)]"
          >
            🏆
          </span>
          <span
            aria-hidden="true"
            className="absolute right-1 top-0 text-[11px] text-white drop-shadow-[0_0_5px_rgba(255,255,255,1)] transition group-hover:rotate-12"
          >
            ✦
          </span>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-[phase-in_0.18s_ease-out]"
          onClick={() => setIsOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="express-honorary-mentions-title"
            className="w-full max-w-md rounded-2xl border border-amber-100/15 bg-slate-950/95 p-4 shadow-2xl shadow-black/40 animate-[scaleIn_0.18s_ease-out] sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-100/50">
                  Un tiempo lejano
                </p>
                <h2
                  id="express-honorary-mentions-title"
                  className="mt-1 text-lg font-bold text-white"
                >
                  Menciones honoríficas
                </h2>
                <p className="mt-1 text-[11px] text-white/45">
                  El podio de una versión anterior de Rengav.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar menciones honoríficas"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-lg leading-none text-white/60 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200/70"
              >
                ×
              </button>
            </header>

            <ol className="space-y-2">
              {EXPRESS_HONORARY_MENTIONS.map((mention) => (
                <li
                  key={mention.userHandle}
                  aria-label={`Puesto ${mention.rank}: ${mention.userHandle}`}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-white/90">
                      <span aria-hidden="true">{mention.medal}</span>
                      <span className="truncate">{mention.userHandle}</span>
                    </p>
                    <span className="shrink-0 text-xs font-bold text-amber-100/80">
                      {mention.englishPoints + mention.mathPoints} pts
                    </span>
                  </div>
                  <p className="mt-1 pl-7 text-[10px] text-white/45">
                    Inglés {mention.englishPoints} · Mate {mention.mathPoints}
                    <span className="mx-1.5 text-white/20">|</span>
                    Rachas {mention.englishBestStreak} / {mention.mathBestStreak}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </>
  );
}
