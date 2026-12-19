/* eslint-disable react/prop-types */
import { Suspense, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoaderHamster } from "../../components/LoaderHamster";
import { AppContext } from "../../context/AppContext";
import { GAMES } from "../../games/registry";
import { RankingAchievementList } from "../../features/achievements/components/RankingAchievementList";
import { AchievementCollectionModal } from "../../features/achievements/components/AchievementCollectionModal";
import { ProfileAchievements } from "../../features/achievements/components/ProfileAchievements";
import { usePublicAchievementShowcase } from "../../features/achievements/hooks/usePublicAchievementShowcase";
import { ExpressHonoraryMentions } from "../../features/ranking/components/ExpressHonoraryMentions";

const HomeHero3D = lazy(() => import("./HomeHero3D"));

const MEDALS = ["🥇", "🥈", "🥉"];
const PODIUM_STYLES = [
  "from-yellow-400/25 to-amber-500/10 border-yellow-400/40",
  "from-slate-300/20 to-slate-400/5 border-slate-300/35",
  "from-orange-400/20 to-amber-700/10 border-orange-400/35",
];

const TABS = [
  {
    id: "global",
    label: "🌎",
    title: "Global",
    pointsFn: (u) => (u.points || 0) + (u.points_math || 0),
    rachaFn: (u) => Math.max(u.best_racha || 0, u.best_racha_math || 0),
  },
  {
    id: "ingles",
    label: "🇺🇸",
    title: "Inglés",
    pointsFn: (u) => u.points || 0,
    rachaFn: (u) => u.best_racha || 0,
  },
  {
    id: "mate",
    label: "🧮",
    title: "Mate",
    pointsFn: (u) => u.points_math || 0,
    rachaFn: (u) => u.best_racha_math || 0,
  },
];

function StatPill({ icon, label }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm">
      <span className="text-sm leading-none">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function Ranking({ users, loading, currentUser, achievementsByHandle }) {
  const [tab, setTab] = useState("global");
  const [showRacha, setShowRacha] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const closeAchievementModal = useCallback(() => setSelectedUser(null), []);

  const currentTab = TABS.find((t) => t.id === tab);

  const sorted = useMemo(() => {
    if (!users || !currentTab) return [];
    const metric = showRacha ? currentTab.rachaFn : currentTab.pointsFn;
    return [...users]
      .filter((user) => currentTab.pointsFn(user) > 0)
      .sort((a, b) => metric(b) - metric(a));
  }, [users, currentTab, showRacha]);

  if (loading) return null;

  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);
  const metric = showRacha ? currentTab.rachaFn : currentTab.pointsFn;
  const metricLabel = showRacha ? "racha" : "pts";
  const myHandle = currentUser?.user_handle || currentUser?.user;
  const currentHandle = myHandle?.trim().toLocaleLowerCase();
  const isCurrentUser = (rankedUser) => {
    if (!currentHandle || currentUser?.auth_provider !== "google") return false;
    const sameHandle = rankedUser.user_handle?.trim().toLocaleLowerCase() === currentHandle;
    const sameProvider = currentUser?.auth_provider === "google"
      ? rankedUser.auth_provider === "google"
      : rankedUser.auth_provider !== "google";
    return sameHandle && sameProvider;
  };
  const currentUserRankIndex = sorted.findIndex(isCurrentUser);
  const currentRankedUser = currentUserRankIndex >= 0
    ? sorted[currentUserRankIndex]
    : null;
  const showPinnedCurrentUser = currentUserRankIndex >= 8;
  const getAchievements = (rankedUser) => {
    if (rankedUser.auth_provider !== "google") return [];
    const handle = rankedUser.user_handle?.trim().toLocaleLowerCase();
    return handle ? achievementsByHandle[handle] || [] : [];
  };
  const selectedUserAchievements = selectedUser ? getAchievements(selectedUser) : [];

  return (
    <>
      <div className="w-full rounded-2xl border border-white/10 bg-gradient-to-br from-purple-950/80 via-indigo-950/70 to-pink-950/60 p-4 shadow-xl shadow-purple-900/20 backdrop-blur-sm sm:p-5">
      <div className="mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-purple-200/60">
          Tabla de posiciones
        </p>
        <h2 className="mt-1 text-xl font-bold text-white">🏆 Ranking</h2>
        <p className="mt-1 text-xs text-white/45">
          Nuevo ranking para las cuentas conectadas con Google.
        </p>
      </div>

      <div className="mb-3">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Materia
        </p>
        <div className="flex gap-1 rounded-xl bg-black/25 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold transition-all ${
                tab === t.id
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-white/45 hover:text-white/75"
              }`}
            >
              <span className="mr-1">{t.label}</span>
              {t.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
          ¿Qué querés ver?
        </p>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1">
          <button
            onClick={() => setShowRacha(false)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              !showRacha
                ? "bg-yellow-400/20 text-yellow-200 shadow-sm ring-1 ring-yellow-300/30"
                : "text-white/45 hover:text-white/75"
            }`}
          >
            ⭐ Puntos
          </button>
          <button
            onClick={() => setShowRacha(true)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              showRacha
                ? "bg-orange-400/20 text-orange-200 shadow-sm ring-1 ring-orange-300/30"
                : "text-white/45 hover:text-white/75"
            }`}
          >
            🔥 Mejor racha
          </button>
        </div>
        <p className="mt-2 text-[11px] text-white/45">
          {showRacha
            ? "Racha = respuestas correctas seguidas sin equivocarse."
            : "Puntos = total de puntos que juntó cada jugador."}
        </p>
      </div>

      {/* Podium */}
      <div className="mb-3 grid grid-cols-3 gap-2">
        {top3.map((u, i) => {
          const isMe = isCurrentUser(u);
          return (
            <button
              type="button"
              key={`${u.auth_provider || "legacy"}:${u.user_handle}`}
              onClick={() => setSelectedUser(u)}
              aria-haspopup="dialog"
              aria-label={`Ver los logros de ${u.user_handle}`}
              className={`relative flex min-w-0 cursor-pointer flex-col items-center rounded-xl border bg-gradient-to-b px-2 py-3 text-center transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${PODIUM_STYLES[i]} ${
                isMe ? "ring-2 ring-cyan-300/60" : ""
              }`}
            >
              <span className="text-2xl leading-none">{MEDALS[i]}</span>
              <span className="mt-2 w-full truncate text-[11px] font-semibold text-white/90">
                {u.user_handle}
              </span>
              <span className="text-[9px] text-white/40">
                {u.auth_provider === "google" ? "Google" : "Express"}
              </span>
              <RankingAchievementList
                achievements={getAchievements(u)}
              />
              <span className="mt-1 text-lg font-extrabold text-yellow-300">
                {metric(u)}
              </span>
              <span className="text-[9px] uppercase tracking-wide text-white/45">
                {metricLabel}
              </span>
            </button>
          );
        })}
        {top3.length === 0 && (
          <div className="col-span-3 rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-white/50">
            Todavía no hay jugadores. ¡Sé el primero en sumar puntos!
          </div>
        )}
      </div>

      {/* Rest of list */}
      {rest.length > 0 && (
        <div
          role="region"
          aria-label={`Jugadores restantes del ranking de ${currentTab.title}`}
          tabIndex={0}
          className="max-h-[18rem] space-y-1 overflow-y-auto overscroll-contain pr-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300/70"
        >
          {showPinnedCurrentUser && currentRankedUser && (
            <button
              type="button"
              onClick={() => setSelectedUser(currentRankedUser)}
              aria-label={`Tu puesto actual: número ${currentUserRankIndex + 1}`}
              className="sticky top-0 z-10 flex w-full items-center justify-between rounded-lg border border-cyan-300/30 bg-slate-900 px-3 py-2 text-left shadow-md shadow-black/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              <span className="min-w-0 truncate text-xs font-bold text-cyan-100">
                Tu posición · #{currentUserRankIndex + 1}
                <span className="ml-1.5 font-medium text-cyan-100/70">
                  {currentRankedUser.user_handle}
                </span>
              </span>
              <span className="ml-3 shrink-0 text-xs font-bold text-yellow-300">
                {metric(currentRankedUser)} {metricLabel}
              </span>
            </button>
          )}
          {rest.map((u, idx) => {
            const rank = idx + 4;
            if (showPinnedCurrentUser && isCurrentUser(u)) return null;
            const isMe = isCurrentUser(u);
            return (
              <button
                type="button"
                key={`${u.auth_provider || "legacy"}:${u.user_handle}`}
                onClick={() => setSelectedUser(u)}
                aria-haspopup="dialog"
                aria-label={`Ver los logros de ${u.user_handle}`}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${
                  isMe
                    ? "bg-cyan-400/10 ring-1 ring-cyan-300/30"
                    : "hover:bg-white/5"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 text-xs font-bold text-white/40">
                    #{rank}
                  </span>
                  <div className="min-w-0">
                    <span className="truncate text-sm font-medium text-white/90">
                      {u.user_handle}
                      {isMe && (
                        <span className="ml-2 text-[10px] font-semibold text-cyan-300">
                          (vos)
                        </span>
                      )}
                    </span>
                    <div className="text-[9px] text-white/40">
                      {u.auth_provider === "google" ? "Google" : "Express"}
                    </div>
                    <RankingAchievementList
                      achievements={getAchievements(u)}
                    />
                  </div>
                </div>
                <span className="ml-3 shrink-0 text-sm font-bold text-yellow-300">
                  {metric(u)}
                  <span className="ml-1 text-[10px] font-normal text-white/40">
                    {metricLabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      </div>
      <AchievementCollectionModal
        user={selectedUser}
        achievements={selectedUserAchievements}
        onClose={closeAchievementModal}
      />
    </>
  );
}

function GoogleSignInButton() {
  const { signInWithGoogle, isSupabaseConfigured } = useContext(AppContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={!isSupabaseConfigured || loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span aria-hidden="true" className="text-lg font-black text-blue-600">G</span>
        {loading ? "Conectando con Google..." : "Continuar con Google"}
      </button>
      {!isSupabaseConfigured && (
        <p className="text-center text-[11px] text-amber-200/80">
          Configurá VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para habilitar Google.
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function suggestAvailableNickname(desiredNickname, users) {
  const cleanedNickname = desiredNickname.trim().replace(/[^A-Za-z0-9_]/g, "");
  const baseNickname = cleanedNickname.length >= 3 ? cleanedNickname : "jugador";
  const takenNicknames = new Set(
    users.map((user) => user.user_handle?.trim().toLocaleLowerCase()).filter(Boolean)
  );

  for (let number = 2; number <= 999; number += 1) {
    const suffix = `_${number}`;
    const suggestion = `${baseNickname.slice(0, 20 - suffix.length)}${suffix}`;
    if (!takenNicknames.has(suggestion.toLocaleLowerCase())) return suggestion;
  }

  return `${baseNickname.slice(0, 14)}_${Date.now().toString().slice(-5)}`;
}

function GoogleProfileForm() {
  const {
    pendingGoogleUser,
    completeGoogleProfile,
    closeUser,
    users = [],
    refreshUsers,
  } = useContext(AppContext);
  const [form, setForm] = useState({
    name_user: pendingGoogleUser?.user_metadata?.full_name
      || pendingGoogleUser?.user_metadata?.name
      || "",
    user_handle: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nicknameSuggestion, setNicknameSuggestion] = useState("");
  const formRef = useRef(null);
  const nicknameInputRef = useRef(null);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nickname = form.user_handle.trim();
    const nicknameIsTaken = users.some(
      (user) => user.user_handle?.trim().toLocaleLowerCase() === nickname.toLocaleLowerCase()
    );

    if (nicknameIsTaken) {
      setError("Ese nick ya está ocupado. Elegí otro o usá esta sugerencia:");
      setNicknameSuggestion(suggestAvailableNickname(nickname, users));
      nicknameInputRef.current?.focus();
      return;
    }

    setLoading(true);
    setError("");
    setNicknameSuggestion("");
    try {
      await completeGoogleProfile({ ...form, user_handle: nickname });
    } catch (err) {
      if (err.code === "23505") {
        const latestUsers = await refreshUsers();
        const nicknamesToCheck = latestUsers.length > 0 ? latestUsers : users;
        setError("Ese nick ya está ocupado. Elegí otro o usá esta sugerencia:");
        setNicknameSuggestion(suggestAvailableNickname(nickname, nicknamesToCheck));
        nicknameInputRef.current?.focus();
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <p className="rounded-xl border border-emerald-300/15 bg-emerald-300/5 px-4 py-3 text-sm leading-relaxed text-emerald-100/90">
        Google ya está conectado. Elegí cómo querés aparecer en Rengav.
      </p>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-white/80">Tu nombre</span>
        <input
          required
          maxLength={100}
          value={form.name_user}
          onChange={(event) => setForm({ ...form, name_user: event.target.value })}
          type="text"
          autoComplete="name"
          placeholder="Cómo te llamás"
          className="min-h-14 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-4 text-base text-white placeholder-white/40 outline-none transition focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/30"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-white/80">
          Elegí tu nick <span className="text-rose-300">(obligatorio)</span>
        </span>
        <input
          ref={nicknameInputRef}
          required
          minLength={3}
          maxLength={20}
          pattern="[A-Za-z0-9_]{3,20}"
          title="Usá de 3 a 20 letras, números o guion bajo."
          aria-describedby="google-profile-nickname-help"
          value={form.user_handle}
          onChange={(event) => {
            setForm({ ...form, user_handle: event.target.value });
            setNicknameSuggestion("");
            setError("");
          }}
          type="text"
          autoComplete="nickname"
          placeholder="Por ejemplo: mati_gamer"
          className="min-h-14 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-4 text-base text-white placeholder-white/40 outline-none transition focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/30"
        />
        <span id="google-profile-nickname-help" className="mt-2 block text-xs leading-relaxed text-white/55">
          Va a aparecer en el ranking. Usá de 3 a 20 letras, números o _; tiene que ser único.
        </span>
      </label>
      {error && (
        <div role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/10 px-4 py-3">
          <p className="text-sm leading-relaxed text-rose-200">{error}</p>
          {nicknameSuggestion && (
            <button
              type="button"
              onClick={() => {
                setForm({ ...form, user_handle: nicknameSuggestion });
                setNicknameSuggestion("");
                setError("");
                nicknameInputRef.current?.focus();
              }}
              className="mt-3 rounded-lg border border-amber-200/30 bg-amber-200/10 px-3 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-200/20"
            >
              Usar “{nicknameSuggestion}”
            </button>
          )}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="min-h-14 w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 py-4 text-base font-bold text-white shadow-lg shadow-purple-900/30 transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? "Guardando tu perfil..." : "Crear mi perfil"}
      </button>
      <button
        type="button"
        onClick={closeUser}
        className="min-h-12 w-full rounded-xl bg-white/5 py-3 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
      >
        Cancelar y cerrar Google
      </button>
    </form>
  );
}

function ScoreCard({ icon, title, pointsValue, streakValue, pointsLabel, streakLabel, accentClass, streakIcon }) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <p className="text-[10px] font-semibold text-white/55">
        <span className="mr-1">{icon}</span>
        {title}
      </p>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-xl font-bold leading-none ${accentClass}`}>{pointsValue}</p>
          <p className="mt-1 text-[10px] text-white/40">{pointsLabel}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-bold text-white/85">
            <span className="mr-1">{streakIcon}</span>
            {streakValue}
          </p>
          <p className="mt-1 text-[10px] text-white/40">{streakLabel}</p>
        </div>
      </div>
    </div>
  );
}

function ProfileCard({ achievements }) {
  const {
    user,
    closeUser,
    points,
    racha,
    sessionPoints,
    rachaSession,
    mathSessionPoints,
    mathRachaSession,
    pointsMath,
    rachaMath,
  } = useContext(AppContext);

  const name = user?.user
    ? user.user.charAt(0).toUpperCase() + user.user.slice(1)
    : "Jugador";

  return (
    <div className="w-full rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-950/80 via-teal-950/70 to-cyan-950/50 p-5 shadow-xl shadow-emerald-900/20">
      <div className="mb-5 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 text-2xl font-bold text-white shadow-lg shadow-purple-900/40">
          {user?.user?.charAt(0)?.toUpperCase() || "?"}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/60">
            Tu perfil
          </p>
          <h3 className="truncate text-xl font-bold text-white">{name}</h3>
          <p className="text-xs text-white/45">Listo para sumar puntos</p>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-white/10 bg-black/10 p-3">
        <div className="mb-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200/70">
            En esta visita
          </p>
          <p className="mt-1 text-[11px] text-white/45">
            Lo que vas sumando mientras jugás ahora.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <ScoreCard
            icon="🇺🇸"
            title="Inglés"
            pointsValue={sessionPoints}
            streakValue={rachaSession}
            pointsLabel="puntos ahora"
            streakLabel="racha ahora"
            accentClass="text-yellow-300"
            streakIcon="🔥"
          />
          <ScoreCard
            icon="🧮"
            title="Mate"
            pointsValue={mathSessionPoints}
            streakValue={mathRachaSession}
            pointsLabel="puntos ahora"
            streakLabel="racha ahora"
            accentClass="text-cyan-300"
            streakIcon="🔥"
          />
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-white/10 bg-black/10 p-3">
        <div className="mb-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200/70">
            Guardado en tu cuenta
          </p>
          <p className="mt-1 text-[11px] text-white/45">
            Tu total acumulado y tu mejor racha guardada.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <ScoreCard
            icon="🇺🇸"
            title="Inglés"
            pointsValue={points}
            streakValue={racha}
            pointsLabel="puntos totales"
            streakLabel="mejor racha"
            accentClass="text-emerald-300"
            streakIcon="🏅"
          />
          <ScoreCard
            icon="🧮"
            title="Mate"
            pointsValue={pointsMath}
            streakValue={rachaMath}
            pointsLabel="puntos totales"
            streakLabel="mejor racha"
            accentClass="text-purple-300"
            streakIcon="🏅"
          />
        </div>
      </div>

      <ProfileAchievements user={user} achievements={achievements} />

      <div className="space-y-2">
        <Link to="/categorias" className="block">
          <button className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/30 transition hover:brightness-110 active:scale-[0.98]">
            Ir a jugar
          </button>
        </Link>
        <button
          onClick={closeUser}
          className="w-full rounded-xl bg-white/5 py-2.5 text-xs font-semibold text-white/55 transition hover:bg-white/10 hover:text-red-300"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

function GameCard({ game, featured }) {
  return (
    <Link to={game.route} className="block">
      <div
        className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${game.bgColor} p-4 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:shadow-2xl active:scale-[0.98] sm:p-5 ${
          featured ? "min-h-[150px]" : "min-h-[128px]"
        }`}
      >
        <div className="pointer-events-none absolute -right-4 -top-4 text-7xl opacity-15 transition duration-300 group-hover:scale-110 group-hover:rotate-6">
          {game.icon.startsWith("/") ? "🎯" : game.icon}
        </div>
        <div className="relative flex h-full items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-black/15 text-4xl shadow-inner backdrop-blur-sm sm:h-16 sm:w-16">
            {game.icon.startsWith("/") ? (
              <img src={game.icon} alt="" className="h-9 w-9 object-contain sm:h-10 sm:w-10" />
            ) : (
              <span className="leading-none">{game.icon}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            {featured && (
              <span className="mb-2 inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/90">
                Empezar por acá
              </span>
            )}
            <h3 className="text-lg font-bold text-white sm:text-xl">{game.name}</h3>
            <p className="mt-1 text-sm leading-snug text-white/75">{game.description}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white/90">
              Jugar ahora <span aria-hidden="true">→</span>
            </span>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
      </div>
    </Link>
  );
}

export function Home() {
  const {
    loading,
    authLoading,
    authError,
    user,
    users,
    rankingAvailable,
    isSupabaseConfigured,
    pendingGoogleUser,
    closeUser,
  } = useContext(AppContext);
  const navigate = useNavigate();
  const { achievementsByHandle } = usePublicAchievementShowcase({
    enabled: rankingAvailable || user?.auth_provider === "google",
  });

  const isGuest = user?.user === "guest";
  const profileHandle = user?.user_handle || user?.user;
  const profileAchievements =
    user?.auth_provider === "google" && profileHandle
      ? achievementsByHandle[profileHandle.trim().toLocaleLowerCase()] || []
      : [];

  const scrollToGames = () => {
    document.getElementById("juegos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen overflow-x-hidden pb-10">
      {/* HERO */}
      <section className="relative left-1/2 right-1/2 -mx-[50vw] w-screen overflow-hidden border-b border-white/10 bg-[#0b1633]">
        <div className="absolute inset-0">
          <Suspense fallback={<div className="h-full w-full bg-gradient-to-b from-indigo-950 via-[#0b1633] to-[#0a2351]" />}>
            <HomeHero3D className="h-full w-full" />
          </Suspense>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1633]/30 via-[#0b1633]/35 to-[#0a2351]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(168,85,247,0.28),_transparent_60%)]" />

        <div className="relative mx-auto flex min-h-[58svh] w-full max-w-6xl flex-col justify-end px-4 pb-8 pt-10 sm:min-h-[56vh] sm:px-6 sm:pb-12 sm:pt-16">
          <p className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-purple-100/85 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Aprender jugando
          </p>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-6xl">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-yellow-300">
              Rengav
            </span>
            <span className="mt-1 block text-white/95">Studio</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Jugá, sumá puntos y aprendé de verdad. Inglés, matemáticas, el cosmos y una aventura épica te están esperando.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              onClick={scrollToGames}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-900/40 transition hover:brightness-110 active:scale-[0.98]"
            >
              Explorar juegos
              <span aria-hidden="true" className="text-base">↓</span>
            </button>
            {isGuest && isSupabaseConfigured && (
              <button
                onClick={() => document.getElementById("acceso")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white/90 backdrop-blur-sm transition hover:bg-white/10 active:scale-[0.98]"
              >
                Entrar con Google
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <StatPill icon="🎮" label={`${GAMES.length} juegos`} />
            <StatPill icon="🏆" label="Ranking en vivo" />
            <StatPill icon="🔥" label="Rachas y puntos" />
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <section
          aria-labelledby="trees-360-title"
          className="scroll-mt-6 py-6 sm:py-8"
        >
          <Link
            to="/play/trees"
            className="group relative block overflow-hidden rounded-3xl border border-emerald-200/20 bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 p-5 shadow-xl shadow-emerald-950/30 transition hover:border-emerald-200/40 hover:shadow-2xl sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -top-8 select-none text-[9rem] opacity-[0.12] transition duration-300 group-hover:rotate-6 group-hover:scale-105 sm:-right-1 sm:-top-12 sm:text-[12rem]"
            >
              🌳
            </div>
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/70">
                  Exploración interactiva · 360°
                </p>
                <h2
                  id="trees-360-title"
                  className="mt-2 text-2xl font-bold text-white sm:text-3xl"
                >
                  Árboles del mundo
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/65 sm:text-base">
                  Recorré panoramas inmersivos, descubrí especies sorprendentes y explorá cada árbol a tu ritmo.
                </p>
              </div>
              <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-emerald-100/20 bg-emerald-300/10 px-4 py-3 text-sm font-bold text-emerald-50 transition group-hover:bg-emerald-300/20">
                Explorar árboles
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </div>
          </Link>
        </section>

        {(loading || authLoading) && (
          <div className="flex flex-col items-center gap-4 py-16">
            <LoaderHamster />
            <p className="text-base font-medium text-white/80">Cargando tu espacio...</p>
          </div>
        )}

        {!loading && !authLoading && (
          <section id="acceso" className="scroll-mt-6 py-8 sm:py-10">
            <div className="mb-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-purple-200/60">
                Tu lugar
              </p>
              <h2
                className={`mt-1 font-bold text-white ${
                  pendingGoogleUser ? "text-3xl leading-tight" : "text-2xl"
                }`}
              >
                {isGuest
                  ? pendingGoogleUser ? "Último paso: elegí tu nick" : "Entrá y competí"
                  : "Tu perfil"}
              </h2>
              <p className={`mt-1 text-white/60 ${pendingGoogleUser ? "text-base" : "text-sm"}`}>
                {isGuest
                  ? pendingGoogleUser
                    ? "Completá tu nombre y un nick único para terminar tu perfil."
                    : "Ingresá con Google para guardar tus puntos, rachas y aparecer en el ranking."
                  : "Mirá tus puntos y rachas, y seguí sumando."}
              </p>
            </div>

            {authError && (
              <p className="mb-4 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-300">{authError}</p>
            )}

            <div className={`grid grid-cols-1 gap-4 lg:gap-6 ${rankingAvailable ? "lg:grid-cols-2" : ""}`}>
              {isGuest ? (
                <div className="w-full rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-950/80 via-blue-950/70 to-slate-950/60 p-5 shadow-xl shadow-blue-900/20">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-white">
                      {pendingGoogleUser
                        ? "Tu perfil de jugador"
                        : "Empezá con Google"}
                    </h3>
                    <p className="mt-1 text-sm text-white/60">
                      {pendingGoogleUser
                        ? "El nick que elijas va a aparecer en el ranking."
                        : "Usá tu cuenta Google para guardar tus puntos y rachas."}
                    </p>
                  </div>

                  {pendingGoogleUser ? (
                    authError ? (
                      <button
                        type="button"
                        onClick={closeUser}
                        className="w-full rounded-xl bg-white/5 py-2.5 text-xs font-semibold text-white/55 transition hover:bg-white/10 hover:text-white"
                      >
                        Cerrar sesión de Google
                      </button>
                    ) : (
                      <GoogleProfileForm />
                    )
                  ) : (
                    <GoogleSignInButton />
                  )}

                  {!pendingGoogleUser && <div className="mt-4 border-t border-white/10 pt-4">
                    <button
                      onClick={() => navigate("/categorias")}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                      Seguir como invitado →
                    </button>
                  </div>}
                </div>
              ) : (
                <ProfileCard achievements={profileAchievements} />
              )}

              {rankingAvailable && (
                <Ranking
                  users={users}
                  loading={false}
                  currentUser={user}
                  achievementsByHandle={achievementsByHandle}
                />
              )}
            </div>
          </section>
        )}

        {/* GAMES */}
        <section id="juegos" className="scroll-mt-6 py-6 sm:py-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pink-200/60">
                A jugar
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                Elegí tu próximo desafío
              </h2>
              <p className="mt-1 text-sm text-white/55">
                Cada juego entrena una habilidad distinta. ¿Por cuál arrancás?
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/60 sm:inline-flex">
              {GAMES.length} mundos
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {GAMES.map((game, index) => (
              <GameCard key={game.id} game={game} featured={index === 0} />
            ))}
          </div>
        </section>

        <footer className="border-t border-white/10 py-6 text-center">
          <p className="text-xs text-white/35">
            Hecho para aprender jugando · Rengav Studio
          </p>
          <ExpressHonoraryMentions />
        </footer>
      </div>
    </div>
  );
}

