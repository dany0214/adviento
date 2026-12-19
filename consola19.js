/* Día 19. NavidadOS, terminal y archivos virtuales. */
const normalizar = valor => String(valor ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
const esCarpeta = valor => !!valor && typeof valor === "object" && !Object.prototype.hasOwnProperty.call(valor, "texto");
const sinExtension = nombre => nombre.replace(/\.[^./]+$/, "");

function crearSistemaArchivos(raiz) {
  function resolver(ruta, actual = []) {
    const entrada = String(ruta || "").trim();
    const partes = entrada.startsWith("~") || entrada.startsWith("/") ? [] : actual.slice();
    for (const parte of entrada.replace(/^~\/?/, "").split("/").filter(Boolean)) {
      if (parte === ".") continue;
      if (parte === "..") partes.pop();
      else partes.push(parte);
    }
    let nodo = raiz;
    const reales = [];
    for (const parte of partes) {
      if (!esCarpeta(nodo)) return null;
      const nombre = Object.keys(nodo).find(k => normalizar(k) === normalizar(parte));
      if (!nombre) return null;
      reales.push(nombre); nodo = nodo[nombre];
    }
    return { nodo, partes: reales };
  }
  function ocultos(nodo, partes = []) {
    if (!esCarpeta(nodo)) return [];
    return Object.entries(nodo).flatMap(([nombre, valor]) => {
      const ruta = partes.concat(nombre);
      return [...(valor?.oculto ? [ruta.join("/")] : []), ...ocultos(valor, ruta)];
    });
  }
  return { resolver, ocultos };
}

function distancia(a, b) {
  let fila = Array.from({length:b.length+1}, (_,i) => i);
  for (let i=1;i<=a.length;i++) {
    const siguiente = [i];
    for (let j=1;j<=b.length;j++) siguiente[j] = Math.min(siguiente[j-1]+1,fila[j]+1,fila[j-1]+(a[i-1] === b[j-1] ? 0 : 1));
    fila = siguiente;
  }
  return fila[b.length];
}

function claveValida(valor, contrasena) {
  const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const compactar = v => normalizar(v).replace(/\bde\b/g,"").replace(/(\d)de(?=[a-z])/g,"$1").replace(/[\s\-\/_.]/g,"");
  const objetivo = compactar(contrasena), entrada = compactar(valor);
  if (!objetivo) return false;
  if (entrada === objetivo) return true;
  const m = objetivo.match(/^(.+?)(\d{1,2})([a-z]+)$/);
  if (!m || !entrada.startsWith(m[1])) return false;
  const mes = meses.indexOf(m[3])+1;
  if (!mes) return false;
  const dia = Number(m[2]), resto = entrada.slice(m[1].length);
  const nombres = [meses[mes-1],String(mes),String(mes).padStart(2,"0")];
  if (mes === 9) nombres.push("setiembre");
  return [String(dia),String(dia).padStart(2,"0")].some(n => nombres.some(m => resto === n+m));
}

export function montarConsola(host, d, dialog, anio) {
  const key = "consola_19", keyTutorial = "consola_19_tutorial";
  const fs = crearSistemaArchivos(d.archivos || {});
  const secretos = Array.isArray(d.comandosSecretos) ? d.comandosSecretos.filter(s => s.secreto) : [];
  const catalogo = new Set([
    ...secretos.map(s => "cmd:" + normalizar(s.cmd)),
    ...fs.ocultos(d.archivos || {}).map(r => "archivo:" + r)
  ]);
  let saved = {}, tutorialVisto = false;
  try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) {}
  try { tutorialVisto = localStorage.getItem(keyTutorial) === "1"; } catch (e) {}
  const encontrados = new Set((Array.isArray(saved.secretos) ? saved.secretos : []).filter(x => catalogo.has(x)));
  const leidos = new Set(Array.isArray(saved.leidos) ? saved.leidos.map(String) : []);
  const pistasMostradas = new Set();
  const historial = (Array.isArray(saved.historial) ? saved.historial : []).filter(x => typeof x === "string").slice(-100);
  let ruta = Array.isArray(saved.ruta) ? saved.ruta.map(String) : [];
  const restaurada = fs.resolver("~/" + ruta.join("/"));
  ruta = restaurada && esCarpeta(restaurada.nodo) ? restaurada.partes : [];
  // Las marcas antiguas no bastan para abrir la carta.
  let desbloqueada = saved.claveValidada === true && saved.aperturaConfirmada === true;
  let esperando = false, ocupado = false, cerrado = false, silencio = false;
  let traducciones = d.traducciones !== false, audio = null, audioActivo = false;
  let paso = d.guiaPasoAPaso !== false && !tutorialVisto ? 0 : 5;
  let indiceHistorial = historial.length, indiceEjemplo = 0, bootTimer = 0, ejemploTimer = 0;
  let terminarBoot = null, mensajesFallos = [];
  const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  const evento = (el, tipo, fn) => el.addEventListener(tipo, fn, {signal:abort.signal});
  function crear(tag, clase = "", texto = null) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }
  function boton(texto, clase = "") {
    const b = crear("button","c19-btn " + clase,texto); b.type = "button"; return b;
  }
  function guardar() {
    try {
      localStorage.setItem(key,JSON.stringify({secretos:[...encontrados],leidos:[...leidos],historial:historial.slice(-100),
        ruta,aperturaConfirmada:desbloqueada,claveValidada:desbloqueada}));
    } catch (e) {}
  }
  function terminarTutorial() {
    paso = 5;
    try { localStorage.setItem(keyTutorial,"1"); } catch (e) {}
  }
  function sonido(tipo = "tecla") {
    if (silencio || !audioActivo || cerrado) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio) audio = new AC();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = ({tecla:620,error:170,bien:880,inicio:470})[tipo] || 500;
      gain.gain.setValueAtTime(tipo === "tecla" ? .009 : .035,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
      osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t+.14);
    } catch (e) {}
  }
  function activarAudio() { if (!audioActivo) { audioActivo = true; sonido("inicio"); } }

  // La misión se pliega para dejar espacio a la terminal.
  const mission = crear("details","c19-mission");
  const summary = crear("summary"), missionLabel = crear("strong");
  summary.append(missionLabel,crear("small","","Detalles ▾"));
  const instructions = crear("div","c19-instructions");
  instructions.append(crear("strong","","Cómo jugar"),crear("p","","Escribe un comando y toca Enviar. También puedes tocar un ejemplo para rellenar el campo."));
  const missionList = crear("ol"); instructions.append(missionList);
  const replay = boton("Repetir tutorial"); instructions.append(replay); mission.append(summary,instructions);
  const win = crear("section","c19-window"), bar = crear("div","c19-bar");
  for (let i=0;i<3;i++) bar.append(crear("i","c19-dot"));
  const barTitle = crear("span","c19-bar-title"), skipBoot = boton("Saltar inicio"); bar.append(barTitle,skipBoot);
  const screen = crear("div","c19-screen"); screen.setAttribute("role","region"); screen.setAttribute("aria-label","Terminal de NavidadOS");
  const log = crear("div","c19-log"); screen.append(log);
  const stats = crear("div","c19-stats"), count = crear("span"), clues = crear("span"), lock = crear("span");
  const track = crear("span","c19-track"), fill = crear("i"); track.append(fill); stats.append(count,track,clues,lock);
  win.append(bar,screen,stats);
  const entry = crear("section","c19-entry"), label = crear("label","","✍️ Escribe aquí");
  const form = crear("form","c19-form"), input = crear("input","c19-input");
  input.id = "c19-input-19"; label.htmlFor = input.id;
  input.type = "text"; input.autocomplete = "off"; input.autocapitalize = "off"; input.spellcheck = false;
  input.setAttribute("autocorrect","off"); input.setAttribute("enterkeyhint","send");
  const eye = boton("👁 Ver"), send = boton("Enviar ➤","c19-send"), cancel = boton("Cancelar");
  eye.hidden = cancel.hidden = true; send.type = "submit"; form.append(input,eye,send,cancel);
  const completions = crear("div","c19-completions"); completions.hidden = true; entry.append(label,form,completions);
  const tools = crear("div","c19-tools");
  const how = boton("❓ ¿Cómo se juega?"), next = boton("💡 ¿Qué hago ahora?"), dictionary = boton("📖 Chuleta");
  const mute = boton("🔊 Sonido"), translate = boton("💬 Traducción: ON");
  tools.append(how,next,dictionary,mute,translate);
  const panel = crear("section","c19-panel"); panel.hidden = true;
  const examples = crear("div","c19-examples"), chips = crear("div","c19-chips");
  examples.append(crear("strong","","Ejemplos · toca para rellenar"),chips);
  const result = crear("div","c19-result"); host.append(mission,win,entry,tools,panel,examples,result);

  function bajar() { screen.scrollTop = screen.scrollHeight; }
  function linea(texto, clase = "") {
    const el = crear("div","c19-line " + clase,texto); log.append(el); bajar(); return el;
  }
  function traducir(texto) { linea("💬 Traducción: " + texto,"c19-translation"); }
  function respuesta(texto, traduccion, clase = "") { linea(texto,clase); traducir(traduccion); }
  function carpetaActual() { return fs.resolver("~/" + ruta.join("/"))?.nodo || {}; }
  function rutaActual() { return "~" + (ruta.length ? "/" + ruta.join("/") : ""); }
  function archivo(nombre) {
    const exacto = fs.resolver(nombre,ruta);
    if (exacto && !esCarpeta(exacto.nodo)) return exacto;
    const partes = nombre.split("/"), ultimo = partes.pop();
    const padre = fs.resolver(partes.length ? partes.join("/") : ".",ruta);
    if (!padre || !esCarpeta(padre.nodo)) return null;
    const real = Object.keys(padre.nodo).find(k => !esCarpeta(padre.nodo[k]) && normalizar(sinExtension(k)) === normalizar(ultimo));
    return real ? fs.resolver([...partes,real].join("/"),ruta) : null;
  }
  function registrar(id) {
    if (!catalogo.has(id) || encontrados.has(id)) return;
    encontrados.add(id); guardar(); linea("[ FOUND ] " + encontrados.size + "/" + catalogo.size,"c19-gold");
    traducir("Encontraste un secreto 💖"); sonido("bien"); actualizar();
  }
  function actualizar() {
    const totalPistas = Math.max(0,Number(d.pistas)||0);
    const pistasLeidas = Array.from({length:totalPistas},(_,i) => i+1).filter(n => leidos.has("secretos/pista" + n + ".txt")).length;
    const hechos = [leidos.has("README.txt"),[...leidos].some(p => p.startsWith("recuerdos/") || p.startsWith("secretos/")) || ruta.length > 0,pistasLeidas >= totalPistas,desbloqueada];
    const nombres = ["Lee la bienvenida","Explora las carpetas","Encuentra las pistas","Abre la carta"];
    const actual = hechos.findIndex(x => !x);
    missionLabel.textContent = actual < 0 ? "🎯 Misión completa ✓" : "🎯 Misión · Paso " + (actual+1) + " de 4: " + nombres[actual];
    missionList.replaceChildren();
    nombres.forEach((n,i) => missionList.append(crear("li",hechos[i] ? "c19-done" : "",(hechos[i] ? "☑ " : "☐ ") + n)));
    count.textContent = "Secretos: " + encontrados.size + " de " + catalogo.size;
    fill.style.width = (catalogo.size ? encontrados.size / catalogo.size * 100 : 0) + "%";
    clues.textContent = "Pistas: " + pistasLeidas + " de " + totalPistas;
    lock.textContent = desbloqueada ? "Carta 🔓" : "Carta 🔒";
    barTitle.textContent = (d.usuario || "oso") + "@" + (d.host || "navidad") + ":" + rutaActual();
    host.classList.toggle("c19-no-translation",!traducciones);
    translate.textContent = "💬 Traducción: " + (traducciones ? "ON" : "OFF");
    translate.setAttribute("aria-pressed",String(traducciones));
    mute.textContent = silencio ? "🔇 Silencio" : "🔊 Sonido";
    mute.setAttribute("aria-pressed",String(silencio));
    label.textContent = esperando ? "🔑 Contraseña" : "✍️ Escribe aquí";
    input.type = esperando && eye.getAttribute("aria-pressed") !== "true" ? "password" : "text";
    eye.hidden = cancel.hidden = !esperando; input.disabled = send.disabled = ocupado;
    input.placeholder = esperando ? "Escribe la contraseña" : "prueba: " + ["help","ls","status"][indiceEjemplo];
  }
  function rellenar(texto) {
    if (esperando || ocupado) return;
    input.value = texto; completions.hidden = true;
    if (window.matchMedia("(pointer: fine)").matches) input.focus({preventScroll:true});
    input.setSelectionRange(texto.length,texto.length);
  }
  function siguiente() {
    if (esperando) return "escribe la contraseña y toca Enviar.";
    if (desbloqueada) return "tu carta está abierta. Puedes seguir explorando.";
    if (paso < 5 && d.guiaPasoAPaso !== false) return "escribe " + ["help","ls","cat README.txt","cd secretos","scan"][paso] + ".";
    if (!leidos.has("README.txt")) return "escribe cat README.txt.";
    const enSecretos = normalizar(ruta[0] || "") === "secretos";
    if (!enSecretos && !["secretos/pista1.txt","secretos/pista2.txt"].every(p => leidos.has(p))) return "escribe cd ~/secretos.";
    if (!leidos.has("secretos/pista1.txt")) return "escribe cat pista1.txt.";
    if (!leidos.has("secretos/pista2.txt")) return "escribe cat pista2.txt.";
    return "escribe unlock para abrir la carta.";
  }
  function sugerencia() { linea("👉 Siguiente: " + siguiente(),"c19-next"); }
  function anunciarPaso() {
    if (paso >= 5 || d.guiaPasoAPaso === false) return;
    const cmds = ["help","ls","cat README.txt","cd secretos","scan"];
    const textos = ["help significa ayuda.","ls muestra los archivos y carpetas.","cat lee un archivo de bienvenida.",
      "cd entra a la carpeta secretos.","scan busca cosas escondidas."];
    linea("🤖 NavidadOS · Paso " + (paso+1) + " de 5 · Escribe " + cmds[paso] + ". " + textos[paso],"c19-assistant-line");
    const comando = cmds[paso], b = boton(comando + " · rellenar"), skip = boton("Saltar tutorial");
    b.onclick = () => rellenar(comando);
    skip.onclick = () => { terminarTutorial(); guardar(); linea("🤖 Tutorial omitido.","c19-assistant-line"); sugerencia(); };
    log.append(b,skip); bajar();
  }
  function listar(todo = false) {
    const items = Object.entries(carpetaActual()).filter(([,v]) => todo || !v?.oculto)
      .sort((a,b) => Number(esCarpeta(b[1]))-Number(esCarpeta(a[1])) || a[0].localeCompare(b[0]));
    linea("ls · " + rutaActual(),"c19-gold");
    if (!items.length) linea("[ EMPTY ]");
    for (const [nombre,v] of items) {
      const carpeta = esCarpeta(v);
      linea((carpeta ? "📁 " : "📄 ") + nombre + (carpeta ? "/" : "") +
        "   (" + (carpeta ? "carpeta → cd " : "archivo → cat ") + nombre + ")",carpeta ? "c19-gold" : "");
      if (todo && v?.oculto) registrar("archivo:" + ruta.concat(nombre).join("/"));
    }
    traducir(todo ? "Aquí ves también los archivos escondidos." : "Aquí ves los archivos y carpetas de este lugar.");
  }
  function leer(r) {
    if (!r) return false;
    leidos.add(r.partes.join("/"));
    if (r.nodo?.oculto) registrar("archivo:" + r.partes.join("/"));
    respuesta(String(r.nodo?.texto ?? r.nodo),"Leíste el archivo " + r.partes.at(-1) + ".");
    mostrarPistaSecreta(r.partes.join("/"));
    return true;
  }
  function mostrarPistaSecreta(rutaArchivo) {
    const pista = (Array.isArray(d.pistasSecretos) ? d.pistasSecretos : [])
      .find(p => normalizar(p.archivo) === normalizar(rutaArchivo));
    if (!pista || pistasMostradas.has(rutaArchivo)) return;
    pistasMostradas.add(rutaArchivo);
    linea("🎁 Bonus · " + pista.pista,"c19-next");
    const probar = boton("Probar «" + pista.palabra + "»");
    probar.onclick = () => rellenar(pista.palabra);
    log.append(probar); bajar();
  }
  function ayuda() {
    linea("Available commands:","c19-gold");
    ["help · ayuda","ls / ls -a · listar / incluir ocultos","cd <carpeta> · entrar","cd .. · volver",
      "pwd · ver ubicación","cat <archivo> · leer","scan · buscar escondidos","status · ver progreso",
      "hint · pedir pista","unlock / login · abrir carta","clear · limpiar","history · historial","whoami · identidad","date · fecha"]
      .forEach(t => linea(t));
    traducir("Esta lista muestra lo que puedes escribir.");
  }
  function normalizarComando(raw) {
    let s = normalizar(raw).replace(/["'“”‘’]/g,"").replace(/\s+/g," ").trim().replace(/\/+$/,"");
    // Las palabras sencillas activan el mismo secreto que su comando hacker.
    const facil = secretos.find(secreto => secreto.facil && normalizar(secreto.facil) === s);
    if (facil) return normalizar(facil.cmd);
    const alias = {"ayuda":"help","ver":"ls","archivos":"ls","ver archivos":"ls","buscar":"scan","pista":"hint",
      "volver":"cd ..","salir":"cd ..","inicio":"cd ~","abrir carta":"unlock","contrasena":"unlock",
      "desbloquear":"unlock","login":"unlock","secretos":"status","limpiar":"clear","historial":"history",
      "quien soy":"whoami","fecha":"date","te amo":"sudo te-amo","te quiero":"sudo te-amo","borrar tristeza":"sudo rm -rf tristeza"};
    if (Object.prototype.hasOwnProperty.call(alias,s)) s = alias[s];
    else if (/^(entrar|ir)\s+/.test(s)) s = "cd " + s.replace(/^(entrar|ir)\s+(?:(?:a|al|la|el)\s+)*/,"");
    else if (/^(abrir|leer|ver)\s+/.test(s)) s = "cat " + s.replace(/^(abrir|leer|ver)\s+(?:(?:el|la|archivo)\s+)*/,"");
    const m = s.match(/^cat\s+(.+)$/);
    if (m) {
      const r = archivo(m[1]);
      if (r && !m[1].includes("/")) s = "cat " + r.partes.at(-1).toLowerCase();
    }
    return s;
  }
  const explicaciones = {
    help:"Pide ayuda.",ls:"Lista los archivos de aquí.",cd:"Entra a una carpeta.",pwd:"Muestra tu ubicación.",
    cat:"Lee un archivo.",scan:"Busca cosas escondidas.",status:"Muestra tu progreso.",hint:"Pide una pista.",
    unlock:"Pide la contraseña de la carta.",clear:"Limpia la pantalla.",history:"Muestra lo que escribiste.",
    whoami:"Dice quién eres.",date:"Muestra la fecha.",decrypt:"Simula descifrar un mensaje.",ssh:"Simula una conexión.",
    ping:"Comprueba una conexión de película.",nmap:"Simula explorar una red.",sudo:"Autoriza una acción simulada.",
    hack:"Simula un hackeo.",matrix:"Muestra lluvia de código.",neofetch:"Muestra datos del sistema.",cowsay:"Hace hablar a una vaquita."
  };
  const basicos = ["help","ls","ls -a","cd","cd ..","pwd","cat","scan","status","hint","unlock","clear","history","whoami","date"];
  const vistos = new Set();
  function explicarPrimera(cmd) {
    const id = cmd === "ls -a" ? cmd : cmd.split(" ")[0];
    if (vistos.has(id) || !explicaciones[id]) return;
    vistos.add(id);
    const analogia = {cd:"Una carpeta es como un cajón.",cat:"Un archivo es como un papel que puedes leer.",scan:"Es como buscar una nota escondida.",unlock:"Es como abrir un sobre con una llave."};
    linea("¿Qué es esto? " + (analogia[id] || explicaciones[id]),"c19-explain");
  }
  function ejecutar(cmd) {
    const secreto = secretos.find(s => normalizar(s.cmd) === cmd);
    if (secreto) {
      (Array.isArray(secreto.respuesta) ? secreto.respuesta : [secreto.respuesta]).forEach(t => linea(String(t ?? "")));
      traducir("Encontraste una sorpresa escondida."); registrar("cmd:" + normalizar(secreto.cmd)); return true;
    }
    const base = cmd.split(" ")[0], valor = cmd.slice(base.length).trim();
    if (cmd === "help") ayuda();
    else if (["ls","ls -a","ls -la","ls -al"].includes(cmd)) listar(cmd !== "ls");
    else if (base === "cd") {
      const r = fs.resolver(valor || "~",ruta);
      if (!r || !esCarpeta(r.nodo)) { respuesta("bash: cd: carpeta no encontrada","No encontré esa carpeta. Prueba con ls.","c19-error"); return false; }
      ruta = r.partes; respuesta("cwd=" + rutaActual(),"Ahora estás en " + rutaActual() + "."); listar();
    } else if (cmd === "pwd") respuesta(rutaActual(),"Esta es la carpeta donde estás.");
    else if (base === "cat") {
      if (!leer(archivo(valor))) { respuesta("cat: archivo no encontrado","No encontré ese archivo. Prueba con ls.","c19-error"); return false; }
    } else if (cmd === "scan") {
      const ocultos = Object.entries(carpetaActual()).filter(([,v]) => v?.oculto);
      respuesta("[ SCAN ] 100% · " + ocultos.length + " hidden",ocultos.length ? "Encontré algo escondido." : "No hay nada escondido aquí.");
      ocultos.forEach(([n]) => { linea("📄 " + n + " → cat " + n,"c19-gold"); registrar("archivo:" + ruta.concat(n).join("/")); });
    } else if (cmd === "status") respuesta("secrets=" + encontrados.size + "/" + catalogo.size,"Este es tu progreso.");
    else if (cmd === "hint") {
      const max = Math.max(0,Number(d.pistas)||0);
      const n = Array.from({length:max},(_,i) => i+1).find(i => !leidos.has("secretos/pista" + i + ".txt"));
      const r = n && fs.resolver("~/secretos/pista" + n + ".txt");
      if (r) leer(r); else respuesta("[ HINT ] exhausted","Ya leíste todas las pistas disponibles.");
    } else if (cmd === "unlock") {
      if (desbloqueada) { respuesta("[ UNLOCKED ]","Tu carta ya está abierta."); return true; }
      esperando = true; eye.setAttribute("aria-pressed","false"); eye.textContent = "👁 Ver";
      respuesta("[sudo] contraseña para " + (d.usuario || "oso") + ":","Escribe la contraseña. Las pistas están en las carpetas.","c19-gold");
    } else if (cmd === "clear") { log.replaceChildren(); traducir("La pantalla quedó limpia."); }
    else if (cmd === "history") respuesta(historial.join("\n") || "[ EMPTY ]","Aquí está lo que has escrito.");
    else if (cmd === "whoami") respuesta((d.usuario || "oso") + "@navidad","Eres el pololo favorito de Tati 💖");
    else if (cmd === "date") respuesta(new Date().toLocaleDateString("es-MX",{dateStyle:"full"}),"Esta es la fecha de hoy.");
    else if (/^(decrypt|ssh|ping|nmap|sudo|hack|matrix|neofetch|cowsay)$/.test(base)) {
      const salidas = {
        decrypt:"[ DECRYPT ] 0x4C 0x4F 0x56 0x45 · 100%",ssh:"ssh: 192.0.2.19 · connection established",
        ping:"PING " + (valor || "navidad") + " · 0ms · 0% loss",nmap:"[ SCAN ] 192.0.2.19 · 1 host up",
        sudo:"[sudo] ACCESS GRANTED",hack:"[ HACK ] ██████████ 100%",matrix:"010101 ♥ 010101\n101010 ♥ 101010",
        neofetch:"NAVIDAD-OS v2026\nUSER: Oso\nSTATUS: enamorado 💖",cowsay:"< " + (valor || "Te amo").slice(0,100) + " > 🐄"
      };
      respuesta(salidas[base],explicaciones[base] + " Es un efecto de película.","c19-gold");
    } else return false;
    return true;
  }
  function mostrarCarta() {
    if (!desbloqueada) return;
    result.replaceChildren();
    const carta = crear("article","c19-letter");
    carta.append(crear("h3","",d.carta?.titulo || "Carta desbloqueada 💌"),crear("p","",d.carta?.msg || ""));
    const final = crear("div","prize");
    final.append(crear("h3","",d.final?.titulo || "¡Carta desbloqueada!"),crear("p","",d.final?.msg || ""),
      crear("small","","Secretos encontrados · " + encontrados.size + " de " + catalogo.size));
    result.append(carta,final);
    if (!reducir) for (let i=0;i<16;i++) {
      const heart = crear("span","cl-heart","💖"); heart.style.setProperty("--x",(5+Math.random()*90)+"%");
      heart.style.setProperty("--y",(10+Math.random()*75)+"%"); heart.style.setProperty("--s","20px");
      heart.style.setProperty("--delay",Math.random()*.6+"s"); result.append(heart);
    }
  }
  function falloClave() {
    if (!mensajesFallos.length) {
      mensajesFallos = Array.isArray(d.mensajesContrasenaIncorrecta) ? d.mensajesContrasenaIncorrecta.filter(Boolean).slice() : [];
      for (let i=mensajesFallos.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [mensajesFallos[i],mensajesFallos[j]]=[mensajesFallos[j],mensajesFallos[i]]; }
    }
    respuesta(mensajesFallos.pop() || "ACCESO DENEGADO 🚫","Esa contraseña no coincide. Puedes intentarlo otra vez.","c19-error");
    sonido("error"); sugerencia();
  }
  async function verificar(valor) {
    if (!claveValida(valor,d.contrasena)) { falloClave(); return; }
    esperando = false; ocupado = true; actualizar();
    if (!reducir) for (let i=1;i<=4;i++) {
      linea("[ " + "█".repeat(i*5) + "░".repeat(20-i*5) + " ] " + i*25 + "%","c19-gold");
      await new Promise(r => setTimeout(r,120)); if (cerrado) return;
    }
    desbloqueada = true; ocupado = false; guardar(); sonido("bien");
    respuesta("ACCESO CONCEDIDO ❤️","La contraseña es correcta. Tu carta está abierta.","c19-gold");
    actualizar(); mostrarCarta();
  }
  async function enviar() {
    if (ocupado || cerrado) return;
    const valor = input.value.trim(); if (!valor) return;
    input.value = ""; completions.hidden = true;
    if (esperando) { linea("[sudo] ********","c19-gold"); await verificar(valor); return; }
    let cmd = normalizarComando(valor);
    const candidatos = basicos.filter(x => x !== "cd" && x !== "cat").concat(["cat README.txt","cd secretos","cat pista1.txt","cat pista2.txt"]);
    const parecido = candidatos.map(x => [x,distancia(cmd,normalizarComando(x))]).sort((a,b) => a[1]-b[1])[0];
    const conocido = /^(help|ls(?: -a| -la| -al)?|cd(?: .+)?|cat .+|unlock|scan|status|pwd|clear|hint|history|whoami|date|(decrypt|ssh|ping|nmap|sudo|hack|matrix|neofetch|cowsay)( .*)?)$/.test(cmd) || secretos.some(s => normalizar(s.cmd) === cmd);
    if (!conocido && parecido?.[1] === 1) { cmd = normalizarComando(parecido[0]); linea("Entendí: " + parecido[0],"c19-gold"); }
    linea((d.usuario || "oso") + "@" + (d.host || "navidad") + ":" + rutaActual() + "$ " + valor,"c19-command");
    if (cmd !== normalizar(valor)) linea("💡 En modo hacker eso se escribe: " + cmd,"c19-next");
    explicarPrimera(cmd);
    if (!ejecutar(cmd)) {
      if (!conocido) respuesta("bash: " + cmd.slice(0,70) + ": comando no encontrado","Esa palabra no la entiendo. Prueba con help.","c19-error");
      if (parecido?.[1] <= 2) { const b = boton("Sí, usar " + parecido[0]); b.onclick = () => rellenar(parecido[0]); log.append(b); }
      sonido("error"); sugerencia(); return;
    }
    historial.push(valor); indiceHistorial = historial.length;
    const esperado = ["help","ls","cat README.txt","cd secretos","scan"];
    if (paso < 5 && d.guiaPasoAPaso !== false && (cmd === normalizarComando(esperado[paso]) || (paso === 3 && cmd === "cd ~/secretos"))) {
      paso++; linea("🤖 ¡Muy bien! 🎉","c19-assistant-line");
      if (paso === 5) terminarTutorial(); else anunciarPaso();
    }
    guardar(); actualizar(); sugerencia();
  }
  function actualizarCompletado() {
    completions.replaceChildren(); completions.hidden = true;
    if (esperando) return;
    const m = input.value.match(/^(cat|cd)\s+(.*)$/i); if (!m) return;
    const carpeta = normalizar(m[1]) === "cd";
    const opciones = Object.entries(carpetaActual()).filter(([n,v]) => !v?.oculto && esCarpeta(v) === carpeta && normalizar(n).startsWith(normalizar(m[2])));
    opciones.forEach(([n]) => { const b = boton(n + (carpeta ? "/" : "")); b.onclick = () => rellenar(m[1] + " " + n); completions.append(b); });
    completions.hidden = !opciones.length;
  }
  function mostrarChuleta() {
    if (!panel.hidden) { panel.hidden = true; return; }
    panel.replaceChildren(crear("h3","","📖 Chuleta hacker")); panel.hidden = false;
    const table = crear("table","c19-dictionary"), head = crear("thead"), row = crear("tr");
    row.append(crear("th","","Escribe esto"),crear("th","","Para hacer esto")); head.append(row); table.append(head);
    const body = crear("tbody");
    const lista = Array.isArray(d.chuleta) ? d.chuleta : basicos.map(cmd => ({cmd,txt:cmd === "cd .." ? "Volver a la carpeta anterior." : cmd === "ls -a" ? "Ver también los archivos ocultos." : explicaciones[cmd.split(" ")[0]] || "Volver."}));
    lista.forEach(({cmd,txt}) => {
      const tr = crear("tr"), td = crear("td"), b = boton(cmd); b.onclick = () => rellenar(cmd); td.append(b);
      tr.append(td,crear("td","",txt)); body.append(tr);
    });
    table.append(body); panel.append(table);
    const close = boton("Cerrar chuleta"); close.onclick = () => { panel.hidden = true; }; panel.append(close);
  }
  function renderEjemplos() {
    [["help","Ver ayuda"],["ls","Ver archivos"],["cat README.txt","Leer bienvenida"],["scan","Buscar escondidos"],["status","Ver progreso"]].forEach(([cmd,txt]) => {
      const b = boton(""); b.append(crear("span","",cmd),crear("small","",txt)); b.onclick = () => rellenar(cmd); chips.append(b);
    });
  }
  function cancelarClave() {
    esperando = false; input.value = ""; eye.setAttribute("aria-pressed","false"); eye.textContent = "👁 Ver";
    respuesta("[ CANCELLED ]","Saliste de la entrada de contraseña."); actualizar(); sugerencia();
  }
  evento(form,"submit",e => { e.preventDefault(); enviar(); });
  evento(input,"input",actualizarCompletado);
  evento(input,"keydown",e => {
    if (e.key.length === 1) sonido();
    if (esperando && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancelarClave(); return; }
    if (esperando) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault(); indiceHistorial = Math.max(0,Math.min(historial.length,indiceHistorial+(e.key === "ArrowUp" ? -1 : 1)));
      input.value = historial[indiceHistorial] || ""; actualizarCompletado();
    } else if (e.key === "Tab" && input.value) {
      const opciones = basicos.concat(["cat README.txt","cd secretos","cat pista1.txt","cat pista2.txt"]);
      const m = input.value.match(/^(cat|cd)\s+(.+)$/i);
      if (m) Object.keys(carpetaActual()).forEach(n => opciones.push(m[1] + " " + n));
      const matches = opciones.filter(x => normalizar(x).startsWith(normalizar(input.value)) && x !== input.value);
      if (matches.length === 1) { e.preventDefault(); rellenar(matches[0]); }
    }
  });
  evento(eye,"click",() => {
    const visible = eye.getAttribute("aria-pressed") !== "true";
    eye.setAttribute("aria-pressed",String(visible)); eye.textContent = visible ? "🙈 Ocultar" : "👁 Ver"; actualizar();
  });
  evento(cancel,"click",cancelarClave);
  evento(how,"click",() => { mission.open = !mission.open; });
  evento(next,"click",sugerencia);
  evento(dictionary,"click",mostrarChuleta);
  evento(mute,"click",() => { silencio = !silencio; actualizar(); if (!silencio) { activarAudio(); sonido("bien"); } });
  evento(translate,"click",() => { traducciones = !traducciones; actualizar(); });
  evento(replay,"click",() => { paso = 0; mission.open = false; anunciarPaso(); bajar(); });
  evento(host,"pointerdown",e => { if (e.target !== mute) activarAudio(); });
  evento(host,"keydown",activarAudio);
  evento(skipBoot,"click",() => { if (terminarBoot) terminarBoot(); });
  function cerrar() {
    if (cerrado) return;
    cerrado = true; clearInterval(bootTimer); clearInterval(ejemploTimer);
    abort.abort(); if (audio) { try { audio.close(); } catch (e) {} } host.replaceChildren();
  }
  dialog.addEventListener("close",cerrar,{once:true,signal:abort.signal});
  renderEjemplos(); ocupado = true; actualizar();
  function finalizarInicio() {
    if (cerrado) return;
    skipBoot.hidden = true;
    const readme = fs.resolver("~/README.txt");
    if (readme) {
      respuesta(String(readme.nodo?.texto ?? readme.nodo),"Este es el mensaje de bienvenida.");
      mostrarPistaSecreta("README.txt");
    }
    ocupado = false; actualizar();
    if (desbloqueada) mostrarCarta();
    else if (paso < 5 && d.guiaPasoAPaso !== false) anunciarPaso();
    else sugerencia();
  }
  linea("╔══ NAVIDAD-OS v2026 ══╗\n╚════════════════════╝","c19-banner");
  const arranque = ["[ OK ] Cargando recuerdos…","[ OK ] Conectando con el corazón de Tati…","[ OK ] Terminal lista ▮"];
  let i = 0;
  terminarBoot = () => { clearInterval(bootTimer); arranque.slice(i).forEach(t => linea(t)); terminarBoot = null; finalizarInicio(); };
  if (reducir) terminarBoot();
  else {
    linea(arranque[i++]);
    bootTimer = setInterval(() => { if (i < arranque.length) linea(arranque[i++]); else if (terminarBoot) terminarBoot(); },600);
    ejemploTimer = setInterval(() => { if (!input.value && document.activeElement !== input && !esperando) { indiceEjemplo=(indiceEjemplo+1)%3; input.placeholder="prueba: " + ["help","ls","status"][indiceEjemplo]; } },4000);
  }
}
