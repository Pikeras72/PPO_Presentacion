/* Bipi y las cuatro piezas — navegación, cuaderno de Bipi, tableta de campo y vista de ponente.
   El texto aparece completo al instante; las animaciones del robot arrancan al entrar cada página.
   Teclas: → / espacio / AvPág avanzar · ← / RePág volver ·
           A / B / C responder la votación · F pantalla completa · P vista de ponente · M pausar efectos · H ocultar progreso. */
(() => {
  "use strict";
  const escenas = [...document.querySelectorAll(".escena")];
  const N = escenas.length;
  const tipo = i => escenas[i].dataset.tipo;
  const pasosMax = escenas.map(s => Math.max(0, ...[...s.querySelectorAll("[data-paso]")].map(b => +b.dataset.paso)));
  const titulo = i => {
    const s = escenas[i];
    if (tipo(i) === "diario") return (s.querySelector(".dia")?.textContent || "") + " · " + (s.querySelector("h2")?.textContent || "");
    return s.dataset.titulo || "Portada";
  };
  const notas = i => (escenas[i].querySelector(".notas")?.textContent || "").trim();

  if (new URLSearchParams(location.search).has("ponente")) { vistaPonente(); return; }

  /* ---------- escala ---------- */
  const esc = document.getElementById("escenario");
  const ajustar = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); esc.style.transform = `scale(${k}) translate(-50%, -50%)`; };
  addEventListener("resize", ajustar); ajustar();

  const crt = document.getElementById("crt"), term = document.getElementById("term");
  const placa = document.querySelector("#crt .placa");
  const encendido = crt.querySelector(".encendido"), destello = crt.querySelector(".destello"), marco = crt.querySelector(".tableta");
  const pagina = document.querySelector("#pagina .contenido");
  const negro = document.getElementById("negro");

  /* ---------- aparición de bloques (sin efecto de escritura) ---------- */
  function ver(el, inmediato) {
    el.querySelectorAll(".trazo").forEach(p => {
      const L = p.getTotalLength ? p.getTotalLength() : 0;
      if (!L || inmediato) return;
      gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: .9, ease: "power2.inOut", onComplete: () => gsap.set(p, { strokeDasharray: "none" }) });
    });
    el.querySelectorAll(".hueco").forEach(cargarMedia);
    if (el.matches(".hueco")) cargarMedia(el);
  }
  function mostrarBloques(bloques, inmediato) {
    bloques = bloques.filter(Boolean);
    bloques.forEach(b => ver(b, inmediato));
    if (!inmediato) gsap.fromTo(bloques, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .35, stagger: .08, ease: "power2.out", clearProps: "transform" });
  }

  /* ---------- medios de los huecos ---------- */
  function cargarMedia(f) {
    if (f.dataset.cargando) return;
    f.dataset.cargando = 1;
    const src = f.dataset.media;
    if (!src) return;
    if (f.dataset.tipo === "video" || /\.(mp4|webm)$/i.test(src)) {
      const v = document.createElement("video");
      Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, src });
      v.addEventListener("loadeddata", () => { f.classList.add("cargado"); f.appendChild(v); v.play().catch(() => {}); });
    } else {
      const img = new Image();
      img.onload = () => { f.classList.add("cargado"); f.appendChild(img); };
      img.src = src;
    }
  }

  /* ---------- transiciones de la tableta ---------- */
  function encenderCRT(instantaneo) {
    crt.classList.add("activa"); document.body.classList.add("en-terminal");
    gsap.killTweensOf([crt, encendido, destello, marco]);
    if (instantaneo) { gsap.set(crt, { opacity: 1 }); gsap.set(marco, { y: 0, rotation: 0, opacity: 1 }); gsap.set(encendido, { opacity: 1, x: 0 }); return gsap.timeline(); }
    const tl = gsap.timeline();
    tl.set(encendido, { opacity: 0, x: 0 });
    tl.fromTo(crt, { opacity: 0 }, { opacity: 1, duration: .35 });
    tl.fromTo(marco, { y: 160, rotation: -1.5, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .55, ease: "power3.out" }, "<");
    tl.fromTo(destello, { opacity: .55 }, { opacity: 0, duration: .5 }, "-=.1");
    tl.to(encendido, { opacity: 1, duration: .3 }, "<");
    return tl;
  }
  function apagarCRT(alAcabar) {
    gsap.killTweensOf([crt, encendido, destello, marco]);
    const tl = gsap.timeline({ onComplete: () => { crt.classList.remove("activa"); document.body.classList.remove("en-terminal"); gsap.set(crt, { opacity: 1 }); alAcabar && alAcabar(); } });
    tl.to(encendido, { opacity: 0, duration: .2 });
    tl.to(marco, { y: 160, rotation: 1.5, opacity: 0, duration: .4, ease: "power2.in" }, "-=.05");
    tl.to(crt, { opacity: 0, duration: .35, ease: "power1.out" }, "-=.15");
    return tl;
  }
  function interferencia(alMedio) {
    const tl = gsap.timeline();
    tl.to(encendido, { x: -90, opacity: 0, duration: .18, ease: "power2.in" });
    tl.call(alMedio);
    tl.set(encendido, { x: 90 });
    tl.to(encendido, { x: 0, opacity: 1, duration: .28, ease: "power2.out" });
    return tl;
  }

  /* ---------- montar cada tipo de escena ---------- */
  let cur = -1, paso = 0, ocupado = false;

  function montarTerminal(i, k, instantaneo) {
    const s = escenas[i];
    const tit = s.dataset.titulo;
    term.innerHTML = `<div class="cab"><span>TABLETA DE CAMPO · PROYECTO BIPI</span><span class="concepto">CONCEPTO · ${s.dataset.concepto || ""}</span></div>`
      + (tit ? `<h3>${tit}</h3>` : "")
      + [...s.children].filter(c => !c.matches(".notas")).map(c => c.outerHTML).join("");
    placa.textContent = i ? `PROYECTO BIPI · ${i}` : "PROYECTO BIPI";
    visibilidadBloques(k);
    const visibles = [...term.querySelectorAll("[data-paso]")].filter(b => !b.classList.contains("oculto"));
    if (instantaneo) { mostrarBloques(visibles, true); return; }
    mostrarBloques([term.querySelector("h3"), ...visibles], false);
  }
  function visibilidadBloques(k) {
    term.querySelectorAll("[data-paso]").forEach(b => {
      const hasta = b.dataset.hasta !== undefined ? +b.dataset.hasta : Infinity;
      b.classList.toggle("oculto", !(+b.dataset.paso <= k && k <= hasta));
    });
  }
  function montarDiario(i, instantaneo) {
    const s = escenas[i];
    Lab.entrar(s.dataset.anim);
    pagina.innerHTML = "";
    const clon = s.cloneNode(true);
    clon.querySelector(".notas")?.remove();
    const dia = clon.querySelector(".dia"), h2 = clon.querySelector("h2"), cuerpo = clon.querySelector(".cuerpo");
    pagina.append(dia, h2);
    pagina.insertAdjacentHTML("beforeend", `<svg class="subrayado" viewBox="0 0 590 24" preserveAspectRatio="none"><path d="M4 14 C 90 4, 190 22, 300 12 S 500 6, 586 15"/></svg>`);
    pagina.append(cuerpo);
    if (s.dataset.concepto) pagina.insertAdjacentHTML("beforeend", `<p class="etiqueta">${s.dataset.concepto}</p>`);
    pagina.insertAdjacentHTML("beforeend", `<p class="num-pag">${i}</p>`);
    pagina.querySelectorAll("video").forEach(v => { v.muted = true; v.play().catch(() => {}); });
    gsap.fromTo("#pagina", { x: 60, opacity: 0, rotation: 3 }, { x: 0, opacity: 1, rotation: 1.5, duration: instantaneo ? 0 : .6, ease: "power3.out" });
    const sub = pagina.querySelector(".subrayado path"), L = sub.getTotalLength();
    if (instantaneo) { Lab.completar(); return; }
    gsap.fromTo(sub, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: .5, delay: .4, ease: "power2.out" });
    gsap.from(pagina.querySelectorAll(".cuerpo > *"), { opacity: 0, y: 10, duration: .35, stagger: .08, delay: .3, ease: "power2.out" });
    Lab.iniciar();
  }

  /* ---------- navegación ---------- */
  function irA(n, k = 0, instantaneo = false) {
    if (n < 0 || n >= N) return;
    const antes = cur;
    const deTerminal = antes >= 0 && tipo(antes) === "terminal";
    cur = n; paso = Math.min(k, pasosMax[n]);
    actualizar();

    if (tipo(n) === "terminal") {
      if (instantaneo || antes < 0 && n > 0) { encenderCRT(true); montarTerminal(n, paso, true); return; }
      if (deTerminal) { ocupado = true; interferencia(() => { montarTerminal(n, paso, false); ocupado = false; }); return; }
      term.innerHTML = "";
      ocupado = true;
      encenderCRT(false).call(() => { montarTerminal(n, paso, false); ocupado = false; });
    } else {
      if (instantaneo) { crt.classList.remove("activa"); document.body.classList.remove("en-terminal"); montarDiario(n, true); return; }
      if (deTerminal) {
        ocupado = true;
        Lab.entrar(escenas[n].dataset.anim);
        pagina.innerHTML = "";
        apagarCRT(() => { ocupado = false; if (cur === n) montarDiario(n, false); });
      } else {
        ocupado = true;
        gsap.to(negro, { opacity: 1, duration: .35, onComplete: () => { montarDiario(n, false); gsap.to(negro, { opacity: 0, duration: .5 }); ocupado = false; } });
      }
    }
  }

  function siguiente() {
    if (ocupado || cur < 0) return;
    if (tipo(cur) === "terminal" && paso < pasosMax[cur]) {
      paso++;
      const b = [...term.querySelectorAll(`[data-paso="${paso}"]`)];
      visibilidadBloques(paso);
      mostrarBloques(b, false);
      actualizar();
      return;
    }
    if (cur < N - 1) irA(cur + 1);
  }
  function anterior() {
    if (ocupado || cur < 0) return;
    // dentro de una tableta con varios pasos: volver solo un paso, sin repetir animaciones
    if (tipo(cur) === "terminal" && paso > 0) {
      paso--;
      const todos = [...term.querySelectorAll("[data-paso]")];
      gsap.killTweensOf(todos);
      visibilidadBloques(paso);
      const visibles = todos.filter(b => !b.classList.contains("oculto"));
      gsap.set(visibles, { opacity: 1, clearProps: "transform" });
      mostrarBloques(visibles, true);
      actualizar();
      return;
    }
    if (cur > 0) irA(cur - 1, pasosMax[cur - 1], true);
  }

  /* ---------- consultas a la sala ---------- */
  function responder(c, op) {
    if (!c || c.dataset.respondida) return;
    c.dataset.respondida = op;
    const ok = c.dataset.correcta;
    c.querySelectorAll("button[data-op]").forEach(b => {
      if (b.dataset.op === ok) b.classList.add("correcta");
      if (b.dataset.op === op && op !== ok) b.classList.add("mal");
    });
    const v = c.querySelector(".veredicto"), j = c.querySelector(".just");
    v.textContent = op === ok ? `Respuesta ${op}: ¡correcto!` : `Respuesta ${op}: no. La buena era la ${ok}.`;
    v.className = "veredicto " + (op === ok ? "" : "alerta");
    j.hidden = false;
    mostrarBloques([v, j], false);
    gsap.fromTo(c.querySelector(op === ok ? ".correcta" : ".mal"), { scale: 1.12 }, { scale: 1, duration: .5, ease: "elastic.out(1, .4)" });
  }
  term.addEventListener("click", e => {
    const b = e.target.closest("button[data-op]");
    if (b) responder(b.closest(".consulta"), b.dataset.op);
  });

  /* ---------- progreso, teclado y ponente ---------- */
  const barra = document.getElementById("progreso");
  function actualizar() {
    barra.style.width = (cur / (N - 1) * 100) + "%";
    history.replaceState(null, "", "#" + cur + (paso ? "." + paso : ""));
    emitir();
  }
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); siguiente(); }
    else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); anterior(); }
    else if (/^[abcABC]$/.test(k)) {
      const c = [...term.querySelectorAll(".consulta")].find(x => !x.classList.contains("oculto") && !x.dataset.respondida);
      if (c && crt.classList.contains("activa")) responder(c, k.toUpperCase());
    }
    else if (k === "Home") irA(0, 0, true);
    else if (k === "End") irA(N - 1, 0, true);
    else if (k === "f" || k === "F") { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
    else if (k === "m" || k === "M") document.body.classList.toggle("quieto");
    else if (k === "h" || k === "H") document.body.classList.toggle("sin-progreso");
    else if (k === "p" || k === "P") abrirPonente();
  });
  /* ---------- móvil y tableta: tocar o deslizar ---------- */
  // Tocar el tercio izquierdo vuelve, el resto avanza. Deslizar hacia la izquierda o hacia arriba avanza.
  // Solo para dedo o lápiz: con ratón la presentación se sigue llevando con el teclado o el mando.
  let toque = null;
  addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    toque = { x: e.clientX, y: e.clientY, t: Date.now() };
  });
  addEventListener("pointercancel", () => { toque = null; });
  addEventListener("pointerup", e => {
    if (!toque || e.pointerType === "mouse" || !e.isPrimary) return;
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    const lento = Date.now() - toque.t > 800;
    toque = null;
    if (e.target.closest("button, a, video, input")) return; // los botones de las votaciones van aparte
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 40) {
      if (Math.abs(dx) > Math.abs(dy)) { if (dx < 0) siguiente(); else anterior(); }
      else { if (dy < 0) siguiente(); else anterior(); }
    } else if (!lento) {
      if (e.clientX < innerWidth / 3) anterior(); else siguiente();
    }
  });
  if (matchMedia("(pointer: coarse)").matches) {
    document.getElementById("ayuda").textContent = "Toca a la derecha para avanzar · a la izquierda para volver · o desliza";
  }
  setTimeout(() => { document.getElementById("ayuda").style.opacity = 0; }, 8000);

  let ventana = null;
  function abrirPonente() { ventana = window.open(location.pathname + "?ponente", "ponente-ppo", "width=1150,height=780"); }
  function emitir() { if (ventana && !ventana.closed) ventana.postMessage({ ppo: "estado", cur, paso }, "*"); }
  addEventListener("message", e => {
    if (!ventana || e.source !== ventana || !e.data || !e.data.ppo) return;
    const d = e.data;
    if (d.ppo === "sig") siguiente(); else if (d.ppo === "ant") anterior(); else if (d.ppo === "hola") emitir();
  });

  /* ---------- arranque ---------- */
  Lab.construir();
  document.fonts.ready.then(() => {
    const [h0, h1] = (location.hash.slice(1) || "0").split(".").map(Number);
    const n = isNaN(h0) ? 0 : Math.max(0, Math.min(N - 1, h0));
    if (n === 0 && !h1) irA(0, 0, false); else irA(n, isNaN(h1) ? 0 : h1, true);
  });

  /* ================= vista de ponente ================= */
  function vistaPonente() {
    document.body.className = "ponente";
    document.getElementById("escenario").remove();
    document.getElementById("guion").style.display = "none";
    const t = escenas.map((_, i) => titulo(i)), nt = escenas.map((_, i) => notas(i));
    document.body.insertAdjacentHTML("beforeend", `
      <div id="ponente">
        <div><h1 id="pt"></h1><p class="sub" id="ps"></p><div class="nota" id="pn"></div></div>
        <div class="lado">
          <div class="caja"><p class="k">TIEMPO</p><p class="reloj" id="pr">00:00</p></div>
          <div class="caja"><p class="k">SIGUIENTE</p><p class="v" id="psig"></p></div>
          <div class="botones"><button id="pb-ant">← ANTERIOR</button><button id="pb-sig">SIGUIENTE →</button></div>
          <button id="pb-reloj">REINICIAR TIEMPO</button>
        </div>
      </div>`);
    const madre = window.opener;
    const enviar = m => madre && !madre.closed && madre.postMessage(m, "*");
    let inicio = null;
    const pintar = (c, k) => {
      document.getElementById("pt").textContent = t[c];
      document.getElementById("ps").textContent = `ESCENA ${c} DE ${N - 1} · ${tipo(c) === "diario" ? "CUADERNO DE BIPI" : "TABLETA"} · PASO ${k} DE ${pasosMax[c]}`;
      document.getElementById("pn").textContent = nt[c];
      document.getElementById("psig").textContent = k < pasosMax[c] ? "Siguiente bloque de esta pantalla" : c < N - 1 ? t[c + 1] : "Fin";
    };
    addEventListener("message", e => {
      if (e.source !== madre || !e.data || e.data.ppo !== "estado") return;
      if (inicio === null && (e.data.cur > 0 || e.data.paso > 0)) inicio = Date.now();
      pintar(e.data.cur, e.data.paso);
    });
    addEventListener("keydown", e => {
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); enviar({ ppo: "sig" }); }
      if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); enviar({ ppo: "ant" }); }
    });
    document.getElementById("pb-sig").onclick = () => enviar({ ppo: "sig" });
    document.getElementById("pb-ant").onclick = () => enviar({ ppo: "ant" });
    document.getElementById("pb-reloj").onclick = () => { inicio = Date.now(); };
    setInterval(() => {
      const s = inicio ? Math.floor((Date.now() - inicio) / 1000) : 0;
      document.getElementById("pr").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 500);
    pintar(0, 0);
    enviar({ ppo: "hola" });
  }
})();
