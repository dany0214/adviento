/* Día 21 · cuidados del osito. Cada apertura tiene su propio ciclo de vida. */
export function montarOsito21(host, d, dialog, reinicio = false) {
  const clave = "osito_21", prueba = !!d.modoPrueba;
  const cuidados = ["abrazos", "comida", "sueno", "risas"];
  const nombres = {
    abrazos: "🤗 Abrazos", comida: "💗 Corazones",
    sueno: "🌙 Sueño", risas: "😄 Risas"
  };
  const iconos = { abrazos: "🤗", comida: "💗", sueno: "🌙", risas: "😄" };
  const metas = Object.fromEntries(cuidados.map(k => [k,
    prueba ? ({ abrazos: 2, comida: 1, sueno: 2, risas: 2 })[k]
      : Math.max(1, Number(d.metas?.[k]) || 1)]));
  const reducido = matchMedia("(prefers-reduced-motion: reduce)");
  const eventos = new AbortController();
  const escuchar = (el, tipo, fn, opciones = {}) =>
    el.addEventListener(tipo, fn, { ...opciones, signal: eventos.signal });
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };
  const boton = (texto, clase = "") => {
    const b = crear("button", "o21-btn " + clase, texto);
    b.type = "button";
    return b;
  };
  let datos = {};
  try { datos = JSON.parse(localStorage.getItem(clave) || "{}") || {}; } catch (_) {}
  const guardado = reinicio ? {} : datos[prueba ? "prueba" : "normal"] || {};
  const progreso = Object.fromEntries(cuidados.map(k => [k,
    Math.max(0, Math.min(metas[k], Number(guardado.progreso?.[k]) || 0))]));
  let pistaVista = !!guardado.pistaVista;
  const completo = () => cuidados.every(k => progreso[k] >= metas[k]);
  const guardar = () => {
    try {
      const actual = JSON.parse(localStorage.getItem(clave) || "{}") || {};
      actual[prueba ? "prueba" : "normal"] = {
        progreso: { ...progreso }, frases: cuidados.filter(k => progreso[k] >= metas[k]),
        pistaVista, completo: completo()
      };
      localStorage.setItem(clave, JSON.stringify(actual));
    } catch (_) {}
  };

  host.replaceChildren();
  if (prueba) host.append(crear("div", "o21-test", "MODO PRUEBA"));
  const medidores = crear("div", "o21-meters"), barras = {};
  for (const k of cuidados) {
    const caja = crear("div", "o21-meter"), titulo = crear("b");
    const nombre = crear("span", "", nombres[k]), porcentaje = crear("span");
    const pista = crear("div", "o21-track"), relleno = crear("i");
    titulo.append(nombre, porcentaje); pista.append(relleno); caja.append(titulo, pista);
    medidores.append(caja); barras[k] = { caja, porcentaje, relleno };
  }
  host.append(medidores);
  const escena = crear("div", "o21-scene");
  for (const clase of ["wall", "floor", "window", "tree", "rug"])
    escena.append(crear("div", "o21-" + clase));
  const noche = crear("div", "o21-night-sky");
  noche.append(crear("span", "o21-moon", "🌙 ✨"));
  const oso = crear("div", "o21-bear");
  oso.tabIndex = 0;
  oso.setAttribute("role", "button");
  oso.setAttribute("aria-label", "Osito. Desliza para abrazar o toca para hacer cosquillas.");
  const burbuja = crear("div", "o21-bubble");
  burbuja.setAttribute("aria-live", "polite");
  const zzz = crear("div", "o21-zzz", "Zzz…"); zzz.hidden = true;
  const manta = crear("div", "o21-blanket");
  manta.tabIndex = 0; manta.setAttribute("role", "button");
  manta.setAttribute("aria-label", "Subir o bajar la manta");
  manta.append(crear("span", "", "↕"));
  manta.hidden = true;
  const carga = crear("div", "o21-loading", "Preparando al osito…");
  escena.append(noche, oso, manta, zzz, burbuja);
  host.append(carga, escena);

  // Las imágenes comparten lienzo y anclaje inferior para evitar saltos.
  const imagenes = {}, disponibles = new Set(), respaldo = {
    dormido: "base", comiendo: "feliz", abrazo: "feliz",
    enamorado: "feliz", sorprendido: "base", triste: "impaciente"
  };
  const poses = Object.keys(d.imagenes || {});
  let cargadas = 0, poseActual = "", cerrado = false;
  const sustituto = crear("span", "o21-fallback", "🧸");
  sustituto.hidden = true; oso.append(sustituto);
  const aplicarPose = () => {
    const elegida = [poseActual, respaldo[poseActual], "base", ...disponibles]
      .find(p => disponibles.has(p));
    for (const [p, img] of Object.entries(imagenes))
      img.classList.toggle("o21-active", p === elegida);
    sustituto.hidden = !!elegida || cargadas < poses.length;
  };
  const terminada = () => {
    cargadas++;
    carga.textContent = "Preparando al osito… " + Math.round(cargadas * 100 / Math.max(1, poses.length)) + "%";
    if (cargadas >= poses.length) carga.hidden = true;
    aplicarPose();
  };
  for (const p of poses) {
    const img = crear("img"); img.alt = ""; img.draggable = false;
    imagenes[p] = img; oso.append(img);
    let intento = 0;
    escuchar(img, "load", () => { disponibles.add(p); terminada(); }, { once: true });
    // Un error puede repetirse al intentar la pose alternativa.
    escuchar(img, "error", () => {
      if (intento++ === 0 && respaldo[p] && d.imagenes[respaldo[p]]) {
        img.src = d.imagenes[respaldo[p]];
      } else {
        img.removeAttribute("src"); img.style.visibility = "hidden"; terminada();
      }
    }, {});
    img.src = d.imagenes[p];
  }
  if (!poses.length) carga.hidden = true;
  const pose = p => {
    if (p === poseActual) return;
    poseActual = p;
    aplicarPose();
  };

  const nota = crear("div", "o21-note", "Elige una herramienta abajo y cuida a tu osito 🧸");
  nota.hidden = pistaVista || completo();
  const tools = crear("div", "o21-tools"), botones = {};
  const acciones = { abrazos: "🤗 Abrazar", comida: "💗 Alimentar", sueno: "🛏️ Arropar", risas: "😄 Cosquillas" };
  const instrucciones = {
    abrazos: "Desliza el dedo sobre el oso de lado a lado.",
    comida: "Arrastra un corazón hasta su boca o tócalo para enviarlo.",
    sueno: "Sube la manta hasta el pecho. Tócala de nuevo para destaparlo.",
    risas: "Toca la pancita del oso."
  };
  const instruccion = crear("p", "o21-instruction");
  const bandeja = crear("div", "o21-tray"); bandeja.hidden = true;
  const pie = crear("div", "o21-footer"), sonidoBtn = boton("🔊 Silenciar");
  sonidoBtn.setAttribute("aria-pressed", "false"); pie.append(sonidoBtn);
  host.append(nota, tools, instruccion, bandeja, pie);
  let accion = "abrazos", durmiendo = false, cubierta = 0;
  let tiempoActivo = 0, ultimoToque = -Infinity, toques = [], sinTocar = 0;
  let temporal = "", resta = 0, indiceDialogo = 0, relojDialogo = 0, dialogoPose = "", etapa = completo() ? "carta" : "";
  let mensajeEspecial = "", tiempoMensaje = 0;
  let mute = false, audioCtx = null, proximaNota = 0, arrastre = null, abrazo = null, tiraManta = null;
  let raf = 0, anterior = 0, textoActual = "", letras = 0, letraEl = null, siguiente = null;
  const particulas = [];

  const iniciarAudio = () => {
    if (mute) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audioCtx) audioCtx = new Audio();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    } catch (_) {}
  };
  const notaAudio = (hz, duracion = .15, volumen = .045, demora = 0, tipo = "sine") => {
    if (mute || !audioCtx || audioCtx.state !== "running" || document.hidden) return;
    try {
      const t = audioCtx.currentTime + demora, os = audioCtx.createOscillator(), g = audioCtx.createGain();
      os.type = tipo; os.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(volumen, t + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t + duracion);
      os.connect(g); g.connect(audioCtx.destination); os.start(t); os.stop(t + duracion + .02);
    } catch (_) {}
  };
  const sonar = tipo => {
    if (tipo === "abrazos") { notaAudio(440, .18); notaAudio(554, .2, .035, .07); }
    if (tipo === "comida") { notaAudio(330, .12); notaAudio(415, .16, .035, .1); }
    if (tipo === "risas") { notaAudio(610, .1); notaAudio(740, .12, .035, .08); }
    if (tipo === "llena") [523, 659, 784].forEach((v, i) => notaAudio(v, .3, .045, i * .09));
  };
  escuchar(host, "pointerdown", iniciarAudio, { capture: true });
  escuchar(host, "keydown", iniciarAudio, { capture: true });
  escuchar(sonidoBtn, "click", () => {
    mute = !mute;
    sonidoBtn.textContent = mute ? "🔇 Activar sonido" : "🔊 Silenciar";
    sonidoBtn.setAttribute("aria-pressed", String(mute));
    if (mute) audioCtx?.suspend().catch(() => {}); else iniciarAudio();
  });
  const particulasMostrar = (simbolo = "💗", cantidad = 4) => {
    if (reducido.matches) return;
    for (let i = 0; i < cantidad; i++) {
      const el = crear("span", "o21-particle", simbolo);
      el.style.left = (35 + Math.random() * 30) + "%";
      el.style.top = (40 + Math.random() * 25) + "%";
      escena.append(el); particulas.push({ el, vida: 1.1 });
    }
  };
  const mostrarTemporal = (p, segundos = 2, frase = "") => {
    temporal = p; resta = segundos; relojDialogo = 0;
    if (frase) burbuja.textContent = frase;
    pose(p);
  };
  const tocarCariño = () => {
    const estabaEnojado = sinTocar >= (d.tiempos?.enojado || 45) || temporal === "enojado";
    sinTocar = 0; nota.hidden = true; pistaVista = true;
    if (estabaEnojado) {
      mensajeEspecial = "¡Ya se me pasó! 💕"; tiempoMensaje = 2.5;
      mostrarTemporal("feliz", 2.5, mensajeEspecial);
    }
  };
  const actualizar = () => {
    for (const k of cuidados) {
      const pct = Math.round(progreso[k] / metas[k] * 100);
      barras[k].porcentaje.textContent = pct + "%";
      barras[k].relleno.style.width = pct + "%";
      barras[k].caja.classList.toggle("o21-full", pct === 100);
    }
  };
  const casilleroTitulo = crear("div", "o21-label", "Lo que me dijo el osito");
  const casillas = crear("div", "o21-slots"), detalle = crear("div", "o21-note");
  detalle.hidden = true;
  const botonesFrase = {};
  for (const k of cuidados) {
    const b = boton("?", "o21-slot"); b.setAttribute("aria-label", nombres[k]);
    botonesFrase[k] = b; casillas.append(b);
    escuchar(b, "click", () => {
      if (progreso[k] < metas[k]) return;
      detalle.textContent = d.frases?.[k] || ""; detalle.hidden = false;
    });
  }
  host.append(casilleroTitulo, casillas, detalle);
  const actualizarFrases = () => {
    for (const k of cuidados) {
      const ganado = progreso[k] >= metas[k];
      botonesFrase[k].textContent = ganado ? iconos[k] : "?";
      botonesFrase[k].disabled = !ganado;
      botonesFrase[k].setAttribute("aria-label", ganado ? "Leer " + nombres[k] : nombres[k] + " pendiente");
    }
  };
  let ultimoGuardadoSueno = 0;
  const sumar = (k, cantidad = 1) => {
    if (etapa || progreso[k] >= metas[k]) return;
    const antes = progreso[k];
    progreso[k] = Math.min(metas[k], progreso[k] + cantidad);
    if (antes < metas[k] && progreso[k] >= metas[k]) {
      if (k === "sueno") {
        durmiendo = false; cubierta = 0; actualizarManta();
      }
      detalle.textContent = d.frases?.[k] || ""; detalle.hidden = false;
      sonar("llena"); particulasMostrar("💕", 7);
      try { navigator.vibrate?.(60); } catch (_) {}
      if (!completo()) mostrarTemporal("enamorado", 3);
      actualizarFrases();
      if (completo()) {
        durmiendo = false; cubierta = 0; actualizarManta();
        etapa = "enamorado"; mostrarTemporal("enamorado", 3);
        particulasMostrar("💖", 12);
      }
    }
    actualizar();
    // Durante el sueño basta guardar unas pocas veces por segundo.
    if (k !== "sueno" || progreso[k] >= metas[k] || tiempoActivo - ultimoGuardadoSueno >= .4) {
      guardar();
      if (k === "sueno") ultimoGuardadoSueno = tiempoActivo;
    }
  };

  const actualizarManta = () => {
    manta.hidden = accion !== "sueno" && !durmiendo;
    manta.style.height = (12 + cubierta * 28) + "%";
    escena.classList.toggle("o21-night", durmiendo);
    zzz.hidden = !durmiendo;
  };
  const despertar = () => {
    if (durmiendo) mostrarTemporal("feliz", 2);
    durmiendo = false; cubierta = 0; actualizarManta();
  };
  const elegir = (k, inicial = false) => {
    if (etapa) return;
    if (!inicial) tocarCariño();
    if (accion === "sueno" && k !== "sueno") despertar();
    accion = k; instruccion.textContent = instrucciones[k];
    bandeja.hidden = k !== "comida";
    for (const c of cuidados) {
      botones[c].classList.toggle("o21-selected", c === k);
      botones[c].setAttribute("aria-pressed", String(c === k));
    }
    actualizarManta(); if (!inicial) guardar();
  };
  for (const k of cuidados) {
    const b = boton(acciones[k]); botones[k] = b; tools.append(b);
    escuchar(b, "click", () => elegir(k));
  }
  const abrazar = () => {
    tocarCariño(); mostrarTemporal("abrazo", 1.1); sonar("abrazos");
    oso.classList.remove("o21-squish"); void oso.offsetWidth; oso.classList.add("o21-squish");
    particulasMostrar(); sumar("abrazos");
  };
  const alimentar = () => {
    if (etapa) return;
    tocarCariño(); mostrarTemporal("comiendo", 1.2); sonar("comida");
    particulasMostrar("💗", 3); sumar("comida");
  };
  const cosquillas = () => {
    if (etapa) return;
    const ahora = performance.now();
    toques = toques.filter(t => ahora - t < 2000); toques.push(ahora);
    tocarCariño();
    // El enfriamiento también se aplica a los toques que se cuentan.
    if (toques.length > 12) {
      mostrarTemporal("enojado", 1.5, "¡Ya, ya! 😂"); toques = []; return;
    }
    if (ahora - ultimoToque < 250) return;
    ultimoToque = ahora; mostrarTemporal("riendo", 1.1); sonar("risas");
    particulasMostrar("¡Jaja!", 2); sumar("risas");
  };
  const puntoOso = e => {
    const r = oso.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  escuchar(oso, "pointerdown", e => {
    if (etapa || !e.isPrimary) return;
    e.preventDefault(); tocarCariño();
    if (accion === "abrazos") {
      const p = puntoOso(e);
      abrazo = { id: e.pointerId, lado: p.x <= .3 ? -1 : p.x >= .7 ? 1 : 0 };
      oso.setPointerCapture(e.pointerId); pose("abrazo");
    } else if (accion === "risas") {
      const p = puntoOso(e);
      if (p.y >= .4 && p.y <= .9) cosquillas();
    }
  });
  escuchar(oso, "pointermove", e => {
    if (!abrazo || abrazo.id !== e.pointerId) return;
    const x = puntoOso(e).x;
    if (!abrazo.lado) {
      if (x <= .25) abrazo.lado = -1;
      else if (x >= .75) abrazo.lado = 1;
    } else if ((abrazo.lado === -1 && x >= .75) || (abrazo.lado === 1 && x <= .25)) {
      abrazo.lado *= -1; abrazar();
    }
  });
  const soltarAbrazo = () => { abrazo = null; };
  escuchar(oso, "pointerup", soltarAbrazo);
  escuchar(oso, "pointercancel", soltarAbrazo);
  escuchar(oso, "lostpointercapture", soltarAbrazo);
  escuchar(oso, "keydown", e => {
    if ((e.key !== "Enter" && e.key !== " ") || e.repeat || etapa) return;
    e.preventDefault();
    if (accion === "abrazos") abrazar();
    if (accion === "risas") cosquillas();
  });

  // Cada corazón admite arrastre o toque, también con teclado.
  for (const corazon of ["❤️", "💗", "💛"]) {
    const b = boton(corazon, "o21-heart");
    b.setAttribute("aria-label", "Dar un corazón " + corazon); bandeja.append(b);
    escuchar(b, "pointerdown", e => {
      if (!e.isPrimary || etapa) return;
      e.preventDefault();
      const copia = crear("span", "o21-drag", corazon);
      document.body.append(copia);
      arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, copia, movido: false };
      copia.style.left = e.clientX + "px"; copia.style.top = e.clientY + "px";
      b.setPointerCapture(e.pointerId);
    });
    escuchar(b, "pointermove", e => {
      if (!arrastre || arrastre.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) > 8) arrastre.movido = true;
      arrastre.copia.style.left = e.clientX + "px"; arrastre.copia.style.top = e.clientY + "px";
    });
    escuchar(b, "pointerup", e => {
      if (!arrastre || arrastre.id !== e.pointerId) return;
      const p = puntoOso(e);
      if (!arrastre.movido || (p.x >= .15 && p.x <= .85 && p.y >= .05 && p.y <= .48)) alimentar();
      arrastre.copia.remove(); arrastre = null;
    });
    const cancelar = () => { arrastre?.copia.remove(); arrastre = null; };
    escuchar(b, "pointercancel", cancelar);
    escuchar(b, "lostpointercapture", cancelar);
    escuchar(b, "click", e => { if (e.detail === 0) alimentar(); });
  }
  const arropar = () => {
    if (etapa) return;
    tocarCariño(); cubierta = 1; durmiendo = true; proximaNota = 0;
    temporal = ""; pose("dormido"); actualizarManta();
  };
  escuchar(manta, "pointerdown", e => {
    if (!e.isPrimary || etapa) return;
    e.preventDefault();
    tiraManta = { id: e.pointerId, y: e.clientY, inicial: cubierta, movida: false };
    manta.setPointerCapture(e.pointerId);
  });
  escuchar(manta, "pointermove", e => {
    if (!tiraManta || tiraManta.id !== e.pointerId) return;
    const delta = (tiraManta.y - e.clientY) / (escena.clientHeight * .28);
    if (Math.abs(delta) > .06) tiraManta.movida = true;
    if (!tiraManta.movida) return;
    cubierta = Math.max(0, Math.min(1, tiraManta.inicial + delta));
    if (cubierta >= .98 && !durmiendo) arropar();
    else if (cubierta < .98 && durmiendo) { durmiendo = false; pose("feliz"); }
    actualizarManta();
  });
  escuchar(manta, "pointerup", () => {
    if (tiraManta && !tiraManta.movida) { if (durmiendo) despertar(); else arropar(); }
    tiraManta = null;
  });
  escuchar(manta, "pointercancel", () => { tiraManta = null; });
  escuchar(manta, "lostpointercapture", () => { tiraManta = null; });
  escuchar(manta, "keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); if (durmiendo) despertar(); else arropar();
    }
  });

  const zonaFinal = crear("div", "o21-final");
  zonaFinal.hidden = true; host.append(zonaFinal);
  const mostrarSobre = () => {
    if (!completo()) return;
    etapa = "carta"; pose("carta"); zonaFinal.hidden = false;
    zonaFinal.replaceChildren();
    const abrir = boton("Toca al osito para abrir su carta 💌", "o21-selected");
    zonaFinal.append(abrir); escuchar(abrir, "click", abrirCarta);
  };
  const terminar = () => {
    if (!completo()) return;
    etapa = "listo"; host.replaceChildren();
    const resultado = crear("div", "o21-result");
    resultado.append(crear("h3", "", d.final?.titulo || "¡Cariño al 100%!"),
      crear("div", "o21-label", d.final?.msg || ""));
    const lista = crear("ul");
    for (const k of cuidados) lista.append(crear("li", "", d.frases?.[k] || nombres[k]));
    const repetir = boton("↻ Volver a jugar 🧸", "o21-selected");
    escuchar(repetir, "click", () => {
      // Reinicia solo esta modalidad del osito y libera los recursos anteriores.
      try {
        const datos = JSON.parse(localStorage.getItem(clave) || "{}") || {};
        delete datos[prueba ? "prueba" : "normal"];
        localStorage.setItem(clave, JSON.stringify(datos));
      } catch (_) {}
      cerrar();
      montarOsito21(host, d, dialog, true);
      host.closest(".card")?.scrollTo({ top: 0, behavior: reducido.matches ? "auto" : "smooth" });
    });
    resultado.append(lista, repetir); host.append(resultado);
    guardar();
  };
  const completarTexto = () => {
    if (etapa !== "texto" || !letraEl) return;
    letras = textoActual.length; letraEl.textContent = textoActual;
    if (siguiente) siguiente.hidden = false;
  };
  function abrirCarta() {
    if (!completo()) return;
    etapa = "texto"; zonaFinal.replaceChildren();
    const carta = crear("div", "o21-letter");
    carta.append(crear("h3", "", d.carta?.titulo || "Una carta para ti 💌"));
    letraEl = crear("p"); textoActual = d.carta?.msg || ""; letras = 0;
    carta.append(letraEl);
    siguiente = boton("Ver final 💖", "o21-selected"); siguiente.hidden = true;
    escuchar(siguiente, "click", terminar);
    carta.append(siguiente); zonaFinal.append(carta);
    particulasMostrar("💖", 12); sonar("llena");
    if (reducido.matches) completarTexto();
  }
  escuchar(host, "pointerdown", e => {
    if (etapa === "texto" && e.target !== siguiente) completarTexto();
  });
  escuchar(host, "keydown", e => {
    if (etapa === "texto" && (e.key === "Enter" || e.key === " ")) completarTexto();
  });

  const dialogar = (dt, p) => {
    tiempoMensaje = Math.max(0, tiempoMensaje - dt);
    relojDialogo += dt;
    if (p !== dialogoPose || relojDialogo >= 4) {
      if (p !== dialogoPose) indiceDialogo = 0;
      else indiceDialogo++;
      relojDialogo = 0; dialogoPose = p; pose(p);
      const frases = d.dialogos?.[p] || d.dialogos?.base || [];
      if (frases.length) burbuja.textContent = frases[indiceDialogo % frases.length];
    } else if (!burbuja.textContent) {
      burbuja.textContent = (d.dialogos?.[p] || d.dialogos?.base || [""])[0];
    }
    if (tiempoMensaje > 0) burbuja.textContent = mensajeEspecial;
  };
  const paso = marca => {
    raf = 0;
    if (cerrado || document.hidden) return;
    const dt = anterior ? Math.min(.1, (marca - anterior) / 1000) : 0;
    anterior = marca; tiempoActivo += dt; sinTocar += dt;
    for (let i = particulas.length - 1; i >= 0; i--) {
      particulas[i].vida -= dt;
      if (particulas[i].vida <= 0) { particulas[i].el.remove(); particulas.splice(i, 1); }
    }
    if (etapa === "enamorado") {
      resta -= dt;
      if (resta <= 0) mostrarSobre();
    } else if (etapa === "texto") {
      if (letras < textoActual.length) {
        letras = Math.min(textoActual.length, letras + dt * 45);
        letraEl.textContent = textoActual.slice(0, Math.floor(letras));
        if (letras >= textoActual.length) completarTexto();
      }
    } else if (!etapa) {
      if (durmiendo) {
        if (audioCtx && !mute && tiempoActivo >= proximaNota) {
          const notas = [523, 659, 784, 659, 587, 523];
          notaAudio(notas[Math.floor(tiempoActivo / .65) % notas.length], .65, .025);
          proximaNota = tiempoActivo + .65;
        }
        sumar("sueno", dt);
        if (progreso.sueno >= metas.sueno && !etapa) {
          despertar();
        }
      }
      if (temporal) {
        resta -= dt;
        if (resta <= 0) temporal = "";
      }
      let p = durmiendo ? "dormido" : temporal;
      if (!p) {
        if (sinTocar >= (d.tiempos?.enojado || 45)) p = "enojado";
        else if (sinTocar >= (d.tiempos?.triste || 30)) p = "triste";
        else if (sinTocar >= (d.tiempos?.impaciente || 15)) p = "impaciente";
        else p = "base";
      }
      // Mientras se desliza el dedo, el abrazo permanece visible.
      if (abrazo && !durmiendo) p = "abrazo";
      dialogar(dt, p);
    }
    raf = requestAnimationFrame(paso);
  };
  const reanudar = () => {
    if (cerrado || document.hidden || raf) return;
    host.classList.remove("o21-paused"); anterior = 0;
    raf = requestAnimationFrame(paso);
  };
  const pausar = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; anterior = 0; host.classList.add("o21-paused");
    arrastre?.copia.remove(); arrastre = null; abrazo = null; tiraManta = null;
    if (audioCtx?.state === "running") audioCtx.suspend().catch(() => {});
  };
  escuchar(document, "visibilitychange", () => {
    if (document.hidden) pausar();
    else { reanudar(); if (!mute && audioCtx) iniciarAudio(); }
  });
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true; pausar(); eventos.abort();
    if (audioCtx) audioCtx.close().catch(() => {});
    particulas.length = 0;
  };
  escuchar(dialog, "close", cerrar, { once: true });
  actualizar(); actualizarFrases(); elegir("abrazos", true);
  if (completo()) {
    // Un progreso completo válido permite volver a leer la carta.
    pose("carta"); mostrarSobre();
    burbuja.textContent = "Tengo una carta para ti 💌";
  } else {
    mostrarTemporal("sorprendido", 2.5);
    dialogar(0, "sorprendido");
  }
  reanudar();
  return cerrar;
}
