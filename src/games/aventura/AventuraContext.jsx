/* eslint-disable react/prop-types */
import { createContext, useCallback, useMemo, useState } from "react";
import { MAPS, getMap } from "./maps/index.js";
import { laneNodes } from "./data/laneMath.js";
import { useBoard } from "./hooks/useBoard.js";
import { useTrivia } from "./hooks/useTrivia.js";

export const AventuraContext = createContext({});

export function AventuraProvider({ children }) {
  const [mapId, setMapId] = useState(MAPS[0].id);
  const map = getMap(mapId);

  const lanes = useMemo(
    () => map.lanes.map((l) => ({ ...l, nodes: laneNodes(l, map.nNodes) })),
    [map]
  );
  const board = useBoard({ lanes, map });
  const trivia = useTrivia({ board, map });
  const { startGame } = trivia;

  const startAdventure = useCallback(
    (id, style) => {
      setMapId(id);
      startGame(style);
    },
    [startGame]
  );

  const value = useMemo(
    () => ({ lanes, map, maps: MAPS, startAdventure, ...board, ...trivia }),
    [lanes, map, board, trivia, startAdventure]
  );

  return <AventuraContext.Provider value={value}>{children}</AventuraContext.Provider>;
}
