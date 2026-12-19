/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PanoramaCanvas } from "./components/PanoramaCanvas";
import { WORLDS } from "./data/worlds";

function WorldExperience({ world }) {
  const [activeLocationId, setActiveLocationId] = useState(
    world.locations[0]?.id ?? ""
  );
  const activeLocation = world.locations.find(
    (location) => location.id === activeLocationId
  );

  if (!activeLocation) {
    return (
      <main className="mx-auto flex min-h-[60svh] max-w-3xl flex-col items-center justify-center px-4 text-center text-white">
        <p className="text-lg font-semibold">Este mundo todavía no tiene panoramas.</p>
        <Link className="mt-4 text-cyan-200 underline" to="/">
          Volver al inicio
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-5xl flex-col gap-4 px-3 pb-24 pt-4 sm:px-5">
      <header className="text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200/70">
          Exploración 360°
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{world.name}</h1>
        <p className="mt-1 text-sm text-white/65">{world.description}</p>
      </header>

      {world.locations.length > 1 && (
        <nav aria-label="Lugares de este mundo" className="flex flex-wrap gap-2">
          {world.locations.map((location) => (
            <button
              key={location.id}
              type="button"
              onClick={() => setActiveLocationId(location.id)}
              aria-current={location.id === activeLocationId ? "location" : undefined}
              className={`rounded-full border px-3 py-2 text-sm transition ${
                location.id === activeLocationId
                  ? "border-emerald-200/60 bg-emerald-300/15 text-emerald-100"
                  : "border-white/15 bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              {location.name}
            </button>
          ))}
        </nav>
      )}

      <PanoramaCanvas
        key={`${world.id}:${activeLocation.id}`}
        panorama={activeLocation.panorama}
        title={`${world.name} — ${activeLocation.name}`}
      />
    </main>
  );
}

export function WorldExplorer() {
  const { worldId } = useParams();
  const world = WORLDS[worldId];

  if (!world) {
    return (
      <main className="mx-auto flex min-h-[60svh] flex-col items-center justify-center px-4 text-center text-white">
        <h1 className="text-2xl font-bold">No encontramos ese mundo</h1>
        <p className="mt-2 text-sm text-white/65">
          Revisá el enlace o volvé al inicio.
        </p>
        <Link className="mt-4 text-cyan-200 underline" to="/">
          Volver al inicio
        </Link>
      </main>
    );
  }

  return <WorldExperience key={world.id} world={world} />;
}
