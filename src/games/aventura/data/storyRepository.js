import { STORIES } from "./stories.js";

function pick(arr, n = 0) {
  const len = arr.length;
  if (!len) return null;
  return arr[((n % len) + len) % len] ?? null;
}

// Fuente local: datos en-repo. Para futuro backend, reemplazar por un fetch
// con la MISMA forma de respuesta (getWorld → mundo del esquema de stories).
const localSource = {
  getWorld(mapId) {
    return Promise.resolve(STORIES[mapId] || null);
  },
};

// Adapter de acceso a las historias. El motor nunca sabe si atrás hay un JSON
// local o una API: solo pregunta "qué escena va para este evento".
export const storyRepository = {
  source: localSource,

  setSource(source) {
    storyRepository.source = source;
  },

  // resolve({ mapId, lane, event, ctx }) → Promise<scene | null>
  // ctx: { idx?, variant?, from? } según el evento.
  async resolve({ mapId, lane, event, ctx = {} }) {
    const world = await storyRepository.source.getWorld(mapId);
    if (!world) return null;

    if (event === "intro") {
      return world[event] ?? null;
    }

    const entry = world[lane.id] || world[lane.pool];
    if (!entry) return null;
    const bucket = entry[event];
    if (!bucket) return null;
    if (event === "ending") return bucket;

    if (event === "gameOver") {
      return Array.isArray(bucket) ? pick(bucket, ctx.variant) : bucket;
    }

    const slot = event === "lateral" ? bucket[ctx.from] : bucket[ctx.idx];
    if (!slot) return null;
    return Array.isArray(slot) ? pick(slot, ctx.variant) : slot;
  },
};
