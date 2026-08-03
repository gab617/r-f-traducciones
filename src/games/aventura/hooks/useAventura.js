import { useContext } from "react";
import { AventuraContext } from "../AventuraContext.jsx";

export function useAventura() {
  return useContext(AventuraContext);
}
