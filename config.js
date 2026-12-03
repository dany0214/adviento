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
         foto: "fotos/foto3.jpeg",                 // foto de ustedes para el casete grande
         titulo: "Mixtape para mi Oso",
         msg: `¡Holaaa, mi amor! 🎶 Como sabes, a mí me encanta la música y también me encantas tú 🫶🏼, entonces el día de hoy va a ser de las dos cosas que más amo. Por eso te dejo cuatro canciones 🎧: algunas me recuerdan un momento contigo y otras, siempre que las escucho, me recuerdan a ti ❤️ (si tocas el casete 📼 se va a reproducir un cachito de la canción, o también le puedes picar en donde dice "probar", y detenerla es lo mismo 🎵).`,

         // Canción del casete grande (distinta a las otras tres)
         principal: { titulo: "Hasta Ese Dia", artista: "Lasso",
                      audio: "musica/lasso.mp3",          // fragmento de 20-30 s
                      link: "https://music.apple.com/mx/song/hasta-ese-d%C3%ADa/1531023295", },             // opcional: borra si no hay QR

         subtitulo: "Y estas tres también son para ti 🎶",

         // Los tres mini casetes, cada uno con su foto
         canciones: [
           { titulo: "Quedate", artista: "isi Vives",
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

    // ---- PLANTILLAS PARA LOS SIGUIENTES DÍAS (quita las // y cambia el número) ----

    // 4: { tipo: "carta", msg: `Tu carta aquí` },

    // 5: { tipo: "carta", foto: "fotos/dia5.jpg", msg: `Tu carta con foto` },

    // 6: { tipo: "imagen", foto: "fotos/dia6.jpg", msg: "Pie de foto (opcional)" },

    // 24: { tipo: "carta", msg: `El gran día…` },
  }
};