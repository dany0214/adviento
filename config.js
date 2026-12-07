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

         // Canción del casete grande (distinta a las otras tres)
         principal: { titulo: "Hasta Ese Dia", artista: "Lasso",
                      audio: "musica/lasso.mp3",
                      link: "https://music.apple.com/mx/song/hasta-ese-d%C3%ADa/1531023295" },

         subtitulo: "Y estas tres también son para ti 🎶",

         // Los tres mini casetes, cada uno con su foto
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
    4: { tipo: "trivia",
         msg: `¡Holaaa, pololo! Hoy toca jugar. Veamos cuánto me conoces… según cómo te vaya, te ganas un premio 🎁`,
         preguntas: [
           { q: "¿Cual es mi fruta favorita?",
             opciones: ["La sandia", "Fresa", "Las uvas"],
             correcta: 2,
             ok: "¡Correcto! Qué buena memoria 😌",
             mal: "Uy… esto me dolió un poquito 🙈" },
           { q: "¿Cuál es mi comida favorita?",
             opciones: ["Pasta", "Sushi", "Tacos"],
             correcta: 0,
             ok: "¡Bien! Ya sabes por dónde ir ❤️",
             mal: "Mmm, vas a tener que estudiar más 😅" },
           { q: "¿Qué instrumento me interesa aprender?",
             opciones: ["Guitarra", "Ukulele", "Piano"],
             correcta: 1},
           { q: "¿Cuál es mi canción favorita?",
             opciones: ["De Vez en Cuando", "EME", "Oreja"],
             correcta: 0 },
           { q: "¿Qué es lo que más me gusta de ti?",
             opciones: ["Tu risa", "Tus abrazos", "Tus ojos"],
             correcta: 0,
             ok: "¡Exacto! Es que tienes risa de pillo pero en si es todo😏",
             mal: "Era la primera, tramposo 😂" },
           { q: "¿Cuál es mi snack favorito del oxxo ?",
             opciones: ["Cafe", "Papas ", "te frío"],
             correcta: 2 }
         ],
         // Se gana el premio más alto cuyo "min" (aciertos) alcances.
         premios: [
           { min: 0, emoji: "🤝", titulo: "Una apuesta perdonada",
             texto: "Perdiste en la trivia, pero soy buena novia: te perdono una apuesta que hayas perdido conmigo." },
           { min: 2, emoji: "🍦", titulo: "Un esquimo",
             texto: "Vale por un esquimo, ¡el que tú elijas!" },
           { min: 3, emoji: "🍨", titulo: "Un helado",
             texto: "Vale por un helado, con el sabor que quieras." },
           { min: 5, emoji: "🥤", titulo: "Una malteada de plaza san pedro",
             texto: "Vale por una malteada. ¡Casi perfecto!" },
           { min: 6, emoji: "🏆", titulo: "Un día de todo sí con una mateada de plaza san pedro",
             texto: "Un día completo en el que te digo que sí a todo (dentro de lo razonable 😏). ¡Eres un experto en mí!" }
         ] },


        // ---- DÍA 5: memorama de fotos ----
    5: { tipo: "memorama",
         msg: `¡Holaaa, pololo! Hoy toca jugar al memorama de nosotros. Encuentra las parejas y ve descubriendo recuerdos 💖`,
         parejas: [
           { foto: "fotos/mem1.jpeg", texto: "Nuestra primera foto juntos 🥹" },
           { foto: "fotos/mem2.jpeg", texto: "¿Y si sí? ⚽" },
           { foto: "fotos/mem3.jpeg", texto: "Uno de mis días favoritos contigo ❤️" },
           { foto: "fotos/mem4.jpeg", texto: "El mejor campista 🏕️ " },
           { foto: "fotos/mem5.jpeg", texto: "Con nuestro mejor amigo pepe perico" },
           { foto: "fotos/mem6.jpeg", texto: "El dia que tuvimos más creca de conctato fisico  💕" }
         ],
         final: {
           titulo: "¡Las encontraste todas! 💖",
           msg: ` Cada foto es un recuerdo que me hace muy feliz, y faltan muchos más por hacer juntos ❤️`
         } },
            // ---- DÍA 6: rompecabezas de una foto ----
    6: { tipo: "rompecabezas",
         foto: "fotos/puzzle6.jpeg",
         tam: 3,   // 3 = rompecabezas de 3x3 (8 piezas). Puedes usar 4 para uno más difícil (4x4)
         msg: `¡Holaaa, pololo! Hoy toca armar un rompecabezas. Toca las piezas junto al hueco para deslizarlas y descubre qué foto es 🧩`,
         final: {
           titulo: "¡Lo armaste! 💖",
           msg: `Los más novios ❤️`
         } },

          // ---- DÍA 7: mini escape room ----
    7: { tipo: "escape",
        msg: `¡Holaaa, pololo! Hoy estás encerrado en mi cuarto secreto 🔐 Para salir tienes que abrir 3 candados resolviendo mis acertijos.`,
        acertijos: [
          { q: `Primer candado 🔒\n¿Qué es lo que más me gustaría que hicieras por mí un viernes por la tarde?`,
             respuesta: ["Respirar por mí", "respirar por mi", "respira por mí", "respira por mi", "respirar"],   // ← CAMBIA por la respuesta real
            pista: "Es algo que siempre creo necesitar sin importar la situación o la decisión 😉",
            ok: "¡Clic! Eso fue fácil 😏",
            mal: "Mmm, no respiraste por mí en el acertijo 🐻" },

          { q: `Candado 🔒\nTenías tantos apodos unos más nuevos, otros más viejos, pero ¿cuál es el más nuestro?`,
            respuesta: ["Pobre pendejo", "pobre pendejo", "pendejo", "pobre"],   // ← CAMBIA por la respuesta real
            pista: "Es un clásico, pero actualmente poco utilizado.",
            ok: "¡Bien pensado! Candado abierto 🎉",
            mal: "Pololo ya no lo uso, pero antes sí." },

           { q: `Candado 🔒\nEs la frase que uso para ligarte cada vez que cambio de personaje y digo que así siempre te ligaba. ¿Cuál es?`,
            respuesta: ["ay martin", "ay martín", "ay martin jajaja", "ay martín jajaja", "ah martin", "ah martín", "ah martin jajaja", "ah martín jajaja"],   // ← CAMBIA por la respuesta real  
            pista: "Piensa en lo que te digo cuando entra otro personaje en escena y cambio mi voz 😉",
            ok: "¡Clic! Te sabes el libreto completo, pololo 😂❤️",
            mal: "Mmm… parece que se te olvidó el diálogo del personaje 😅" }
         ],
         final: {
           titulo: "¡Escapaste! 💖",
           msg: `Pero no te creas, pololo: aunque hayas escapado, yo siempre voy a estar contigo ❤️`,
           // foto: "fotos/escape7.jpg",   // opcional: quita las // si quieres mostrar una foto
         } },  
         



    // 6: { tipo: "imagen", foto: "fotos/dia6.jpg", msg: "Pie de foto (opcional)" },

    // 7: { tipo: "carta", msg: `Tu carta aquí` },

    // 24: { tipo: "carta", msg: `El gran día…` },
  }
};