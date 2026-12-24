/* ============================================================
  AQUÍ SOLO EDITAS ESTE ARCHIVO. Cada día añades una puerta nueva.
  Una puerta sin contenido sigue bloqueada, aunque ya sea su fecha.
   ============================================================ */
const CONFIG = {
  para: "Oso",      // nombre de quien recibe el regalo
  de: "Tati",       // tu nombre
  year: 2026,
  demo: false,      // true = abre todas las puertas (solo para probar)

  puertas: {

    // ---- DÍA 1: carta con foto ----
    1: { tipo: "carta",
        foto: "fotos/dia1.jpg",
        firma: false,
        msg: `¡Hola, pololo! Bienvenido a tu calendario de adviento 🎄✨

Como sabes, no soy una novia muy romántica; yo me considero un poquito más del lado chistoso. Pero es nuestra primera Navidad juntos y estoy muy feliz por eso, así que quise hacer algo diferente.

Nunca imaginé que podría estar tan enamorada de alguien, pero mírame: aquí estoy programando sin que sea una tarea de la escuela ni algo del trabajo. Me puse a pensar qué podía hacer por el pololo y dije: "Al pololo le gusta la Navidad y los calendarios de adviento". Y como en una sola carta no puedo expresar todo lo que te quiero, decidí darte 23 cartitas.

Eso sí, como sé que eres un desesperado, nada más vas a poder abrir una diaria; las demás van a estar bloqueadas. Voy a tratar de ser creativa, pero la verdad no prometo mucho porque la creatividad es lo tuyo.

Espero que te guste mucho, pololo. ¡Te amooo! ❤️` },

    // ---- DÍA 2: carta con video ----
    2: { tipo: "carta",
        video: "videos/dia2.mp4",
        firma: false,
        msg: `¡Holaaa, pololo! De las cosas que más amo en esta vida es ser tu novia; me haces ser la niña más feliz de este mundo y siempre me ha encantado estar contigo. Hoy hice un mini video de los más pololos, un poquito de nuestra historia que, obviamente, no está a la altura de todo lo que hemos vivido. ✨❤️` },

    // ---- DÍA 3: casete grande (canción principal) + 3 mini casetes ----
    3: { tipo: "casete",
        foto: "fotos/foto3.jpeg",   // foto de ustedes para el casete grande
        titulo: "Mixtape para mi Oso",
        msg: `¡Holaaa, mi amor! 🎶 Como sabes, a mí me encanta la música y también me encantas tú 🫶🏼, entonces el día de hoy va a ser de las dos cosas que más amo. Por eso te dejo cuatro canciones 🎧: algunas me recuerdan un momento contigo y otras, siempre que las escucho, me recuerdan a ti ❤️ (si tocas el casete 📼 se va a reproducir un cachito de la canción, o también le puedes picar en donde dice "probar", y detenerla es lo mismo 🎵).`,

        principal: { titulo: "Hasta Ese Dia", artista: "Lasso",
                      audio: "musica/lasso.mp3",
                      link: "https://music.apple.com/mx/song/hasta-ese-d%C3%ADa/1531023295" },

        subtitulo: "Y estas tres también son para ti 🎶",

        canciones: [
          { titulo: "Quedate", artista: "Isi Vives",
            foto: "fotos/foto31.jpeg",
            audio: "musica/isi.mp3",
            link: "https://music.apple.com/mx/song/qu%C3%A9date/1875640453" },
          { titulo: "Que Vida La Mia", artista: "Reik",
            foto: "fotos/foto32.jpeg",
            audio: "musica/reik.mp3",
            link: "https://music.apple.com/mx/song/qu%C3%A9-vida-la-m%C3%ADa/381940275" },
          { titulo: "Nadie Más", artista: "Nsqk",
            foto: "fotos/foto33.jpeg",
            audio: "musica/nsqk.mp3",
            link: "https://music.apple.com/mx/song/nadie-m%C3%A1s/1891538041" }
        ] },

    // ---- DÍA 4: trivia con premios (raspa y gana) ----
    // OJO: "correcta" cuenta desde 0 → 0 = 1ª opción, 1 = 2ª opción, 2 = 3ª opción
    4: { tipo: "trivia",
        msg: `¡Holaaa, pololo! Hoy toca jugar. Veamos cuánto me conoces… según cómo te vaya, te ganas un premio 🎁`,
        preguntas: [
          { q: "¿Cuál es mi fruta favorita?",
            opciones: ["La sandía", "Fresa", "Las uvas"],
             correcta: 2,   // Las uvas
            ok: "¡Correcto! Qué buena memoria 😌",
            mal: "Uy… esto me dolió un poquito 🙈" },
          { q: "¿Cuál es mi comida favorita?",
            opciones: ["Pasta", "Sushi", "Tacos"],
             correcta: 1,   // Sushi
            ok: "¡Bien! Ya sabes por dónde ir ❤️",
            mal: "Mmm, vas a tener que estudiar más 😅" },
          { q: "¿Qué instrumento me interesa aprender?",
            opciones: ["Guitarra", "Ukulele", "Piano"],
             correcta: 2 }, // Piano
          { q: "¿Cuál es mi canción favorita?",
            opciones: ["De Vez en Cuando", "EME", "Oreja"],
             correcta: 1 }, // EME
          { q: "¿Qué es lo que más me gusta de ti?",
            opciones: ["Tu risa", "Tus abrazos", "Tus ojos"],
             correcta: 0,   // Tu risa
            ok: "¡Exacto! Es que tienes risa de pillo, pero en sí es todo 😏",
            mal: "Era la primera, tramposo 😂" },
          { q: "¿Cuál es mi snack favorito del OXXO?",
            opciones: ["Café", "Papas", "Té frío"],
             correcta: 2 }  // Té frío
        ],
        premios: [
          { min: 0, emoji: "🤝", titulo: "Una apuesta perdonada",
            texto: "Perdiste en la trivia, pero soy buena novia: te perdono una apuesta que hayas perdido conmigo." },
          { min: 2, emoji: "🍦", titulo: "Un esquimo",
            texto: "Vale por un esquimo, ¡el que tú elijas!" },
          { min: 3, emoji: "🍨", titulo: "Un helado",
            texto: "Vale por un helado, con el sabor que quieras." },
          { min: 5, emoji: "🥤", titulo: "Una malteada de Plaza San Pedro",
            texto: "Vale por una malteada. ¡Casi perfecto!" },
          { min: 6, emoji: "🏆", titulo: "Un día de todo sí con una malteada de Plaza San Pedro",
            texto: "Un día completo en el que te digo que sí a todo (dentro de lo razonable 😏). ¡Eres un experto en mí!" }
        ] },

    // ---- DÍA 5: memorama de fotos ----
    5: { tipo: "memorama",
        msg: `¡Holaaa, pololo! Hoy toca jugar al memorama de nosotros. Encuentra las parejas y ve descubriendo recuerdos 💖`,
        parejas: [
          { foto: "fotos/mem1.jpeg", texto: "Nuestra primera foto juntos 🥹" },
          { foto: "fotos/mem2.jpeg", texto: "Y si si ? 😂" },
           { foto: "fotos/mem3.jpeg", texto: "Uno de mis días favoritos contigo ❤️" },
           { foto: "fotos/mem4.jpeg", texto: "Y aquí fuimos pololos de verdad 😏" },
           { foto: "fotos/mem5.jpeg", texto: "Esta salida estuvo buenísima 🎉" },
           { foto: "fotos/mem6.jpeg", texto: "Y la última, pero no menos importante 💕" }
         ],
         final: {
           titulo: "¡Las encontraste todas! 💖",
           msg: `Cada foto es un recuerdo que me hace muy feliz, y faltan muchos más por hacer juntos ❤️`
         } },

    // ---- DÍA 6: rompecabezas de una foto ----
    6: { tipo: "rompecabezas",
         foto: "fotos/puzzle6.jpeg",
         tam: 3,   // 3 = rompecabezas de 3x3 (8 piezas). Usa 4 para uno más difícil
         msg: `¡Holaaa, pololo! Hoy toca armar un rompecabezas. Toca las piezas junto al hueco para deslizarlas y descubre qué foto es 🧩`,
         final: {
           titulo: "¡Lo armaste! 💖",
           msg: `te amooo❤️`
         } },

    // ---- DÍA 7: mini escape room ----
    7: { tipo: "escape",
         msg: `¡Holaaa, pololo! Hoy estás encerrado en mi cuarto secreto 🔐 Para salir tienes que abrir 3 candados resolviendo mis acertijos. Y al final, un cofre con tu sorpresa 🎁`,
         acertijos: [
           { q: `Primer candado 🔒\nHay un apodo que solo yo uso para ti. Es de un animal grande, peludo y muy abrazable. ¿Cuál es?`,
             respuesta: ["oso", "el oso", "mi oso"],
             pista: "Mira bien el nombre que aparece en tu regalo 😉",
             ok: "¡Clic! Eso fue fácil 😏",
             mal: "Mmm, no… piensa en algo peludo y abrazable 🐻" },

           { q: `Segundo candado 🔒\n¿En qué día y mes nos hicimos novios? Escríbelo como "8 de mayo".`,
             respuesta: ["8 de mayo", "8/05", "08/05", "8-05", "0805"],
             pista: "Es un día que no debería olvidar un buen novio 😌",
             ok: "¡Bien! Todavía hay esperanza para ti 😂",
             mal: "Uy… esto me dolió un poquito 🙈" },

           { q: `Tercer candado 🔒\nUn lugar, una primera cita y mucho nervio. ¿Dónde fue nuestra primera cita?`,
             respuesta: ["el cafe", "cafe", "cafeteria"],
             pista: "Ahí pedimos algo caliente y hablamos sin parar ☕",
             ok: "¡Último candado abierto! 🎉",
             mal: "Casi… pero no 🙈" }
         ],
         final: {
           titulo: "¡Escapaste! 💖",
           msg: `Eres muy inteligente, pololo. Me encanta que te diviertas con mis juegos y que te esfuerces por completarlos. ¡Eres el mejor! ❤️`
         } },

    // ---- DÍA 8: aniversario de 7 meses (contador + pastel) ----
    8: { tipo: "aniversario",
         desde: "2026-05-08",
         msg: `¡Felices 7 meses, pololo! 🎉 Mira cuánto tiempo llevamos juntos, y después sopla las velas del pastel para descubrir lo que quiero decirte 🎂`,
         hitos: [
           { dias: 100, texto: "Nuestros primeros 100 días 😂" },
           { dias: 200, texto: "200 días y cada vez te quiero más ❤️" },
           { dias: 365, texto: "¡Un año juntos! Nos vemos ahí 🥹" }
         ],
         tituloPastel: "Sopla las velas 🎂",
         velas: [
           "Vela 1: Te amo, pololo ❤️",
           "Vela 2: Deseo con todo mi corazón que esta oportunidad que me dio Dios de estar juntos sea para toda la vida 🥹",
           "Vela 3: Deseo que todo lo que nos queda por vivir sea tan bonito como lo que hemos vivido hasta ahora 💖",
           "Vela 4: Mi deseo es verte cumplir todos tus sueños y poder estar a tu lado para apoyarte en todo lo que hagas 🫶🏼",
           "Vela 5: Deseo que sigamos creciendo juntos y que nuestra relación sea cada vez más bonita y fuerte 💕",
           "Vela 6: Deseo que siempre nos elijamos, ya que amo ser tu novia, amo tus abrazos, tus besos, tus ocurrencias y hasta esas pequeñas cosas que tú no notas, pero que a mí me hacen enamorarme un poquito más de ti ❤️",
           "Vela 7: Y deseo, cada día, mejorar y darte siempre la mejor versión de mí, porque te la mereces 💕"
         ],
         final: {
           chico: "¡Feliz aniversario! 🎉",
           titulo: "¡Pide un deseo! ✨",
           msg: `Contigo el tiempo deja de correr y simplemente sucede. No importa el lugar ni lo que hacemos, solo cómo se siente estar.
Me gusta pasar tiempo contigo porque todo se vuelve más ligero, más simple, más real. Porque contigo puedo hablar de todo o quedarme en silencio sin que nada falte.
Hay algo en tu presencia que le da sentido a lo cotidiano, algo que convierte cualquier momento en un recuerdo que quiero volver a vivir.
Me gusta pasar tiempo contigo no porque el mundo cambie cuando estás, sino porque, cuando estás, el mundo deja de pesar.
Hay personas con las que el tiempo no se gasta: se comparte. ❤️‍🩹 ❤️`
         } },

    // ---- DÍA 9: ahorcado con muñeco de nieve (3 palabras seguidas) ----
    9: { tipo: "ahorcado",
         msg: `¡Holaaa, pololo! Hoy toca ahorcado invernal con nuestro muñeco de nieve ⛄ Vas a jugar las 3 palabras seguidas, una tras otra, sin reiniciar. ¡Cuida que no se derrita! ❄️`,
         palabras: [
           { p: "MALTEADA",
             pista: "Bebida que me recuerda a ti🥤",
             pista2: "Se pide con popote y no se comparte 😏" },
           { p: "POLOLO",
             pista: "Así te digo cuando estoy de buen humor 💕",
             pista2: "Tiene seis letras y dos O" },
           { p: "NAVIDAD",
             pista: "La primera que pasamos juntos 🎄",
             pista2: "Consumismo" }
         ],
         final: {
           titulo: "¡Completaste las 3 palabras! ⛄💖",
           msg: `Pololo si sabes todo ❤️`
         } },

    // ---- DÍA 10: crucigrama de Cars (nivel difícil) ----
    10: { tipo: "crucigrama",
         msg: `¡Holaaa, pololo! Hoy toca crucigrama de Cars, pero en modo difícil 🏎️🔥 Son 16 palabras y las pistas no regalan nada. Toca una pista, escribe la palabra y las letras se irán acomodando en el tablero. Ojo: las palabras se cruzan, así que unas te ayudan con otras. ¡Ka-chow! ⚡`,
         palabras: [
           { p: "RAMON",    f: 0,  c: 2,  d: "h", pista: "Pintor de carrocerías del pueblo, un Impala lowrider casado con la dueña del café", alt: ["RAMONE"] },
           { p: "MACK",     f: 0,  c: 4,  d: "v", pista: "El camión que lleva a Rayo por la carretera, mientras él duerme en el remolque" },
           { p: "RAYO",     f: 0,  c: 8,  d: "v", pista: "Novato estrella con el número 95, patrocinado por una crema para parachoques" },
           { p: "REY",      f: 0,  c: 8,  d: "h", pista: "Apodo del campeón retirado #43, un Plymouth Superbird (El ___)" },
           { p: "SARGENTO", f: 1,  c: 11, d: "v", pista: "Jeep militar que levanta la bandera cada mañana en su tienda de excedentes", alt: ["SARGE"] },
           { p: "FLO",      f: 2,  c: 1,  d: "v", pista: "Dueña del café V8 y esposa de Ramón" },
           { p: "KACHOW",   f: 3,  c: 4,  d: "h", pista: "La frase de Rayo: “¡Ka-…!” (escríbela junta)", alt: ["KACHAU"] },
           { p: "WEATHERS", f: 3,  c: 9,  d: "v", pista: "Apellido del Rey: Strip ___" },
           { p: "DOC",      f: 4,  c: 0,  d: "h", pista: "Apodo del viejo juez del pueblo, un Hudson Hornet de 1951 (abreviatura de doctor)" },
           { p: "CARRERA",  f: 4,  c: 2,  d: "v", pista: "Apellido de Sally: Sally ___" },
           { p: "FERRARI",  f: 5,  c: 6,  d: "v", pista: "La marca italiana de la que Luigi y Guido son fanáticos" },
           { p: "MATE",     f: 5,  c: 8,  d: "h", pista: "La grúa que maneja de reversa y ama voltear tractores" },
           { p: "PORSCHE",  f: 6,  c: 0,  d: "h", pista: "Marca del auto azul de Sally" },
           { p: "PISTON",   f: 6,  c: 0,  d: "v", pista: "La copa más codiciada de las carreras: Copa ___" },
           { p: "RADIADOR", f: 9,  c: 2,  d: "h", pista: "Nombre del pueblo de la Ruta 66: ___ Springs" },
           { p: "GUIDO",    f: 11, c: 4,  d: "h", pista: "Montacargas italiano que cambia las cuatro llantas más rápido que nadie" }
         ],
         final: {
           titulo: "¡Campeón de la Copa Pistón! 🏆",
           msg: `Pololo eres un verdadero fanatico❤️`
         } },

    // ---- DÍA 11: Nuestro Wrapped 2026 (puedes poner "foto" en las láminas que quieras) ----
11: { tipo: "wrapped",
         msg: `¡Holaaa, pololo! Llegó el resumen de tu año 🎧 Toca la pantalla (o los botones) para ir pasando tus estadísticas de 2026. Todos los datos son 100% oficiales… según mi criterio 😏`,
         diapositivas: [
           { color: "vino",
             foto: "fotos/mem3.jpeg", // ← pon aquí su foto o borra esta línea si no quieres foto en esta lámina
             arriba: "Tu año, en resumen",
             dato: "Nuestro Wrapped", unidad: "2026 🎧",
             texto: "Prepárate: hay datos que no te van a gustar 🙈" },

           { color: "rojo",
             foto: "fotos/aves.jpeg",
             arriba: "Tiempo siendo mi pololo",
             dato: "200+", unidad: "días",
             texto: "Y todavía no te cansas de mí. Milagro ❤️" },

           { color: "azul",
             arriba: "Las veces que me pediste mimos",
             dato: "4,832", unidad: "mimos",
             texto: "Y todavía los que faltan." },

           { color: "naranja",
             arriba: "Veces que dijiste “respeta, polola”",
             dato: "213", unidad: "veces",
             texto: "Pololo, yo soy súper respetuosa contigo." },

           { color: "morado",
             foto: "fotos/mem1.jpeg",
             arriba: "Tu canción del año",
             dato: "Nadie Más", unidad: "NSQK 🎶",
             texto: "La primera que te dediqué. Y no será la última." },

           { color: "verde",
             arriba: "Tu sonido favorito (para mí)",
             dato: "10/10", unidad: "tu risa de pillo",
             texto: "La mejor del mundo, y no acepto reclamos 😆" },

           { color: "rosa",
             foto: "fotos/navi.jpeg",
             arriba: "Abrazos entregados",
             dato: "∞", unidad: "y contando",
             texto: "Nunca son suficientes ❤️" },

           { color: "vino",
             arriba: "Tu mayor logro de 2026",
             dato: "Aguantarme", unidad: "😏",
             texto: "Y por eso eres mi persona favorita." },

           { color: "dorado",
             foto: "fotos/bebepololo.jpeg",
             arriba: "Resumen de tu año",
             dato: "Pololo del año", unidad: "🏆",
             texto: "Ganador indiscutible, por unanimidad (de un voto: el mío)." }
         ],
         final: {
           titulo: "¡Gracias por ser mi 2026! 💖",
           msg: `Yo solo espero que nunca pienses que no te amo, porque yo realmente me muero por ser la mujer a la que ames toda tu vida ❤️`
         } },
             // ---- DÍA 12: linterna en la oscuridad ----
    12: { tipo: "linterna",
         msg: `¡Holaaa, pololo! Hoy se fue la luz 🔦 Desliza el dedo por la pantalla para alumbrar y encuentra los 6 secretos que escondí en la oscuridad. Cuando los encuentres todos, se hace la luz ✨`,
         radio: 90,   // tamaño de la luz (60 = más difícil, 90 = más fácil)
         objetos: [
           { x: 18, y: 22, emoji: "💌", texto: "Cada día contigo me gusta un poquito más." },
           { x: 76, y: 18, emoji: "🧸", texto: "Eres mi oso favorito del mundo entero." },
           { x: 47, y: 50, emoji: "🎶", texto: "Todas mis canciones favoritas me recuerdan a ti." },
           { x: 18, y: 78, emoji: "🍇", texto: "Contigo hasta lo más simple se vuelve especial." },
           { x: 80, y: 66, emoji: "📸", texto: "Tengo mil fotos tuyas y todas me gustan." },
           { x: 55, y: 86, emoji: "❤️", texto: "Gracias por quedarte en mi luz y en mi oscuridad." }
         ],
         final: {
           titulo: "¡Se hizo la luz! 💡",
           msg: `TE AMOOOO ❤️`
           // foto: "fotos/linterna12.jpg",   // opcional: quita las // para mostrar una foto al final
         } },
         
             // ---- DÍA 13: carrera de Rayo ----
    13: { tipo: "carrera",
         msg: `¡Holaaa, pololo! Hoy toca carrera 🏎️ Tú eres Rayo y enfrente tienes a Chick Hicks, el tramposo. Cuando salga el "¡YA!", toca el botón rojo lo más rápido que puedas hasta cruzar la meta. ¡Ka-chow! ⚡`,
         toques: 55,         // toques que necesita para llegar a la meta (menos = más fácil)
         tiempoRival: 9,     // segundos que tarda Chick en llegar (más = más fácil)
         premio: { emoji: "🏆", titulo: "¡Campeón de la Copa Pistón!",
                   texto: "Por unas palomitas)" },
         reto:   { emoji: "🎭", titulo: "Reto de consolación",
                   texto: "Hazme tu mejor imitación de Rayo gritando “¡Ka-chow!” y luego pide la revancha 😏" }
       },
       // ---- DÍA 14: juego de 21 con tu baraja ----
    14: { tipo: "veintiuno",
          jugador: "Oso",
          objetivo: 21,
          cartas: { carpeta: "cartas/", ext: "webp", dorso: "cartas/dorso.webp" },
          msg: `¡Holaaa, pololo! Hoy toca 21 con la baraja que diseñé 🃏 Acércate lo más posible a 21 sin pasarte. Pide carta o plántate, ¡a ver si le ganas a la casa! 😏`,
          premio: { emoji: "🏆", titulo: "¡Ganaste en el 21!",
                    texto: "Por un dia completo de mimos" },
          reto:   { emoji: "🎭", titulo: "Reto de la casa",
                    texto: "Un beso de un minuto completo" }
        },

    // ---- DÍA 15: colorear por números ----
    15: { tipo: "colorear",
          foto: "fotos/lego15.png",   // PNG con fondo transparente
          cols: 56,                   // cuadrícula de mayor detalle; las filas siguen la proporción
          paleta: [
            "#1B1B1B", // 1 cabello negro
            "#E3B58C", // 2 piel
            "#F4F1EC", // 3 blanco
            "#E6DCCB", // 4 crema
            "#2B3A67", // 5 azul marino
            "#5B78B5", // 6 azul claro
            "#C2A878", // 7 caqui
            "#A8895A", // 8 caqui oscuro
            "#2A2F45", // 9 negro azulado
            "#9A9A9A"  // 10 gris
          ],
          mensajesColor: [],          // opcional: un mensaje corto por color completado
          msg: `¡Holaaa, pololo! Hoy toca colorear 🎨 Elige un color, toca las piezas con ese número y ve armando a los muñequitos 🧱💖`,
          final: { titulo: "¡Somos nosotros! 💖", msg: `Te amooo ❤️` } },


    // ---- DÍA 16: encuentra las diferencias ----
    16: { tipo: "diferencias",
          fotoA: "fotos/dia1.jpg",
          fotoB: "fotos/dif16b.jpg",
          msg: `¡Holaaa, pololo! Hoy toca encontrar las 10 diferencias entre estas dos imágenes 🔍 Tócalas en la imagen de abajo. ¡Ojo con los intentos! 👀`,
          vidas: 5,
          editor: false,
          diferencias: [
            { x: 23.0, y: 32.0, r: 8, nota: "Gorro rojo → verde" },
            { x: 42.8, y: 71.0, r: 6, nota: "Moño verde → amarillo" },
            { x: 23.0, y: 53.0, r: 7, nota: "Bufanda cambia de colores" },
            { x: 84.5, y: 59.0, r: 6, nota: "95 → 99" },
            { x: 42.0, y: 48.0, r: 5, nota: "Sin REC" },
            { x: 62.0, y: 41.0, r: 4.5, nota: "Sin cascabel" },
            { x: 77.0, y: 11.0, r: 4.5, nota: "Foco azul → rosa" },
            { x: 88.5, y: 40.0, r: 4, nota: "Falta una estrella" },
            { x: 64.0, y: 74.0, r: 4, nota: "Falta un copo de nieve" },
            { x: 77.0, y: 62.0, r: 4, nota: "Punto de rueda azul → rojo" }
          ],
          premio: { emoji: "🏆", titulo: "¡Ojo de águila!", texto: "Pololo te amoooo, eres muy listo ❤️" },
          reto: { emoji: "🎭", titulo: "Reto de consolación", texto: "Imita a Rayo gritando ¡Ka-chow! y pide la revancha 😏" }
        },

    // ---- DÍA 17: polaroids para revelar y pegar en el corcho ----
    17: { tipo: "polaroids",
          msg: `¡Holaaa, pololo! Hoy te dejé una cámara instantánea 📸 Cada foto sale en blanco: agita el celular (o frota la pantalla) para revelarla y descubrir lo que escribí. Al final, pégalas en tu corcho 📌`,
          agitaciones: 6,
          tituloCorcho: "Nuestros recuerdos",
          polaroids: [
            { foto: "fotos/pol17_1.jpeg", frase: "Me eres mi persona Favorita", fecha: "4 de Marzo 2023" },
            { foto: "fotos/pol17_2.jpeg", frase: "Dia de museo", fecha: "27 de Julio de 2024" },
            { foto: "fotos/pol17_3.jpeg", frase: "Los más pololos💖", fecha: "10 de Julio de 2026 " },
            { foto: "fotos/pol17_4.jpeg", frase: "La mejor pedida del mundo", fecha: "23 de Julio de 2026" },
            { foto: "fotos/pol17_5.jpeg", frase: "TE AMOOOO💖", fecha: "1 de Octubre" }
          ],
          final: { titulo: "¡Nuestro corcho de recuerdos! 💖",
                   msg: `Mira todo lo que hemos guardado y lo que nos falta por vivir ❤️` } },

    // ---- DÍA 18: Jenga de mensajes ----
    18: { tipo: "jenga3d",
          msg: `¡Holaaa, pololo! Hoy toca Jenga de mensajes 🧱 Saca 6 bloques sin que se caiga la torre. Hazlo con calma; si cae, la armamos de nuevo 😏`,
          pisos: 12,
          objetivo: 6,
          tolerancia: 0.55,
          calmaTension: 0.35,
          arrastreTension: 0.6,
          ayudaTrasCaidas: 0,
          modoPrueba: false,
          tiempoSeguro: 1.4,
          friccion: 0.45,
          imperfeccion: 0.02,
          velocidadMaxArrastre: 3.0,
          masaBloque: 1,
          margenSeguridad: 0.08,
          umbralAlerta: 78,
          mensajes: [
            { tipo: "mensaje", texto: "Me encanta que siempre haces que cualquier día se sienta especial ❤️" },
            { tipo: "reto", texto: "Dame mimos por una hora completa😎" },
            { tipo: "vale", texto: "Vale por elegir la película de nuestra próxima cita 🎬" },
            { tipo: "mensaje", texto: "Mi lugar favorito siempre termina siendo a tu lado 🫶" },
            { tipo: "reto", texto: "Dime tres cosas que te gustaría hacer conmigo este año ✨" },
            { tipo: "vale", texto: "Vale por un abrazo largo, sin límite de tiempo 🤗" },
            { tipo: "mensaje", texto: "Gracias por hacerme reír incluso cuando no lo espero 😂" },
            { tipo: "reto", texto: "Te reto a que te quedes quieto por un minuto y que yo pueda hacer lo que quiera " },
            { tipo: "vale", texto: "Vale por escoger nuestra proxima actividad " },
            { tipo: "mensaje", texto: "Me gusta todo lo que somos y todo lo que seguimos construyendo 💖" },
            { tipo: "reto", texto: "Cuéntame cuál recuerdo nuestro repetirías por un día 🥹" },
            { tipo: "vale", texto: "Un beso " },
            { tipo: "mensaje", texto: "Contigo hasta hacer nada se siente como un buen plan ☁️" },
            { tipo: "reto", texto: "A que me enseñes una foto de pololo de secundaria 🎥" },
            { tipo: "vale", texto: "Vale por escoger la música del próxima salida 🎶" },
            { tipo: "mensaje", texto: "Eres mi persona favorita para compartir mis pequeñas cosas 💌" },
            { tipo: "reto", texto: "Haz una mini declaración de amor en menos de diez segundos ⏱️" },
            { tipo: "vale", texto: "Vale para que polola te respete un dia completo" }
          ],
          final: { titulo: "¡Torre en pie! 🧱💖",
                   msg: `Sacaste los 6 bloques sin que se cayera. Esos mensajes, retos y vales son tuyos ❤️` } },


    // ---- DÍA 19: consola secreta ----
    19: { tipo: "consola",
          usuario: "oso", host: "navidad",
          msg: "¡Holaaa, pololo! Hoy encontraste una computadora secreta 💻 Explora sus carpetas y encuentra la contraseña para abrir mi carta 💖",
          contrasena: "oso8mayo", pistas: 2,
          modoHacker: true, traducciones: true, guiaPasoAPaso: true,
          secretosTotal: 7,
          chuleta: [
            { cmd: "help", txt: "Ver la ayuda" },
            { cmd: "ls", txt: "Ver archivos y carpetas" },
            { cmd: "ls -a", txt: "Ver también lo escondido" },
            { cmd: "cd secretos", txt: "Entrar a secretos" },
            { cmd: "cd ..", txt: "Volver a la carpeta anterior" },
            { cmd: "pwd", txt: "Ver dónde estás" },
            { cmd: "cat README.txt", txt: "Leer la bienvenida" },
            { cmd: "scan", txt: "Buscar cosas escondidas" },
            { cmd: "status", txt: "Ver tu progreso" },
            { cmd: "unlock", txt: "Abrir la carta con contraseña" }
          ],
          archivos: {
            "README.txt": "Bienvenido, Oso.\nEsta computadora no guarda archivos: guarda pedacitos de lo mucho que te quiero.\nEscribe 'help' para empezar.\nMi carta final tiene candado 🔒. La contraseña está escondida en las carpetas.",
            recuerdos: {
              "primera_cita.txt": "El café, los nervios y yo sin saber qué decir. Y aun así, supe que quería quedarme a conocerte.",
              "risa.log": "Archivo dañado por exceso de ternura: tu risa de pillo. No se puede reproducir sin que me enamore otra vez 🥹",
              "fotos.zip": "ERROR: archivo demasiado bonito para descomprimirse 💘"
            },
            secretos: {
              "pista1.txt": "La contraseña empieza con el apodo que solo yo uso para ti ",
              "pista2.txt": "Sigue con la fecha en la que me dijiste que sí: todo pegado, sin espacios.",
              "diario.txt": "Querido Oso: no sé cómo explicar lo feliz que me haces. Contigo todo se siente como en casa.",
              ".oculto.txt": { oculto: true, texto: "Si encontraste este archivo es porque me buscas hasta en lo escondido. Pues aquí estoy, Oso: soy tuya y lo seguiré siendo." }
            }
          },
          comandosSecretos: [
            { cmd: "sudo te-amo", facil: "te amo", respuesta: ["[sudo] contraseña para oso: ********", "Acceso concedido ❤️", "Te amo, Oso. Hoy, mañana y todos los días."], secreto: true },
            { cmd: "sudo rm -rf tristeza", facil: "tristeza", respuesta: ["Eliminando tristeza... 100%", "Listo. En esta computadora solo caben abrazos y cosas bonitas 🌈"], secreto: true },
            { cmd: "ping tati", facil: "tati", respuesta: ["PING tati: 56 bytes", "respuesta de tati: tiempo=0ms (siempre estoy cerca de ti)", "0% paquetes perdidos, 100% amor"], secreto: true },
            { cmd: "hack", facil: "corazon", respuesta: ["Hackeando el corazón de Oso...", "[████████████] 100%", "Error: ya estaba conquistado desde hace mucho tiempo 💖"], secreto: true },
            { cmd: "uvas", facil: "uvas", respuesta: ["🍇 Pequeñas, dulces y mis favoritas...", "Aunque tú eres lo más dulce que tengo."], secreto: true },
            { cmd: "sushi", facil: "sushi", respuesta: ["🍣 Contigo hasta lo más sencillo se vuelve especial.", "Gracias por hacer que todo sepa mejor."], secreto: true }
          ],
          pistasSecretos: [
            { archivo: "README.txt", palabra: "te amo", pista: "💖 ¿Quieres decirme algo bonito? Escribe «te amo»." },
            { archivo: "recuerdos/primera_cita.txt", palabra: "tristeza", pista: "🌈 Aquí no queremos días tristes. Escribe «tristeza»." },
            { archivo: "recuerdos/risa.log", palabra: "tati", pista: "💌 ¿Quieres saber si estoy cerca? Escribe «tati»." },
            { archivo: "recuerdos/fotos.zip", palabra: "corazon", pista: "💘 Hay otro archivo especial. Escribe «corazon»." },
            { archivo: "secretos/diario.txt", palabra: "uvas", pista: "🍇 Hay una sorpresa dulce. Escribe «uvas»." },
            { archivo: "secretos/pista2.txt", palabra: "sushi", pista: "🍣 Otra sorpresa te espera. Escribe «sushi»." }
          ],
          mensajesContrasenaIncorrecta: [
            "ACCESO DENEGADO 🚫 ...pero tú siempre tienes acceso a mi corazón.",
            "Contraseña incorrecta 🙈 Tranquilo, tengo todo el tiempo del mundo para ti.",
            "No es esa, pero me encanta verte intentarlo 💕",
            "Casi, pololo. Mira otra vez las dos pistas: están en la carpeta secretos.",
            "Error 404: contraseña no encontrada. Amor: encontrado al 100%.",
            "Sigue intentando, Oso. Yo aquí te espero con todo el cariño."
          ],
          carta: { titulo: "Carta desbloqueada 💌",
                   msg: `Oso:

Si llegaste hasta aquí es porque te tomaste el tiempo de buscar cada pista, y eso dice mucho de ti: eres paciente, curioso y tienes un corazón enorme.

No sé en qué momento pasó, pero un día te volviste mi persona favorita. Me encanta tu risa, tus abrazos, tus ocurrencias y esa manera tuya de hacer que todo se sienta tranquilo. Contigo aprendí que el amor puede ser divertido, tierno y seguro al mismo tiempo.

Esta es nuestra primera Navidad juntos y me hace muy feliz compartirla contigo. Ojalá vengan muchas más, y que en todas sigamos eligiéndonos.

Te amo mucho, pololo ❤️
Tati` },
          final: { titulo: "¡Hackeaste mi corazón! 💖", msg: "Y no pienso arreglarlo nunca ❤️" } },
    // ---- DÍA 20: billar de corazones ----
    20: { tipo: "billar",
          msg: "¡Holaaa, pololo! Hoy toca billar de corazones 🎱 Arrastra hacia atrás para apuntar, suelta para tirar y mete los 6 corazones en las troneras. Ojo: el corazón dorado va al final 💛",
          corazones: [
            { color: "#e63946", frase: "Me encanta cómo me abrazas." },
            { color: "#ff6fa5", frase: "Contigo aprendí que el amor también puede ser divertido." },
            { color: "#c77dff", frase: "Tu risa es mi sonido favorito." },
            { color: "#ff9f68", frase: "Gracias por hacerme sentir en casa." },
            { color: "#7a1230", frase: "Me haces querer ser mejor cada día." },
            { color: "#f4c542", dorado: true, frase: "Eres mi persona favorita, hoy y siempre." }
          ],
          mensajeDorado: "Ese corazón es el más importante: guárdalo para el final 💛",
          mensajeBlanca: ["¡Se fue la bola blanca! 🙈 Te la regreso", "Uy, esa tronera tenía hambre de bolas blancas 😂"],
          guia: "corta", radioTroneras: 1.45, friccion: 1.0, ayudaTrasTiros: 16, modoPrueba: false,
          carta: { titulo: "Carta desbloqueada 💌",
                   msg: `Oso:

Cada corazón que metiste es una razón por la que te quiero, pero tengo muchísimas más y no cabrían en una mesa de billar.

Gracias por tu paciencia, por tu risa, por tus abrazos y por hacer que me sienta tan querida. Contigo todo es más bonito y más sencillo.

Esta Navidad solo quiero que sepas que eres lo mejor que me ha pasado este año.

Te amo mucho, pololo ❤️
Tati` },
          final: { titulo: "¡Todos los corazones son tuyos! 💖", msg: "Y el mío también, desde hace mucho ❤️" } },

    // ---- DÍA 21: osito de cariño ----
    21: { tipo: "osito", nombre: "Osito",
          msg: "Hoy te presento a un osito muy elegante que necesita muchísimo cariño 🧸 Dale abrazos, aliméntalo con corazones, arrópalo y hazle cosquillas hasta llenar todas sus barras de cariño. Cuando estén llenas, tiene algo para ti 💌",
          imagenes: {
            base: "fotos/oso21/base.png", feliz: "fotos/oso21/feliz.png", enojado: "fotos/oso21/enojado.png",
            impaciente: "fotos/oso21/impaciente.png", dormido: "fotos/oso21/dormido.png", comiendo: "fotos/oso21/comiendo.png",
            riendo: "fotos/oso21/riendo.png", abrazo: "fotos/oso21/abrazo.png", carta: "fotos/oso21/carta.png",
            enamorado: "fotos/oso21/enamorado.png", sorprendido: "fotos/oso21/sorprendido.png", triste: "fotos/oso21/triste.png"
          },
          metas: { abrazos: 8, comida: 6, sueno: 6, risas: 12 },
          frases: {
            abrazos: "No puedo creer que pase 5 años sin tus abrazos porque no me imagino sin ellos 🤗",
            comida: "Me encanta probar nuevas cosas contigo 💗",
            sueno: "Ya no quiero verte en mis sueños, quiero que estes junto a mi 🌙",
            risas: "Me encanta tu risa de pillo 😄"
          },
          dialogos: {
            base: ["¿Me das un poquito de cariño? 🥺", "Estoy listo para que me consientas 💕"],
            sorprendido: ["¡Oh! ¿Eres tú? Te estaba esperando 😲💕"],
            feliz: ["¡Qué feliz me haces! 💕", "Contigo todo es bonito 🌸"],
            enamorado: ["Creo que me estoy enamorando más 😍", "Mi corazón hizo ¡pum! 💗"],
            abrazo: ["Un abrazo más, por favor 🤗"],
            comiendo: ["Ñam ñam… los corazones saben a cariño 💗"],
            riendo: ["¡Jajaja! ¡Cosquillas no! 😂", "Me duele la pancita de tanta risa 😆"],
            dormido: ["Zzz… contigo hasta los sueños son bonitos 🌙"],
            impaciente: ["¿Ya vas a venir? ⌚ Te estoy esperando…", "Mi reloj dice que ya es hora de mimos 🕰️"],
            triste: ["¿Te olvidaste de mí? 🥺", "Me siento solito sin ti…"],
            enojado: ["¡Hmph! Estoy enojado porque me tienes olvidado 😤💗", "No estoy enojado de verdad… solo te extraño 🥺"]
          },
          tiempos: { impaciente: 15, triste: 30, enojado: 45 },
          carta: { titulo: "Una carta para ti 💌",
                   msg: `Oso:

Cuidar a este osito me recordó lo bonito que es cuidarte a ti. Quise que fuera elegante, pero con un corazón enorme, como tú.

Gracias por dejarte querer, por tus abrazos, por tu risa y por hacerme sentir tan especial. Eres todo que me hace feliz .

Eres mi oso favorito del mundo entero, y ojalá siempre podamos cuidarnos así.

Te amo mucho, pololo ❤️
Tati` },
          final: { titulo: "¡Barras de cariño al 100%! 💖", msg: "Ahora sabes lo que se siente: así de lleno está mi corazón contigo ❤️" },
          modoPrueba: false },

    // ---- DÍA 22: tragamonedas del amor ----
    22: { tipo: "tragamonedas", titulo: "Tragamonedas del amor",
          msg: `OSOOO hermoso, Hoy encontraste una máquina muy especial 🎰 Tienes 7 jaladas de amor: jala la palanca y descubre qué te dice cada combinación. Aquí siempre se gana mi amor hermnoso💕`,
          tiros: 7, modoSuerte: "garantizada",
          plan: { 3: "triple", 5: "triple", 7: "jackpot" },
          simbolos: [
            { emoji: "😘", nombre: "Beso", peso: 3, triple: "¡Triple beso! 😘😘😘 Tienes besos para toda la vida.", doble: "Dos besos 😘😘 y el tercero va en camino." },
            { emoji: "🤗", nombre: "Abrazo", peso: 3, triple: "¡Triple abrazo! 🤗🤗🤗 Tus abrazos son mi lugar favorito.", doble: "Dos abrazos 🤗🤗 y uno más cuando nos veamos." },
            { emoji: "💗", nombre: "Corazón", peso: 3, triple: "¡Tres corazones! 💗💗💗 El mío ya es tuyo.", doble: "Dos corazones 💗💗 y el tercero es el tuyo." },
            { emoji: "🧸", nombre: "Oso", peso: 2, triple: "¡Tres ositos! 🧸🧸🧸 Eres mi oso favorito del mundo entero.", doble: "Dos ositos 🧸🧸 buscando al tercero: ¡tú!" },
            { emoji: "🎄", nombre: "Navidad", peso: 2, triple: "¡Navidad triple! 🎄🎄🎄 Esta Navidad contigo es la mejor.", doble: "Dos arbolitos 🎄🎄 llenos de luces y de ganas de estar contigo." },
            { emoji: "⭐", nombre: "Estrella", peso: 2, triple: "¡Tres estrellas! ⭐⭐⭐ Eres la más brillante de mi cielo.", doble: "Dos estrellas ⭐⭐ pidiendo un deseo contigo." }
          ],
          jackpot: { emoji: "💌", nombre: "Carta", mensaje: "¡¡JACKPOT DE AMOR!! 💌💌💌 Te llegó una carta para ti." },
          sinCombo: [
            "No salió combo, pero tú siempre ganas mi corazón 💕",
            "Casi… pero igual te quiero muchísimo 🥰",
            "Esta vez no hubo combo pero te adoro",
            "Cada jalada contigo es un buen momento ✨",
            "No coincidió nada, pero yo sí coincido contigo en todo 💞",
            "Sigue intentando, que el amor llega 💗"
          ],
          carta: { titulo: "Carta desbloqueada 💌",
                   msg: `Oso:

La verdad es que la mejor suerte que he tenido fue encontrarte. Y no necesité jalar ninguna palanca para eso.

Gracias por cada abrazo, cada beso, cada risa y cada momento que hacen que mis días sean más bonitos. Contigo todo se siente más ligero y más mío.

Esta Navidad solo quiero que sepas que te quiero muchísimo, y que te voy a seguir eligiendo siempre.

Te amo, pololo ❤️
Tati` },
          final: { titulo: "¡Jackpot de amor! 💖", msg: "El premio eres tú, y no lo cambio por nada ❤️" },
          modoPrueba: false },

    // ---- DÍA 23: teatro de marionetas ----
    23: { tipo: "teatro", titulo: "Oso y Tati: una historia de amor",
          msg: `🎭 Llegamos a la puerta 23. Hoy te preparé una función de teatro con un osito elegante, una ratoncita muy dulce… y nosotros. Abre el telón y ayúdame a contar nuestra historia 💖`,
          escala: { oso: 1, raton: .8, lego: 1.15 },
          actos: [
            { titulo: "Acto 1 · Una tarde en el café", escenario: "cafe", lineas: [
              { personaje: "narrador", texto: "Había una vez una ratoncita muy dulce que atendía un cafecito en el pueblo ☕" },
              { entra: "raton", pose: "delantal", nombre: "Tati", texto: "Hoy el café huele más rico que nunca… algo bonito va a pasar." },
              { entra: "oso", pose: "sorprendido", personaje: "narrador", texto: "Y esa tarde entró un oso muy elegante, con sombrero de copa y el corazón hecho nudo." },
              { personaje: "raton", nombre: "Tati", pose: "saludando", texto: "¡Bienvenido! ¿Qué te puedo servir?" },
              { eleccion: { personaje: "oso", nombre: "Oso", pregunta: "¿Qué le responde Oso?", opciones: [
                { texto: "Vine por algo calientito… y creo que también por ti.", pose: "enamorado", respuesta: { personaje: "raton", nombre: "Tati", pose: "feliz", texto: "¡Jiji! Qué directo… me gusta 💕" } },
                { texto: "Hola… es que me dio nervio y no sabía cómo empezar.", pose: "triste", respuesta: { personaje: "raton", nombre: "Tati", pose: "saludando", texto: "Tranquilo, a mí también me dan nervios. Me alegra que vinieras." } },
                { texto: "Vine a conocerte: dicen que aquí está la mejor sonrisa del pueblo.", pose: "feliz", respuesta: { personaje: "raton", nombre: "Tati", pose: "feliz", texto: "¡Ay, me vas a hacer sonrojar! 😊" } }
              ] } },
              { personaje: "narrador", texto: "Entre nervios y risas, la tarde se fue volando." },
              { eleccion: { personaje: "oso", nombre: "Oso", pregunta: "¿Qué le dice Oso antes de irse?", opciones: [
                { texto: "¿Puedo quedarme un ratito más? Contigo se me pasa el tiempo volando.", pose: "enamorado", respuesta: { personaje: "raton", nombre: "Tati", pose: "estandar", texto: "Siempre hay un lugar para ti en esta mesa." } },
                { texto: "Prometo no hacer ruido… bueno, quizá me ría muchísimo.", pose: "riendo", respuesta: { personaje: "raton", nombre: "Tati", pose: "feliz", texto: "¡Pues ríete! Tu risa me encanta 😄" } },
                { texto: "Me quedaría toda la tarde, si tú me dejas.", pose: "base", respuesta: { personaje: "raton", nombre: "Tati", pose: "flores", texto: "Entonces quédate… yo no tengo prisa." } }
              ] } },
              { personaje: "narrador", texto: "Y sin darse cuenta, aquel café se volvió su lugar favorito 💞" }
            ] },
            { titulo: "Acto 2 · El 8 de mayo", escenario: "jardin", lineas: [
              { personaje: "narrador", texto: "Pasaron los días y llegó un 8 de mayo. El oso juntó todo su valor y un ramo de flores 🌸" },
              { entra: "oso", pose: "feliz", nombre: "Oso", texto: "Tati… tengo algo que decirte." },
              { entra: "raton", pose: "estandar", nombre: "Tati", texto: "Dime, que me estás poniendo nerviosa." },
              { eleccion: { personaje: "oso", nombre: "Oso", pregunta: "¿Qué le dice Oso?", opciones: [
                { texto: "Contigo todo es más bonito. ¿Quieres ser mi novia?", pose: "enamorado", respuesta: { personaje: "raton", nombre: "Tati", pose: "flores", texto: "¡Sí! Me haces muy feliz 💖" } },
                { texto: "No sé hacer discursos, pero sé que quiero estar contigo. ¿Quieres ser mi novia?", pose: "feliz", respuesta: { personaje: "raton", nombre: "Tati", pose: "feliz", texto: "¡Sí, sí, mil veces sí! 💕" } },
                { texto: "Estas flores son pequeñas comparadas con lo que siento por ti. ¿Quieres ser mi novia?", pose: "abrazo", respuesta: { personaje: "raton", nombre: "Tati", pose: "flores", texto: "Son perfectas… y mi respuesta es sí 🌷" } }
              ] } },
              { personaje: "narrador", texto: "Y ese día, dos corazones decidieron caminar juntos." },
              { personaje: "raton", nombre: "Tati", pose: "feliz", texto: "¡Soy la ratoncita más feliz del mundo!" },
              { personaje: "oso", nombre: "Oso", pose: "enamorado", texto: "Y yo el oso más feliz del universo." }
            ] },
            { titulo: "Acto 3 · Nuestra primera Navidad", escenario: "sala", lineas: [
              { personaje: "narrador", texto: "Y así, entre cafés, abrazos y risas, llegó la primera Navidad… 🎄" },
              { personaje: "narrador", texto: "Entonces la ratoncita y el oso dieron un paso atrás, porque esta parte de la historia la cuentan ellos…", entra: "lego", salenALosCostados: ["oso","raton"] },
              { personaje: "lego", nombre: "Oso", texto: "Tati, gracias por hacer de este año el más bonito." },
              { personaje: "lego", nombre: "Tati", texto: "Gracias a ti, Oso. Contigo todo se siente como en casa." },
              { eleccion: { personaje: "lego", nombre: "Oso", pregunta: "¿Qué le promete Oso?", opciones: [
                { texto: "Te prometo abrazarte todos los días.", respuesta: { personaje: "lego", nombre: "Tati", texto: "Y yo prometo quererte hoy, mañana y siempre ❤️" } },
                { texto: "Te prometo reírme contigo de todo.", respuesta: { personaje: "lego", nombre: "Tati", texto: "Y yo te prometo muchas risas… y todos mis abrazos 🤗" } },
                { texto: "Te prometo elegirte siempre.", respuesta: { personaje: "lego", nombre: "Tati", texto: "Y yo a ti, Oso. Siempre. 💞" } }
              ] } },
              { personaje: "narrador", texto: "Y colorín colorado, esta historia… apenas ha comenzado 💖" }
            ] }
          ],
          carta: { titulo: "La última cartita 💌", msg: `Oso:

Llegamos a la cartita número 23… y creo que todavía me queda una sorpresa para mañana, que es Nochebuena 😏. Fueron 23 puertas, 23 mensajes y un solo motivo: decirte cuánto te quiero.

Quise contarte nuestra historia como una obra de teatro porque para mí es de las más bonitas que he vivido, y lo mejor es que todavía le faltan muchísimos actos.

Gracias por tu paciencia, por jugar cada uno de mis juegos, por tu risa, tus abrazos y por ser tú.

Te amo muchísimo, pololo. Feliz Navidad ❤️
Tati` },
          final: { titulo: "¡Fin de la función! 👏💖", msg: "Gracias por abrir las 23 puertas. Mañana te espera una más 🎄 Te amo ❤️" },
          modoPrueba: false },

    // ---- DÍA 24: catana de Nochebuena ----
    24: { tipo: "katana", titulo: "La catana de Nochebuena",
          msg: `¡Feliz Nochebuena, pololo! 🎄 Dije que serían 23 cartitas… pero no me pude resistir a una más. Toma tu catana y corta todas las micheladas, azulitos y cervezas que puedas ⚔️🍹 Cuidado con el carbón: no lo cortes 😏`,
          meta: 40, vidas: 3,
          hitos: [
            { en: 10, frase: "Cada vez que sonríes, mi día se vuelve más bonito 💖" },
            { en: 20, frase: "Contigo aprendí que el amor también puede ser divertido 😄" },
            { en: 30, frase: "Eres mi persona favorita en esta y en todas las Navidades 🎄" }
          ],
          combos: ["¡Combo! Un brindis por ti 🥂", "¡Combo doble! Un beso de Tati 😘", "¡Qué reflejos, mi Oso! 💕", "¡Eres mi ninja favorito! ⚔️💖", "¡Mi samurái del amor! ❤️", "¡Salud por nosotros! 🍻"],
          corazonesDorados: ["Eres lo mejor que me pasó este año 💛", "Mi corazón siempre te encuentra 💛", "Gracias por quedarte en mi vida 💛"],
          bebidas: [
            { id: "michelada", imagen: "fotos/katana24/listo/michelada.png", alto: 0.30, color: "#b3321f", efecto: "limon", peso: 3 },
            { id: "azulito", imagen: "fotos/katana24/listo/azulito.png", alto: 0.34, color: "#2aa8e0", efecto: "hielo", peso: 3 },
            { id: "cerveza", imagen: "fotos/katana24/listo/cerveza.png", alto: 0.38, color: "#e0a21b", efecto: "espuma", peso: 3 }
          ],
          dificultad: { carbonInicial: 0.08, carbonFinal: 0.16, bebidasPorOleadaInicial: 1, bebidasPorOleadaFinal: 4 },
          catana: { imagen: "fotos/katana24/listo/katana.png", largo: 140 },
          slowmo: true,
          carta: { titulo: "La cartita extra 💌", msg: `Oso:

Prometí 23 cartitas, pero la Nochebuena merecía una más.

Hoy es 24 de diciembre y quería terminar este calendario con una sonrisa tuya (y con muchas bebidas rebanadas 😏).

Gracias por cada abrazo, cada risa y cada vez que me haces sentir en casa. Este año tuve la suerte de pasar mi primera Navidad contigo y no podría haber pedido nada mejor.

Feliz Nochebuena, pololo. Te amo con todo mi corazón.
Tati` },
          regalo: null,
          final: { titulo: "¡Feliz Nochebuena! 🎄💖", msg: "Eres lo mejor de esta Navidad ❤️" },
          modoPrueba: false, debug: false, calidad: "auto", holguraCorte: 1.2 },
  }
};
