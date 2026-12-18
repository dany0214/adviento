/* Día 18: torre Jenga 3D con física Cannon y render Three.js. */
let rollbackPendiente = null;
export async function montarJenga3D(opciones) {
  rollbackPendiente = null;
  try { return await iniciarJenga3D(opciones, fn => { rollbackPendiente = fn; }); }
  catch (error) { try { rollbackPendiente?.(); } catch (e) {} throw error; }
  finally { rollbackPendiente = null; }
}

async function iniciarJenga3D({ d, card, dialog, n, toast }, registrarRollback) {
  // Las bibliotecas locales solo se solicitan al abrir esta puerta.
  const [THREE, CANNON] = await Promise.all([import("three"), import("cannon-es")]);
  if (!dialog.open) return;
  if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) throw new Error("WebGL no disponible");

  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cantidadPisos = Math.max(6, Math.min(16, Math.floor(d.pisos || 12)));
  const modoPrueba = !!d.modoPrueba;
  const objetivo = modoPrueba ? 2 : Math.max(1, Math.floor(d.objetivo || 6));
  const friccion = modoPrueba ? 0.9 : Number(d.friccion ?? 0.45);
  const imperfeccion = modoPrueba ? 0 : Number(d.imperfeccion ?? 0.02);
  const masaBloque = Math.max(0.1, Number(d.masaBloque || 1));
  const velocidadMax = Math.max(0.2, Number(d.velocidadMaxArrastre || 3));
  const mensajes = Array.isArray(d.mensajes) ? d.mensajes : [];
  const key = "jenga_18";
  const keyTutorial = "jenga_18_tutorial";
  const frasesCaida = [
    "¡La torre pidió un abogado 😂", "Te dije que con calma 🙈", "Se cayó… culpa de la mesa, claro 😂",
    "Mmm, eso fue mucha prisa, pololo", "La madera presentó su renuncia 🪵",
    "La torre necesitaba un abrazo, no un empujón 🥹", "Ese bloque salió con demasiada emoción 😅",
    "La gravedad volvió a ganar 🙃", "La torre dijo: hasta aquí llegamos 🫡",
    "Nos faltó pulso de cirujano, amorcito 🩺", "Ese movimiento tuvo energía de terremoto 🌎",
    "La torre se fue de espaldas dramáticamente 🎭"
  ];
  const originalStyles = getComputedStyle(document.documentElement);
  const bgColor = originalStyles.getPropertyValue("--bg").trim() || "#4b0d20";
  const wineColor = originalStyles.getPropertyValue("--wine").trim() || "#780d2c";

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) {}
  const vistos = new Set(Array.isArray(saved.seen) ? saved.seen : []);
  let intentos = Math.max(1, Math.floor(saved.attempts || 1));
  let mensajesPartida = [];
  let destruido = false;
  let raf = 0;
  let observer = null;
  let audio = null;
  let silenciado = false;
  let avisadoBloqueado = false;
  let pendienteCaida = null;
  let temporizadorCaida = 0;
  let sonidoPeligro = 0;
  let ultimoTiempo = performance.now();
  let tensionActual = 0;
  let seleccionado = null;
  let arrastre = null;
  let pantallaFinal = false;
  const mallas = [];
  const estados = [];
  const pistas = new Map();
  const disposables = [];
  const pointers = new Map();
  const animationFrames = new Set();
  const timeouts = new Set();

  const wrap = document.createElement("div");
  wrap.className = "j3-wrap";
  if (d.msg) {
    const description = document.createElement("p");
    description.className = "pie";
    description.textContent = d.msg;
    wrap.append(description);
  }
  card.append(wrap);

  const stage = document.createElement("div");
  stage.className = "j3-stage";
  stage.style.background = `radial-gradient(ellipse at 50% 30%, ${wineColor}, ${bgColor} 82%)`;
  stage.setAttribute("aria-label", "Torre Jenga tridimensional. Arrastra los bloques y gira la vista desde los espacios vacíos.");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Tablero 3D de Jenga");
  stage.append(canvas);
  const head = document.createElement("div");
  head.className = "j3-head";
  const countLabel = document.createElement("span");
  const attemptLabel = document.createElement("span");
  attemptLabel.textContent = "Intento " + intentos;
  head.append(countLabel, attemptLabel);
  if (modoPrueba) {
    const badge = document.createElement("b");
    badge.className = "j3-badge";
    badge.textContent = "MODO PRUEBA";
    head.append(badge);
  }
  stage.append(head);
  const hud = document.createElement("div");
  hud.className = "j3-hud";
  const meterTrack = document.createElement("div");
  meterTrack.className = "j3-meter";
  const meterFill = document.createElement("i");
  meterTrack.append(meterFill);
  const meterLabel = document.createElement("div");
  meterLabel.className = "j3-meter-label";
  const meterWord = document.createElement("strong");
  const meterPercent = document.createElement("span");
  meterLabel.append(meterWord, meterPercent);
  hud.append(meterTrack, meterLabel);
  stage.append(hud);
  wrap.append(stage);

  const status = document.createElement("p");
  status.className = "j3-status";
  status.setAttribute("aria-live", "polite");
  wrap.append(status);
  const controls = document.createElement("div");
  controls.className = "j3-tools";
  const orbitButton = button("Girar 90° ↻");
  const centerButton = button("Centrar cámara");
  const helpButton = button("? Cómo jugar");
  const muteButton = button("🔊 Sonido");
  muteButton.setAttribute("aria-pressed", "false");
  controls.append(orbitButton, centerButton, helpButton, muteButton);
  wrap.append(controls);

  const shelf = document.createElement("section");
  shelf.className = "jg-shelf";
  const shelfTitle = document.createElement("h3");
  const shelfCount = document.createElement("small");
  shelfTitle.append(document.createTextNode("Mis mensajes"), shelfCount);
  const messageList = document.createElement("div");
  messageList.className = "jg-messages";
  shelf.append(shelfTitle, messageList);
  wrap.append(shelf);
  const messageCard = document.createElement("div");
  messageCard.className = "jg-card";
  messageCard.hidden = true;
  wrap.append(messageCard);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (error) {
    throw new Error("No se pudo crear el render WebGL", { cause: error });
  }
  registrarRollback(() => { renderer.dispose(); renderer.forceContextLoss?.(); wrap.remove(); });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(bgColor, 17, 31);
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 60);
  const center = new THREE.Vector3(0, cantidadPisos * 0.28, 0);
  let radioCamara = Math.max(12, cantidadPisos * 1.12);
  let anguloCamara = Math.PI * 0.22;
  let inclinacionCamara = 1.12;
  const colocarCamara = () => {
    camera.position.set(
      center.x + radioCamara * Math.sin(inclinacionCamara) * Math.sin(anguloCamara),
      center.y + radioCamara * Math.cos(inclinacionCamara),
      center.z + radioCamara * Math.sin(inclinacionCamara) * Math.cos(anguloCamara)
    );
    camera.lookAt(center);
  };
  colocarCamara();

  const ambient = new THREE.HemisphereLight(0xffebce, 0x39202d, 1.7);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffedcf, 3.1);
  sun.position.set(-6, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9;
  sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -9;
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 3;
  scene.add(sun);
  const goldLight = new THREE.PointLight(0xffbf58, 1.1, 22);
  goldLight.position.set(4, 7, -3);
  scene.add(goldLight);

  const tableMaterial = crearMadera(THREE, 21);
  tableMaterial.color.set(0x765436);
  if (tableMaterial.map) disposables.push(tableMaterial.map);
  const table = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 14), tableMaterial);
  table.position.y = -0.175;
  table.receiveShadow = true;
  scene.add(table);
  disposables.push(table.geometry, tableMaterial);

  // Piso, paredes y contactos con fricción local de la puerta.
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
  world.allowSleep = true;
  world.solver.iterations = 30;
  world.solver.tolerance = 1e-7;
  world.defaultContactMaterial.friction = friccion;
  world.defaultContactMaterial.restitution = 0;
  const maderaFisica = new CANNON.Material("madera-jenga");
  const mesaFisica = new CANNON.Material("mesa-jenga");
  world.addContactMaterial(new CANNON.ContactMaterial(maderaFisica, maderaFisica, { friction: friccion, restitution: 0 }));
  world.addContactMaterial(new CANNON.ContactMaterial(maderaFisica, mesaFisica, { friction: friccion, restitution: 0 }));
  const ground = new CANNON.Body({ mass: 0, material: mesaFisica, shape: new CANNON.Plane() });
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(ground);

  // Luces navideñas discretas y nieve de bajo coste con un solo Points.
  const lights = [];
  const wirePoints = [];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 2.1;
    const y = cantidadPisos + 1.65 - Math.abs(i - 2) * 0.13;
    wirePoints.push(new THREE.Vector3(x, y, 0));
    const bulbMat = new THREE.MeshBasicMaterial({ color: [0xe43c54, 0xf3ca62, 0x68bf8a, 0x72a4db, 0xe43c54][i] });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bulbMat);
    bulb.position.set(x, y - 0.12, 0);
    scene.add(bulb);
    lights.push(bulb);
    disposables.push(bulb.geometry, bulbMat);
  }
  const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(wirePoints), new THREE.LineBasicMaterial({ color: 0x64402c }));
  scene.add(wire);
  disposables.push(wire.geometry, wire.material);
  let snow = null;
  if (!reducirMovimiento) {
    const positions = new Float32Array(210 * 3);
    for (let i = 0; i < 210; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 1] = Math.random() * (cantidadPisos + 4);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 13;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xfff7e7, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false });
    snow = new THREE.Points(geo, mat);
    scene.add(snow);
    disposables.push(geo, mat);
  }

  let torreViva = [];
  let alturaBase = 0;
  const FIXED_STEP = 1 / 120;
  const stateForPhysics = (targetWorld, saveMeshes = false) => {
    targetWorld.allowSleep = true;
    targetWorld.solver.iterations = 30;
    targetWorld.solver.tolerance = 1e-7;
    targetWorld.defaultContactMaterial.friction = friccion;
    targetWorld.defaultContactMaterial.restitution = 0;
    const blocks = [];
    let layerBaseY = 0;
    for (let floor = 0; floor < cantidadPisos; floor++) {
      const yaw = floor % 2 ? Math.PI / 2 : 0;
      const heightBySlot = [];
      const sizeBySlot = [];
      for (let slot = 0; slot < 3; slot++) {
        const varied = () => 1 + (Math.random() * 2 - 1) * imperfeccion;
        const size = { length: 3 * varied(), width: 1 * varied(), height: 0.6 * varied() };
        sizeBySlot.push(size);
        heightBySlot.push(size.height);
      }
      const layerHeight = Math.max(...heightBySlot);
      const across = floor % 2 ? "x" : "z";
      const total = sizeBySlot.reduce((sum, size) => sum + size.width, 0) + 0.004;
      let cursor = -total / 2;
      for (let slot = 0; slot < 3; slot++) {
        const size = sizeBySlot[slot];
        const transverse = cursor + size.width / 2;
        cursor += size.width + 0.002;
        const position = new CANNON.Vec3(
          across === "x" ? transverse : 0,
          layerBaseY + size.height / 2,
          across === "z" ? transverse : 0
        );
        const quaternion = new CANNON.Quaternion();
        quaternion.setFromEuler(0, yaw, 0);
        const shape = new CANNON.Box(new CANNON.Vec3(size.length / 2, size.height / 2, size.width / 2));
        const body = new CANNON.Body({
          mass: masaBloque,
          material: maderaFisica,
          shape,
          position,
          quaternion,
          linearDamping: 0.035,
          angularDamping: 0.06,
          allowSleep: true,
          sleepSpeedLimit: 0.035,
          sleepTimeLimit: 0.55
        });
        body.type = CANNON.Body.DYNAMIC;
        body.updateMassProperties();
        targetWorld.addBody(body);
        const state = {
          body, floor, slot, home: position.clone(), homeQuaternion: quaternion.clone(),
          halfHeight: size.height / 2, length: size.length, width: size.width, yaw,
          removed: false, dragging: false, mesh: null, ribbon: null,
          messageIndex: (floor * 3 + slot) % Math.max(1, mensajes.length),
          seededType: mensajes.length ? mensajes[(floor * 3 + slot) % mensajes.length].tipo : "mensaje"
        };
        if (saveMeshes) {
          const material = crearMadera(THREE, floor * 3 + slot);
          const geometry = crearCajaBiselada(THREE, size.length, size.height, size.width);
  const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(position.x, position.y, position.z);
          mesh.quaternion.set(yaw === 0 ? new THREE.Quaternion() : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          state.mesh = mesh;
          mesh.userData.blockState = state;
          mesh.userData.locked = floor === 0 || floor >= cantidadPisos - 2;
          if (mesh.userData.locked) { mesh.material = material.clone(); mesh.material.color.multiplyScalar(0.75); disposables.push(mesh.material); }
          if (material.map) disposables.push(material.map);
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 22), new THREE.LineBasicMaterial({ color: 0x53391f, transparent: true, opacity: 0.28 }));
          mesh.add(edges);
          disposables.push(geometry, material, edges.geometry, edges.material);
          if ((floor * 3 + slot) % 8 === 0) {
            const ribbonMaterial = new THREE.MeshStandardMaterial({ color: (floor + slot) % 2 ? 0x9e2340 : 0xc8a34d, roughness: 0.44, metalness: 0.08 });
            const ribbon = new THREE.Mesh(new THREE.BoxGeometry(size.length * 0.018, size.height * 0.98, size.width * 1.002), ribbonMaterial);
            ribbon.position.x = -size.length * 0.19;
            mesh.add(ribbon);
            state.ribbon = ribbon;
            disposables.push(ribbon.geometry, ribbonMaterial);
          }
          if (mesh.userData.locked) agregarCandado(THREE, mesh, disposables, size.height);
          if (modoPrueba && mensajes.length) agregarPuntoTipo(THREE, mesh, state.seededType, size.length, size.height, disposables);
          scene.add(mesh);
          mallas.push(mesh);
        }
        blocks.push(state);
        if (saveMeshes) estados.push(state);
        body.sleep();
      }
      layerBaseY += layerHeight + 0.002;
    }
    if (saveMeshes) alturaBase = layerBaseY;
    return blocks;
  };

  // Diagnóstico integrado: 30 s simulados a paso fijo, sin interacción ni render.
  const pruebaTreintaSegundos = () => {
    const testWorld = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
    const materialTest = new CANNON.Material("test-madera");
    testWorld.allowSleep = true;
    testWorld.solver.iterations = 30;
    testWorld.solver.tolerance = 1e-7;
    testWorld.defaultContactMaterial.friction = friccion;
    testWorld.addContactMaterial(new CANNON.ContactMaterial(materialTest, materialTest, { friction: friccion, restitution: 0 }));
    const suelo = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
    suelo.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    testWorld.addBody(suelo);
    const bloques = stateForPhysics(testWorld, false);
    const homes = bloques.map(b => b.body.position.clone());
    let maxMovimiento = 0;
    for (let step = 0; step < 30 * 120; step++) {
      testWorld.step(FIXED_STEP, FIXED_STEP, 1);
      for (let i = 0; i < bloques.length; i++) {
        const p = bloques[i].body.position, h = homes[i];
        maxMovimiento = Math.max(maxMovimiento, p.distanceTo(h));
      }
    }
    const estable = bloques.every((b, i) => b.body.sleepState === CANNON.Body.SLEEPING && b.body.position.y > homes[i].y - b.halfHeight);
    for (const body of testWorld.bodies.slice()) testWorld.removeBody(body);
    console.info("[Jenga 3D] Prueba de estabilidad: 30 s simulados", { estable, bloques: bloques.length, maxMovimiento: Number(maxMovimiento.toFixed(6)), paso: FIXED_STEP, iteraciones: 30, friccion });
    return { estable, maxMovimiento };
  };
  torreViva = stateForPhysics(world, true);
  alturaBase = Math.max(alturaBase, cantidadPisos * 0.602);

  let carga = null;
  const audioTone = (kind) => {
    if (silenciado || destruido) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio) audio = new AC();
      if (audio.state === "suspended") audio.resume();
      const now = audio.currentTime;
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = kind === "fall" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(kind === "fall" ? 95 : kind === "scrape" ? 180 : 260, now);
      osc.frequency.exponentialRampToValueAtTime(kind === "fall" ? 38 : 110, now + (kind === "fall" ? 0.42 : 0.13));
      gain.gain.setValueAtTime(kind === "fall" ? 0.13 : 0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === "fall" ? 0.45 : 0.14));
      osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now + (kind === "fall" ? 0.46 : 0.15));
    } catch (e) {}
  };
  for (const state of estados) {
    state.lastPullSpeed = 0;
    state.lastImpactSound = 0;
    state.body.addEventListener("collide", event => {
      const strength = Math.abs(event.contact?.getImpactVelocityAlongNormal?.() || 0);
      if (strength > 0.65 && performance.now() - state.lastImpactSound > 180) {
        state.lastImpactSound = performance.now();
        audioTone("clack");
      }
    });
  }
  const vibrate = ms => { try { navigator.vibrate?.(ms); } catch (e) {} };
  const saveState = (won = false, winMessages = []) => {
    try { localStorage.setItem(key, JSON.stringify({ seen: [...vistos], attempts: intentos, failStreak: 0, won, winMessages: won ? winMessages : [] })); } catch (e) {}
  };
  const chooseMessage = (preferredType = null) => {
    if (!mensajes.length) return { tipo: "mensaje", texto: "Un mensajito para ti 💖" };
    let choices = mensajes.map((_, i) => i).filter(i => !vistos.has(i));
    if (!choices.length) { vistos.clear(); choices = mensajes.map((_, i) => i); }
    for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
    const matching = preferredType ? choices.filter(i => mensajes[i].tipo === preferredType) : [];
    const index = matching.length ? matching[0] : choices[0];
    vistos.add(index);
    try { localStorage.setItem(key, JSON.stringify({ seen: [...vistos], attempts: intentos, failStreak: 0, won: false, winMessages: [] })); } catch (e) {}
    return { ...mensajes[index], index };
  };
  const showMessage = entry => {
    messageCard.replaceChildren();
    messageCard.hidden = false;
    messageCard.classList.toggle("jg-special", entry.tipo === "reto" || entry.tipo === "vale");
    const emoji = { mensaje: "💌", reto: "🎭", vale: "🎁" }[entry.tipo] || "💌";
    const type = document.createElement("small"); type.textContent = emoji + " " + (entry.tipo || "mensaje");
    const body = document.createElement("p"); body.textContent = entry.texto || "Un mensaje para ti 💖";
    const save = document.createElement("button"); save.type = "button"; save.className = "jg-small jg-save"; save.textContent = entry.saved ? "Guardado 💖" : "Guardar 💖";
    save.onclick = () => { entry.saved = true; save.textContent = "Guardado 💖"; };
    messageCard.append(type, body, save);
  };
  const renderShelf = () => {
    messageList.replaceChildren();
    shelfCount.textContent = mensajesPartida.length + " de " + objetivo;
    for (let i = 0; i < objetivo; i++) {
      const entry = mensajesPartida[i];
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "jg-mini" + (entry ? "" : " jg-pending");
      cell.textContent = entry ? ({ mensaje: "💌", reto: "🎭", vale: "🎁" }[entry.tipo] || "🧱") : "?";
      cell.setAttribute("aria-label", entry ? "Ver mensaje " + (i + 1) : "Mensaje pendiente " + (i + 1));
      if (entry) cell.onclick = () => showMessage(entry);
      messageList.append(cell);
    }
  };
  const makeFinal = winMessages => {
    pantallaFinal = true;
    cleanup();
    wrap.replaceChildren();
    const prize = document.createElement("div"); prize.className = "prize"; prize.style.marginTop = "14px";
    const small = document.createElement("small"); small.textContent = "Torre en pie después de " + intentos + " intento" + (intentos === 1 ? "" : "s") + " 🎉";
    const title = document.createElement("h3"); title.textContent = (d.final && d.final.titulo) || "¡Torre en pie! 🧱💖";
    const text = document.createElement("p"); text.textContent = (d.final && d.final.msg) || "";
    prize.append(small, title, text);
    const list = document.createElement("ul"); list.className = "jg-final-list";
    (winMessages || []).forEach(entry => { const li = document.createElement("li"); li.textContent = ({ mensaje: "💌 ", reto: "🎭 ", vale: "🎁 " }[entry.tipo] || "💌 ") + (entry.texto || ""); list.append(li); });
    prize.append(list); wrap.append(prize);
    if (!reducirMovimiento) for (let i = 0; i < 18; i++) {
      const heart = document.createElement("span"); heart.className = "cl-heart"; heart.textContent = "💖";
      heart.style.setProperty("--x", (5 + Math.random() * 90) + "%"); heart.style.setProperty("--y", (12 + Math.random() * 75) + "%");
      heart.style.setProperty("--s", "20px"); heart.style.setProperty("--delay", (Math.random() * 0.7) + "s"); wrap.append(heart);
    }
  };

  function button(label) { const b = document.createElement("button"); b.type = "button"; b.className = "jg-small"; b.textContent = label; return b; }
  function updateTension() {
    let worstAngle = 0, worstShift = 0, worstSpeed = 0;
    for (const state of estados) {
      if (state.removed || state.dragging) continue;
      const { body } = state;
      const dq = body.quaternion;
      const angle = 2 * Math.acos(Math.min(1, Math.abs(dq.w * state.homeQuaternion.w + dq.x * state.homeQuaternion.x + dq.y * state.homeQuaternion.y + dq.z * state.homeQuaternion.z)));
      worstAngle = Math.max(worstAngle, angle);
      const deltaX = body.position.x - state.home.x, deltaZ = body.position.z - state.home.z;
      worstShift = Math.max(worstShift, Math.hypot(deltaX, deltaZ));
      worstSpeed = Math.max(worstSpeed, body.velocity.length());
    }
    tensionActual = Math.max(0, Math.min(100, Math.max(worstAngle / (Math.PI / 6) * 65, worstShift / 1.4 * 72, worstSpeed / 3.2 * 44)));
    meterFill.style.width = tensionActual + "%";
    meterPercent.textContent = Math.round(tensionActual) + "%";
    meterWord.textContent = tensionActual < 38 ? "CALMA" : tensionActual < 72 ? "ATENTO" : "PELIGRO";
    meterTrack.style.background = tensionActual < 38 ? "#4b9d61" : tensionActual < 72 ? "#c99c31" : "#c8102e";
    hud.classList.toggle("j3-danger", tensionActual >= 72);
    if (tensionActual >= 72 && performance.now() - sonidoPeligro > 1800) { sonidoPeligro = performance.now(); audioTone("scrape"); }
  }
  function updateProgress() { countLabel.textContent = "Bloques sacados: " + mensajesPartida.length + " de " + objetivo; }

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const tempPoint = new THREE.Vector3();
  const tempNormal = new THREE.Vector3();
  function updateRay(event) {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointerNdc, camera);
  }
  function pointOnDragPlane(event) {
    updateRay(event);
    return raycaster.ray.intersectPlane(dragPlane, tempPoint) ? tempPoint.clone() : null;
  }
  function lockedState(state) {
    if (state.floor === 0 || state.floor >= cantidadPisos - 2) return true;
    return estados.filter(other => other.floor === state.floor && !other.removed).length <= 1;
  }
  function beginBlock(event) {
    updateRay(event);
    const hit = raycaster.intersectObjects(mallas, false).find(item => !item.object.userData.blockState.removed);
    if (!hit) return false;
    const state = hit.object.userData.blockState;
    if (lockedState(state)) {
      if (!avisadoBloqueado) { status.textContent = "Ese no se puede"; toast("Ese no se puede"); avisadoBloqueado = true; }
      return true;
    }
    if (arrastre) return true;
    seleccionado = state;
    state.mesh.material.emissive.set(0x9b6514);
    state.mesh.material.emissiveIntensity = 0.45;
    const normal = camera.getWorldDirection(tempNormal).clone();
    dragPlane.setFromNormalAndCoplanarPoint(normal, hit.point);
    const point = pointOnDragPlane(event);
    if (!point) return true;
    const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(state.mesh.quaternion).normalize();
    state.dragging = true;
    state.body.type = CANNON.Body.KINEMATIC;
    state.body.updateMassProperties();
    state.body.wakeUp();
    arrastre = {
      state, pointerId: event.pointerId, axis,
      initialPosition: new THREE.Vector3(state.body.position.x, state.body.position.y, state.body.position.z),
      initialProjection: point.dot(axis), target: new THREE.Vector3(state.body.position.x, state.body.position.y, state.body.position.z),
      start: new THREE.Vector3(state.body.position.x, state.body.position.y, state.body.position.z),
      startedAt: performance.now(), lastSoundAt: 0
    };
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    audioTone("scrape");
    status.textContent = "Jálalo lento y en línea recta; puedes soltarlo donde quede.";
    return true;
  }
  function moverBloque(event) {
    if (!arrastre || arrastre.pointerId !== event.pointerId) return;
    event.preventDefault();
    const point = pointOnDragPlane(event);
    if (!point) return;
    const drag = arrastre;
    const desplazamiento = point.dot(drag.axis) - drag.initialProjection;
    drag.target.copy(drag.initialPosition).addScaledVector(drag.axis, desplazamiento);
  }
  function soltarBloque(event) {
    if (!arrastre || arrastre.pointerId !== event.pointerId) return;
    const drag = arrastre, state = drag.state;
    state.dragging = false;
    state.body.type = CANNON.Body.DYNAMIC;
    state.body.updateMassProperties();
    state.body.wakeUp();
    state.mesh.material.emissiveIntensity = 0;
    const delta = new THREE.Vector3(state.body.position.x, state.body.position.y, state.body.position.z).sub(state.home);
    state.lastPullSpeed = drag.lastSpeed || 0;
    const along = Math.abs(delta.dot(drag.axis));
    arrastre = null;
    try { canvas.releasePointerCapture(event.pointerId); } catch (e) {}
    if (along >= state.length) sacarBloque(state);
    else status.textContent = "Lo dejaste en su sitio. Si hace falta, puedes volver a agarrarlo.";
  }
  function extraerBloque(state) {
    if (state.removed || pantallaFinal || destruido) return;
    state.removed = true;
    state.dragging = false;
    world.removeBody(state.body);
    if (seleccionado === state) seleccionado = null;
    state.mesh.material.emissiveIntensity = 0;
    if (navigator.vibrate) vibrate(35);
    audioTone("clack");
    const start = performance.now();
    const startY = state.mesh.position.y;
    let flyFrame = 0;
    const fly = now => {
      animationFrames.delete(flyFrame);
      if (destruido) return;
      const p = Math.min(1, (now - start) / 420);
      state.mesh.position.y = startY + 1.6 * (p * (2 - p));
      state.mesh.rotation.z = Math.sin(p * Math.PI) * 0.12;
      if (p < 1) { flyFrame = requestAnimationFrame(fly); animationFrames.add(flyFrame); }
      else {
        scene.remove(state.mesh);
        const entry = chooseMessage(modoPrueba ? state.seededType : null);
        mensajesPartida.push(entry);
        renderShelf();
        updateProgress();
        showMessage(entry);
        if (mensajesPartida.length >= objetivo) {
          saveState(true, mensajesPartida.map(m => ({ tipo: m.tipo, texto: m.texto })));
          const finalTimer = setTimeout(() => { timeouts.delete(finalTimer); if (!destruido) makeFinal(mensajesPartida); }, 550); timeouts.add(finalTimer);
        }
      }
    };
    requestAnimationFrame(fly);
  }

  function startWarningFall(cause) {
    if (pendienteCaida || destruido) return;
    pendienteCaida = cause;
    hud.classList.add("j3-warning");
    audioTone("scrape");
    vibrate(180);
    status.textContent = "¡La torre cruje! Mira cómo cae…";
    temporizadorCaida = window.setTimeout(() => mostrarCaida(pendienteCaida || cause), 2000);
  }
  function checkCollapse() {
    if (pendienteCaida || pantallaFinal || destruido) return;
    for (const state of estados) {
      if (state.removed || state.dragging) continue;
      const body = state.body;
      const home = state.home;
      const caídaVertical = body.position.y < home.y - state.halfHeight;
      const angle = 2 * Math.acos(Math.min(1, Math.abs(body.quaternion.w * state.homeQuaternion.w + body.quaternion.x * state.homeQuaternion.x + body.quaternion.y * state.homeQuaternion.y + body.quaternion.z * state.homeQuaternion.z)));
      const inclinada = angle > Math.PI / 6;
      const sobreMesa = state.floor > 0 && body.position.y <= state.halfHeight + 0.04;
      const lejos = Math.hypot(body.position.x, body.position.z) > 4;
      if (caídaVertical || inclinada || sobreMesa || lejos) {
        const causa = state.lastPullSpeed > velocidadMax * 0.72 ? "Jalaste demasiado rápido." : lejos ? "La torre se desplazó demasiado." : inclinada ? "La torre se inclinó más de la cuenta." : sobreMesa ? "Ese bloque sostenía demasiado peso." : "La torre cedió al perder su apoyo.";
        startWarningFall(causa);
        return;
      }
    }
  }
  function mostrarCaida(causa) {
    if (destruido || pantallaFinal) return;
    pantallaFinal = true;
    hud.classList.remove("j3-warning");
    audioTone("fall");
    const note = document.createElement("div"); note.className = "jg-fall-note";
    const joke = document.createElement("strong"); joke.textContent = frasesCaida[Math.floor(Math.random() * frasesCaida.length)];
    const why = document.createElement("small"); why.textContent = causa;
    const retry = button("Volver a armar 🧱"); retry.className += " jg-retry";
    retry.onclick = () => { intentos++; attemptLabel.textContent = "Intento " + intentos; pantallaFinal = false; saveState(false); reconstruir(); note.remove(); };
    note.append(joke, why, retry);
    wrap.append(note);
    saveState(false);
  }
  function setTorreVisible(visible) { mallas.forEach(mesh => { mesh.visible = visible && !mesh.userData.blockState.removed; }); }
  function reconstruir() {
    if (destruido) return;
    clearTimeout(temporizadorCaida);
    pendienteCaida = null;
    tensionActual = 0;
    hud.classList.remove("j3-warning", "j3-danger");
    arrastre = null;
    for (const state of estados) { world.removeBody(state.body); scene.remove(state.mesh); }
    estados.length = 0; mallas.length = 0; mensajesPartida = []; avisadoBloqueado = false;
    messageCard.hidden = true; messageCard.replaceChildren();
    mensajesPartida = [];
    torreViva = stateForPhysics(world, true);
    status.textContent = "La torre está lista. Elige un bloque y tira despacio.";
    updateProgress(); renderShelf();
    const retry = wrap.querySelector(".jg-retry"); if (retry) retry.closest(".jg-fall-note")?.remove();
  }

  function actualizarCamara() {
    colocarCamara();
  }
  const inicioOrbita = new Map();
  let pinchAnterior = 0;
  function onPointerDown(event) {
    event.preventDefault();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    if (pointers.size === 2) {
      if (arrastre) {
        arrastre.state.dragging = false;
        arrastre.state.body.type = CANNON.Body.DYNAMIC;
        arrastre.state.body.updateMassProperties();
        arrastre = null;
      }
      const [a, b] = [...pointers.values()];
      pinchAnterior = Math.hypot(a.x - b.x, a.y - b.y);
      return;
    }
    const taken = beginBlock(event);
    if (!taken) inicioOrbita.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }
  function onPointerMove(event) {
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const distancia = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchAnterior > 0) radioCamara = Math.max(8.5, Math.min(22, radioCamara * pinchAnterior / Math.max(1, distancia)));
      pinchAnterior = distancia; actualizarCamara(); return;
    }
    if (arrastre) { moverBloque(event); return; }
    const prev = inicioOrbita.get(event.pointerId);
    if (prev) {
      const dx = event.clientX - prev.x, dy = event.clientY - prev.y;
      anguloCamara -= dx * 0.008;
      inclinacionCamara = Math.max(0.6, Math.min(1.42, inclinacionCamara - dy * 0.005));
      prev.x = event.clientX; prev.y = event.clientY;
      actualizarCamara();
    }
  }
  function onPointerUp(event) {
    if (arrastre && arrastre.pointerId === event.pointerId) soltarBloque(event);
    pointers.delete(event.pointerId); inicioOrbita.delete(event.pointerId);
    if (pointers.size < 2) pinchAnterior = 0;
  }
  const onContextMenu = event => event.preventDefault();
  canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
  canvas.addEventListener("pointermove", onPointerMove, { passive: false });
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("contextmenu", onContextMenu);
  orbitButton.onclick = () => { anguloCamara += Math.PI / 2; actualizarCamara(); };
  centerButton.onclick = () => { radioCamara = Math.max(12, cantidadPisos * 1.12); anguloCamara = Math.PI * 0.22; inclinacionCamara = 1.12; actualizarCamara(); };
  muteButton.onclick = () => { silenciado = !silenciado; muteButton.textContent = silenciado ? "🔇 Silencio" : "🔊 Sonido"; muteButton.setAttribute("aria-pressed", String(silenciado)); if (!silenciado) audioTone("clack"); };

  function showTutorial() {
    if (stage.querySelector(".jg-tutorial")) return;
    const panel = document.createElement("div"); panel.className = "jg-tutorial"; panel.setAttribute("role", "dialog");
    const title = document.createElement("h3"); title.textContent = "Cómo jugar en 3D";
    const list = document.createElement("ol");
    ["Elige un bloque con borde dorado", "Jálalo despacio y sin sacudir", "Gira la cámara con un dedo en el fondo para ver todos los lados"].forEach(text => { const li = document.createElement("li"); li.textContent = text; list.append(li); });
    const done = button("Entendido");
    done.onclick = () => { try { localStorage.setItem(keyTutorial, "1"); } catch (e) {} panel.remove(); };
    panel.append(title, list, done); stage.append(panel);
  }
  helpButton.onclick = showTutorial;
  let tutorialVisto = false;
  try { tutorialVisto = localStorage.getItem(keyTutorial) === "1"; } catch (e) {}

  function resize() {
    const width = stage.clientWidth, height = stage.clientHeight;
    if (!width || !height || destruido) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  if (window.ResizeObserver) { observer = new ResizeObserver(resize); observer.observe(stage); }
  else window.addEventListener("resize", resize);
  disposables.push(() => window.removeEventListener("resize", resize));

  function hacerFisica(now) {
    if (destruido) return;
    const dt = Math.min(0.05, Math.max(0, (now - ultimoTiempo) / 1000));
    ultimoTiempo = now;
    if (arrastre) {
      const body = arrastre.state.body;
      const objetivo3 = arrastre.target;
      const dx = objetivo3.x - body.position.x, dy = objetivo3.y - body.position.y, dz = objetivo3.z - body.position.z;
      const distancia = Math.hypot(dx, dy, dz);
      const rapidez = Math.min(velocidadMax, dt > 0 ? distancia / dt : 0);
      arrastre.lastSpeed = rapidez;
      if (distancia > 0.0001) body.velocity.set(dx / distancia * rapidez, dy / distancia * rapidez, dz / distancia * rapidez);
      else body.velocity.set(0, 0, 0);
      body.angularVelocity.set(0, 0, 0);
      if (performance.now() - arrastre.lastSoundAt > 520 && distancia > 0.03) { audioTone("scrape"); arrastre.lastSoundAt = performance.now(); }
    }
    world.step(FIXED_STEP, dt, 6);
    for (const state of estados) {
      if (state.removed) continue;
      state.mesh.position.set(state.body.position.x, state.body.position.y, state.body.position.z);
      state.mesh.quaternion.set(state.body.quaternion.x, state.body.quaternion.y, state.body.quaternion.z, state.body.quaternion.w);
    }
    updateTension();
    checkCollapse();
    if (snow) {
      const attr = snow.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) - dt * 0.25;
        if (y < -0.2) y = cantidadPisos + 4;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(hacerFisica);
  }

  function cleanup(removeUI = false) {
    if (destruido) { if (removeUI) wrap.remove(); return; }
    destruido = true;
    cancelAnimationFrame(raf);
    animationFrames.forEach(id => cancelAnimationFrame(id));
    animationFrames.clear();
    timeouts.forEach(id => clearTimeout(id));
    timeouts.clear();
    clearTimeout(temporizadorCaida);
    observer?.disconnect();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("contextmenu", onContextMenu);
    orbitButton.onclick = null; centerButton.onclick = null; helpButton.onclick = null; muteButton.onclick = null;
    for (const state of estados) { world.removeBody(state.body); scene.remove(state.mesh); }
    if (window.__probarEstabilidadJenga3D === pruebaTreintaSegundos) delete window.__probarEstabilidadJenga3D;
    for (const body of world.bodies.slice()) world.removeBody(body);
    for (const disposable of disposables) {
      if (typeof disposable === "function") disposable();
      else disposable?.dispose?.();
    }
    renderer.dispose();
    renderer.forceContextLoss?.();
    if (audio) { try { audio.close(); } catch (e) {} }
    if (removeUI) wrap.remove();
  }
  // La prueba es manual para no congelar el primer render en celulares.
  window.__probarEstabilidadJenga3D = pruebaTreintaSegundos;
  registrarRollback(() => cleanup(true));
  dialog.addEventListener("close", () => cleanup(true), { once: true });
  // Si la carga asíncrona termina después de cerrar el diálogo, no iniciar el bucle.
  if (!dialog.open || destruido) { cleanup(); return; }

  renderShelf();
  updateProgress();
  resize();
  status.textContent = "Elige un bloque con borde dorado; arrastra despacio y gira desde el fondo.";
  if (saved.won) {
    makeFinal(Array.isArray(saved.winMessages) ? saved.winMessages : []);
    return;
  }
  if (!tutorialVisto) showTutorial();
  raf = requestAnimationFrame(hacerFisica);

  function sacarBloque(state) {
    extraerBloque(state);
  }
}

function crearMadera(THREE, semilla) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const tonos = ["#98613b", "#b17949", "#c18a52", "#d2a269", "#ab7041"];
  const base = tonos[semilla % tonos.length];
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#e2bd82"); grad.addColorStop(0.17, base); grad.addColorStop(0.52, "#d2a269"); grad.addColorStop(0.78, base); grad.addColorStop(1, "#79502f");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 128);
  let seed = semilla * 997 + 41;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 54; i++) {
    const y = random() * 128, alpha = 0.035 + random() * 0.1;
    ctx.strokeStyle = random() > 0.5 ? `rgba(255,238,190,${alpha})` : `rgba(67,38,19,${alpha})`;
    ctx.lineWidth = 1 + random() * 3; ctx.beginPath();
    ctx.moveTo(0, y); ctx.bezierCurveTo(130, y - 8, 340, y + 8, 512, y - 3); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.67, metalness: 0.015 });
  return material;
}

// Caja ligera con un chaflán pequeño para que la madera capture la luz en los bordes.
function crearCajaBiselada(THREE, largo, alto, ancho) {
  const bisel = Math.min(0.035, alto * 0.12, ancho * 0.035);
  const shape = new THREE.Shape();
  shape.moveTo(-largo / 2 + bisel, -alto / 2 + bisel);
  shape.lineTo(largo / 2 - bisel, -alto / 2 + bisel);
  shape.lineTo(largo / 2 - bisel, alto / 2 - bisel);
  shape.lineTo(-largo / 2 + bisel, alto / 2 - bisel);
  shape.closePath();
  const depth = Math.max(0.05, ancho - bisel * 2);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, curveSegments: 1, bevelEnabled: true,
    bevelSegments: 1, bevelSize: bisel, bevelThickness: bisel
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function agregarCandado(THREE, mesh, disposables, altura) {
  const canvas = document.createElement("canvas"); canvas.width = 96; canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.font = "72px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🔒", 48, 50);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material); sprite.scale.set(0.32, 0.32, 1); sprite.position.set(0, altura * 0.5 + 0.035, 0);
  mesh.add(sprite); disposables.push(texture, material);
}

function agregarPuntoTipo(THREE, mesh, tipo, largo, altura, disposables) {
  const colores = { mensaje: 0xc8102e, reto: 0x8655b3, vale: 0x329064 };
  const material = new THREE.MeshBasicMaterial({ color: colores[tipo] || 0xffffff, depthTest: false });
  const punto = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), material);
  punto.position.set(-largo * 0.45, altura * 0.5 + 0.035, 0);
  mesh.add(punto); disposables.push(punto.geometry, material);
}
