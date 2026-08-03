import { Outlet } from "react-router-dom";
import { AventuraProvider } from "./AventuraContext.jsx";

export function Aventura() {
  return (
    <AventuraProvider>
      <Outlet />
    </AventuraProvider>
  );
}
