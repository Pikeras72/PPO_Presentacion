/* Bipi: esqueleto articulado en SVG animado con GSAP.
   Ángulos en grados; positivo = gira en sentido horario (con el robot mirando a la derecha,
   una cadera positiva lleva el pie hacia atrás y una rodilla positiva dobla la pierna hacia atrás). */
window.Robot = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const L1 = 100, L2 = 100, PIE = 20;      // muslo, tibia y altura del pie
  const SUELO = 880;                       // línea del suelo en el mundo
  const ZANCADA = 300;                     // píxeles del mundo por ciclo de paso
  const BORDE = "#1d2123";
  const rad = g => g * Math.PI / 180;
  const mk = (tag, at, padre) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (padre) padre.appendChild(e);
    return e;
  };

  const NARANJA = "#ee7a2d", MOSTAZA = "#e0a83a", MOSTAZA_O = "#b9832a", GRIS_O = "#3b4248";

  function pierna(padre, c) {
    const muslo = mk("g", {}, padre);
    mk("rect", { x: -15, y: -14, width: 30, height: L1 + 18, rx: 13, fill: c, stroke: BORDE, "stroke-width": 4 }, muslo);
    mk("path", { d: `M-15 18 Q0 10 15 18 L13 ${L1 - 24} Q0 ${L1 - 16} -13 ${L1 - 24} Z`, fill: MOSTAZA, stroke: BORDE, "stroke-width": 3 }, muslo);
    const tibia = mk("g", {}, muslo);
    mk("rect", { x: -12, y: -8, width: 24, height: L2 + 12, rx: 11, fill: c, stroke: BORDE, "stroke-width": 4 }, tibia);
    mk("path", { d: `M8 16 V${L2 - 26}`, stroke: "#ffffff", "stroke-width": 4, opacity: .25, "stroke-linecap": "round" }, tibia);
    const pie = mk("g", {}, tibia);
    mk("path", { d: "M-24 2 L46 2 Q64 4 66 16 L66 22 L-26 22 Q-30 10 -24 2 Z", fill: GRIS_O, stroke: BORDE, "stroke-width": 3 }, pie);
    mk("path", { d: "M-24 18 H64", stroke: NARANJA, "stroke-width": 5 }, pie);
    mk("circle", { cx: 0, cy: L2, r: 11, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, tibia);
    mk("circle", { cx: 0, cy: L1, r: 16, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, muslo);
    mk("circle", { cx: 0, cy: L1, r: 6, fill: GRIS_O }, muslo);
    mk("circle", { cx: 0, cy: 0, r: 17, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, muslo);
    mk("circle", { cx: 0, cy: 0, r: 6, fill: GRIS_O }, muslo);
    return { muslo, tibia, pie };
  }

  function brazo(padre, c) {
    const hombro = mk("g", {}, padre);
    mk("rect", { x: -11, y: -6, width: 22, height: 80, rx: 11, fill: c, stroke: BORDE, "stroke-width": 4 }, hombro);
    const ante = mk("g", {}, hombro);
    mk("rect", { x: -10, y: -4, width: 20, height: 68, rx: 10, fill: c, stroke: BORDE, "stroke-width": 4 }, ante);
    mk("path", { d: "M-14 60 Q-16 86 0 90 Q16 88 15 66 L22 70 Q26 60 14 56 Z", fill: GRIS_O, stroke: BORDE, "stroke-width": 3 }, ante);
    mk("circle", { cx: 0, cy: 0, r: 11, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, ante);
    mk("circle", { cx: 0, cy: 0, r: 14, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, hombro);
    mk("circle", { cx: 0, cy: 0, r: 5, fill: GRIS_O }, hombro);
    return { hombro, ante };
  }

  function crear(padre, op = {}) {
    const raiz = mk("g", { class: "robot" + (op.holo ? " holo" : "") }, padre);
    const cuerpo = mk("g", {}, raiz);
    const cA = "#a3aaaf", cB = "#7b8389";

    const pB = pierna(cuerpo, cB);
    const torso = mk("g", {}, cuerpo);
    const bB = brazo(torso, cB);
    // PIEZA 1 · grabadora a la espalda (repasar lotes)
    const piezas = {};
    const parte = (padre, ax, ay) => { const g = mk("g", { opacity: 0 }, padre); g._a = [ax, ay]; return g; };
    if (!op.holo) {
      const g = piezas.grabadora = parte(torso, -70, -110);
      mk("rect", { x: -96, y: -160, width: 50, height: 100, rx: 12, fill: "#3fb7a6", stroke: BORDE, "stroke-width": 4 }, g);
      g._carretes = [];
      for (const cy of [-134, -88]) {
        mk("circle", { cx: -71, cy, r: 15, fill: "#1c232c", stroke: BORDE, "stroke-width": 3 }, g);
        const c = mk("g", {}, g);
        mk("path", { d: `M-71 ${cy - 11} V${cy + 11} M-82 ${cy} H-60`, stroke: "#f3ead6", "stroke-width": 3 }, c);
        c._c = [-71, cy]; g._carretes.push(c);
      }
      mk("circle", { cx: -88, cy: -111, r: 4, fill: "#e2593a" }, g);
    }
    // cadera y tronco
    mk("rect", { x: -40, y: -38, width: 84, height: 44, rx: 16, fill: GRIS_O, stroke: BORDE, "stroke-width": 4 }, torso);
    mk("rect", { x: -8, y: -194, width: 26, height: 30, rx: 5, fill: GRIS_O, stroke: BORDE, "stroke-width": 3 }, torso);
    mk("path", { d: "M-44 -24 Q-54 -26 -54 -40 L-52 -148 Q-50 -170 -30 -172 L36 -172 Q56 -170 56 -148 L58 -40 Q58 -24 46 -24 Z", fill: MOSTAZA, stroke: BORDE, "stroke-width": 4 }, torso);
    mk("path", { d: "M-46 -40 L-45 -146 Q-44 -160 -32 -162", fill: "none", stroke: MOSTAZA_O, "stroke-width": 9, opacity: .7, "stroke-linecap": "round" }, torso);
    mk("rect", { x: -18, y: -146, width: 60, height: 74, rx: 10, fill: "#cf9631", stroke: BORDE, "stroke-width": 3 }, torso);
    mk("path", { d: "M-8 -128 H32 M-8 -114 H32 M-8 -100 H20", stroke: BORDE, "stroke-width": 4, opacity: .35, "stroke-linecap": "round" }, torso);
    if (!op.holo) {
      // PIEZA 2 · indicador con tope (recorte)
      const g = piezas.tope = parte(torso, 34, -110);
      mk("circle", { cx: 34, cy: -110, r: 21, fill: "#f3ead6", stroke: BORDE, "stroke-width": 4 }, g);
      mk("path", { d: "M23 -99 A15 15 0 0 1 34 -125", fill: "none", stroke: "#3fb7a6", "stroke-width": 5 }, g);
      mk("path", { d: "M34 -125 A15 15 0 0 1 45 -99", fill: "none", stroke: "#e2593a", "stroke-width": 5 }, g);
      g._aguja = mk("path", { d: "M34 -110 L34 -124", stroke: BORDE, "stroke-width": 3.5, "stroke-linecap": "round" }, g);
      mk("circle", { cx: 34, cy: -110, r: 3.5, fill: BORDE }, g);
    }
    for (const [x, y] of [[-40, -158], [44, -158], [-40, -38], [46, -38]]) mk("circle", { cx: x, cy: y, r: 3.5, fill: BORDE, opacity: .6 }, torso);
    const luz = mk("circle", { cx: 30, cy: -54, r: 8, fill: "#7dffb0", stroke: BORDE, "stroke-width": 2 }, torso);
    // cabeza
    const cabeza = mk("g", {}, torso);
    mk("path", { d: "M-6 -96 L-16 -136", stroke: BORDE, "stroke-width": 4 }, cabeza);
    mk("circle", { cx: -17, cy: -140, r: 8, fill: NARANJA, stroke: BORDE, "stroke-width": 3 }, cabeza);
    mk("path", { d: "M-50 -6 Q-56 -6 -56 -20 L-54 -78 Q-52 -96 -32 -98 L46 -98 Q68 -96 70 -74 L72 -20 Q72 -4 56 -4 Z", fill: MOSTAZA, stroke: BORDE, "stroke-width": 4 }, cabeza);
    mk("path", { d: "M-46 -24 L-45 -74 Q-44 -88 -30 -90", fill: "none", stroke: MOSTAZA_O, "stroke-width": 8, opacity: .7, "stroke-linecap": "round" }, cabeza);
    mk("rect", { x: 4, y: -76, width: 66, height: 46, rx: 16, fill: "#1c232c", stroke: BORDE, "stroke-width": 3 }, cabeza);
    const halo = op.holo ? null : mk("rect", { x: 12, y: -64, width: 52, height: 22, rx: 9, fill: "#6fd8ff", filter: "url(#halo)", opacity: .9 }, cabeza);
    const visor = mk("g", { fill: "#6fd8ff" }, cabeza);
    mk("rect", { x: 14, y: -62, width: 20, height: 12, rx: 5 }, visor);
    mk("rect", { x: 42, y: -62, width: 20, height: 12, rx: 5 }, visor);
    mk("circle", { cx: -14, cy: -48, r: 17, fill: "#8d949a", stroke: BORDE, "stroke-width": 3 }, cabeza);
    mk("circle", { cx: -14, cy: -48, r: 8, fill: NARANJA, stroke: BORDE, "stroke-width": 2 }, cabeza);
    mk("path", { d: "M-40 -14 H62", stroke: BORDE, "stroke-width": 3, opacity: .3 }, cabeza);
    if (!op.holo) {
      // PIEZA 3 · auriculares del crítico (la vocecita que estima V(s))
      let g = piezas.critico = parte(cabeza, -14, -48);
      mk("path", { d: "M-22 -52 Q-26 -118 34 -110", fill: "none", stroke: "#22262a", "stroke-width": 8, "stroke-linecap": "round" }, g);
      mk("circle", { cx: -14, cy: -48, r: 22, fill: "#3fb7a6", stroke: BORDE, "stroke-width": 4 }, g);
      mk("circle", { cx: -14, cy: -48, r: 9, fill: "#7dffb0", stroke: BORDE, "stroke-width": 2 }, g);
      mk("path", { d: "M-6 -32 Q8 -6 34 -10", fill: "none", stroke: "#22262a", "stroke-width": 5, "stroke-linecap": "round" }, g);
      mk("circle", { cx: 36, cy: -10, r: 6, fill: "#3b4248", stroke: BORDE, "stroke-width": 2 }, g);
      // PIEZA 4 · dado explorador en la antena (entropía)
      g = piezas.explorador = parte(cabeza, -17, -146);
      mk("circle", { cx: -17, cy: -146, r: 24, fill: "#f2b631", opacity: .35 }, g);
      mk("rect", { x: -31, y: -160, width: 28, height: 28, rx: 6, fill: "#f3ead6", stroke: BORDE, "stroke-width": 4, transform: "rotate(12 -17 -146)" }, g);
      for (const [dx, dy] of [[-8, -8], [0, 0], [8, 8]]) mk("circle", { cx: -17 + dx, cy: -146 + dy, r: 3, fill: "#e2593a", transform: "rotate(12 -17 -146)" }, g);
    }

    const pA = pierna(cuerpo, cA);
    const torso2 = mk("g", {}, cuerpo);       // brazo delantero, por delante de las piernas
    const bA = brazo(torso2, cA);

    const st = {
      x: 0, y: 0, rot: 0, px: 50, py: L1 + L2 + PIE, dir: 1, escala: 0.8, libre: false,
      andar: 0, fase: 0, inclin: 0, cabeza: 0, visor: 1, visorMix: 0, luz: "#7dffb0", opacidad: 1, temblor: 0, dy: 0,
      ov: { hA: 0, kA: 0, hB: 0, kB: 0, sA: 0, eA: 0, sB: 0, eB: 0 }, wP: 0, wB: 0,
      piezas: { grabadora: 0, tope: 0, critico: 0, explorador: 0 }, carretes: 0, agujaTope: -50,
    };
    let xPrevio = null, mixPrevio = 0;

    function angulos() {
      const a = st.andar, p = st.fase, q = p + Math.PI;
      const flex = f => (6 + 54 * Math.pow(Math.max(0, Math.cos(f)), 1.6)) * a + 6 * (1 - a);
      const w = {
        hA: -27 * Math.sin(p) * a - 5 * (1 - a), kA: flex(p),
        hB: -27 * Math.sin(q) * a + 7 * (1 - a), kB: flex(q),
        sA: 26 * Math.sin(p) * a + 5 * (1 - a), eA: -20 - 12 * a,
        sB: 26 * Math.sin(q) * a - 6 * (1 - a), eB: -20 - 12 * a,
      };
      const o = st.ov, mp = st.wP, mb = st.wB;
      return {
        hA: w.hA + (o.hA - w.hA) * mp, kA: w.kA + (o.kA - w.kA) * mp,
        hB: w.hB + (o.hB - w.hB) * mp, kB: w.kB + (o.kB - w.kB) * mp,
        sA: w.sA + (o.sA - w.sA) * mb, eA: w.eA + (o.eA - w.eA) * mb,
        sB: w.sB + (o.sB - w.sB) * mb, eB: w.eB + (o.eB - w.eB) * mb,
      };
    }
    const apoyo = g => Math.max(
      L1 * Math.cos(rad(g.hA)) + L2 * Math.cos(rad(g.hA + g.kA)) + PIE,
      L1 * Math.cos(rad(g.hB)) + L2 * Math.cos(rad(g.hB + g.kB)) + PIE);
    const caderaY = () => SUELO - apoyo(angulos()) * st.escala;
    const caderaPose = g => SUELO - apoyo(g) * st.escala;

    function render(t) {
      if (xPrevio !== null) st.fase += (st.x - xPrevio) * st.dir / ZANCADA * 2 * Math.PI;
      xPrevio = st.x;
      const g = angulos();
      const y = st.libre ? st.y : caderaY();
      const resp = st.andar < 0.2 && !document.body.classList.contains("quieto") ? Math.sin(t * 1.7) * 1.2 : 0;
      const tx = st.temblor ? (Math.random() - 0.5) * st.temblor : 0;
      const ty = st.temblor ? (Math.random() - 0.5) * st.temblor : 0;
      raiz.setAttribute("transform", `translate(${(st.x + tx).toFixed(1)},${(y + st.dy + ty).toFixed(1)}) scale(${(st.escala * st.dir).toFixed(4)},${st.escala})`);
      cuerpo.setAttribute("transform", st.rot ? `rotate(${st.rot.toFixed(2)},${st.px},${st.py})` : "");
      const tr = `rotate(${(st.inclin + resp).toFixed(2)})`;
      torso.setAttribute("transform", tr);
      torso2.setAttribute("transform", tr);
      for (const [p, h, k] of [[pA, g.hA, g.kA], [pB, g.hB, g.kB]]) {
        p.muslo.setAttribute("transform", `rotate(${h.toFixed(2)})`);
        p.tibia.setAttribute("transform", `translate(0,${L1}) rotate(${k.toFixed(2)})`);
        p.pie.setAttribute("transform", `translate(0,${L2}) rotate(${(-(h + k)).toFixed(2)})`);
      }
      for (const [b, s, e] of [[bA, g.sA, g.eA], [bB, g.sB, g.eB]]) {
        b.hombro.setAttribute("transform", `translate(4,-148) rotate(${s.toFixed(2)})`);
        b.ante.setAttribute("transform", `translate(0,74) rotate(${e.toFixed(2)})`);
      }
      cabeza.setAttribute("transform", `translate(8,-188) rotate(${st.cabeza.toFixed(2)})`);
      visor.setAttribute("opacity", st.visor);
      if (st.visorMix !== mixPrevio) {
        mixPrevio = st.visorMix;
        const m = st.visorMix, c = `rgb(${Math.round(111 + (140 - 111) * m)},${Math.round(216 + (255 - 216) * m)},${Math.round(255 + (150 - 255) * m)})`;
        visor.setAttribute("fill", c); if (halo) halo.setAttribute("fill", c);
      }
      if (halo) halo.setAttribute("opacity", 0.9 * st.visor);
      luz.setAttribute("fill", st.luz);
      for (const n in piezas) {
        const g = piezas[n], v = st.piezas[n], [ax, ay] = g._a;
        g.setAttribute("opacity", Math.min(1, v));
        g.setAttribute("transform", v === 1 ? "" : `translate(${ax},${ay}) scale(${v.toFixed(3)}) translate(${-ax},${-ay})`);
      }
      if (piezas.grabadora) piezas.grabadora._carretes.forEach(c => c.setAttribute("transform", `rotate(${st.carretes.toFixed(1)},${c._c[0]},${c._c[1]})`));
      if (piezas.tope) piezas.tope._aguja.setAttribute("transform", `rotate(${st.agujaTope.toFixed(1)},34,-110)`);
      raiz.style.opacity = st.opacidad;
    }

    return { st, render, raiz, caderaY, caderaPose, reiniciarFase: () => { xPrevio = null; } };
  }

  /* ---------- movimientos reutilizables ---------- */
  function andar(r, x, dur, op = {}) {
    const tl = gsap.timeline();
    tl.to(r.st, { andar: op.amp ?? 1, duration: Math.min(0.4, dur / 3), ease: "sine.out" }, 0);
    tl.to(r.st, { x, duration: dur, ease: op.ease || "power1.inOut" }, 0);
    tl.to(r.st, { andar: 0, duration: Math.min(0.45, dur / 3), ease: "sine.inOut" }, dur - Math.min(0.45, dur / 3));
    return tl;
  }
  function pose(r, ov, op = {}) {
    const tl = gsap.timeline();
    const d = op.dur ?? 0.4, e = op.ease || "power2.inOut";
    tl.to(r.st.ov, Object.assign({}, ov, { duration: d, ease: e }), 0);
    const w = {};
    if (["hA", "kA", "hB", "kB"].some(k => k in ov)) w.wP = op.wP ?? 1;
    if (["sA", "eA", "sB", "eB"].some(k => k in ov)) w.wB = op.wB ?? 1;
    if (Object.keys(w).length) tl.to(r.st, Object.assign(w, { duration: d, ease: e }), 0);
    return tl;
  }
  const soltar = (tl, r, px, py, pos) => tl.set(r.st, { libre: true, y: () => r.caderaY(), px, py }, pos);

  return { crear, andar, pose, soltar, SUELO, L1, L2, PIE };
})();
