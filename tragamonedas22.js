/* Día 22 · resultados preparados al iniciar y máquina interactiva de cariño. */
const limitar = (n, a, b) => Math.max(a, Math.min(b, n));
const elegir = lista => lista[Math.floor(Math.random() * lista.length)];
function ponderado(lista, pesos) {
  let restante = pesos.reduce((a, b) => a + b, 0) * Math.random();
  for (let i = 0; i < lista.length; i++) {
    restante -= pesos[i];
    if (restante < 0) return lista[i];
  }
  return lista[lista.length - 1];
}

// Los índices de los símbolos se guardan junto con las tres filas de cada carrete.
export function prepararPlan(d, simbolos, cantidad) {
  const indices = simbolos.map((_, i) => i), carta = simbolos.length;
  const pesos = simbolos.map(s => Math.max(.01, Number(s.peso) || 1));
  const sacar = (grupo = indices) => ponderado(grupo, grupo.map(i => pesos[i] || 1));
  const triples = [...indices], plan = [];
  let bolsa = [];
  const sinCombo = () => {
    if (!bolsa.length) {
      bolsa = (d.sinCombo || []).map((_, i) => i);
      for (let i = bolsa.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]];
      }
    }
    return bolsa.length ? bolsa.pop() : 0;
  };
  for (let tiro = 1; tiro <= cantidad; tiro++) {
    let centro;
    if (tiro === cantidad) {
      centro = [carta, carta, carta];
    } else if (d.modoSuerte === "azar" && !d.modoPrueba) {
      const todos = [...indices, carta], p = [...pesos, .25];
      centro = [0, 1, 2].map(() => ponderado(todos, p));
      if (centro.every(i => i === carta)) centro[2] = sacar();
    } else if ((d.modoPrueba && tiro === 1) || (!d.modoPrueba && d.plan?.[tiro] === "triple" && triples.length)) {
      const disponibles = triples.length ? triples : indices;
      const i = sacar(disponibles);
      centro = [i, i, i];
      if (triples.includes(i)) triples.splice(triples.indexOf(i), 1);
    } else if (Math.random() < .6 || indices.length < 3) {
      const i = sacar(), otros = indices.filter(v => v !== i);
      const j = otros.length ? sacar(otros) : i;
      centro = Math.random() < .5 ? [i, i, j] : [i, j, i];
      if (Math.random() < .5) centro.reverse();
    } else {
      const a = sacar(), b = sacar(indices.filter(i => i !== a));
      const c = sacar(indices.filter(i => i !== a && i !== b));
      centro = [a, b, c];
    }
    const todos = [...indices, carta], p = [...pesos, .25];
    plan.push({
      filas: centro.map(i => [ponderado(todos, p), i, ponderado(todos, p)]),
      sinCombo: new Set(centro).size === 3 ? sinCombo() : null
    });
  }
  return plan;
}

export function montarTragamonedas22(host, d, dialog) {
  const simbolos = (Array.isArray(d.simbolos) ? d.simbolos : [])
    .filter((s, i, a) => s?.emoji && s.emoji !== (d.jackpot?.emoji || "💌") &&
      a.findIndex(v => v?.emoji === s.emoji) === i);
  if (simbolos.length < 3) {
    host.textContent = "Agrega al menos tres símbolos distintos a la configuración del día 22.";
    return;
  }
  const cantidad = d.modoPrueba ? 2 : limitar(Math.floor(Number(d.tiros) || 7), 1, 100);
  const cartaId = simbolos.length;
  const todos = [...simbolos, { emoji: d.jackpot?.emoji || "💌", nombre: d.jackpot?.nombre || "Carta" }];
  const clave = "tragamonedas_22", modo = d.modoPrueba ? "prueba" : "normal";
  const firma = JSON.stringify([cantidad, d.modoSuerte, d.plan, simbolos, d.jackpot, d.sinCombo, !!d.modoPrueba]);
  const eventos = new AbortController();
  const escuchar = (el, tipo, fn, opciones = {}) =>
    el.addEventListener(tipo, fn, { ...opciones, signal: eventos.signal });
  const crear = (tag, clase = "", texto = "") => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  };
  const boton = (texto, clase = "") => {
    const b = crear("button", "s22-btn " + clase, texto); b.type = "button"; return b;
  };
  const centroDe = tiro => tiro.filas.map(f => f[1]);
  const tipoDe = tiro => {
    const c = centroDe(tiro);
    if (c.every(i => i === cartaId)) return "jackpot";
    if (c.every(i => i === c[0])) return "triple";
    if (new Set(c).size === 2) return "doble";
    return "sinCombo";
  };
  const valido = plan => {
    if (!Array.isArray(plan) || plan.length !== cantidad) return false;
    if (!plan.every(t => Array.isArray(t?.filas) && t.filas.length === 3 &&
      t.filas.every(f => Array.isArray(f) && f.length === 3 &&
        f.every(i => Number.isInteger(i) && i >= 0 && i <= cartaId)))) return false;
    if (tipoDe(plan[cantidad - 1]) !== "jackpot" ||
        plan.slice(0, -1).some(t => tipoDe(t) === "jackpot")) return false;
    if (d.modoSuerte !== "azar" || d.modoPrueba) {
      const vistos = new Set();
      for (let i = 0; i < cantidad - 1; i++) {
        const triple = d.modoPrueba ? i === 0 : d.plan?.[i + 1] === "triple";
        const t = tipoDe(plan[i]), c = centroDe(plan[i]);
        if (triple && vistos.size < simbolos.length) {
          if (t !== "triple" || c[0] === cartaId || vistos.has(c[0])) return false;
          vistos.add(c[0]);
        } else if (t === "triple" || c.includes(cartaId)) return false;
      }
    }
    return true;
  };
  let datos = {};
  try { datos = JSON.parse(localStorage.getItem(clave) || "{}") || {}; } catch (_) {}
  let guardado = datos[modo] || {};
  if (guardado.firma !== firma || !valido(guardado.plan)) guardado = {};
  const plan = guardado.plan || prepararPlan(d, simbolos, cantidad);
  let usadas = Number.isInteger(guardado.usadas) && guardado.usadas >= 0 && guardado.usadas <= cantidad
    ? guardado.usadas : 0;
  let pistaVista = !!guardado.pistaVista, mensajes = [];
  const mensajeDe = tiro => {
    const tipo = tipoDe(tiro), c = centroDe(tiro);
    if (tipo === "jackpot") return d.jackpot?.mensaje || "¡Jackpot de amor! 💌";
    if (tipo === "triple") return simbolos[c[0]]?.triple || "¡Tres iguales! 💕";
    if (tipo === "doble") {
      const i = c.find(v => c.filter(n => n === v).length === 2);
      return i === cartaId ? "Dos cartas 💌💌 y mucho cariño para ti."
        : simbolos[i]?.doble || "¡Dos corazones de cariño! 💕";
    }
    return d.sinCombo?.[tiro.sinCombo] || "Cada jalada contigo es un momento bonito 💕";
  };
  mensajes = plan.slice(0, usadas).map(mensajeDe);
  const guardar = () => {
    try {
      const actual = JSON.parse(localStorage.getItem(clave) || "{}") || {};
      actual[modo] = { firma, plan, usadas, mensajes: [...mensajes], pistaVista, completo: usadas === cantidad };
      localStorage.setItem(clave, JSON.stringify(actual));
    } catch (_) {}
  };
  guardar();
  host.replaceChildren();
  const reducido = matchMedia("(prefers-reduced-motion: reduce)");
  if (d.modoPrueba) host.append(crear("div", "s22-test", "MODO PRUEBA"));
  const pista = crear("div", "s22-message", "Arrastra la palanca hacia abajo, o toca JALAR 🎰");
  pista.hidden = pistaVista; host.append(pista);
  const maquina = crear("div", "s22-machine"), luces = () => {
    const fila = crear("div", "s22-lights");
    for (let i = 0; i < 12; i++) fila.append(crear("i"));
    return fila;
  };
  const letrero = crear("div", "s22-sign", d.titulo || "Tragamonedas del amor");
  const ventana = crear("div", "s22-window"), carretes = [];
  const emoji = i => todos[i]?.emoji || "💗";
  const tira = todos.map((_, i) => i);
  const pintarTira = (reel, filas, girando = false) => {
    const track = reel.track;
    const celdas = filas.map(i => crear("div", "s22-cell", emoji(i)));
    track.replaceChildren(...celdas);
    track.style.transform = "translateY(0px)";
    track.style.setProperty("--s22-y", "0px");
    reel.celdas = celdas; reel.filas = filas;
    if (girando) reel.el.classList.remove("s22-stop");
  };
  for (let i = 0; i < 3; i++) {
    const el = crear("div", "s22-reel"), track = crear("div", "s22-track");
    const reel = { el, track, celdas: [] }; el.append(track);
    pintarTira(reel, [tira[(i + 2) % tira.length], tira[(i + 3) % tira.length], tira[(i + 4) % tira.length]]);
    carretes.push(reel); ventana.append(el);
  }
  ventana.append(crear("div", "s22-payline"));
  const palanca = crear("div", "s22-lever"), bola = crear("span", "s22-ball");
  palanca.tabIndex = 0; palanca.setAttribute("role", "button");
  palanca.setAttribute("aria-label", "Jalar la palanca"); palanca.append(bola);
  const contador = crear("div", "s22-count"), corazones = crear("div", "s22-hearts");
  maquina.append(luces(), letrero, ventana, palanca, contador, corazones, luces());
  const acciones = crear("div", "s22-actions"), jalar = boton("🎰 JALAR", "s22-primary");
  const verTabla = boton("📖 Combinaciones"), sonido = boton("🔊 Sonido");
  acciones.append(jalar, verTabla, sonido);
  const tabla = crear("div", "s22-panel"); tabla.hidden = true;
  const tablaHtml = crear("table"), cabecera = crear("tr");
  for (const h of ["Símbolo", "2 iguales", "3 iguales"]) cabecera.append(crear("th", "", h));
  tablaHtml.append(cabecera);
  for (const s of simbolos) {
    const fila = crear("tr");
    for (const v of [s.emoji + " " + s.nombre, s.doble, s.triple]) fila.append(crear("td", "", v));
    tablaHtml.append(fila);
  }
  const filaCarta = crear("tr");
  filaCarta.append(crear("td", "", emoji(cartaId) + " Carta"), crear("td", "", "—"),
    crear("td", "", "💌💌💌 Abre la carta en la última jalada."));
  tablaHtml.append(filaCarta); tabla.append(tablaHtml);
  const aviso = crear("div", "s22-message"); aviso.hidden = true;
  aviso.setAttribute("aria-live", "polite");
  aviso.tabIndex = 0;
  const tituloHist = crear("div", "s22-label", "Mis mensajes"), historial = crear("div", "s22-history");
  const final = crear("div", "s22-end"); final.hidden = true;
  const lluvia = crear("div", "s22-rain");
  host.append(maquina, acciones, tabla, aviso, tituloHist, historial, final, lluvia);
  let girando = false, cerrado = false, silencio = false, audio = null, raf = 0, anterior = 0;
  let reloj = 0, giro = null, demoraCarta = -1, tiempoAviso = 0, texto = null, dedo = null;
  let particulas = [];

  const activarAudio = () => {
    if (silencio) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audio) audio = new Audio();
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch (_) {}
  };
  const nota = (hz, dur = .12, vol = .035, retraso = 0, onda = "sine") => {
    if (!audio || silencio || audio.state !== "running" || document.hidden) return;
    try {
      const t = audio.currentTime + retraso, os = audio.createOscillator(), gan = audio.createGain();
      os.type = onda; os.frequency.setValueAtTime(hz, t);
      gan.gain.setValueAtTime(.0001, t); gan.gain.exponentialRampToValueAtTime(vol, t + .01);
      gan.gain.exponentialRampToValueAtTime(.0001, t + dur);
      os.connect(gan); gan.connect(audio.destination); os.start(t); os.stop(t + dur + .01);
    } catch (_) {}
  };
  const melodia = tipo => {
    const notas = tipo === "jackpot" ? [523, 659, 784, 1047, 784, 1047]
      : tipo === "triple" ? [523, 659, 784, 1047] : tipo === "doble" ? [659, 784] : [523];
    notas.forEach((n, i) => nota(n, .24, .035, i * .1));
  };
  escuchar(host, "pointerdown", activarAudio, { capture: true });
  escuchar(host, "keydown", activarAudio, { capture: true });
  escuchar(sonido, "click", () => {
    silencio = !silencio; sonido.textContent = silencio ? "🔇 Activar sonido" : "🔊 Sonido";
    if (silencio) audio?.suspend().catch(() => {}); else activarAudio();
  });
  escuchar(verTabla, "click", () => {
    tabla.hidden = !tabla.hidden; verTabla.setAttribute("aria-expanded", String(!tabla.hidden));
  });
  verTabla.setAttribute("aria-expanded", "false");
  const mostrarMensaje = (msg, segundos = 4) => {
    aviso.textContent = msg; aviso.hidden = false; tiempoAviso = segundos;
  };
  escuchar(aviso, "click", () => { aviso.hidden = true; tiempoAviso = 0; });
  escuchar(aviso, "keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aviso.hidden = true; tiempoAviso = 0; }
  });
  const actualizar = () => {
    contador.textContent = "Jaladas de amor: " + (cantidad - usadas);
    corazones.replaceChildren(...Array.from({ length: cantidad }, (_, i) =>
      crear("span", i < usadas ? "s22-used" : "", "💗")));
    jalar.disabled = girando || usadas >= cantidad;
    palanca.setAttribute("aria-disabled", String(jalar.disabled));
    historial.replaceChildren();
    for (let i = 0; i < cantidad; i++) {
      const b = boton(i < usadas ? "💌" : "?", "s22-slot");
      b.disabled = i >= usadas; b.setAttribute("aria-label", "Jalada " + (i + 1));
      b.dataset.indice = String(i);
      historial.append(b);
    }
  };
  escuchar(historial, "click", e => {
    const b = e.target.closest("button[data-indice]");
    if (b && mensajes[Number(b.dataset.indice)]) {
      mostrarMensaje(mensajes[Number(b.dataset.indice)], 0); programar();
    }
  });

  const vibrar = patron => { try { navigator.vibrate?.(patron); } catch (_) {} };
  const confeti = (emojis, cantidad) => {
    if (reducido.matches) return;
    for (let i = 0; i < cantidad; i++) {
      const el = crear("span", "s22-float", elegir(emojis));
      el.style.left = (5 + Math.random() * 90) + "%";
      el.style.top = (-25 - Math.random() * 45) + "px";
      el.style.animationDelay = (Math.random() * .25) + "s";
      lluvia.append(el); particulas.push({ el, vida: 1.6 });
    }
  };
  const cerrarMensaje = () => { aviso.hidden = true; tiempoAviso = 0; };
  const revelarResultado = () => {
    const tiro = plan[usadas], tipo = tipoDe(tiro), c = centroDe(tiro);
    const msg = mensajeDe(tiro);
    usadas++; mensajes.push(msg); girando = false; giro = null;
    maquina.classList.remove("s22-spin");
    if (tipo === "triple" || tipo === "doble" || tipo === "jackpot") {
      for (let i = 0; i < 3; i++) {
        if (c.filter(v => v === c[i]).length >= 2) carretes[i].celdas[1]?.classList.add("s22-match");
      }
      maquina.classList.add("s22-hit");
    }
    if (tipo === "triple") { confeti([emoji(c[0])], 18); vibrar([60, 40, 60]); }
    if (tipo === "jackpot") {
      maquina.classList.add("s22-jackpot"); letrero.textContent = "¡JACKPOT DE AMOR!";
      confeti(["💖", "💌", "💕"], 28); vibrar([90, 50, 120, 50, 160]);
      demoraCarta = 1.5;
    }
    melodia(tipo); mostrarMensaje(msg); actualizar(); guardar();
  };
  const iniciarGiro = () => {
    if (girando || usadas >= cantidad || cerrado) return;
    activarAudio(); nota(220, .08, .04, 0, "triangle");
    pistaVista = true; pista.hidden = true; guardar();
    girando = true; cerrarMensaje();
    maquina.classList.remove("s22-hit", "s22-jackpot");
    maquina.classList.add("s22-spin");
    letrero.textContent = d.titulo || "Tragamonedas del amor";
    const tiro = plan[usadas];
    const duraciones = reducido.matches ? [.15, .23, .31] : [1.9, 2.4, 2.9];
    const datosGiro = [];
    for (let i = 0; i < 3; i++) {
      const reel = carretes[i], vueltas = reducido.matches ? 1 : 5 + i;
      const tiraRepetida = Array.from({ length: vueltas }, (_, vuelta) =>
        tira.map((_, j) => tira[(j + vuelta + i) % tira.length])).flat();
      const filas = [...reel.filas, ...tiraRepetida, ...tiro.filas[i]];
      pintarTira(reel, filas, true);
      datosGiro.push({ duracion: duraciones[i], distancia: filas.length - 3,
        ultima: -1, parado: false, final: tiro.filas[i] });
    }
    giro = { tiempo: 0, carretes: datosGiro, espera: reducido.matches ? .1 : .4 };
    actualizar(); programar();
  };
  escuchar(jalar, "click", iniciarGiro);
  escuchar(palanca, "keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); iniciarGiro(); }
  });
  escuchar(palanca, "pointerdown", e => {
    if (!e.isPrimary || girando || usadas >= cantidad) return;
    e.preventDefault(); dedo = { id: e.pointerId, y: e.clientY, distancia: 0 };
    palanca.classList.remove("s22-return"); palanca.setPointerCapture(e.pointerId);
  });
  escuchar(palanca, "pointermove", e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    dedo.distancia = limitar(e.clientY - dedo.y, 0, 55);
    bola.style.setProperty("--s22-pull", dedo.distancia + "px");
  });
  const soltar = activar => {
    if (!dedo) return;
    const suficiente = dedo.distancia >= 30; dedo = null;
    palanca.classList.add("s22-return"); bola.style.setProperty("--s22-pull", "0px");
    if (activar && suficiente) iniciarGiro();
  };
  escuchar(palanca, "pointerup", () => soltar(true));
  escuchar(palanca, "pointercancel", () => soltar(false));
  escuchar(palanca, "lostpointercapture", () => soltar(false));

  let etapa = "", cartaTexto = "", letras = 0, cuerpoCarta = null, botonFinal = null;
  const mostrarFinal = (conservarCarta = false) => {
    if (usadas !== cantidad || tipoDe(plan[cantidad - 1]) !== "jackpot") return;
    etapa = "final";
    if (conservarCarta) { if (botonFinal) botonFinal.hidden = true; }
    else final.replaceChildren();
    const resultado = crear("div", "s22-result"), lista = crear("ol");
    resultado.append(crear("h3", "", d.final?.titulo || "¡Jackpot de amor! 💖"),
      crear("div", "", d.final?.msg || ""));
    for (const msg of mensajes) lista.append(crear("li", "", msg));
    resultado.append(lista); final.append(resultado);
    if (!conservarCarta) final.scrollIntoView({ block: "nearest", behavior: reducido.matches ? "auto" : "smooth" });
  };
  const completarTexto = () => {
    if (etapa !== "carta" || !cuerpoCarta) return;
    letras = cartaTexto.length; cuerpoCarta.textContent = cartaTexto;
    botonFinal.hidden = false; etapa = "leida";
  };
  const mostrarCarta = (directa = false) => {
    if (usadas !== cantidad || tipoDe(plan[cantidad - 1]) !== "jackpot") return;
    demoraCarta = -1; cerrarMensaje(); etapa = "carta"; final.hidden = false; final.replaceChildren();
    const carta = crear("div", "s22-letter");
    carta.append(crear("span", "s22-envelope", "💌"), crear("h3", "", d.carta?.titulo || "Carta desbloqueada 💌"));
    cuerpoCarta = crear("p"); cartaTexto = d.carta?.msg || ""; letras = 0;
    botonFinal = boton("Ver final 💖"); botonFinal.hidden = true;
    escuchar(botonFinal, "click", () => mostrarFinal());
    carta.append(cuerpoCarta, botonFinal); final.append(carta);
    if (directa || reducido.matches) completarTexto();
    if (directa) mostrarFinal(true);
    else {
      confeti(["💖", "💕", "💌"], 16);
      final.scrollIntoView({ block: "nearest", behavior: reducido.matches ? "auto" : "smooth" });
      programar();
    }
  };
  escuchar(final, "pointerdown", e => { if (e.target !== botonFinal) completarTexto(); });
  escuchar(final, "keydown", e => { if (e.key === "Enter" || e.key === " ") completarTexto(); });

  function programar() {
    if (!raf && !cerrado && !document.hidden) raf = requestAnimationFrame(paso);
  }
  function paso(marca) {
    raf = 0;
    if (cerrado || document.hidden) return;
    const dt = anterior ? Math.min(.1, (marca - anterior) / 1000) : 0;
    anterior = marca; reloj += dt;
    if (giro) {
      giro.tiempo += dt;
      let parados = 0;
      giro.carretes.forEach((g, i) => {
        if (g.parado) { parados++; return; }
        const reel = carretes[i], u = limitar(giro.tiempo / g.duracion, 0, 1);
        // Suavizado de inicio y frenado con velocidad continua.
        const s = u * u * u * (10 + u * (-15 + u * 6));
        const posicion = s * g.distancia, indice = Math.floor(posicion);
        reel.track.style.transform = "translateY(" + (-posicion * 46) + "px)";
        if (indice !== g.ultima && reloj - (g.ultimoTic || 0) > .035) {
          nota(420 + i * 50, .035, .012, 0, "triangle"); g.ultimoTic = reloj; g.ultima = indice;
        }
        if (u >= 1) {
          g.parado = true; parados++;
          pintarTira(reel, g.final); reel.el.classList.add("s22-stop");
          nota(210 + i * 35, .09, .04, 0, "triangle"); vibrar(25);
        }
      });
      if (parados === 3) {
        giro.espera -= dt;
        if (giro.espera <= 0) revelarResultado();
      }
    }
    if (demoraCarta >= 0) {
      demoraCarta -= dt;
      if (demoraCarta <= 0) mostrarCarta();
    }
    if (tiempoAviso > 0) {
      tiempoAviso -= dt;
      if (tiempoAviso <= 0) cerrarMensaje();
    }
    if (etapa === "carta") {
      letras = Math.min(cartaTexto.length, letras + dt * 48);
      cuerpoCarta.textContent = cartaTexto.slice(0, Math.floor(letras));
      if (letras >= cartaTexto.length) completarTexto();
    }
    for (let i = particulas.length - 1; i >= 0; i--) {
      particulas[i].vida -= dt;
      if (particulas[i].vida <= 0) { particulas[i].el.remove(); particulas.splice(i, 1); }
    }
    if (giro || demoraCarta >= 0 || tiempoAviso > 0 || etapa === "carta" || particulas.length) programar();
    else anterior = 0;
  }
  const pausar = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; anterior = 0; host.classList.add("s22-paused"); soltar(false);
    if (audio?.state === "running") audio.suspend().catch(() => {});
  };
  escuchar(document, "visibilitychange", () => {
    if (document.hidden) pausar();
    else {
      host.classList.remove("s22-paused");
      if (audio && !silencio) activarAudio();
      programar();
    }
  });
  escuchar(dialog, "close", () => {
    cerrado = true; pausar(); eventos.abort();
    if (audio) audio.close().catch(() => {});
  }, { once: true });
  actualizar();
  if (usadas === cantidad) {
    const ultimo = plan[cantidad - 1];
    carretes.forEach((reel, i) => pintarTira(reel, ultimo.filas[i]));
    maquina.classList.add("s22-jackpot"); letrero.textContent = "¡JACKPOT DE AMOR!";
    mostrarCarta(true);
  } else if (usadas > 0) {
    carretes.forEach((reel, i) => pintarTira(reel, plan[usadas - 1].filas[i]));
  }
}
