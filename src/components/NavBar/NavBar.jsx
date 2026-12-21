import { NavLink, useLocation } from "react-router-dom";

const DEFAULT = [{ to: "/", icon: "/homeimg.png", label: "Inicio", end: true }];

const HOME_LINKS = [
  { to: "/", icon: "/homeimg.png", label: "Inicio", end: true },
  { to: "/categorias", icon: "/categs.png", label: "Inglés" },
  { to: "/play/math", icon: "🧮", label: "Matemáticas" },
  { to: "/play/cosmos", icon: "🚀", label: "Cosmos" },
  { to: "/play/aventura", icon: "🗺️", label: "Aventura" },
];

const AVENTURA_LINKS = [
  { to: "/", icon: "/homeimg.png", label: "Inicio", end: true },
  { to: "/play/aventura", icon: "🗺️", label: "Aventura", end: true },
];

const COSMOS_LINKS = [
  { to: "/", icon: "/homeimg.png", label: "Inicio", end: true },
  { to: "/play/cosmos", icon: "🪐", label: "Sistema Solar", end: true },
  { to: "/play/cosmos/luna", icon: "🌙", label: "Luna" },
];

const WORLDS_LINKS = [
  { to: "/", icon: "/homeimg.png", label: "Inicio", end: true },
  { to: "/play/trees", icon: "🌳", label: "Árboles", end: true },
];

const VOCAB_LINKS = [
  { to: "/", icon: "/homeimg.png", label: "Inicio" },
  { to: "/categorias", icon: "/categs.png", label: "Categorías" },
  { to: "/acierts", icon: "/checkimg.png", label: "Aciertos" },
  { to: "/translations", icon: "/brain.png", label: "Traducciones" },
];

const VOCAB_ROUTES = ["/categorias", "/seleccion", "/acierts", "/translations"];

function getLinks(pathname) {
  if (pathname === "/") return HOME_LINKS;
  if (pathname.startsWith("/play/cosmos")) return COSMOS_LINKS;
  if (pathname.startsWith("/play/aventura")) return AVENTURA_LINKS;
  if (pathname.startsWith("/play/worlds") || pathname.startsWith("/play/trees")) {
    return WORLDS_LINKS;
  }
  if (VOCAB_ROUTES.some((r) => pathname.startsWith(r))) return VOCAB_LINKS;
  return DEFAULT;
}

export function NavBar() {
  const { pathname } = useLocation();
  const links = getLinks(pathname);

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-2xl -translate-x-1/2 sm:w-[90%]">
      <div
        className="flex items-center justify-around rounded-t-2xl border-t border-white/10 bg-gray-900/90 px-1 pt-1 shadow-2xl shadow-black/50 backdrop-blur-lg"
        style={{
          paddingBottom: "calc(0.25rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {links.map(({ to, icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `
              flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200
              ${isActive
                ? "bg-gradient-to-br from-purple-600 to-pink-500 shadow-lg shadow-purple-500/30 scale-105"
                : "hover:bg-white/10 active:scale-95"
              }
            `}
          >
            {icon.startsWith("/") ? (
              <img src={icon} alt="" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
            ) : (
              <span className="text-lg sm:text-xl leading-none">{icon}</span>
            )}
            <span className="text-[10px] sm:text-xs font-medium text-white/80 leading-tight text-center">
              {label}
            </span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
