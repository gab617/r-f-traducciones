const CATEGORY_REWARDS = {
  animales: {
    icon: "🐾",
    title: "Guardián de los animales",
    description: "¡La fauna ya cuenta con un gran aliado!",
  },
  comidas: {
    icon: "🥇",
    title: "Chef explorador",
    description: "¡Dominaste el menú de palabras!",
  },
  colores: {
    icon: "🌈",
    title: "Maestro del arcoíris",
    description: "¡Todos los colores están en tu paleta!",
  },
  numeros: {
    icon: "🔢",
    title: "Genio de los números",
    description: "¡Cada número cuenta con vos!",
  },
  cuerpo: {
    icon: "💪",
    title: "Experto del cuerpo",
    description: "¡Ya conocés cada parte de memoria!",
  },
  ropa: {
    icon: "👑",
    title: "Diseñador de palabras",
    description: "¡Completaste tu colección de prendas!",
  },
  casa: {
    icon: "🏠",
    title: "Explorador del hogar",
    description: "¡Cada rincón tiene su nombre!",
  },
  escuela: {
    icon: "🎓",
    title: "Mente brillante",
    description: "¡Te graduaste de esta categoría!",
  },
  naturaleza: {
    icon: "🌱",
    title: "Explorador de la naturaleza",
    description: "¡El planeta suma un gran conocedor!",
  },
  transportes: {
    icon: "🚀",
    title: "Piloto experto",
    description: "¡Listo para viajar por todo el vocabulario!",
  },
  juguetes: {
    icon: "🧸",
    title: "Coleccionista de juguetes",
    description: "¡Sumaste todas las palabras a tu colección!",
  },
  musica: {
    icon: "🎼",
    title: "Director de orquesta",
    description: "¡Le pusiste ritmo a cada palabra!",
  },
  deportes: {
    icon: "🏆",
    title: "Campeón de vocabulario",
    description: "¡Victoria perfecta en esta categoría!",
  },
  emociones: {
    icon: "💛",
    title: "Experto en emociones",
    description: "¡Reconocés cada emoción con confianza!",
  },
  profesiones: {
    icon: "🧭",
    title: "Descubridor de profesiones",
    description: "¡Conocés todos estos oficios y profesiones!",
  },
};

export function getCategoryReward(categoryKey) {
  return (
    CATEGORY_REWARDS[categoryKey] || {
      icon: "⭐",
      title: "Explorador de vocabulario",
      description: "¡Una categoría más conquistada!",
    }
  );
}
