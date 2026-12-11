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
//   ending:   scene                         → meta de este camino (última parada)
// Y a nivel mundo: intro (al empezar, reservado).
//
// Una scene es { frames: [{ img?, emoji?, text }] }. Con frames.length > 1 el
// modal navega con "Siguiente ▶".
//
// Convención de imágenes:
//   /aventura/{mundo}/{categoria}/{caso}/parada-{N}.{ext}
//   caso: entrada | correcta | incorrecta | volver | gameover
//   El ending reutiliza el arte de correcta/parada-{N} de la última parada
//   (no existe carpeta final/ todavía).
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
        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/incorrecta/parada-7.png",
                emoji: "🚪",
                text: "El portón dorado permanece cerrado. Tus palabras no eran las del reino... Probá de nuevo, el idioma espera por vos.",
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
                img: "/aventura/reino-ciudadela/ingles/entrada/parada-0.png",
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
                img: "/aventura/reino-ciudadela/ingles/entrada/parada-3.png",
                emoji: "🗝️",
                text: "El candado sigue ahí, pero el guardián cambió la contraseña. Escuchá bien la nueva pista.",
              },
              {
                img: "/aventura/reino-ciudadela/ingles/entrada/parada-3-f2.png",
                emoji: "🗝️",
                text: "El guardián vuelve a mostrarte la señal. Esta vez la contraseña es nueva: prestá atención a las almenas.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/ingles/entrada/parada-7.png",
                emoji: "🗺️",
                text: "Volviste a las murallas de la Ciudadela. El portón dorado te vuelve a retar con palabras nuevas. El reino sigue esperando.",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/ingles/entrada/parada-0.png",
            emoji: "🌧️",
            text: "Tantos intentos apagaron la antorcha del camino... El sendero de Inglés se cierra por ahora. Podés volver a intentarlo desde el campamento.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/ingles/correcta/parada-7.png",
            emoji: "🏰",
            text: "El portón dorado se abre de par en par. Las palabras que descifraste en el camino se encienden sobre la muralla y el guardián te entrega las llaves de la Ciudadela: el idioma ya no tiene secretos para vos.",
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
              text: "El camino hacia la Ciudadela comienza junto a un antiguo puente. Sus mecanismos solo responden a quienes saben resolver desafíos con ingenio.",
            },
          ],
        },

        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-3.png",
              text: "Más adelante descubrís una enorme maquinaria olvidada. Durante años permaneció inmóvil, esperando a alguien capaz de comprender su funcionamiento.",
            },
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-3-f2.png",
              emoji: "⚙️",
              text: "El mecanismo empieza a reaccionar. Solo falta demostrar tu habilidad para ponerlo nuevamente en marcha.",
            },
          ],
        },

        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-7.png",
              emoji: "🏰",
              text: "La Ciudadela finalmente aparece ante vos, majestuosa a la vista. Sus antiguas puertas solo se abren a quienes superan la última prueba del conocimiento.",
            },
            {
              img: "/aventura/reino-ciudadela/mate/entrada/parada-7-f2.png",
              emoji: "🏰",
              text: "La ciudadela es un lugar imponente, un último paso.",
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
              text: "El puente responde de inmediato y el camino queda despejado. Tu aventura continúa.",
            },
          ],
        },

        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/correcta/parada-3.png",
              emoji: "⚙️",
              text: "La antigua maquinaria vuelve a la vida. El sendero hacia la Ciudadela queda libre una vez más.",
            },
          ],
        },

        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/mate/correcta/parada-7.png",
              emoji: "🏰",
              text: "Las enormes puertas se abren lentamente. Has demostrado el conocimiento necesario para entrar en la Ciudadela.",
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
                emoji: "🌫️",
                text: "El puente permanece inmóvil. Parece que el mecanismo todavía espera la respuesta correcta.",
              },
            ],
          },
        ],

        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-3.png",
                emoji: "⚙️",
                text: "La maquinaria intenta activarse, pero vuelve a detenerse. Todavía falta descubrir la solución.",
              },
            ],
          },
        ],

        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-7.png",
                emoji: "🧮",
                text: "La puerta levadiza no responde al intento. El mecanismo permanece inmóvil, esperando que el número correcto vuelva a ser encontrado.",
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
                img: "/aventura/reino-ciudadela/mate/entrada/parada-0.png",
                emoji: "🧠",
                text: "El puente vuelve a ofrecerte una nueva oportunidad. Cada desafío pone a prueba una forma distinta de razonar.",
              },
            ],
          },
        ],

        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-3.png",
                emoji: "🔄",
                text: "La maquinaria reorganiza sus piezas. Tal vez esta vez descubras cómo hacerla funcionar.",
              },
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-3-f2.png",
                emoji: "⚙️",
                text: "El mecanismo gira a medias y deja ver una pieza distinta. La solución cambió, pero sigue a tu alcance.",
              },
            ],
          },
        ],

        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-7.png",
                emoji: "🪛",
                text: "Volvés ante la puerta levadiza de la Ciudadela. Sus engranajes vuelven a desafiarte con una cuenta nueva.",
              },
              {
                img: "/aventura/reino-ciudadela/mate/entrada/parada-7-f2.png",
                emoji: "🏰",
                text: "Los engranajes de la puerta levadiza vuelven a girar en silencio. La Ciudadela sigue esperando tu cálculo.",
              },
            ],
          },
        ],
      },

      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/mate/entrada/parada-0.png",
            emoji: "🌙",
            text: "La Ciudadela seguirá esperando. Cuando decidas regresar, nuevos desafíos pondrán a prueba tu ingenio.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/mate/correcta/parada-7.png",
            emoji: "🏰",
            text: "El puente levadizo baja con un giro exacto. En la sala del trono, los mecanismos se ordenan ante tu ingenio: cada cálculo que resolviste fue la clave del reino. La Ciudadela te proclama guardiana de la lógica.",
          },
        ],
      },
    },
    cosmos: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-0.png",
              text: "Al caer la noche, el sendero desaparece entre la oscuridad. Solo la luz del firmamento revela el camino hacia la Ciudadela.",
            },
          ],
        },

        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3.png",
              text: "En lo alto de una colina encontrás un antiguo observatorio. Hace siglos que espera a alguien capaz de interpretar los secretos del cielo.",
            },
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3-f2.png",
              emoji: "🔭",
              text: "El enorme telescopio se activa. Solo falta demostrar cuánto conocés del universo.",
            },
          ],
        },

        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-7.png",
              emoji: "🌌",
              text: "Desde la lejanía contemplás el cielo completo. El último desafío decidirá si el universo reconoce tu viaje.",
            },
            {
              img: "/aventura/reino-ciudadela/cosmos/entrada/parada-7-f2.png",
              emoji: "🌌",
              text: "Último vistazo al cielo y sus maravillas, solo queda una puerta para llegar.",
            },
          ],
        },
      },

      correct: {
        0: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-0.png",
              emoji: "✨",
              text: "El firmamento ilumina el sendero y la noche deja de ser un obstáculo.",
            },
          ],
        },

        3: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-3.png",
              emoji: "🔭",
              text: "El observatorio despierta después de siglos. El cielo solo sabe dar respuestas infinitas.",
            },
          ],
        },

        7: {
          frames: [
            {
              img: "/aventura/reino-ciudadela/cosmos/correcta/parada-7.png",
              emoji: "🌠",
              text: "El cielo resplandece sobre la Ciudadela. Las puertas reconocen tu conocimiento y se abren.",
            },
          ],
        },
      },

      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/incorrecta/parada-0.png",
                emoji: "☁️",
                text: "Las nubes vuelven a cubrir el cielo y el sendero desaparece entre las sombras.",
              },
            ],
          },
        ],

        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/incorrecta/parada-3.png",
                emoji: "🌒",
                text: "El observatorio permanece en silencio. Sus antiguos secretos todavía esperan la respuesta correcta.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/incorrecta/parada-7.png",
                emoji: "🌒",
                text: "La entrada se mantiene cerrada y el cielo se oscurece, demostrando que solo entrarán los que aprendan.",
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
                img: "/aventura/reino-ciudadela/cosmos/entrada/parada-0.png",
                emoji: "✨",
                text: "Las estrellas vuelven a aparecer entre las nubes. Tal vez esta vez encuentres el camino.",
              },
            ],
          },
        ],

        3: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3.png",
                emoji: "🔭",
                text: "El observatorio ajusta nuevamente sus antiguos lentes. Una nueva oportunidad te espera.",
              },
              {
                img: "/aventura/reino-ciudadela/cosmos/entrada/parada-3-f2.png",
                emoji: "🔭",
                text: "El telescopio se reajusta y apunta a un astro nuevo. Obsérvalo con calma: la respuesta está en el cielo.",
              },
            ],
          },
        ],

        7: [
          {
            frames: [
              {
                img: "/aventura/reino-ciudadela/cosmos/entrada/parada-7.png",
                emoji: "🔭",
                text: "Aquí estamos nuevamente, el cielo siempre espera una respuesta.",
              },
              {
                img: "/aventura/reino-ciudadela/cosmos/entrada/parada-7-f2.png",
                emoji: "🌌",
                text: "El cielo cambió de estrellas. Mirá con atención y la respuesta volverá a brillar.",
              },
            ],
          },
        ],
      },

      gameOver: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/cosmos/entrada/parada-0.png",
            emoji: "🌑",
            text: "La noche vuelve a cubrir el reino. Cuando regreses, el firmamento volverá a guiar tu aventura.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/reino-ciudadela/cosmos/correcta/parada-7.png",
            emoji: "🏰",
            text: "La cúpula del observatorio se enciende al alzarte. Cada constelación que descifraste se alinea en el cielo y apunta al corazón de la Ciudadela: tu mirada le dio luz al reino.",
          },
        ],
      },
    },
  },
  archipielago: {
    ingles: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/entrada/parada-0.png",
              text: "En el muelle, un viejo capitán te entrega un mapa náutico lleno de señales raras... ¡están en inglés! Para soltar amarras, primero tenés que descifrarlas.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/entrada/parada-3.png",
              text: "A lo lejos, entre la niebla, aparece la Isla Verde. Un gran cartel con palabras en inglés vigila la entrada a la caleta.",
            },
            {
              img: "/aventura/archipielago/ingles/entrada/parada-3-f2.png",
              emoji: "🪧",
              text: "De cerca, el cartel está cubierto de señales y palabras sueltas. Descifrar su mensaje desbloqueará el paso.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/entrada/parada-7.png",
              text: "El galeón se recorta contra el horizonte. Un faro gigante guía a las naves con destellos que escriben palabras en el agua.",
            },
            {
              img: "/aventura/archipielago/ingles/entrada/parada-7-f2.png",
              emoji: "🧭",
              text: "Ya en cubierta, el timón del galeón solo responde a órdenes en inglés. Tu última palabra decidirá si zarpás.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/correcta/parada-0.png",
              emoji: "✅",
              text: "¡Exacto! El capitán asiente, el mapa se aclara y soltás amarras rumbo a la Isla Verde.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/correcta/parada-3.png",
              emoji: "🪧",
              text: "¡Descifraste el cartel! La caleta se abre y seguís la ruta entre las olas.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/ingles/correcta/parada-7.png",
              emoji: "⚓",
              text: "¡El timón obedece! El galeón reconoce tus palabras y te recibe a bordo.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/archipielago/ingles/incorrecta/parada-0.png",
                emoji: "🤔",
                text: "No era esa palabra... El capitán frunce el ceño. La ola te mece con paciencia, esperando que pruebes de nuevo.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/ingles/entrada/parada-3.png",
                emoji: "🪧",
                text: "El cartel sigue hermético. Las señales todavía no cierran, intentá otra vez.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/ingles/entrada/parada-7.png",
                emoji: "🧭",
                text: "El timón no responde a esa orden. El galeón espera la palabra correcta del idioma del mar.",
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
                img: "/aventura/archipielago/ingles/entrada/parada-0.png",
                emoji: "🗺️",
                text: "Volviste al muelle con el mapa bajo el brazo. El capitán te espera con señales nuevas.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/ingles/entrada/parada-3.png",
                text: "Las olas te traen de vuelta a la Isla Verde. El cartel sigue ahí, impasible.",
              },
              {
                img: "/aventura/archipielago/ingles/entrada/parada-3-f2.png",
                emoji: "🪧",
                text: "Esta vez las palabras son distintas. Observá bien las señales: la respuesta está entre ellas.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/ingles/entrada/parada-7.png",
                text: "El galeón te espera anclado. El faro vuelve a parpadear sobre las olas.",
              },
              {
                img: "/aventura/archipielago/ingles/entrada/parada-7-f2.png",
                emoji: "🧭",
                text: "Otra orden, otro intento. El idioma del mar sigue esperando por vos.",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/archipielago/ingles/entrada/parada-0.png",
            emoji: "🌊",
            text: "La marea se lleva tu mapa y el camino de Inglés se cierra por ahora. Podés volver a intentarlo desde el muelle.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/archipielago/ingles/correcta/parada-7.png",
            emoji: "⚓",
            text: "El timón del galeón gira con tu última palabra y las velas se hinchan de golpe. Mientras el barco se aleja del horizonte, una placa de bronce brilla en la proa: está grabado el nombre del idioma que dominaste.",
          },
        ],
      },
    },
    mate: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/mate/entrada/parada-0.jpeg",
              text: "La brújula del bote está rota y las corrientes se cruzan en el muelle. Antes de zarpar tenés que calcular el rumbo correcto.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/mate/entrada/parada-3.jpeg",
              text: "La Isla Arena emerge entre las olas. Un faro blanco y rojo se alza en su costa.",
            },
            {
              img: "/aventura/archipielago/mate/entrada/parada-3-f2.jpeg",
              emoji: "⚙️",
              text: "De cerca, el faro esconde una maquinaria de poleas y engranajes. Solo avanza cuando la cuenta es exacta.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/mate/entrada/parada-7.jpeg",
              text: "El galeón aparece cargado de tesoros. Una sombra de oro brilla en su bodega.",
            },
            {
              img: "/aventura/archipielago/mate/entrada/parada-7-f2.jpeg",
              emoji: "🔐",
              text: "En la bodega, el cofre del tesoro está sellado con un candado numérico. Solo el número correcto abrirá la cerradura.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/mate/correcta/parada-0.jpeg",
              emoji: "🧭",
              text: "¡Buen cálculo! La aguja apunta al rumbo correcto y el bote se desliza entre las olas.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/mate/correcta/parada-3.jpeg",
              emoji: "🗼",
              text: "¡La maquinaria del faro se activa! La luz barre la costa y te muestra el camino.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/mate/correcta/parada-7.jpeg",
              emoji: "💰",
              text: "¡Click! El candado numérico cede y el tesoro se abre. La ruta terminó en el galeón.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/archipielago/mate/entrada/parada-0.jpeg",
                emoji: "🧭",
                text: "La aguja no se mueve. Ese rumbo no cierra, probá con otro cálculo.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/mate/entrada/parada-3.jpeg",
                emoji: "⚙️",
                text: "Los engranajes se atascan. La cuenta todavía no es exacta, intentá de nuevo.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/mate/incorrecta/parada-7.jpeg",
                emoji: "🔐",
                text: "El candado no cede. Ese número no es la llave, probá otra vez.",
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
                img: "/aventura/archipielago/mate/entrada/parada-0.jpeg",
                emoji: "🧮",
                text: "Volviste al bote con la brújula en la mano. La corriente espera un nuevo rumbo.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/mate/entrada/parada-3.jpeg",
                text: "La Isla Arena te recibe de nuevo. El faro sigue mudo sobre la costa.",
              },
              {
                img: "/aventura/archipielago/mate/entrada/parada-3-f2.jpeg",
                emoji: "⚙️",
                text: "La maquinaria reorganiza sus engranajes. La solución cambió, pero sigue a tu alcance.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/mate/entrada/parada-7.jpeg",
                text: "De nuevo frente al cofre del galeón. El candado sigue sellando el tesoro.",
              },
              {
                img: "/aventura/archipielago/mate/entrada/parada-7-f2.jpeg",
                emoji: "🔐",
                text: "El candado gira a medias y muestra un número nuevo. Está más cerca de lo que creés.",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/archipielago/mate/entrada/parada-0.jpeg",
            emoji: "🌙",
            text: "La marea baja y la Isla Arena queda en silencio. Cuando regreses, nuevas cuentas te esperarán.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/archipielago/mate/correcta/parada-7.jpeg",
            emoji: "⚓",
            text: "El tesoro de la Isla del Coral solo responde a cuentas exactas. Cuando la última cifra cierra, la arena se aparta y el cofre emerge con un chasquido: lo calculaste al centímetro. El mar te reconoce como maestra de los números.",
          },
        ],
      },
    },
    cosmos: {
      paradas: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/entrada/parada-0.jpeg",
              text: "Al caer la noche, la costa desaparece en el muelle. Solo las estrellas dibujan el rumbo hacia la Isla Coral.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/entrada/parada-3.jpeg",
              text: "En el horizonte, la Isla Coral se ilumina con un destello violeta. Un viejo observatorio corona la colina.",
            },
            {
              img: "/aventura/archipielago/cosmos/entrada/parada-3-f2.jpeg",
              emoji: "🔭",
              text: "El telescopio del observatorio apunta al cielo. Identificar el astro correcto reactivará la luz del faro.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/entrada/parada-7.jpeg",
              text: "El galeón navega bajo un cielo despejado. La Estrella Polar brilla sobre el mástil.",
            },
            {
              img: "/aventura/archipielago/cosmos/entrada/parada-7-f2.jpeg",
              emoji: "✨",
              text: "Con el sextante en mano, el último desafío del cielo decidirá tu llegada a bordo.",
            },
          ],
        },
      },
      correct: {
        0: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/correcta/parada-0.jpeg",
              emoji: "🌟",
              text: "El firmamento ilumina el rumbo y la noche deja de ser un obstáculo.",
            },
          ],
        },
        3: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/correcta/parada-3.jpeg",
              emoji: "🔭",
              text: "El observatorio despierta y el cielo vuelve a guiar tu viaje.",
            },
          ],
        },
        7: {
          frames: [
            {
              img: "/aventura/archipielago/cosmos/correcta/parada-7.jpeg",
              emoji: "⭐",
              text: "La Estrella Polar confirma tu rumbo. El galeón te recibe entre las estrellas.",
            },
          ],
        },
      },
      wrong: {
        0: [
          {
            frames: [
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-0.jpeg",
                emoji: "☁️",
                text: "Las nubes tapan el cielo y el rumbo se pierde entre las sombras.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-3.jpeg",
                emoji: "🌒",
                text: "El telescopio sigue en silencio. El astro correcto todavía no aparece.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-7.jpeg",
                emoji: "🌌",
                text: "El sextante no reconoce esa estrella. El cielo espera la respuesta verdadera.",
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
                img: "/aventura/archipielago/cosmos/entrada/parada-0.jpeg",
                emoji: "✨",
                text: "Las nubes se apartan y las estrellas vuelven a aparecer. Probá marcar el rumbo otra vez.",
              },
            ],
          },
        ],
        3: [
          {
            frames: [
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-3.jpeg",
                text: "La Isla Coral vuelve a brillar a lo lejos. El observatorio espera.",
              },
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-3-f2.jpeg",
                emoji: "🔭",
                text: "El telescopio se reajusta y apunta a un astro nuevo. La respuesta está en el cielo.",
              },
            ],
          },
        ],
        7: [
          {
            frames: [
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-7.jpeg",
                text: "El galeón sigue anclado bajo las estrellas.",
              },
              {
                img: "/aventura/archipielago/cosmos/entrada/parada-7-f2.jpeg",
                emoji: "✨",
                text: "La Estrella Polar cambió de lugar en el cielo. Mirá con atención y volverá a brillar.",
              },
            ],
          },
        ],
      },
      gameOver: {
        frames: [
          {
            img: "/aventura/archipielago/cosmos/entrada/parada-0.jpeg",
            emoji: "🌑",
            text: "La noche cubre el mar y el camino de Cosmos se apaga. Cuando regreses, el firmamento volverá a guiarte.",
          },
        ],
      },
      ending: {
        frames: [
          {
            img: "/aventura/archipielago/cosmos/correcta/parada-7.jpeg",
            emoji: "⚓",
            text: "El faro celeste alinea sus destellos con las estrellas del viaje. El galeón levanta anclas hacia la noche abierta, siguiendo la ruta de constelaciones que vos mismo trazaste. El cielo guardará ese camino para siempre.",
          },
        ],
      },
    },
  },
};
