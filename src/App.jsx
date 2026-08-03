import { useContext } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import Categorias from "./pages/Categorias/Categorias";
import Seleccion from "./pages/Seleccion/Seleccion";
import { Aciertos } from "./pages/Aciertos/Aciertos";
import { AppContext } from "./context/AppContext";
import { Home } from "./pages/Home/Home";
import { Traducciones } from "./pages/Traducciones/Traducciones";
import { NavBar } from "./components/NavBar/NavBar";
import { MathGame } from "./games/math/MathGame";
import { Cosmos } from "./games/cosmos/Cosmos";
import { SolarSystem } from "./games/cosmos/SolarSystem";
import { MoonPhases } from "./games/cosmos/MoonPhases";
import { Aventura } from "./games/aventura/Aventura";
import { AventuraBoard } from "./games/aventura/AventuraBoard";

function TopBarContent() {
  const { user, sessionPoints, rachaSession, mathSessionPoints, mathRachaSession } = useContext(AppContext);
  const location = useLocation();

  if (location.pathname === "/") return null;

  const isMath = location.pathname === "/play/math";
  const isCosmos = location.pathname.startsWith("/play/cosmos");
  const isAventura = location.pathname.startsWith("/play/aventura");

  if (isCosmos) {
    return (
      <div className="flex sm:gap-3 items-center mx-auto justify-between w-[100%]">
        <h1 className="text-white mt-2 ml-2 sm:ml-0">
          Hola!{" "}
          <span className="font-bold text-yellow-400">
            {user.user ? user.user : "guest"}
          </span>
        </h1>
        <div className="text-white text-end mr-2">🚀 Cosmos</div>
      </div>
    );
  }

  if (isAventura) {
    return (
      <div className="flex sm:gap-3 items-center mx-auto justify-between w-[100%]">
        <h1 className="text-white mt-2 ml-2 sm:ml-0">
          Hola!{" "}
          <span className="font-bold text-yellow-400">
            {user.user ? user.user : "guest"}
          </span>
        </h1>
        <div className="text-white text-end mr-2">🗺️ Aventura</div>
      </div>
    );
  }

  return (
    <div className="flex sm:gap-3 items-center mx-auto justify-between w-[100%]">
      <h1 className="text-white mt-2 ml-2 sm:ml-0">
        Hola!{" "}
        <span className="font-bold text-yellow-400">
          {user.user ? user.user : "guest"}
        </span>
      </h1>
      <div className="text-white text-end mr-2">
        {isMath && "🧮 "}Puntuacion:{" "}
        <span className="text-yellow-400 font-semibold">
          {" "}
          {isMath ? mathSessionPoints : sessionPoints}
        </span>{" "}
        Racha actual:{" "}
        <span className="text-yellow-400 font-semibold">
          {isMath ? mathRachaSession : rachaSession}
        </span>
      </div>
    </div>
  );
}

function App() {
  const { data } = useContext(AppContext);

  return (
    <div className="sm:w-90 m-auto pb-20">
      <Router>
        <TopBarContent />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categorias" element={data ? <Categorias /> : null} />
          <Route path="/seleccion" element={data ? <Seleccion /> : null} />
          <Route path="/play/math" element={<MathGame />} />
          <Route path="/play/cosmos" element={<Cosmos />}>
            <Route index element={<SolarSystem />} />
            <Route path="luna" element={<MoonPhases />} />
          </Route>
          <Route path="/play/aventura" element={<Aventura />}>
            <Route index element={<AventuraBoard />} />
          </Route>
          <Route path="/acierts" element={<Aciertos />} />
          <Route path="/translations" element={<Traducciones />} />
        </Routes>
        <NavBar />
      </Router>
    </div>
  );
}

export default App;
