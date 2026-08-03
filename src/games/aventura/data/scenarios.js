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
    const distractors = shuffle(COSMOS_BODIES.map((b) => b.name).filter((n) => n !== body.name)).slice(
      0,
      3
    );
    const options = shuffle([body.name, ...distractors]);
    return {
      id: `co-img-${body.name.toLowerCase()}`,
      q: `¿Qué cuerpo celeste es este?`,
      img: body.img,
      options,
      correct: options.indexOf(body.name),
    };
  });
}

export const SCENARIOS = {
  ingles: [
    { id: "en-1", q: "¿Qué significa “cat”?", options: ["Gato", "Perro", "Pájaro", "Pez"], correct: 0 },
    { id: "en-2", q: "¿Cómo se dice “manzana” en inglés?", options: ["Banana", "Apple", "Orange", "Grape"], correct: 1 },
    { id: "en-3", q: "¿Cuál es el plural de “child”?", options: ["Childs", "Childrens", "Children", "Childies"], correct: 2 },
    { id: "en-4", q: "¿Qué significa “house”?", options: ["Auto", "Escuela", "Plaza", "Casa"], correct: 3 },
    { id: "en-5", q: "¿Cómo se dice “rojo” en inglés?", options: ["Red", "Blue", "Green", "Yellow"], correct: 0 },
    { id: "en-6", q: "¿Qué animal es “sheep”?", options: ["Vaca", "Oveja", "Cabra", "Cerdo"], correct: 1 },
    { id: "en-7", q: "¿Qué significa “teacher”?", options: ["Alumno", "Médico", "Maestro", "Bombero"], correct: 2 },
    { id: "en-8", q: "¿Cómo se dice “gracias” en inglés?", options: ["Please", "Sorry", "Hello", "Thank you"], correct: 3 },
    { id: "en-9", q: "¿Qué significa “rain”?", options: ["Lluvia", "Viento", "Nieve", "Trueno"], correct: 0 },
    { id: "en-10", q: "¿Cómo se dice “grande” en inglés?", options: ["Small", "Big", "Tall", "Short"], correct: 1 },
  ],
  mate: [
    { id: "mt-1", q: "¿Cuánto es 7 + 5?", options: ["11", "12", "13", "14"], correct: 1 },
    { id: "mt-2", q: "¿Cuánto es 9 × 3?", options: ["24", "26", "27", "30"], correct: 2 },
    { id: "mt-3", q: "¿Cuál de estos es un número par?", options: ["7", "5", "9", "8"], correct: 3 },
    { id: "mt-4", q: "¿Cuánto es 20 − 6?", options: ["12", "14", "16", "18"], correct: 1 },
    { id: "mt-5", q: "¿Cuánto es 6 × 6?", options: ["30", "36", "42", "33"], correct: 1 },
    { id: "mt-6", q: "¿Cuál es la mitad de 18?", options: ["9", "8", "7", "6"], correct: 0 },
    { id: "mt-7", q: "¿Cuánto es 12 ÷ 3?", options: ["3", "4", "5", "6"], correct: 1 },
    { id: "mt-8", q: "¿Cuántos lados tiene un triángulo?", options: ["3", "4", "5", "6"], correct: 0 },
    { id: "mt-9", q: "¿Cuánto es 100 − 45?", options: ["55", "65", "45", "35"], correct: 0 },
    { id: "mt-10", q: "¿Cuánto es 8 + 9?", options: ["15", "16", "17", "18"], correct: 2 },
  ],
  cosmos: [
    { id: "co-1", q: "¿Qué planeta es conocido como el Planeta Rojo?", options: ["Venus", "Marte", "Júpiter", "Saturno"], correct: 1 },
    { id: "co-2", q: "¿Cuántos planetas tiene el sistema solar?", options: ["7", "9", "8", "10"], correct: 2 },
    { id: "co-3", q: "¿Qué estrella está en el centro del sistema solar?", options: ["Sol", "Luna", "Tierra", "Vía Láctea"], correct: 0 },
    { id: "co-4", q: "¿Qué planeta tiene anillos famosos?", options: ["Marte", "Mercurio", "Neptuno", "Saturno"], correct: 3 },
    { id: "co-5", q: "¿De qué está hecho principalmente el Sol?", options: ["Hierro", "Hidrógeno", "Roca", "Cristal"], correct: 1 },
    { id: "co-6", q: "¿Cuál es el planeta más grande del sistema solar?", options: ["Júpiter", "Tierra", "Venus", "Plutón"], correct: 0 },
    { id: "co-7", q: "¿Qué satélite natural orbita la Tierra?", options: ["Sol", "Marte", "Luna", "Cometa"], correct: 2 },
    { id: "co-8", q: "¿Cuál es el planeta más cercano al Sol?", options: ["Mercurio", "Venus", "Tierra", "Marte"], correct: 0 },
    { id: "co-9", q: "¿Qué son las estrellas fugaces?", options: ["Planetas", "Satélites", "Agujeros negros", "Meteoros"], correct: 3 },
    { id: "co-10", q: "¿Cuál es el planeta más lejano del Sol?", options: ["Neptuno", "Urano", "Saturno", "Júpiter"], correct: 0 },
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

export function buildRoute(poolId, count) {
  const pool = SCENARIOS[poolId] || [];
  return shuffle(pool).slice(0, count);
}

export function freshQuestion(poolId, route = []) {
  const pool = SCENARIOS[poolId] || [];
  const usedIds = new Set(route.map((s) => s.id));
  const available = pool.filter((s) => !usedIds.has(s.id));
  if (available.length === 0) return shuffle(pool)[0];
  return available[Math.floor(Math.random() * available.length)];
}
