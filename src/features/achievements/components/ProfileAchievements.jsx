/* eslint-disable react/prop-types */
import { useCallback, useMemo, useState } from "react";
import { AchievementCollectionModal } from "./AchievementCollectionModal";
import { RankingAchievementList } from "./RankingAchievementList";

export function ProfileAchievements({ user, achievements = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const userHandle = user?.user_handle || user?.user || "Jugador";
  const modalUser = useMemo(
    () => (user?.user_handle ? user : { ...user, user_handle: userHandle }),
    [user, userHandle]
  );
  const closeModal = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <section className="mb-5 rounded-2xl border border-white/10 bg-black/10 p-3">
        <div className="mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200/75">
            Mis estandartes
          </p>
          <p className="mt-1 text-[11px] text-white/45">
            Tus logros y las categorías que completaste.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-label={`Ver los estandartes de ${userHandle}`}
          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {achievements.length > 0 ? (
            <RankingAchievementList achievements={achievements} />
          ) : (
            <span className="text-xs text-white/50">
              {user?.auth_provider === "google"
                ? "Todavía no desbloqueaste estandartes"
                : "Los estandartes se guardan en perfiles Google por ahora"}
            </span>
          )}
          <span className="shrink-0 text-[10px] font-semibold text-amber-200">
            Ver detalle →
          </span>
        </button>
      </section>

      <AchievementCollectionModal
        user={isOpen ? modalUser : null}
        achievements={achievements}
        onClose={closeModal}
      />
    </>
  );
}
