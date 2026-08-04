// Historias por mundo × categoría, organizadas por EVENTO.
// El autor declara contenido; el motor (useStory/useTrivia) decide qué evento
// dispara según el estado de la partida. Cada bucket es opcional: si no hay
// escena, el flujo degrada a la trivia directa (comportamiento actual).
//
// Buckets por evento (por categoría):
//   paradas:  { paradaIndex: scene }        → primera vez que llegás a la parada
//   correct:  { paradaIndex: scene }        → acertaste
//   wrong:    { paradaIndex: scene | [..] } → fallaste (array = variantes)
//   retry:    { paradaIndex: scene | [..] } → volviste tras fallar
//   lateral:  { fromPool: scene | [..] }    → entraste desde otro camino (reservado)
//   gameOver: scene | [..]                  → sin vidas en este camino
//   ending:   scene                         → meta de este camino (reservado)
// Y a nivel mundo: intro (al empezar, reservado).
//
// Una scene es { frames: [{ img?, emoji?, text }] }. Con frames.length > 1 el
// modal navega con "Siguiente ▶".
//
// Convención de imágenes:
//   /aventura/{mundo}/{categoria}/{caso}/parada-{N}.{ext}
//   caso: entrada | correcta | incorrecta | volver | gameover
//   En escenas con varios frames: el primero usa parada-{N}.{ext} y los
//   siguientes parada-{N}-f{k}.{ext} (k = 2, 3, ...). CADA frame tiene su img.
// Dejá el archivo en public/ bajo esa ruta y asigná la URL acá. Si el archivo
// todavía no existe, StoryView muestra el emoji como fallback automático.
export const STORIES = {
  "reino-ciudadela": {
    ingles: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/entrada/parada-0.png",
              text: "El guardián del campamento te entrega un mapa lleno de señales raras... ¡están en inglés! Descifrá sus palabras para abrir el sendero.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/entrada/parada-3.png",
              text: "Una torre vigía corta el paso. La llave del candado está escondida en las almenas.",
            },
            {
              img: "/aventura/reino-ciudadela/ingles/entrada/parada-3-f2.png",
              emoji: "🗝️",
              text: "El candado de la puerta solo responde a una contraseña secreta... ¡en inglés!",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/entrada/parada-7.png",
              emoji: "🏰",
              text: "Las murallas de la Ciudadela se alzan frente a vos. El portón dorado responde al idioma del reino.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/correcta/parada-0.png",
              emoji: "✅",
              text: "¡Exacto! El guardián asiente y el sendero se abre. La primera lección quedó superada.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/correcta/parada-3.png",
              emoji: "🗼",
              text: "¡La contraseña funcionó! El candado cae y la torre vigía te deja pasar.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/ingles/correcta/parada-7.png",
              emoji: "🏰",
              text: "¡El portón dorado se abre! Descifraste el idioma del reino.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/incorrecta/parada-0.png",
                emoji: "🤔",
                text: "No era esa palabra... El guardián te mira con paciencia. La señal está ahí adelante, probá de nuevo.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/incorrecta/parada-3.png",
                emoji: "🔒",
                text: "¡Click! La cerradura no cede. Repasá las señales de la torre e intentá otra vez.",
              },
            ],
          },
        ],
      },
      retry: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/volver/parada-0.png",
                emoji: "🧭",
                text: "Volviste al mapa... El guardián te espera con una prueba nueva. La palabra es distinta, el objetivo es el mismo: avanzar.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/volver/parada-3.png",
                emoji: "🗝️",
                text: "El candado sigue ahí, pero el guardián cambió la contraseña. Escuchá bien la nueva pista.",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/ingles/gameover/fin.png",
            emoji: "🌧️",
            text: "Tantos intentos apagaron la antorcha del camino... El sendero de Inglés se cierra por ahora. Podés volver a intentarlo desde el campamento.",
          },
        ],
      },
    },
    mate: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-0.png",
              text: "Para cruzar el foso, el ingeniero del reino necesita que calculés la madera exacta del puente. ¡Las mates construyen el camino!",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-3.png",
              text: "El acueducto se rompió y el agua inunda el sendero. Nada avanza sin números.",
            },
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-3-f2.png",
              emoji: "⚙️",
              text: "Contá los engranajes y armá la cuenta exacta para repararlo.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-7.png",
              emoji: "🏰",
              text: "La puerta levadiza de la Ciudadela se maneja con números. El mecanismo responde a tu cálculo final.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/correcta/parada-0.png",
              emoji: "🌉",
              text: "¡Cuenta exacta! El puente se arma sobre el foso. A seguir por la ruta del ingeniero.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/correcta/parada-3.png",
              emoji: "⚙️",
              text: "¡Los engranajes vuelven a girar! El acueducto quedó reparado y el agua deja pasar.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/correcta/parada-7.png",
              emoji: "🏰",
              text: "¡El mecanismo de la puerta levadiza responde! Tus números abren la Ciudadela.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/incorrecta/parada-0.png",
                emoji: "🪵",
                text: "Los troncos no alcanzan... Se cayó un tramo del puente. Contá de nuevo y probá otra vez.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/incorrecta/parada-3.png",
                emoji: "🔧",
                text: "Los engranajes no encajan. Revisá la cuenta de los tramos e intentá con otro número.",
              },
            ],
          },
        ],
      },
      retry: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/volver/parada-0.png",
                emoji: "📐",
                text: "Volviste al foso... El ingeniero te da una medida nueva. La cuenta es distinta, el puente es el mismo.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/volver/parada-3.png",
                emoji: "🛠️",
                text: "El acueducto sigue roto, pero ahora el ingeniero te plantea el problema al revés. ¡Ojo con los engranajes!",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/mate/gameover/fin.png",
            emoji: "💥",
            text: "El puente se desmorona... El ingeniero retira los planos por ahora. Volvé a intentarlo cuando quieras.",
          },
        ],
      },
    },
    cosmos: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-0.jpg",
              text: "De noche, las estrellas trazan el camino secreto hacia la Ciudadela. Aprendé a leer el cielo para no perderte.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3.jpg",
              text: "Un cometa guardián cruza el horizonte y bloquea el sendero hacia las estrellas.",
            },
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3-f2.jpg",
              emoji: "🌠",
              text: "Te pide que nombres los astros del cielo para dejarte pasar.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-7.jpg",
              text: "Sobre la Ciudadela, la luna llena ilumina el portón dorado. El cielo valida tu viaje.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-0.jpg",
              emoji: "🌌",
              text: "¡Leíste bien el cielo! Las estrellas trazan tu sendero hacia la Ciudadela.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-3.jpg",
              emoji: "☄️",
              text: "¡Nombraste el astro correcto! El cometa guardián despeja el horizonte.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-7.jpg",
              emoji: "🌕",
              text: "La luna llena valida tu viaje y el portón dorado se enciende.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/incorrecta/parada-0.jpg",
                emoji: "🌫️",
                text: "Ese no era el astro... Una nube tapa la ruta. Mirá de nuevo el cielo y probá otra vez.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/incorrecta/parada-3.jpg",
                emoji: "🌠",
                text: "El cometa niega con su estela. Esa no era la respuesta. Volvé a observar el horizonte.",
              },
            ],
          },
        ],
      },
      retry: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/volver/parada-0.jpg",
                emoji: "🔭",
                text: "Volviste al campamento... El cielo mostró otra constelación. Esta vez la pregunta es distinta.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/volver/parada-3.jpg",
                emoji: "🌠",
                text: "El cometa te da otra oportunidad con un astro nuevo. ¡El objetivo es el mismo: avanzar!",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/cosmos/gameover/fin.jpg",
            emoji: "🌑",
            text: "El cielo se oscurece... El camino de Cosmos se pierde entre las nubes. Podés reintentarlo desde el inicio.",
          },
        ],
      },
    },
  },
};
