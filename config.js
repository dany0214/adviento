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
    // ---- CARTA ----
    1: { tipo: "carta",
    foto: "fotos/dia1.jpg",
    firma: false,
    msg: `¡Hola, pololo! Bienvenido a tu calendario de adviento 🎄✨

Como sabes, no soy una novia muy romántica; yo me considero un poquito más del lado chistoso. Pero es nuestra primera Navidad juntos y estoy muy feliz por eso, así que quise hacer algo diferente.

Nunca imaginé que podría estar tan enamorada de alguien, pero mírame: aquí estoy programando sin que sea una tarea de la escuela ni algo del trabajo. Me puse a pensar qué podía hacer por el pololo y dije: "Al pololo le gusta la Navidad y los calendarios de adviento". Y como en una sola carta no puedo expresar todo lo que te quiero, decidí darte 23 cartitas .

Eso sí, como sé que eres un desesperado, nada más vas a poder abrir una diaria; las demás van a estar bloqueadas. Voy a tratar de ser creativa, pero la verdad no prometo mucho porque la creatividad es lo tuyo.

Espero que te guste mucho, pololo. ¡Te amooo! ❤️` },

    2: { tipo: "carta",
    video: "videos/dia2.mp4",
    firma: false,
    msg: `¡Holaaa, pololo! De las cosas que más amo en esta vida es ser tu novia; me haces ser la niña más feliz de este mundo y siempre me ha encantado estar contigo. Hoy hice un mini video de los más pololos, un poquito de nuestra historia que obviamente no está a la altura de todo lo que hemos vivido.✨❤️` },

    // ---- CANCIÓN (link de Spotify/YouTube y/o mp3 en la carpeta musica/) ----
    // 3: { tipo: "cancion", titulo: "Nombre", artista: "Artista",
    //      link: "https://open.spotify.com/track/...",
    //      audio: "musica/dia3.mp3",          // opcional
    //      msg: "Por qué esta canción (opcional)" },

    // 24: { tipo: "carta", msg: "El gran día…" },
  }
};
