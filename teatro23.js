/* Día 23 · obra. El guion y las opciones viven en config.js. */
export function montarTeatro23(host, d, dialog) {
  const actos=(d.actos||[]).filter(a=>Array.isArray(a.lineas)&&a.lineas.length);
  const crear=(tag,clase="",valor="")=>{const e=document.createElement(tag);if(clase)e.className=clase;if(valor)e.textContent=valor;return e;};
  if(!actos.length){host.textContent="Falta el guion de la obra.";return;}
  const ctl=new AbortController(),on=(el,t,fn,o={})=>el.addEventListener(t,fn,{...o,signal:ctl.signal});
  const btn=(s,c="")=>{const e=crear("button","t23-btn "+c,s);e.type="button";return e;};
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,key="teatro_23",bucket=d.modoPrueba?"prueba":"normal";
  const firma=JSON.stringify(actos),choice=l=>Array.isArray(l?.eleccion?.opciones)&&l.eleccion.opciones.length>0,id=(a,l)=>a+":"+l;
  const limpio=()=>({a:0,l:0,fase:"linea",elecciones:{},terminado:false});
  let guardado={};try{guardado=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch(_){}
  let s=limpio(),reanuda=false;const prev=guardado[bucket];
  if(prev?.firma===firma&&prev.estado){
    const q=prev.estado;
    if(Number.isInteger(q.a)&&q.a>=0&&q.a<actos.length&&Number.isInteger(q.l)&&q.l>=0&&q.l<=actos[q.a].lineas.length){
      s={...limpio(),a:q.a,l:q.l,fase:q.fase};
      for(let a=0;a<actos.length;a++)actos[a].lineas.forEach((x,l)=>{const n=q.elecciones?.[id(a,l)];if(choice(x)&&Number.isInteger(n)&&n>=0&&n<x.eleccion.opciones.length)s.elecciones[id(a,l)]=n;});
      let pendiente=null;
      for(let a=0;a<=q.a&&pendiente===null;a++)for(let l=0;l<actos[a].lineas.length&&!(a===q.a&&l>=q.l);l++)if(choice(actos[a].lineas[l])&&s.elecciones[id(a,l)]==null){pendiente={a,l};break;}
      if(pendiente)Object.assign(s,{...pendiente,fase:"linea"});
      else{s.terminado=!!q.terminado&&q.a===actos.length-1&&q.l===actos.at(-1).lineas.length;if(!s.terminado&&s.l===actos[s.a].lineas.length)s.l--;const l=actos[s.a].lineas[s.l];if(!choice(l)||s.elecciones[id(s.a,s.l)]==null||!["frase","respuesta"].includes(s.fase))s.fase="linea";}
      reanuda=true;
    }
  }
  const save=()=>{try{const x=JSON.parse(localStorage.getItem(key)||"{}")||{};x[bucket]={firma,estado:{...s,elecciones:{...s.elecciones}}};localStorage.setItem(key,JSON.stringify(x));}catch(_){}};
  host.replaceChildren();if(d.modoPrueba)host.append(crear("div","t23-test","MODO PRUEBA"));
  const meta=crear("div","t23-meta"),actoTxt=crear("span"),mute=btn("🔊 Sonido");meta.append(actoTxt,mute);host.append(meta);
  const stage=crear("div","t23-stage"),set=crear("div","t23-set"),decor=crear("div","t23-decor"),floor=crear("div","t23-floor"),spot=crear("div","t23-spot");
  const frame=crear("div","t23-frame"),lights=crear("div","t23-footlights"),left=crear("div","t23-curtain t23-left"),right=crear("div","t23-curtain t23-right"),plaque=crear("div","t23-plaque");
  const opening=v=>{left.style.transform="translateX("+(-102*v)+"%)";right.style.transform="translateX("+(102*v)+"%)";};
  stage.append(set,left,right,frame,lights,plaque);set.append(decor,floor,spot);
  const loading=crear("div","t23-meta","Preparando la función…"),hint=crear("div","t23-meta"),open=btn("Abrir el telón 🎭","t23-primary");
  hint.append(crear("span","","Arrastra las cortinas para abrir 🎭"),open);
  const dialogBox=crear("div","t23-dialog"),speaker=crear("b","t23-speaker"),text=crear("p");dialogBox.tabIndex=0;dialogBox.setAttribute("role","button");dialogBox.append(speaker,text);
  const options=crear("div","t23-options"),actions=crear("div","t23-actions"),next=btn("Siguiente ▶","t23-primary"),skip=btn("Saltar al final");
  actions.append(next);if(d.modoPrueba)actions.append(skip);
  const out=crear("div","t23-out");out.hidden=true;host.append(loading,stage,hint,dialogBox,options,actions,out);

  const sources={
    oso:Object.fromEntries(["base","feliz","enamorado","sorprendido","impaciente","triste","riendo","abrazo","carta","dormido","comiendo","enojado"].map(p=>[p,"fotos/oso21/"+p+".png"])),
    raton:Object.fromEntries(["estandar","delantal","feliz","saludando","flores"].map(p=>[p,"fotos/raton23/"+p+".png"])),
    lego:{base:"fotos/teatro23/lego.png"}
  };
  let total=0,loaded=0;for(const p of Object.values(sources))total+=Object.keys(p).length;
  const actors={};
  for(const who of ["oso","raton","lego"]){
    const el=crear("div","t23-puppet t23-"+who),h=crear("div","t23-hang"),fallback=crear("span","t23-fallback",({oso:"🧸",raton:"🐭",lego:"💞"})[who]);
    el.style.setProperty("--ratio",({oso:".727",raton:".848",lego:"1"})[who]);h.append(fallback);el.append(h);set.append(el);
    actors[who]={el,h,fallback,imgs:{},valid:new Set(),pose:who==="raton"?"estandar":"base",visible:false,back:false};
    for(const [pose,src] of Object.entries(sources[who])){
      const im=crear("img");im.alt="";im.draggable=false;h.append(im);actors[who].imgs[pose]=im;
      const done=ok=>{if(ok)actors[who].valid.add(pose);loaded++;loading.textContent="Preparando la función… "+Math.round(loaded*100/total)+"%";if(loaded>=total)loading.hidden=true;showPose(who);};
      on(im,"load",()=>done(true),{once:true});on(im,"error",()=>done(false),{once:true});im.src=src;
    }
  }
  const showPose=who=>{const a=actors[who],fallback=who==="raton"?"estandar":"base",pose=a.valid.has(a.pose)?a.pose:a.valid.has(fallback)?fallback:null;for(const [p,im]of Object.entries(a.imgs))im.classList.toggle("t23-on",p===pose);a.fallback.hidden=!!pose;};
  const changeSet=()=>{const name=actos[Math.min(s.a,actos.length-1)].escenario;set.className="t23-set t23-"+(["cafe","jardin","sala"].includes(name)?name:"cafe");decor.replaceChildren();const bits=name==="jardin"?[["bench",""],["flowers","🌷 🌸 🌼 🌷 🌸"],["leaves","🍂  🍃  🍂"]]:name==="sala"?[["window",""],["tree","🎄"],["fire","🔥"]]:[["window",""],["counter",""],["cups","☕ ☕"],["sign","Café ✨"]];for(const [c,v]of bits)decor.append(crear("div","t23-"+c,v));};
  const current=()=>actos[s.a]?.lineas[s.l];
  const poseActors=(animate=true,curtain=false)=>{
    const cast=Object.fromEntries(["oso","raton","lego"].map(p=>[p,{visible:false,back:false,pose:p==="raton"?"estandar":"base"}]));
    const mark=(line,phase,n)=>{if(!line)return;for(const p of line.salenALosCostados||[])if(cast[p])Object.assign(cast[p],{visible:true,back:true});
      const setP=(p,pose,front=false)=>{if(!cast[p])return;cast[p].visible=true;if(front)cast[p].back=false;if(pose)cast[p].pose=pose;};
      if(line.entra)setP(line.entra,line.pose,true);if(line.personaje&&line.personaje!=="narrador")setP(line.personaje,line.pose);
      if(choice(line)){const op=line.eleccion.opciones[n];if(phase==="linea"&&!cast[line.eleccion.personaje].visible)setP(line.eleccion.personaje);if(op&&(phase==="frase"||phase==="respuesta"))setP(line.eleccion.personaje,op.pose);if(op&&phase==="respuesta")setP(op.respuesta?.personaje,op.respuesta?.pose);}
    };
    for(let a=0;a<=Math.min(s.a,actos.length-1);a++){if(a&&!actos[a].lineas.some(l=>l.salenALosCostados?.length))for(const p of Object.keys(cast))Object.assign(cast[p],{visible:false,back:false,pose:p==="raton"?"estandar":"base"});
      const end=a<s.a?actos[a].lineas.length:Math.min(s.l+1,actos[a].lineas.length);
      for(let l=0;l<end;l++){const line=actos[a].lineas[l],past=a<s.a||l<s.l||s.terminado,n=s.elecciones[id(a,l)];if(choice(line)&&past){mark(line,"frase",n);if(line.eleccion.opciones[n]?.respuesta)mark(line,"respuesta",n);}else mark(line,past?"linea":s.fase,n);}
    }
    const line=current(),n=s.elecciones[id(s.a,s.l)],op=choice(line)?line.eleccion.opciones[n]:null,sp=choice(line)?(s.fase==="respuesta"?op?.respuesta?.personaje:line.eleccion.personaje):line?.personaje;
    const positions={oso:22,raton:77,lego:50};
    for(const p of ["oso","raton","lego"]){const a=actors[p],r=cast[p],back=r.back&&!curtain,el=a.el;el.hidden=!r.visible&&!curtain;el.className="t23-puppet t23-"+p+(sp===p?" t23-speaking":"")+(back?" t23-back":"");const scale=Math.max(.4,Math.min(1.4,Number(d.escala?.[p])||1));el.style.setProperty("--pos",(back?(p==="oso"?10:90):positions[p])+"%");el.style.setProperty("--alto",Math.min(80,57*scale*(back ? .72 : 1))+"%");el.style.setProperty("--turn",p==="raton"?"0.5s":p==="lego"?"1s":"0s");a.pose=curtain?(p==="oso"?"feliz":p==="raton"?"saludando":"base"):r.pose;showPose(p);a.h.classList.remove("t23-enter");if(animate&&line?.entra===p){void a.h.offsetWidth;a.h.classList.add("t23-enter");}}
    spot.style.setProperty("--luz-x",(positions[sp]||50)+"%");spot.style.opacity=sp==="narrador"?".35":"1";
  };
  let mode=s.terminado?"done":reanuda?"play":"intro",raf=0,closed=false,now=0,last=0,phaseTime=0,drag=null;
  let chars=[],printed=0,typed=false,chosenText="",answerBtn=null,letterText="",letterChars=[],letterIndex=0;
  let audio=null,silent=false,nextMusic=0,effects=[];
  const confetti=(where,n=18)=>{if(reduce)return;for(let i=0;i<n;i++){const e=crear("span","cl-heart",i%5===0?"🌹":"💖");e.style.setProperty("--x",(4+Math.random()*92)+"%");e.style.setProperty("--y",(12+Math.random()*75)+"%");e.style.setProperty("--s",(14+Math.random()*15)+"px");e.style.setProperty("--delay",(Math.random()*.65)+"s");where.append(e);effects.push({el:e,left:2.2});}};
  const vibrate=ms=>{try{navigator.vibrate?.(ms);}catch(_){}};
  const audioReady=()=>{if(silent||closed)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!audio)audio=new C();if(audio.state==="suspended"&&!document.hidden)audio.resume().catch(()=>{});}catch(_){}};
  const tone=(hz,duration=.16,volume=.022,delay=0,type="sine")=>{if(!audio||silent||audio.state!=="running"||document.hidden)return;try{const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.02);}catch(_){}};
  let noiseBuffer=null;
  const noise=(duration=.35,frequency=850,volume=.025)=>{
    if(!audio||silent||audio.state!=="running"||document.hidden)return;
    try{if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
      const t=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();src.buffer=noiseBuffer;filter.type="bandpass";filter.frequency.value=frequency;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+duration);src.connect(filter);filter.connect(g);g.connect(audio.destination);src.start(t);src.stop(t+duration);
    }catch(_){}
  };
  const chime=()=>[523,659,784].forEach((x,i)=>tone(x,.3,.025,i*.1));
  on(host,"pointerdown",audioReady,{capture:true});on(host,"keydown",audioReady,{capture:true});
  on(mute,"click",()=>{silent=!silent;mute.textContent=silent?"🔇 Activar sonido":"🔊 Sonido";if(silent)audio?.suspend().catch(()=>{});else audioReady();});

  const renderOptions=()=>{
    options.replaceChildren();const line=current();
    if(!choice(line)||s.fase!=="linea")return;
    line.eleccion.opciones.forEach((o,i)=>{const b=btn(o.texto);b.dataset.option=String(i);options.append(b);});
  };
  const finishTyping=()=>{
    printed=chars.length;typed=true;text.textContent=chars.join("");
    if(mode==="play"){renderOptions();next.disabled=choice(current())&&s.fase==="linea";}
  };
  const showLine=(animate=true)=>{
    mode="play";hint.hidden=true;plaque.hidden=true;dialogBox.hidden=false;actions.hidden=false;
    const line=current();if(!line)return;
    poseActors(animate);
    actoTxt.textContent="Acto "+(s.a+1)+" de "+actos.length;
    const op=choice(line)?line.eleccion.opciones[s.elecciones[id(s.a,s.l)]]:null;
    let v=line;
    if(choice(line)){
      if(s.fase==="linea")v={...line.eleccion,text:line.eleccion.pregunta};
      else if(s.fase==="frase"&&op)v={...line.eleccion,text:op.texto};
      else if(s.fase==="respuesta"&&op)v=op.respuesta||line.eleccion;
    }
    const narrator=!v.personaje||v.personaje==="narrador";
    speaker.textContent=narrator?"Narrador":v.nombre||({oso:"Oso",raton:"Tati",lego:"Oso y Tati"})[v.personaje]||v.personaje;
    dialogBox.classList.toggle("t23-narrador",narrator);
    chars=Array.from(String(v.texto||""));printed=0;typed=reduce;text.textContent="";next.disabled=false;options.replaceChildren();
    if(reduce||!chars.length)finishTyping();
  };
  on(options,"click",e=>{
    const b=e.target.closest("button[data-option]");if(!b||mode!=="play"||s.fase!=="linea")return;
    const n=Number(b.dataset.option),line=current();if(!line?.eleccion.opciones[n])return;
    s.elecciones[id(s.a,s.l)]=n;s.fase="frase";save();vibrate(40);chime();showLine(false);
  });
  const beginIntermission=()=>{mode="intermission";phaseTime=0;opening(0);plaque.hidden=true;dialogBox.hidden=true;options.replaceChildren();next.disabled=true;chime();};
  const endPlay=()=>{s.a=actos.length-1;s.l=actos.at(-1).lineas.length;s.fase="linea";s.terminado=true;save();mode="bow";phaseTime=0;opening(0);plaque.hidden=true;dialogBox.hidden=true;options.replaceChildren();next.disabled=true;};
  const advance=()=>{
    if(mode!=="play")return;
    if(!typed){finishTyping();return;}
    const line=current();
    if(choice(line)){
      if(s.fase==="linea")return;
      const op=line.eleccion.opciones[s.elecciones[id(s.a,s.l)]];
      if(s.fase==="frase"&&op?.respuesta){s.fase="respuesta";save();showLine(false);return;}
    }
    s.fase="linea";s.l++;
    if(s.l>=actos[s.a].lineas.length){
      if(s.a===actos.length-1){endPlay();return;}
      s.a++;s.l=0;save();beginIntermission();return;
    }
    save();showLine(true);
  };
  on(next,"click",advance);on(dialogBox,"click",advance);
  on(dialogBox,"keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();advance();}});

  let envelope=btn("Para Oso 💌","t23-primary t23-envelope");envelope.hidden=true;stage.append(envelope);
  let letterBox=null,letterBody=null,letterButton=null,letterFull="",letterArray=[];
  const summary=()=>{
    const list=crear("ul");
    for(let a=0;a<actos.length;a++)actos[a].lineas.forEach((line,l)=>{
      const op=line.eleccion?.opciones?.[s.elecciones[id(a,l)]];
      if(op)list.append(crear("li","",(actos[a].titulo||"Acto "+(a+1))+" · "+op.texto));
    });
    return list;
  };
  const finalScreen=(append=false)=>{
    if(!s.terminado)return;
    mode="done";const prize=crear("div","prize");
    prize.append(crear("h3","",d.final?.titulo||"¡Fin de la función! 👏💖"),crear("p","",d.final?.msg||""));
    if(!append)out.replaceChildren();
    out.append(prize,crear("h4","","Tus frases en la obra"),summary());
    if(!append){confetti(out,16);out.scrollIntoView({block:"nearest",behavior:reduce?"auto":"smooth"});}
  };
  const showLetter=(direct=false)=>{
    if(!s.terminado)return;
    mode="letter";envelope.hidden=true;out.hidden=false;out.replaceChildren();
    letterBox=crear("div","t23-letter");letterBox.append(crear("h3","",d.carta?.titulo||"La última cartita 💌"));
    letterBody=crear("p");letterFull=d.carta?.msg||"";letterArray=Array.from(letterFull);
    let li=0;
    letterButton=btn("Ver final 👏💖","t23-primary");letterButton.hidden=true;
    on(letterButton,"click",()=>finalScreen());
    letterBox.append(letterBody,letterButton);out.append(letterBox);dialogBox.hidden=true;actions.hidden=true;
    const complete=()=>{li=letterArray.length;letterBody.textContent=letterFull;letterButton.hidden=false;};
    letterBox.complete=complete;
    if(direct||reduce)complete();
    if(direct)finalScreen(true);
    else{confetti(out,20);chime();out.scrollIntoView({block:"nearest",behavior:reduce?"auto":"smooth"});}
    letterBox.update=dt=>{if(li>=letterArray.length)return;li=Math.min(letterArray.length,li+dt*43);letterBody.textContent=letterArray.slice(0,Math.floor(li)).join("");if(li>=letterArray.length)letterButton.hidden=false;};
  };
  on(envelope,"click",()=>showLetter());
  on(out,"pointerdown",e=>{if(mode==="letter"&&e.target!==letterButton)letterBox?.complete();});
  on(out,"keydown",e=>{if(mode==="letter"&&e.target!==letterButton&&(e.key==="Enter"||e.key===" "))letterBox?.complete();});
  on(skip,"click",()=>{
    if(!d.modoPrueba)return;
    for(let a=0;a<actos.length;a++)actos[a].lineas.forEach((line,l)=>{if(choice(line)&&s.elecciones[id(a,l)]==null)s.elecciones[id(a,l)]=0;});
    s.a=actos.length-1;s.l=actos.at(-1).lineas.length;s.fase="linea";s.terminado=true;save();
    opening(1);poseActors(false,true);stage.classList.remove("t23-interactive");hint.hidden=true;plaque.hidden=true;showLetter(true);
  });

  const beginCurtain=()=>{
    if(mode!=="intro")return;
    mode="opening";phaseTime=0;opening(1);plaque.hidden=true;hint.hidden=true;stage.classList.remove("t23-interactive","t23-drag");
    noise(.5,850,.035);chime();vibrate(45);save();
  };
  // Abrir la puerta y arrastrar el telón convergen en la misma transición.
  on(open,"click",beginCurtain);
  on(stage,"pointerdown",e=>{
    if(mode!=="intro"||!e.isPrimary)return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,progress:0};
    stage.classList.add("t23-drag");stage.setPointerCapture(e.pointerId);
  });
  on(stage,"pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;drag.progress=Math.min(1,Math.abs(e.clientX-drag.x)/Math.max(1,stage.clientWidth*.44));opening(drag.progress);});
  const release=ok=>{if(!drag)return;const yes=ok&&drag.progress>=.6;drag=null;stage.classList.remove("t23-drag");if(yes)beginCurtain();else opening(0);};
  on(stage,"pointerup",()=>release(true));on(stage,"pointercancel",()=>release(false));on(stage,"lostpointercapture",()=>release(false));

  const playFinalSequence=()=>{
    if(phaseTime>=(reduce ? .15 : .7)&&!stage.classList.contains("t23-bow")){
      opening(1);poseActors(false,true);stage.classList.add("t23-bow");noise(.5,1200,.025);chime();confetti(stage,24);vibrate([45,35,60]);
    }
    if(phaseTime>=(reduce ? .4 : 4)){stage.classList.remove("t23-bow");mode="envelope";envelope.hidden=false;}
  };
  let lastTick=0;
  const animar=t=>{
    raf=0;if(closed||document.hidden)return;
    const dt=last?Math.min(.1,(t-last)/1000):0;last=t;now+=dt;phaseTime+=dt;
    if(audio&&!silent&&mode!=="intro"&&now>=nextMusic){
      const song=[523,659,784,659,587,698,784,698,659,784,880,784],i=Math.floor(now/.48)%song.length;
      tone(song[i],.35,.011);if(i%3===0)tone(i<6?262:294,.4,.008);nextMusic=now+.48;
    }
    if(mode==="opening"&&phaseTime>=(reduce ? .1 : .65)){stage.classList.remove("t23-interactive");showLine(true);}
    else if(mode==="intermission"){
      const close=reduce?.1:.6;
      if(phaseTime>=close&&phaseTime<close+2){plaque.hidden=false;plaque.textContent=actos[s.a].titulo||"Acto "+(s.a+1);}
      else if(phaseTime>=close+2&&phaseTime<close+2.7){if(!plaque.hidden){plaque.hidden=true;changeSet();poseActors(false);opening(1);}}
      else if(phaseTime>=close+2.7){plaque.hidden=true;opening(1);showLine(true);}
    } else if(mode==="bow")playFinalSequence();
    if(mode==="play"&&!typed){
      printed=Math.min(chars.length,printed+dt*39);text.textContent=chars.slice(0,Math.floor(printed)).join("");
      if(now-lastTick>.12){tone(700,.035,.007);lastTick=now;}
      if(printed>=chars.length)finishTyping();
    } else if(mode==="letter")letterBox?.update?.(dt);
    for(let i=effects.length-1;i>=0;i--){effects[i].left-=dt;if(effects[i].left<=0){effects[i].el.remove();effects.splice(i,1);}}
    if(mode!=="intro"||effects.length)raf=requestAnimationFrame(animar);else last=0;
  };
  const pause=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0;host.classList.add("t23-paused");release(false);if(audio?.state==="running")audio.suspend().catch(()=>{});};
  on(document,"visibilitychange",()=>{if(document.hidden)pause();else if(!closed){host.classList.remove("t23-paused");if(audio&&!silent)audioReady();if(!raf)raf=requestAnimationFrame(animar);}});
  on(dialog,"close",()=>{closed=true;pause();ctl.abort();if(audio)audio.close().catch(()=>{});},{once:true});

  if(s.terminado){
    opening(1);poseActors(false,true);hint.hidden=true;plaque.hidden=true;stage.classList.remove("t23-interactive");
    actoTxt.textContent="Fin de la función";showLetter(true);
  }else if(reanuda){
    opening(1);stage.classList.remove("t23-interactive");showLine(false);
  }else{
    actoTxt.textContent="Antes de la función";stage.classList.add("t23-interactive");
    dialogBox.hidden=true;actions.hidden=true;next.disabled=true;plaque.textContent=d.titulo||"Teatro de marionetas";plaque.hidden=false;
  }
  if(!document.hidden)raf=requestAnimationFrame(animar);
}
