/* Día 20 · física del billar en unidades lógicas independientes del canvas. */
export const MEDIDAS = Object.freeze({ ancho:400, alto:660, radio:13, paso:1/120, velocidad:780 });
const {ancho:W, alto:H, radio:R, paso:DT, velocidad:VMAX} = MEDIDAS;
const SAQUE = {x:W/2,y:H*.79};
const TRONERAS = [[0,0],[W,0],[0,H/2],[W,H/2],[0,H],[W,H]].map(([x,y]) => ({x,y}));
const limitar = (n,a,b) => Math.max(a,Math.min(b,n));

export class MesaBillar {
  constructor(d, guardados = [], emitir = () => {}) {
    this.d = d; this.emitir = emitir;
    const originales = (Array.isArray(d.corazones) ? d.corazones : []).map((c,id) => ({...c,id}));
    const dorado = originales.find(c => c.dorado) || originales[originales.length-1];
    this.corazones = d.modoPrueba && dorado
      ? [...originales.filter(c => c !== dorado).slice(0,1),dorado] : originales;
    this.dorado = dorado?.id;
    const validos = new Set(this.corazones.map(c => c.id));
    this.recogidos = new Set((Array.isArray(guardados) ? guardados : []).filter(id => validos.has(id)));
    if (this.recogidos.has(this.dorado) && this.recogidos.size !== validos.size) this.recogidos.delete(this.dorado);
    this.friccion = limitar(Number(d.friccion) || 1,.35,3);
    this.radioBase = R*1.35*limitar(d.modoPrueba ? 3.2 : Number(d.radioTroneras) || 1.45,1,4);
    this.ayuda = 0; this.racha = 0; this.tiros = 0;
    this.acumulador = 0; this.enTiro = false; this.bolas = [];
    this.blanca = this.crearBola(-1,SAQUE.x,SAQUE.y);
    this.bolas.push(this.blanca);
    this.armar();
  }
  crearBola(id,x,y) {
    return {id,x,y,vx:0,vy:0,giro:0,estado:"activa",tiempo:0,tx:x,ty:y};
  }
  get radioTronera() { return this.radioBase*(1+this.ayuda*.1); }
  get completo() { return this.corazones.length > 0 && this.recogidos.size === this.corazones.length; }
  armar() {
    const pendientes = this.corazones.filter(c => !this.recogidos.has(c.id))
      .sort((a,b) => Number(!!a.dorado)-Number(!!b.dorado));
    const sitios = [];
    let fila = 0, restantes = pendientes.length;
    while (restantes > 0) {
      const cantidad = Math.min(fila+1,restantes), espacio = R*2+.8;
      const posiciones = Array.from({length:cantidad},(_,i) => ({
        x:W/2+(i-(cantidad-1)/2)*espacio, y:H*.24+fila*espacio*Math.sqrt(3)/2
      })).sort((a,b) => Math.abs(b.x-W/2)-Math.abs(a.x-W/2));
      sitios.push(...posiciones); restantes -= cantidad; fila++;
    }
    pendientes.forEach((c,i) => this.bolas.push(this.crearBola(c.id,sitios[i].x,sitios[i].y)));
  }
  libre(x,y,ignorar) {
    return x >= R && x <= W-R && y >= R && y <= H-R &&
      !TRONERAS.some(p => Math.hypot(x-p.x,y-p.y) < this.radioTronera+R*.3) &&
      !this.bolas.some(b => b !== ignorar && b.estado === "activa" && Math.hypot(b.x-x,b.y-y) < R*2+1);
  }
  sitioLibre(origen,ignorar) {
    if (this.libre(origen.x,origen.y,ignorar)) return origen;
    for (let radio=R*2;radio<Math.hypot(W,H);radio+=R) {
      const pasos = Math.max(12,Math.ceil(2*Math.PI*radio/R));
      for (let i=0;i<pasos;i++) {
        const a = i*2*Math.PI/pasos, x = origen.x+Math.cos(a)*radio, y = origen.y+Math.sin(a)*radio;
        if (this.libre(x,y,ignorar)) return {x,y};
      }
    }
    return origen;
  }
  colocar(b,origen) {
    const p = this.sitioLibre(origen,b);
    Object.assign(b,{x:p.x,y:p.y,vx:0,vy:0,estado:"activa",tiempo:0});
  }
  tirar(dx,dy,potencia) {
    if (this.enTiro || this.completo || this.blanca.estado !== "activa" || potencia <= 0) return false;
    const largo = Math.hypot(dx,dy);
    if (!largo) return false;
    const v = VMAX*limitar(potencia,0,1);
    this.blanca.vx = dx/largo*v; this.blanca.vy = dy/largo*v;
    this.enTiro = true; this.antesTiro = this.recogidos.size; this.tiros++; this.emitir("tiro"); return true;
  }
  acomodar() {
    if (this.enTiro || this.completo) return false;
    this.colocar(this.blanca,SAQUE); this.emitir("acomodar"); return true;
  }
  avanzar(segundos) {
    // El acumulador conserva las fracciones de paso y limita saltos al volver de otra pestaña.
    this.acumulador += limitar(segundos,0,.067);
    while (this.acumulador >= DT) {
      this.pasoFijo(DT); this.acumulador -= DT;
    }
  }
  capturar(b) {
    const p = TRONERAS.find(t => Math.hypot(b.x-t.x,b.y-t.y) <= this.radioTronera);
    if (!p) return false;
    b.estado = "cayendo"; b.tiempo = 0; b.tx = p.x; b.ty = p.y;
    b.inicioX = b.x; b.inicioY = b.y; b.vx = b.vy = 0;
    this.emitir("tronera",b.id); return true;
  }
  resolverChoque(a,b) {
    const dx = b.x-a.x, dy = b.y-a.y, dist = Math.hypot(dx,dy);
    if (dist >= R*2) return;
    const nx = dist > .00001 ? dx/dist : 1, ny = dist > .00001 ? dy/dist : 0;
    const separacion = (R*2-dist+.01)/2;
    a.x -= nx*separacion; a.y -= ny*separacion;
    b.x += nx*separacion; b.y += ny*separacion;
    const relativa = (b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
    if (relativa >= 0) return;
    const impulso = -(1+.96)*relativa/2;
    a.vx -= impulso*nx; a.vy -= impulso*ny;
    b.vx += impulso*nx; b.vy += impulso*ny;
    if (impulso > 16) this.emitir("choque",limitar(impulso/VMAX*2,0,1));
  }
  banda(b) {
    let golpe = 0;
    if (b.x < R) { b.x = R; if (b.vx < 0) { golpe = -b.vx; b.vx *= -.8; } }
    if (b.x > W-R) { b.x = W-R; if (b.vx > 0) { golpe = b.vx; b.vx *= -.8; } }
    if (b.y < R) { b.y = R; if (b.vy < 0) { golpe = Math.max(golpe,-b.vy); b.vy *= -.8; } }
    if (b.y > H-R) { b.y = H-R; if (b.vy > 0) { golpe = Math.max(golpe,b.vy); b.vy *= -.8; } }
    if (golpe > 18) this.emitir("banda",limitar(golpe/VMAX*2,0,1));
  }
  pasoFijo(dt) {
    if (!this.enTiro) return;
    for (const b of this.bolas) {
      if (b.estado === "cayendo") {
        b.tiempo += dt;
        if (b.tiempo < .38) continue;
        if (b.id === -1) { b.estado = "esperando"; b.tiempo = .62; }
        else if (b.id === this.dorado) b.estado = "doradoPendiente";
        else this. guardarCorazon(b);
      } else if (b.estado === "esperando") {
        b.tiempo -= dt;
        if (b.tiempo <= 0) this.colocar(b,SAQUE);
      }
    }
    // El dorado espera a que terminen las otras caídas del mismo tiro.
    for (const b of this.bolas) if (b.estado === "doradoPendiente" &&
        !this.bolas.some(o => o !== b && o.estado === "cayendo")) {
      if (this.corazones.every(c => c.id === this.dorado || this.recogidos.has(c.id))) this.guardarCorazon(b);
      else { this.colocar(b,{x:W/2,y:H/2}); this.emitir("dorado"); }
    }
    for (const b of this.bolas) {
      if (b.estado !== "activa") continue;
      b.x += b.vx*dt; b.y += b.vy*dt; b.giro += Math.hypot(b.vx,b.vy)*dt/R*.45;
      if (this.capturar(b)) continue;
      this.banda(b);
      const v = Math.hypot(b.vx,b.vy);
      if (v > 0) {
        const nuevo = Math.max(0,v-(105+.18*v)*this.friccion*dt);
        if (nuevo < 4) b.vx = b.vy = 0;
        else { b.vx *= nuevo/v; b.vy *= nuevo/v; }
      }
    }
    for (let k=0;k<3;k++) {
      for (let i=0;i<this.bolas.length;i++) for (let j=i+1;j<this.bolas.length;j++) {
        const a = this.bolas[i], b = this.bolas[j];
        if (a.estado === "activa" && b.estado === "activa") this.resolverChoque(a,b);
      }
      for (const b of this.bolas) if (b.estado === "activa") {
        if (!this.capturar(b)) this.banda(b);
      }
    }
    const ocupado = this.bolas.some(b => !["activa","fuera"].includes(b.estado) ||
      (b.estado === "activa" && Math.hypot(b.vx,b.vy) > 0));
    if (!ocupado) {
      this.enTiro = false;
      if (this.recogidos.size === this.antesTiro) {
        this.racha++;
        const umbral = Math.max(0,Math.floor(Number(this.d.ayudaTrasTiros)||0));
        if (umbral && this.racha >= umbral && this.ayuda < 4) {
          this.ayuda++; this.racha = 0; this.emitir("ayuda");
        }
      } else this.racha = 0;
      this.emitir("finTiro");
    }
  }
  guardarCorazon(b) {
    if (this.recogidos.has(b.id)) return;
    b.estado = "fuera"; this.recogidos.add(b.id);
    this.emitir("frase",b.id);
  }
}

// Pintura de la mesa. Las coordenadas de dibujo siempre usan 440 × 726.
function redondeado(ctx,x,y,w,h,r) {
  r = Math.min(r,w/2,h/2);
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

function dibujarBase() {
  const base = document.createElement("canvas"); base.width = 880; base.height = 1452;
  const c = base.getContext("2d"); c.scale(2,2);
  const madera = c.createLinearGradient(0,0,440,726);
  madera.addColorStop(0,"#71432c"); madera.addColorStop(.35,"#3d2119"); madera.addColorStop(.7,"#653721"); madera.addColorStop(1,"#2c1712");
  redondeado(c,0,0,440,726,22); c.fillStyle = madera; c.fill();
  c.save(); c.clip();
  let semilla = 1920;
  const azar = () => { semilla = (semilla*1664525+1013904223) >>> 0; return semilla/4294967296; };
  c.lineWidth = .7;
  for (let i=0;i<150;i++) {
    const x = azar()*440;
    c.strokeStyle = "rgba(235,176,105," + (.025+azar()*.055) + ")";
    c.beginPath(); c.moveTo(x,0); c.bezierCurveTo(x-14,230,x+13,480,x-4,726); c.stroke();
  }
  c.restore();
  redondeado(c,3,3,434,720,20); c.strokeStyle = "#d3a450"; c.lineWidth = 2; c.stroke();
  redondeado(c,15,28,410,670,17); c.fillStyle = "#d3a450"; c.fill();
  const tela = c.createLinearGradient(20,33,420,693);
  tela.addColorStop(0,"#20563f"); tela.addColorStop(.52,"#174936"); tela.addColorStop(1,"#10382c");
  redondeado(c,20,33,400,660,13); c.fillStyle = tela; c.fill();
  c.save(); c.clip();
  for (let i=0;i<14500;i++) {
    c.fillStyle = azar() > .5 ? "rgba(255,255,220,.055)" : "rgba(0,0,0,.075)";
    c.fillRect(20+azar()*400,33+azar()*660,1,1);
  }
  c.restore();
  return base;
}

function caminoCorazon(c,r) {
  c.beginPath(); c.moveTo(0,r*.88);
  c.bezierCurveTo(-r*.25,r*.59,-r*.98,r*.12,-r*.88,-r*.42);
  c.bezierCurveTo(-r*.8,-r*.99,-r*.23,-r*.99,0,-r*.5);
  c.bezierCurveTo(r*.23,-r*.99,r*.8,-r*.99,r*.88,-r*.42);
  c.bezierCurveTo(r*.98,r*.12,r*.25,r*.59,0,r*.88); c.closePath();
}

function dibujarBola(c,b,mesa) {
  if (["fuera","esperando","doradoPendiente"].includes(b.estado)) return;
  const caida = b.estado === "cayendo" ? limitar(b.tiempo/.38,0,1) : 0;
  const x = caida ? b.inicioX+(b.tx-b.inicioX)*caida : b.x;
  const y = caida ? b.inicioY+(b.ty-b.inicioY)*caida : b.y;
  const escala = 1-caida*.94;
  const corazon = mesa.corazones.find(h => h.id === b.id);
  c.save(); c.translate(x,y); c.scale(escala,escala);
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(2,4,R*.94,R*.85,0,0,Math.PI*2); c.fill();
  if (!corazon) {
    const g = c.createRadialGradient(-R*.38,-R*.45,1,0,0,R*1.2);
    g.addColorStop(0,"#fff"); g.addColorStop(.55,"#fffdf5"); g.addColorStop(1,"#c2c6c1");
    c.fillStyle = g; c.beginPath(); c.arc(0,0,R,0,Math.PI*2); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R*.35,-R*.46,R*.27,R*.14,-.5,0,Math.PI*2); c.fill();
  } else {
    c.rotate(Math.sin(b.giro)*.22);
    caminoCorazon(c,R*1.08); c.fillStyle = corazon.color; c.fill();
    const luz = c.createLinearGradient(0,-R,0,R);
    luz.addColorStop(0,"rgba(255,255,255,.57)"); luz.addColorStop(.45,"rgba(255,255,255,.03)"); luz.addColorStop(1,"rgba(0,0,0,.24)");
    c.fillStyle = luz; c.fill();
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = .8; c.stroke();
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-R*.39,-R*.45,R*.23,R*.10,-.5,0,Math.PI*2); c.fill();
    if (corazon.dorado) {
      c.fillStyle = "#fff3bd"; c.beginPath(); c.moveTo(R*.52,-R*.85); c.lineTo(R*.62,-R*.56);
      c.lineTo(R*.88,-R*.48); c.lineTo(R*.62,-R*.39); c.lineTo(R*.52,-R*.16); c.lineTo(R*.44,-R*.4);
      c.lineTo(R*.22,-R*.48); c.lineTo(R*.44,-R*.56); c.closePath(); c.fill();
    }
  }
  c.restore();
}

function calcularGuia(mesa,dx,dy) {
  const b = mesa.blanca;
  let distancia = Infinity, objetivo = null;
  if (dx > .0001) distancia = Math.min(distancia,(W-R-b.x)/dx);
  if (dx < -.0001) distancia = Math.min(distancia,(R-b.x)/dx);
  if (dy > .0001) distancia = Math.min(distancia,(H-R-b.y)/dy);
  if (dy < -.0001) distancia = Math.min(distancia,(R-b.y)/dy);
  for (const o of mesa.bolas) {
    if (o === b || o.estado !== "activa") continue;
    const x = o.x-b.x, y = o.y-b.y, proy = x*dx+y*dy;
    const discriminante = (R*2)**2-(x*x+y*y-proy*proy);
    if (proy <= 0 || discriminante < 0) continue;
    const t = proy-Math.sqrt(discriminante);
    if (t >= 0 && t < distancia) { distancia = t; objetivo = o; }
  }
  return {distancia:Math.max(0,distancia),objetivo};
}

function dibujarApuntado(c,mesa,apunta,guia) {
  const b = mesa.blanca, {dx,dy,potencia} = apunta;
  if (b.estado !== "activa" || mesa.enTiro) return;
  if (guia !== "ninguna") {
    const g = calcularGuia(mesa,dx,dy);
    const largo = guia === "corta" ? Math.min(80,g.distancia) : g.distancia;
    c.save(); c.strokeStyle = "rgba(255,245,204,.75)"; c.lineWidth = 1.6; c.setLineDash([4,5]);
    c.beginPath(); c.moveTo(b.x,b.y); c.lineTo(b.x+dx*largo,b.y+dy*largo); c.stroke(); c.setLineDash([]);
    if (guia === "completa") {
      const x = b.x+dx*g.distancia, y = b.y+dy*g.distancia;
      c.beginPath(); c.arc(x,y,R,0,Math.PI*2); c.stroke();
      if (g.objetivo) {
        const nx = g.objetivo.x-x, ny = g.objetivo.y-y, n = Math.hypot(nx,ny) || 1;
        c.beginPath(); c.moveTo(g.objetivo.x,g.objetivo.y);
        c.lineTo(g.objetivo.x+nx/n*42,g.objetivo.y+ny/n*42); c.stroke();
      }
    }
    c.restore();
  }
  c.save(); c.translate(b.x,b.y); c.rotate(Math.atan2(-dy,-dx));
  const inicio = R+4+potencia*17;
  const taco = c.createLinearGradient(0,-5,0,5);
  taco.addColorStop(0,"#f5d9a0"); taco.addColorStop(.5,"#b7793b"); taco.addColorStop(1,"#643b20");
  c.fillStyle = taco; c.beginPath(); c.moveTo(inicio,-2); c.lineTo(inicio+87,-5);
  c.lineTo(inicio+87,5); c.lineTo(inicio,2); c.closePath(); c.fill();
  c.fillStyle = "#e4c58a"; c.fillRect(inicio,-2,5,4);
  c.fillStyle = "#8c1737"; c.fillRect(inicio+61,-4,12,8);
  c.fillStyle = "#dbb36c"; c.fillRect(inicio+76,-4.5,3,9); c.restore();
}

function pintarMesa(ctx,base,mesa,apunta,guia,tiempo,reducir) {
  ctx.clearRect(0,0,440,726); ctx.drawImage(base,0,0,440,726);
  // Las luces quedan sobre la banda superior, fuera de la zona de juego.
  ctx.save(); ctx.strokeStyle = "#a9894a"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(20,12); ctx.quadraticCurveTo(220,28,420,12); ctx.stroke();
  for (let i=0;i<17;i++) {
    const x = 24+i*24, y = 12+8*Math.sin(i/16*Math.PI);
    ctx.globalAlpha = reducir ? .85 : .72+.25*Math.sin(tiempo*2+i*1.7);
    ctx.fillStyle = ["#f6ce69","#f58c98","#a4d8ad"][i%3];
    ctx.beginPath(); ctx.arc(x,y,2.7,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = .24; ctx.fillStyle = "#fff6df";
  for (let i=0;i<16;i++) {
    const x = i%2 ? 8 : 432, y = 38+((i*47+(reducir ? 0 : tiempo*7))%646);
    ctx.beginPath(); ctx.arc(x,y,1+(i%3)*.25,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.translate(20,33);
  for (const p of TRONERAS) {
    ctx.fillStyle = "#d7ad5f"; ctx.beginPath(); ctx.arc(p.x,p.y,mesa.radioTronera+2,0,Math.PI*2); ctx.fill();
    const g = ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,mesa.radioTronera);
    g.addColorStop(0,"#050b08"); g.addColorStop(.75,"#101a13"); g.addColorStop(1,"#39291a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x,p.y,mesa.radioTronera,0,Math.PI*2); ctx.fill();
  }
  // Se recortan los elementos que salgan de la mesa durante el saque.
  ctx.save(); ctx.beginPath(); ctx.rect(-17,-28,434,716); ctx.clip();
  if (apunta) dibujarApuntado(ctx,mesa,apunta,guia);
  for (const b of mesa.bolas) dibujarBola(ctx,b,mesa);
  ctx.restore(); ctx.restore();
}

export function montarBillar20(host,d,dialog) {
  const clave = "billar_20", modo = d.modoPrueba ? "prueba" : "normal";
  const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  const evento = (el,tipo,fn,opciones = {}) => el.addEventListener(tipo,fn,{...opciones,signal:abort.signal});
  const crear = (tag,clase = "",texto = "") => {
    const el = document.createElement(tag); if (clase) el.className = clase;
    if (texto) el.textContent = texto; return el;
  };
  const boton = (texto,clase = "") => { const b = crear("button","b20-btn " + clase,texto); b.type = "button"; return b; };
  let datos = {};
  try { const guardado = JSON.parse(localStorage.getItem(clave) || "{}") || {}; datos = guardado[modo] || {}; } catch (e) {}
  let pistaVista = datos.pistaVista === true, silencio = false, audioActivo = false, audio = null;
  let cerrado = false, raf = 0, anterior = 0, reloj = 0, avisoTimer = 0;
  let arrastre = null, preparando = null, teclado = false;
  let etapa = "", tiempoEtapa = 0, textoCarta = null, cartaBody = null;
  let ultimoSonido = 0;
  const apunta = {dx:0,dy:-1,potencia:.55};
  function guardar() {
    try {
      let previo = {};
      try { previo = JSON.parse(localStorage.getItem(clave) || "{}") || {}; } catch (e) {}
      if (typeof previo !== "object" || Array.isArray(previo)) previo = {};
      previo[modo] = {recogidos:[...mesa.recogidos],tiros:mesa.tiros,pistaVista,completo:mesa.completo,
        frases:mesa.corazones.filter(c => mesa.recogidos.has(c.id)).map(c => c.frase),ayuda:mesa.ayuda,racha:mesa.racha};
      localStorage.setItem(clave,JSON.stringify(previo));
    } catch (e) {}
  }
  function sonido(tipo, fuerza = .5) {
    if (!audioActivo || silencio || cerrado) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio) audio = new AC();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const ahora = audio.currentTime;
      if (["choque","banda"].includes(tipo) && ahora-ultimoSonido < .045) return;
      if (["choque","banda"].includes(tipo)) ultimoSonido = ahora;
      const notas = {tiro:[210,.07],choque:[650,.055],banda:[170,.075],tronera:[230,.25],frase:[880,.35]};
      const [hz,duracion] = notas[tipo] || notas.choque;
      const osc = audio.createOscillator(), ganancia = audio.createGain();
      osc.type = tipo === "banda" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(hz,ahora);
      if (tipo === "tronera") osc.frequency.exponentialRampToValueAtTime(75,ahora+duracion);
      if (tipo === "frase") osc.frequency.setValueAtTime(1174,ahora+.12);
      const volumen = (tipo === "choque" || tipo === "banda") ? .025*limitar(fuerza,.08,1) : .035;
      ganancia.gain.setValueAtTime(.0001,ahora);
      ganancia.gain.exponentialRampToValueAtTime(volumen,ahora+.008);
      ganancia.gain.exponentialRampToValueAtTime(.0001,ahora+duracion);
      osc.connect(ganancia); ganancia.connect(audio.destination); osc.start(ahora); osc.stop(ahora+duracion);
    } catch (e) {}
  }
  const mesa = new MesaBillar(d,datos.recogidos,eventoMesa);
  mesa.tiros = Math.max(0,Math.floor(Number(datos.tiros)||0));
  mesa.ayuda = limitar(Math.floor(Number(datos.ayuda)||0),0,4);
  mesa.racha = Math.max(0,Math.floor(Number(datos.racha)||0));
  const base = dibujarBase();
  if (d.modoPrueba) host.append(crear("div","b20-test","MODO PRUEBA"));
  const aviso = boton("","b20-notice"); aviso.hidden = true;
  const status = crear("div","b20-status"); status.setAttribute("aria-live","polite");
  const stage = crear("div","b20-stage"), canvas = crear("canvas","b20-table");
  canvas.width = 440; canvas.height = 726; canvas.tabIndex = 0;
  canvas.setAttribute("aria-label","Mesa de billar. Arrastra hacia atrás y suelta. Con teclado, flechas izquierda y derecha para apuntar, arriba y abajo para potencia, Enter para tirar.");
  stage.append(canvas); const ctx = canvas.getContext("2d");
  const power = crear("div","b20-power"), powerFill = crear("i"); power.append(powerFill);
  power.setAttribute("role","progressbar"); power.setAttribute("aria-label","Potencia del tiro");
  power.setAttribute("aria-valuemin","0"); power.setAttribute("aria-valuemax","100");
  const meta = crear("div","b20-meta");
  const hint = crear("div","b20-hint");
  hint.append(crear("span","b20-point","👆"),document.createTextNode(" Arrastra hacia atrás y suelta para tirar."));
  const entendido = boton("Entendido"); hint.append(document.createTextNode(" ")); hint.append(entendido);
  const tools = crear("div","b20-tools"), acomodar = boton("🔄 Acomodar"), mute = boton("🔊 Sonido");
  tools.append(acomodar,mute);
  const shelfTitle = crear("div","b20-shelf-title","Mis frases");
  const shelf = crear("div","b20-phrases"), slots = new Map();
  const result = crear("div","b20-result");
  host.append(aviso,status,stage,power,meta,hint,tools,shelfTitle,shelf,result);
  for (const corazon of mesa.corazones) {
    const slot = boton("?","b20-slot"); slot.style.setProperty("--b20-color",corazon.color);
    slot.setAttribute("aria-label","Frase " + (slots.size+1));
    evento(slot,"click",() => { if (mesa.recogidos.has(corazon.id)) mostrarAviso(corazon.frase,corazon.color); });
    slots.set(corazon.id,slot); shelf.append(slot);
  }
  function mostrarAviso(texto,color = "") {
    aviso.textContent = texto; aviso.style.borderColor = color || ""; aviso.hidden = false;
    clearTimeout(avisoTimer); avisoTimer = setTimeout(() => { aviso.hidden = true; },3200);
  }
  function actualizar() {
    meta.textContent = "Tiros: " + mesa.tiros + " · Corazones: " + mesa.recogidos.size + " de " + mesa.corazones.length;
    status.textContent = mesa.completo ? "¡Todos los corazones están en casa! 💖" :
      mesa.enTiro || preparando ? "Bolas en movimiento…" : "Arrastra hacia atrás para apuntar";
    acomodar.disabled = !!(mesa.enTiro || preparando || mesa.completo);
    hint.hidden = pistaVista || mesa.completo;
    for (const c of mesa.corazones) {
      const b = slots.get(c.id), hecho = mesa.recogidos.has(c.id);
      b.textContent = hecho ? "♥" : "?"; b.classList.toggle("b20-found",hecho);
      b.disabled = !hecho; b.setAttribute("aria-label",hecho ? "Abrir frase " + (c.id+1) : "Frase pendiente");
    }
    const p = arrastre || teclado || preparando ? Math.round(apunta.potencia*100) : 0;
    powerFill.style.width = p + "%"; power.setAttribute("aria-valuenow",String(p));
  }
  function eventoMesa(tipo,valor) {
    if (["tiro","choque","banda","tronera"].includes(tipo)) sonido(tipo,tipo === "choque" || tipo === "banda" ? valor : .5);
    if (tipo === "frase") {
      const corazon = mesa.corazones.find(c => c.id === valor);
      if (corazon) mostrarAviso(corazon.frase,corazon.color);
      sonido("frase"); try { navigator.vibrate?.(35); } catch (e) {}
      if (mesa.completo) { etapa = "espera"; tiempoEtapa = 0; }
      guardar(); actualizar();
    } else if (tipo === "dorado") mostrarAviso(d.mensajeDorado || "Guárdalo para el final 💛","#f4c542");
    else if (tipo === "tronera" && valor === -1) {
      const mensajes = Array.isArray(d.mensajeBlanca) ? d.mensajeBlanca : [];
      mostrarAviso(mensajes[Math.floor(Math.random()*mensajes.length)] || "Te regreso la bola blanca.");
    } else if (tipo === "ayuda") mostrarAviso("💖 Un poquito de ayuda. Las troneras crecieron.");
    if (["tiro","finTiro","ayuda","acomodar"].includes(tipo)) { guardar(); actualizar(); }
  }
  function abrirTexto(animar) {
    stage.querySelector(".b20-envelope")?.remove();
    result.replaceChildren();
    const carta = crear("article","b20-letter" + (animar && !reducir ? " b20-rise" : ""));
    carta.append(crear("h3","",d.carta?.titulo || "Carta desbloqueada 💌"));
    cartaBody = crear("p"); textoCarta = String(d.carta?.msg || ""); carta.append(cartaBody); result.append(carta);
    etapa = "texto"; tiempoEtapa = 0;
    if (!animar || reducir || !textoCarta) completarCarta();
    else carta.scrollIntoView({block:"nearest",behavior:"smooth"});
  }
  function completarCarta() {
    if (!mesa.completo) return;
    stage.querySelector(".b20-envelope")?.remove();
    if (!cartaBody) abrirTexto(false);
    if (etapa === "listo") return;
    cartaBody.textContent = textoCarta;
    const final = crear("div","prize");
    final.append(crear("h3","",d.final?.titulo || "¡Todos los corazones son tuyos! 💖"),
      crear("p","",d.final?.msg || ""));
    const lista = crear("ul");
    for (const c of mesa.corazones) lista.append(crear("li","",c.frase));
    final.append(lista); result.append(final); etapa = "listo";
    if (!reducir) for (let i=0;i<15;i++) {
      const h = crear("span","cl-heart","💖");
      h.style.setProperty("--x",(5+Math.random()*90)+"%"); h.style.setProperty("--y",(8+Math.random()*80)+"%");
      h.style.setProperty("--s","19px"); h.style.setProperty("--delay",Math.random()*.6+"s"); result.append(h);
    }
    if (document.visibilityState === "visible") result.scrollIntoView({block:"nearest",behavior:reducir ? "auto" : "smooth"});
  }
  function mostrarSobre() {
    etapa = "sobre"; tiempoEtapa = 0;
    const sobre = boton("","b20-envelope"); sobre.setAttribute("aria-label","Abrir carta y completar animación");
    sobre.onclick = completarCarta; stage.append(sobre); sonido("frase");
  }
  function activarAudio() {
    if (audioActivo) return;
    audioActivo = true;
    // Se inicia en silencio durante el gesto para permitir WebAudio en móviles.
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { audio = new AC(); if (audio.state === "suspended") audio.resume().catch(() => {}); }
    } catch (e) {}
  }
  function prepararTiro() {
    if (mesa.enTiro || mesa.completo || preparando || apunta.potencia <= 0) return;
    preparando = {...apunta,restante:.12}; teclado = false; actualizar(); despertar();
  }
  function marcarPista() { if (!pistaVista) { pistaVista = true; guardar(); hint.hidden = true; } }
  function moverApunta(e) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = arrastre.x-e.clientX, dy = arrastre.y-e.clientY, largo = Math.hypot(dx,dy);
    if (largo < 1) { apunta.potencia = 0; actualizar(); return; }
    apunta.dx = dx/largo; apunta.dy = dy/largo;
    const escala = 440/Math.max(1,canvas.getBoundingClientRect().width);
    apunta.potencia = limitar((largo*escala-8)/142,0,1);
    actualizar();
  }
  evento(canvas,"pointerdown",e => {
    if (mesa.enTiro || preparando || mesa.completo || arrastre || e.button !== 0) return;
    e.preventDefault(); activarAudio(); marcarPista(); teclado = false;
    arrastre = {id:e.pointerId,x:e.clientX,y:e.clientY}; apunta.potencia = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    actualizar(); despertar();
  });
  evento(canvas,"pointermove",e => { if (arrastre) { e.preventDefault(); moverApunta(e); } });
  evento(canvas,"pointerup",e => {
    if (!arrastre || arrastre.id !== e.pointerId) return;
    e.preventDefault(); moverApunta(e); arrastre = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (apunta.potencia > 0) prepararTiro(); else actualizar();
    despertar();
  });
  function cancelarArrastre() {
    if (!arrastre) return;
    arrastre = null; apunta.potencia = 0; actualizar(); despertar();
  }
  evento(canvas,"pointercancel",cancelarArrastre);
  evento(canvas,"lostpointercapture",cancelarArrastre);
  evento(canvas,"keydown",e => {
    if (mesa.enTiro || preparando || mesa.completo) return;
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(e.key)) return;
    e.preventDefault(); activarAudio(); marcarPista(); teclado = true;
    if (e.key === "Enter" || e.key === " ") { if (!apunta.potencia) apunta.potencia = .55; prepararTiro(); return; }
    const angulo = Math.atan2(apunta.dy,apunta.dx);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const a = angulo+(e.key === "ArrowLeft" ? -.06 : .06); apunta.dx = Math.cos(a); apunta.dy = Math.sin(a);
    } else apunta.potencia = limitar(apunta.potencia+(e.key === "ArrowUp" ? .05 : -.05),.05,1);
    actualizar(); despertar();
  });
  evento(host,"pointerdown",activarAudio);
  evento(host,"keydown",activarAudio);
  evento(acomodar,"click",() => {
    marcarPista(); if (mesa.acomodar()) mostrarAviso("Bola blanca acomodada en el saque."); despertar();
  });
  evento(mute,"click",() => {
    silencio = !silencio; mute.textContent = silencio ? "🔇 Silencio" : "🔊 Sonido";
    mute.setAttribute("aria-pressed",String(silencio));
    if (!silencio) { activarAudio(); sonido("frase"); }
  });
  evento(entendido,"click",marcarPista);
  evento(aviso,"click",() => { clearTimeout(avisoTimer); aviso.hidden = true; });
  evento(host,"click",() => { if (etapa === "texto" || etapa === "sobre") completarCarta(); });
  // El tamaño físico del canvas cambia sin alterar las posiciones de las bolas.
  function ajustar() {
    if (cerrado) return;
    const ancho = canvas.clientWidth, alto = canvas.clientHeight, dpr = Math.min(3,window.devicePixelRatio || 1);
    const w = Math.max(1,Math.round(ancho*dpr)), h = Math.max(1,Math.round(alto*dpr));
    if (ancho && alto && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    despertar();
  }
  const observador = typeof ResizeObserver !== "undefined" ? new ResizeObserver(ajustar) : null;
  if (observador) observador.observe(canvas);
  evento(window,"resize",ajustar);
  function despertar() {
    if (!cerrado && !document.hidden && !raf) raf = requestAnimationFrame(ciclo);
  }
  function ciclo(t) {
    raf = 0;
    if (cerrado || document.hidden) { anterior = 0; return; }
    const dt = anterior ? Math.min(.06,(t-anterior)/1000) : 0;
    anterior = t; reloj += dt;
    if (preparando) {
      preparando.restante -= dt;
      if (preparando.restante <= 0) {
        const tiro = preparando; preparando = null;
        mesa.tirar(tiro.dx,tiro.dy,tiro.potencia); apunta.potencia = 0; actualizar();
      }
    }
    mesa.avanzar(dt);
    if (["espera","sobre","texto"].includes(etapa)) {
      tiempoEtapa += dt;
      if (etapa === "espera" && tiempoEtapa >= (reducir ? .3 : 1.5)) {
        if (reducir) abrirTexto(false); else mostrarSobre();
      } else if (etapa === "sobre" && tiempoEtapa >= .85) abrirTexto(true);
      else if (etapa === "texto" && cartaBody) {
        const n = Math.floor(textoCarta.length*Math.min(1,tiempoEtapa/4.5));
        cartaBody.textContent = textoCarta.slice(0,n);
        if (n >= textoCarta.length) completarCarta();
      }
    }
    if (ctx) {
      ctx.setTransform(canvas.width/440,0,0,canvas.height/726,0,0);
      const cue = mesa.enTiro || mesa.completo ? null : preparando
        ? {...apunta,potencia:preparando.potencia*limitar(preparando.restante/.12,0,1)}
        : {...apunta,potencia:arrastre || teclado ? apunta.potencia : 0};
      pintarMesa(ctx,base,mesa,cue,d.guia || "corta",reloj,reducir);
    }
    if (!reducir || mesa.enTiro || preparando || arrastre || ["espera","sobre","texto"].includes(etapa)) despertar();
  }
  evento(document,"visibilitychange",() => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; anterior = 0; cancelarArrastre(); }
    else { anterior = 0; despertar(); }
  });
  function cerrar() {
    if (cerrado) return;
    cerrado = true; if (raf) cancelAnimationFrame(raf); clearTimeout(avisoTimer);
    observador?.disconnect(); abort.abort();
    if (audio) { try { audio.close(); } catch (e) {} }
    host.replaceChildren();
  }
  evento(dialog,"close",cerrar,{once:true});
  actualizar(); ajustar();
  if (mesa.completo) abrirTexto(false);
  despertar();
  return cerrar;
}
