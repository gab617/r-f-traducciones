import { PLANET_IMAGES } from "../../cosmos/data/images.js";

const COSMOS_BODIES = [
  { name: "Mercurio", img: PLANET_IMAGES.Mercurio },
  { name: "Venus", img: PLANET_IMAGES.Venus },
  { name: "Tierra", img: PLANET_IMAGES.Tierra },
  { name: "Marte", img: PLANET_IMAGES.Marte },
  { name: "Júpiter", img: PLANET_IMAGES.Júpiter },
  { name: "Saturno", img: PLANET_IMAGES.Saturno },
  { name: "Urano", img: PLANET_IMAGES.Urano },
  { name: "Neptuno", img: PLANET_IMAGES.Neptuno },
  { name: "Plutón", img: PLANET_IMAGES.Plutón },
  { name: "Sol", img: PLANET_IMAGES.Sol },
  { name: "Luna", img: "/moon-full.jpg" },
];

function buildImagePool() {
  return COSMOS_BODIES.map((body) => {
    const distractors = shuffle(
      COSMOS_BODIES.map((b) => b.name).filter((n) => n !== body.name),
    ).slice(0, 3);
    const options = shuffle([body.name, ...distractors]);
    return {
      id: `co-img-${body.name.toLowerCase()}`,
      q: `¿Qué cuerpo celeste es este?`,
      type: "image",
      img: body.img,
      options,
      correct: options.indexOf(body.name),
    };
  });
}

export const SCENARIOS = {
  ingles: [
    {
      id: "en-1",
      q: "¿Qué significa “cat”?",
      options: ["Gato", "Perro", "Pájaro", "Pez"],
      correct: 0,
    },
    {
      id: "en-2",
      q: "¿Cómo se dice “manzana” en inglés?",
      options: ["Banana", "Apple", "Orange", "Grape"],
      correct: 1,
    },
    {
      id: "en-3",
      q: "¿Cuál es el plural de “child”?",
      options: ["Childs", "Childrens", "Children", "Childies"],
      correct: 2,
    },
    {
      id: "en-4",
      q: "¿Qué significa “house”?",
      options: ["Auto", "Escuela", "Plaza", "Casa"],
      correct: 3,
    },
    {
      id: "en-5",
      q: "¿Cómo se dice “rojo” en inglés?",
      options: ["Red", "Blue", "Green", "Yellow"],
      correct: 0,
    },
    {
      id: "en-6",
      q: "¿Qué animal es “sheep”?",
      options: ["Vaca", "Oveja", "Cabra", "Cerdo"],
      correct: 1,
    },
    {
      id: "en-7",
      q: "¿Qué significa “teacher”?",
      options: ["Alumno", "Médico", "Maestro", "Bombero"],
      correct: 2,
    },
    {
      id: "en-8",
      q: "¿Cómo se dice “gracias” en inglés?",
      options: ["Please", "Sorry", "Hello", "Thank you"],
      correct: 3,
    },
    {
      id: "en-9",
      q: "¿Qué significa “rain”?",
      options: ["Lluvia", "Viento", "Nieve", "Trueno"],
      correct: 0,
    },
    {
      id: "en-10",
      q: "¿Cómo se dice “grande” en inglés?",
      options: ["Small", "Big", "Tall", "Short"],
      correct: 1,
    },
    // INGLÉS

    {
      id: "en-11",
      q: "¿Qué significa 'dog'?",
      options: ["Gato", "Perro", "Conejo", "Caballo"],
      correct: 1,
    },
    {
      id: "en-12",
      q: "¿Cómo se dice 'agua' en inglés?",
      options: ["Milk", "Water", "Juice", "Coffee"],
      correct: 1,
    },
    {
      id: "en-13",
      q: "¿Qué significa 'book'?",
      options: ["Mesa", "Libro", "Puerta", "Ventana"],
      correct: 1,
    },
    {
      id: "en-14",
      q: "¿Cómo se dice 'azul' en inglés?",
      options: ["Blue", "Black", "Brown", "Pink"],
      correct: 0,
    },
    {
      id: "en-15",
      q: "¿Qué significa 'school'?",
      options: ["Hospital", "Escuela", "Biblioteca", "Banco"],
      correct: 1,
    },
    {
      id: "en-16",
      q: "¿Cómo se dice 'familia' en inglés?",
      options: ["Friends", "Family", "Parents", "People"],
      correct: 1,
    },
    {
      id: "en-17",
      q: "¿Qué significa 'happy'?",
      options: ["Triste", "Enojado", "Feliz", "Cansado"],
      correct: 2,
    },
    {
      id: "en-18",
      q: "¿Cuál es el pasado de 'go'?",
      options: ["Goed", "Gone", "Went", "Goes"],
      correct: 2,
    },
    {
      id: "en-19",
      q: "¿Cómo se dice 'lunes' en inglés?",
      options: ["Sunday", "Tuesday", "Monday", "Friday"],
      correct: 2,
    },
    {
      id: "en-20",
      q: "¿Qué significa 'fast'?",
      options: ["Lento", "Rápido", "Grande", "Pequeño"],
      correct: 1,
    },
    {
      id: "en-21",
      q: "¿Cuál es el plural de 'mouse'?",
      options: ["Mouses", "Mouse", "Mice", "Mousees"],
      correct: 2,
    },
    {
      id: "en-22",
      q: "¿Qué significa 'window'?",
      options: ["Puerta", "Ventana", "Techo", "Pared"],
      correct: 1,
    },
    {
      id: "en-23",
      q: "¿Cómo se dice 'ayer' en inglés?",
      options: ["Tomorrow", "Today", "Yesterday", "Morning"],
      correct: 2,
    },
    {
      id: "en-24",
      q: "¿Qué significa 'always'?",
      options: ["Nunca", "Siempre", "A veces", "Después"],
      correct: 1,
    },
    {
      id: "en-25",
      q: "¿Qué pronombre reemplaza a 'María'?",
      options: ["He", "It", "They", "She"],
      correct: 3,
    },
  ],
  mate: [
    {
      id: "mt-1",
      q: "¿Cuánto es 7 + 5?",
      options: ["11", "12", "13", "14"],
      correct: 1,
    },
    {
      id: "mt-2",
      q: "¿Cuánto es 9 × 3?",
      options: ["24", "26", "27", "30"],
      correct: 2,
    },
    {
      id: "mt-3",
      q: "¿Cuál de estos es un número par?",
      options: ["7", "5", "9", "8"],
      correct: 3,
    },
    {
      id: "mt-4",
      q: "¿Cuánto es 20 − 6?",
      options: ["12", "14", "16", "18"],
      correct: 1,
    },
    {
      id: "mt-5",
      q: "¿Cuánto es 6 × 6?",
      options: ["30", "36", "42", "33"],
      correct: 1,
    },
    {
      id: "mt-6",
      q: "¿Cuál es la mitad de 18?",
      options: ["9", "8", "7", "6"],
      correct: 0,
    },
    {
      id: "mt-7",
      q: "¿Cuánto es 12 ÷ 3?",
      options: ["3", "4", "5", "6"],
      correct: 1,
    },
    {
      id: "mt-8",
      q: "¿Cuántos lados tiene un triángulo?",
      options: ["3", "4", "5", "6"],
      correct: 0,
    },
    {
      id: "mt-9",
      q: "¿Cuánto es 100 − 45?",
      options: ["55", "65", "45", "35"],
      correct: 0,
    },
    {
      id: "mt-10",
      q: "¿Cuánto es 8 + 9?",
      options: ["15", "16", "17", "18"],
      correct: 2,
    },
        // MATEMÁTICA

    {
      id: "mt-11",
      q: "¿Cuánto es 15 + 18?",
      options: ["31", "32", "33", "34"],
      correct: 2,
    },
    {
      id: "mt-12",
      q: "¿Cuánto es 9 × 8?",
      options: ["72", "81", "64", "69"],
      correct: 0,
    },
    {
      id: "mt-13",
      q: "¿Cuál es el doble de 24?",
      options: ["46", "48", "50", "52"],
      correct: 1,
    },
    {
      id: "mt-14",
      q: "¿Cuánto es 81 ÷ 9?",
      options: ["7", "8", "9", "10"],
      correct: 2,
    },
    {
      id: "mt-15",
      q: "¿Cuál es un número primo?",
      options: ["15", "21", "17", "27"],
      correct: 2,
    },
    {
      id: "mt-16",
      q: "¿Cuánto es 14²?",
      options: ["194", "196", "198", "200"],
      correct: 1,
    },
    {
      id: "mt-17",
      q: "¿Cuánto es la mitad de 84?",
      options: ["42", "44", "40", "41"],
      correct: 0,
    },
    {
      id: "mt-18",
      q: "¿Cuánto suman los ángulos internos de un triángulo?",
      options: ["90°", "180°", "270°", "360°"],
      correct: 1,
    },
    {
      id: "mt-19",
      q: "¿Qué fracción representa la mitad?",
      options: ["1/3", "2/3", "1/2", "3/4"],
      correct: 2,
    },
    {
      id: "mt-20",
      q: "¿Cuánto es 5³?",
      options: ["15", "25", "125", "100"],
      correct: 2,
    },
    {
      id: "mt-21",
      q: "¿Cuánto es el 50% de 80?",
      options: ["20", "30", "40", "50"],
      correct: 2,
    },
    {
      id: "mt-22",
      q: "¿Cuál es el resultado de 7 × (3 + 2)?",
      options: ["14", "35", "49", "12"],
      correct: 1,
    },
    {
      id: "mt-23",
      q: "¿Cuántos centímetros tiene un metro?",
      options: ["10", "100", "1000", "50"],
      correct: 1,
    },
    {
      id: "mt-24",
      q: "¿Cuál es el perímetro de un cuadrado de lado 5?",
      options: ["10", "15", "20", "25"],
      correct: 2,
    },
    {
      id: "mt-25",
      q: "¿Cuánto es √81?",
      options: ["7", "8", "9", "10"],
      correct: 2,
    },
  ],
  cosmos: [
    {
      id: "co-1",
      q: "¿Qué planeta es conocido como el Planeta Rojo?",
      options: ["Venus", "Marte", "Júpiter", "Saturno"],
      correct: 1,
    },
    {
      id: "co-2",
      q: "¿Cuántos planetas tiene el sistema solar?",
      options: ["7", "9", "8", "10"],
      correct: 2,
    },
    {
      id: "co-3",
      q: "¿Qué estrella está en el centro del sistema solar?",
      options: ["Sol", "Luna", "Tierra", "Vía Láctea"],
      correct: 0,
    },
    {
      id: "co-4",
      q: "¿Qué planeta tiene anillos famosos?",
      options: ["Marte", "Mercurio", "Neptuno", "Saturno"],
      correct: 3,
    },
    {
      id: "co-5",
      q: "¿De qué está hecho principalmente el Sol?",
      options: ["Hierro", "Hidrógeno", "Roca", "Cristal"],
      correct: 1,
    },
    {
      id: "co-6",
      q: "¿Cuál es el planeta más grande del sistema solar?",
      options: ["Júpiter", "Tierra", "Venus", "Plutón"],
      correct: 0,
    },
    {
      id: "co-7",
      q: "¿Qué satélite natural orbita la Tierra?",
      options: ["Sol", "Marte", "Luna", "Cometa"],
      correct: 2,
    },
    {
      id: "co-8",
      q: "¿Cuál es el planeta más cercano al Sol?",
      options: ["Mercurio", "Venus", "Tierra", "Marte"],
      correct: 0,
    },
    {
      id: "co-9",
      q: "¿Qué son las estrellas fugaces?",
      options: ["Planetas", "Satélites", "Agujeros negros", "Meteoros"],
      correct: 3,
    },
    {
      id: "co-10",
      q: "¿Cuál es el planeta más lejano del Sol?",
      options: ["Neptuno", "Urano", "Saturno", "Júpiter"],
      correct: 0,
    },

    // COSMOS

    {
      id: "co-11",
      q: "¿Cuál es la galaxia donde se encuentra el sistema solar?",
      options: ["Andrómeda", "Vía Láctea", "Sombrero", "Triángulo"],
      correct: 1,
    },
    {
      id: "co-12",
      q: "¿Qué planeta es conocido por sus fuertes vientos?",
      options: ["Neptuno", "Venus", "Marte", "Mercurio"],
      correct: 0,
    },
    {
      id: "co-13",
      q: "¿Cuál es el planeta más caliente del sistema solar?",
      options: ["Mercurio", "Marte", "Venus", "Júpiter"],
      correct: 2,
    },
    {
      id: "co-14",
      q: "¿Qué planeta tiene el día más largo?",
      options: ["Venus", "Mercurio", "Saturno", "Urano"],
      correct: 0,
    },
    {
      id: "co-15",
      q: "¿Cómo se llama nuestra galaxia?",
      options: ["Andrómeda", "Vía Láctea", "Orión", "Centauro"],
      correct: 1,
    },
    {
      id: "co-16",
      q: "¿Qué es un cometa?",
      options: [
        "Un planeta",
        "Un satélite",
        "Un cuerpo de hielo y roca",
        "Una estrella",
      ],
      correct: 2,
    },
    {
      id: "co-17",
      q: "¿Qué planeta gira 'acostado' sobre su eje?",
      options: ["Urano", "Marte", "Júpiter", "Venus"],
      correct: 0,
    },
    {
      id: "co-18",
      q: "¿Qué astronauta fue el primero en pisar la Luna?",
      options: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "John Glenn"],
      correct: 1,
    },
    {
      id: "co-19",
      q: "¿Qué planeta tiene la Gran Mancha Roja?",
      options: ["Saturno", "Neptuno", "Júpiter", "Marte"],
      correct: 2,
    },
    {
      id: "co-20",
      q: "¿Qué planeta tiene más lunas conocidas?",
      options: ["Júpiter", "Marte", "Saturno", "Urano"],
      correct: 2,
    },
    {
      id: "co-21",
      q: "¿Qué fuerza mantiene a los planetas en órbita?",
      options: ["Magnetismo", "Electricidad", "Gravedad", "Fricción"],
      correct: 2,
    },
    {
      id: "co-22",
      q: "¿Qué tipo de galaxia es la Vía Láctea?",
      options: ["Espiral", "Elíptica", "Irregular", "Anular"],
      correct: 0,
    },
    {
      id: "co-23",
      q: "¿Qué es un agujero negro?",
      options: [
        "Un planeta oscuro",
        "Una estrella fría",
        "Una región con gravedad extrema",
        "Un satélite",
      ],
      correct: 2,
    },
    {
      id: "co-24",
      q: "¿Cuánto tarda aproximadamente la Tierra en dar una vuelta al Sol?",
      options: ["30 días", "180 días", "365 días", "730 días"],
      correct: 2,
    },
    {
      id: "co-25",
      q: "¿Cuál es el planeta con mayor gravedad?",
      options: ["Júpiter", "Neptuno", "Saturno", "Tierra"],
      correct: 0,
    },
    ...buildImagePool(),
  ],
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffleOptions(q) {
  const value = q.options[q.correct];
  const options = shuffle(q.options);
  return { ...q, options, correct: options.indexOf(value) };
}

function distribute(count, byType) {
  const types = Object.keys(byType).filter((t) => byType[t] > 0);
  const total = types.reduce((s, t) => s + byType[t], 0);
  const target = Math.min(count, total);
  if (target === 0) return {};
  const quotas = {};
  let used = 0;
  for (const t of types) {
    quotas[t] = 1;
    used++;
  }
  if (used > target) {
    const sorted = types.slice().sort((a, b) => byType[b] - byType[a]);
    for (const t of sorted) {
      if (used <= target) break;
      quotas[t] = 0;
      used--;
    }
  }
  const raw = Object.fromEntries(types.map((t) => [t, (byType[t] / total) * target]));
  let guard = 0;
  while (used < target && guard < 200) {
    let best = null;
    let bestDef = -1;
    for (const t of types) {
      if (quotas[t] >= byType[t]) continue;
      const def = raw[t] - quotas[t];
      if (def > bestDef) {
        bestDef = def;
        best = t;
      }
    }
    if (best == null) break;
    quotas[best]++;
    used++;
    guard++;
  }
  return quotas;
}

function weave(groups) {
  const keys = Object.keys(groups);
  const out = [];
  let any = true;
  while (any) {
    any = false;
    for (const t of keys) {
      if (groups[t].length > 0) {
        out.push(groups[t].pop());
        any = true;
      }
    }
  }
  return out;
}

export function buildRoute(poolId, count) {
  const pool = SCENARIOS[poolId] || [];
  const byType = {};
  for (const q of pool) {
    const t = q.type || "text";
    (byType[t] = byType[t] || []).push(q);
  }
  const sizes = {};
  for (const t of Object.keys(byType)) sizes[t] = byType[t].length;
  const quotas = distribute(count, sizes);
  const groups = {};
  for (const t of Object.keys(quotas)) {
    groups[t] = shuffle(byType[t]).slice(0, quotas[t]).map(shuffleOptions);
  }
  return weave(groups);
}

export function freshQuestion(poolId, route = [], preferType) {
  const pool = SCENARIOS[poolId] || [];
  const usedIds = new Set(route.map((s) => s.id));
  let available = pool.filter((s) => !usedIds.has(s.id));
  if (preferType) {
    const typed = available.filter((s) => (s.type || "text") === preferType);
    if (typed.length > 0) available = typed;
  }
  if (available.length === 0) return shuffleOptions(shuffle(pool)[0]);
  return shuffleOptions(available[Math.floor(Math.random() * available.length)]);
}
