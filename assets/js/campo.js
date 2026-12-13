/* El campo de pruebas: colinas, cámara, efectos y la coreografía de Bipi en cada página del cuaderno. */
window.Lab = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 13800, S = Robot.SUELO, ALTO = 1400;
  const FOCO_X = 575;                      // dónde cae el foco en pantalla (la zona libre a la izquierda del cuaderno)
  const TINTA = "#22262a";
  const svg = document.getElementById("mundo"), fondo = document.getElementById("fondo");
  const mk = (tag, at, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  let semilla = 11;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

  // posiciones de cada tramo
  const VITRINAS = [1830, 2090, 2350, 2610], PAPELERA = 3310;
  const SALIDA = 6720, TOPE = 7130, TABLON = 7470, MARCADOR = 9010, BANDERA = 12000, ROCA = 12880;
  const MONEDAS = [6810, 6880, 6950, 7020, 7090];
  const capas = {}, vitrinas = [], fantasmas = [];
  let aguja, bipi, barraNota, igual, bandera, gente = {};
  const monedas = [];
  const fondoCapas = {};

  /* ---------- fondo con parallax: cielo, nubes, colinas lejanas ---------- */
  function construirFondo() {
    let h = `<defs>
      <linearGradient id="cielo-dia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec4ea"/><stop offset=".7" stop-color="#cdeaf3"/><stop offset="1" stop-color="#eef6e6"/></linearGradient>
      <linearGradient id="cielo-tarde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c6aa6"/><stop offset=".45" stop-color="#f09a5c"/><stop offset=".8" stop-color="#f8cf7e"/><stop offset="1" stop-color="#fbe3a6"/></linearGradient>
      <radialGradient id="sol-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#cielo-dia)"/>
    <rect id="cielo-tarde-r" width="1920" height="1080" fill="url(#cielo-tarde)" opacity="0"/>`;
    fondo.innerHTML = h;
    fondoCapas.sol = mk("g", { transform: "translate(1500,210)" }, fondo);
    mk("circle", { r: 260, fill: "url(#sol-halo)" }, fondoCapas.sol);
    mk("circle", { r: 70, fill: "#fff3c4" }, fondoCapas.sol);
    // nubes que pasan despacio
    fondoCapas.nubes = mk("g", {}, fondo);
    for (let k = 0; k < 9; k++) {
      const n = mk("g", { class: "nube" }, fondoCapas.nubes);
      const x = k * 620 + azar() * 200, y = 70 + azar() * 260, e = .6 + azar() * .7;
      mk("path", { d: "M0 40 Q-10 0 40 4 Q60 -36 110 -14 Q150 -40 180 0 Q230 6 220 40 Z", fill: "#ffffff", opacity: .9, stroke: "#ffffff" }, n);
      n.setAttribute("transform", `translate(${x},${y}) scale(${e})`);
      n._x = x; n._y = y; n._e = e; n._v = 6 + azar() * 8;
    }
    // colinas lejanas
    const colinas = (capa, ancho, base, amp, color, paso) => {
      let d = `M0 1080 L0 ${base}`;
      for (let x = 0; x <= ancho; x += paso) d += ` Q${x + paso / 2} ${base - amp * (.4 + azar())} ${x + paso} ${base - amp * .2 * azar()}`;
      d += ` L${ancho + paso} 1080 Z`;
      mk("path", { d, fill: color }, capa);
    };
    fondoCapas.lejanas = mk("g", {}, fondo);
    colinas(fondoCapas.lejanas, 1920 + W * 0.12 + 400, 640, 170, "#a7cdb4", 520);
    fondoCapas.medias = mk("g", {}, fondo);
    colinas(fondoCapas.medias, 1920 + W * 0.3 + 400, 720, 150, "#8fbf78", 420);
    // un molino en las colinas medias y algunos árboles lejanos
    for (let x = 300; x < 1920 + W * 0.3; x += 380 + azar() * 300) {
      const y = 690 + azar() * 30;
      mk("rect", { x: x - 3, y: y - 34, width: 6, height: 34, fill: "#5b7a4c" }, fondoCapas.medias);
      mk("circle", { cx: x, cy: y - 44, r: 20 + azar() * 10, fill: "#6ea65c" }, fondoCapas.medias);
    }
    const molino = mk("g", { transform: "translate(4300,600)" }, fondoCapas.medias);
    mk("path", { d: "M-16 110 L-8 0 L8 0 L16 110 Z", fill: "#efe6d2", stroke: "#8a7a5c", "stroke-width": 3 }, molino);
    fondoCapas.aspas = mk("g", {}, molino);
    for (let k = 0; k < 4; k++) mk("path", { d: "M0 0 L10 -70 L-6 -72 Z", fill: "#efe6d2", stroke: "#8a7a5c", "stroke-width": 2, transform: `rotate(${k * 90})` }, fondoCapas.aspas);
    mk("circle", { r: 6, fill: "#8a7a5c" }, molino);
    gsap.to(fondoCapas.aspas, { rotation: 360, svgOrigin: "0 0", duration: 14, repeat: -1, ease: "none" });
    // pájaros que cruzan de vez en cuando
    fondoCapas.pajaros = mk("g", { opacity: 0 }, fondo);
    for (let k = 0; k < 4; k++) mk("path", { d: `M${k * 34 + (k % 2) * 10} ${k * 14 - (k % 2) * 22} q8 -9 16 0 q8 -9 16 0`, fill: "none", stroke: "#33414a", "stroke-width": 3.5, "stroke-linecap": "round" }, fondoCapas.pajaros);
    const vuelo = () => {
      gsap.fromTo(fondoCapas.pajaros, { x: -200, y: 180 + Math.random() * 160, opacity: .8 },
        { x: 2100, y: "-=80", duration: 22, ease: "none", onComplete: () => gsap.delayedCall(10 + Math.random() * 12, vuelo) });
    };
    gsap.delayedCall(4, vuelo);
  }

  /* ---------- escenario en primer plano ---------- */
  function construir() {
    construirFondo();
    svg.setAttribute("width", W); svg.setAttribute("height", ALTO);
    svg.setAttribute("viewBox", `0 0 ${W} ${ALTO}`);
    let h = `<defs>
      <filter id="halo" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="7"/></filter>
      <linearGradient id="prado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccc62"/><stop offset="1" stop-color="#7fb350"/></linearGradient>
      <linearGradient id="hierba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa444"/><stop offset="1" stop-color="#3f7432"/></linearGradient>
      <linearGradient id="camino" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2a06b"/><stop offset="1" stop-color="#b17d4d"/></linearGradient>
      <linearGradient id="roca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b7b5b"/><stop offset="1" stop-color="#5d4532"/></linearGradient>
      <linearGradient id="hueco-barranco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3626"/><stop offset="1" stop-color="#21170f"/></linearGradient>
      <radialGradient id="farol" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
    </defs>`;
    // prado detrás del camino, con ondulaciones
    let d = `M0 ${S} L0 740`;
    for (let x = 0; x < W; x += 600) d += ` Q${x + 300} ${690 + azar() * 60} ${x + 600} ${730 + azar() * 30}`;
    h += `<path d="${d} L${W} ${S} Z" fill="url(#prado)"/>`;
    // árboles y arbustos sobre el prado
    for (let x = 120; x < W; x += 260 + azar() * 380) {
      const y = 760 + azar() * 40, e = .55 + azar() * .4;
      if (azar() < .5) {
        h += `<g transform="translate(${x},${y}) scale(${e})"><rect x="-10" y="-120" width="20" height="124" fill="#7a5236" stroke="${TINTA}" stroke-width="5"/>
          <path d="M-80 -110 Q-100 -190 -30 -200 Q-10 -260 50 -220 Q110 -220 96 -150 Q120 -90 60 -86 Q0 -70 -50 -86 Q-100 -80 -80 -110 Z" fill="#5c9a46" stroke="${TINTA}" stroke-width="5"/>
          <path d="M-40 -160 Q-20 -190 10 -180" fill="none" stroke="#86c062" stroke-width="10" stroke-linecap="round"/></g>`;
      } else {
        h += `<g transform="translate(${x},${y + 30}) scale(${e})"><path d="M-70 0 Q-80 -60 -20 -60 Q0 -100 40 -70 Q90 -70 74 0 Z" fill="#5f9e48" stroke="${TINTA}" stroke-width="5"/>
          <circle cx="-30" cy="-30" r="6" fill="#f6d55c"/><circle cx="20" cy="-46" r="6" fill="#f0f0f0"/></g>`;
      }
    }
    // camino de tierra y hierba en primer plano (con el hueco del barranco)
    const tramo = (x0, x1) => {
      h += `<rect x="${x0}" y="${S}" width="${x1 - x0}" height="${ALTO - S}" fill="url(#hierba)"/>
        <rect x="${x0}" y="${S}" width="${x1 - x0}" height="62" fill="url(#camino)"/>
        <path d="M${x0} ${S + 1} H${x1}" stroke="#e4bb86" stroke-width="5"/>
        <path d="M${x0} ${S + 62} H${x1}" stroke="#7d5a37" stroke-width="4" opacity=".7"/>`;
      for (let x = x0 + 30; x < x1 - 30; x += 70 + azar() * 90) h += `<ellipse cx="${x}" cy="${S + 16 + azar() * 36}" rx="${4 + azar() * 7}" ry="${3 + azar() * 4}" fill="#9a6d43" opacity=".7"/>`;
      for (let x = x0 + 20; x < x1 - 20; x += 50 + azar() * 70) {
        const y = S + 70 + azar() * 300, a = 18 + azar() * 22, c = azar() < .5 ? "#4f8a36" : "#77b04e";
        h += `<path d="M${x - 14} ${y} q4 ${-a} 8 ${-a * 1.2} q2 ${a * .6} 4 ${a * 1.2} q4 ${-a * .8} 10 ${-a} q-2 ${a * .6} 2 ${a}" fill="${c}"/>`;
      }
      for (let k = 0; k < (x1 - x0) / 500; k++) { const x = x0 + 60 + azar() * (x1 - x0 - 120), y = S + 140 + azar() * 220; h += `<path d="M${x - 40} ${y} Q${x - 36} ${y - 34} ${x} ${y - 36} Q${x + 44} ${y - 30} ${x + 46} ${y} Z" fill="#a49c8d" stroke="${TINTA}" stroke-width="4"/>`; }
      for (let x = x0 + 40; x < x1 - 40; x += 140 + azar() * 220) {
        const a = 20 + azar() * 20;
        h += `<path d="M${x - 12} ${S + 2} q3 ${-a} 6 ${-a * 1.1} q2 ${a * .5} 3 ${a * 1.1} q4 ${-a * .7} 9 ${-a * .9} q-1 ${a * .5} 1 ${a * .9}" fill="#6aa444"/>`;
      }
    };
    tramo(0, W);

    // carteles de madera
    const cartel = (x, y, texto, w = 360, tam = 34, color = "#3a2614") => {
      h += `<g><rect x="${x + w / 2 - 8}" y="${y + 50}" width="16" height="${S - y - 40}" fill="#8a6038" stroke="${TINTA}" stroke-width="4"/>
        <path d="M${x} ${y + 4} L${x + w} ${y} L${x + w - 4} ${y + 60} L${x + 4} ${y + 64} Z" fill="#d6a868" stroke="${TINTA}" stroke-width="5"/>
        <text x="${x + w / 2}" y="${y + 46}" text-anchor="middle" font-family="Lilita" font-size="${tam}" fill="${color}">${texto}</text></g>`;
    };
    cartel(3700, 600, "TRAMO DE REPASO", 360, 30);
    cartel(10960, 600, "→ 300 PUNTOS", 300, 32);

    // campamento: tienda, estación de carga y, al empezar el camino, el cartel de la meta
    h += `<g>
      <path d="M-160 ${S} L20 560 L200 ${S} Z" fill="#e2593a" stroke="${TINTA}" stroke-width="6"/>
      <path d="M20 560 L70 ${S} L-30 ${S} Z" fill="#9c3420" stroke="${TINTA}" stroke-width="5"/>
      <path d="M20 560 L20 520" stroke="${TINTA}" stroke-width="6"/><path d="M20 520 l34 12 l-34 12 z" fill="#f2b631" stroke="${TINTA}" stroke-width="4"/>
      <rect x="500" y="${S - 10}" width="190" height="16" rx="6" fill="#3b4248" stroke="${TINTA}" stroke-width="4"/>
      <rect x="500" y="${S - 6}" width="190" height="5" fill="#ee7a2d"/>
      <path d="M510 ${S - 6} C 480 820, 450 800, 420 760" stroke="${TINTA}" stroke-width="8" fill="none"/>
      <rect x="380" y="700" width="70" height="${S - 700}" rx="8" fill="#3b4248" stroke="${TINTA}" stroke-width="5"/>
      <rect x="392" y="716" width="46" height="34" rx="5" fill="#1c2a33"/><path d="M400 734 h14 l-6 -10 v20 l-6 -10" stroke="#7dffb0" stroke-width="3" fill="none"/>
      <rect x="1052" y="600" width="16" height="${S - 600}" fill="#8a6038" stroke="${TINTA}" stroke-width="4"/>
      <path d="M960 540 L1160 536 L1200 580 L1160 624 L960 628 Z" fill="#d6a868" stroke="${TINTA}" stroke-width="5"/>
      <text x="1068" y="574" text-anchor="middle" font-family="Lilita" font-size="28" fill="#3a2614">META</text>
      <text x="1068" y="610" text-anchor="middle" font-family="Lilita" font-size="30" fill="#9c2b1f">300 PUNTOS</text>
    </g>`;
    // cobertizo de prototipos
    h += `<g>
      <path d="M1680 520 L2220 330 L2760 520 Z" fill="#9c3420" stroke="${TINTA}" stroke-width="6"/>
      <path d="M1720 500 L2220 340 L2720 500" fill="none" stroke="#c2553a" stroke-width="8"/>
      <rect x="1700" y="520" width="1040" height="${S - 520}" fill="#b98a57" stroke="${TINTA}" stroke-width="6"/>`;
    for (let x = 1712; x < 2740; x += 36) h += `<path d="M${x} 524 V${S - 2}" stroke="#9c7244" stroke-width="3"/>`;
    h += `<path d="M2000 432 L2440 428 L2436 488 L2004 492 Z" fill="#f3ead6" stroke="${TINTA}" stroke-width="5"/>
      <text x="2220" y="474" text-anchor="middle" font-family="Lilita" font-size="34" fill="#3a2614">COBERTIZO DE PROTOTIPOS</text></g>`;
    // tramo de repaso: papelera
    h += `<g transform="translate(${PAPELERA},${S})">
      <path d="M-50 -120 L50 -120 L40 0 L-40 0 Z" fill="#8d949a" stroke="${TINTA}" stroke-width="5"/>
      <path d="M-30 -110 L-24 -10 M0 -110 V-10 M30 -110 L24 -10" stroke="${TINTA}" stroke-width="3" opacity=".5"/>
      <rect x="-58" y="-134" width="116" height="16" rx="5" fill="#6c7378" stroke="${TINTA}" stroke-width="4"/></g>`;
    svg.innerHTML = h;

    // ---- elementos con vida ----
    capas.vitrinas = mk("g", {}, svg);
    VITRINAS.forEach((v, i) => {
      const g = mk("g", { class: "vitrina" }, capas.vitrinas);
      mk("path", { d: `M${v - 108} ${S} V560 H${v + 108} V${S} Z`, fill: "#3a2a1d", stroke: TINTA, "stroke-width": 5 }, g);
      const luz = mk("path", { d: `M${v - 104} ${S - 2} V564 H${v + 104} V${S - 2} Z`, fill: "url(#farol)", opacity: 0 }, g);
      if (i < 3) mk("use", { href: "#proto-" + ["r1", "ac2", "tr3"][i], x: v - 90, y: 540, width: 180, height: 330 }, g);
      const sombra = mk("rect", { x: v - 104, y: 564, width: 208, height: S - 566, fill: "#120c08", opacity: .78 }, g);
      mk("path", { d: `M${v} 560 v18`, stroke: TINTA, "stroke-width": 3 }, g);
      const farol = mk("circle", { cx: v, cy: 588, r: 11, fill: "#5a4a32", stroke: TINTA, "stroke-width": 3 }, g);
      const placa = mk("g", {}, g);
      mk("rect", { x: v - 58, y: S - 30, width: 116, height: 26, rx: 4, fill: "#f3ead6", stroke: TINTA, "stroke-width": 3 }, placa);
      const t = mk("text", { x: v, y: S - 10, "text-anchor": "middle", "font-family": "Lilita", "font-size": 20, fill: "#3a2614" }, placa);
      t.textContent = ["R-1", "AC-2", "TR-3", "BIPI"][i];
      vitrinas.push({ luz, sombra, farol });
    });

    // tramo de la pieza 2: monedas de premio hasta la línea del tope; más allá, nada
    capas.recorte = mk("g", { opacity: 0 }, svg);
    mk("path", { d: `M${TOPE} ${S + 4} H${TOPE + 360} V${S + 60} H${TOPE} Z`, fill: "#c2412d", opacity: .16 }, capas.recorte);
    mk("path", { d: `M${SALIDA} ${S - 4} V${S + 62}`, stroke: "#ffffff", "stroke-width": 6, "stroke-dasharray": "12 9" }, capas.recorte);
    const t1 = mk("text", { x: SALIDA, y: S + 100, "text-anchor": "middle", "font-family": "Lilita", "font-size": 30, fill: "#ffffff", stroke: TINTA, "stroke-width": 6, "paint-order": "stroke" }, capas.recorte); t1.textContent = "r = 1";
    mk("rect", { x: TOPE - 7, y: S - 200, width: 14, height: 262, fill: "#f3ead6", stroke: TINTA, "stroke-width": 4 }, capas.recorte);
    mk("path", { d: `M${TOPE + 7} ${S - 198} L${TOPE + 90} ${S - 176} L${TOPE + 7} ${S - 154} Z`, fill: "#f2b631", stroke: TINTA, "stroke-width": 4 }, capas.recorte);
    const t2 = mk("text", { x: TOPE, y: S + 100, "text-anchor": "middle", "font-family": "Lilita", "font-size": 30, fill: "#f2b631", stroke: TINTA, "stroke-width": 6, "paint-order": "stroke" }, capas.recorte); t2.textContent = "TOPE: 1,2";
    const t3 = mk("text", { x: TOPE + 180, y: S + 42, "text-anchor": "middle", "font-family": "Lilita", "font-size": 28, fill: "#9c2b1f" }, capas.recorte); t3.textContent = "SIN PREMIO";
    MONEDAS.forEach(x => {
      const m = mk("g", {}, capas.recorte);
      mk("circle", { cx: 0, cy: 0, r: 22, fill: "#f2b631", stroke: TINTA, "stroke-width": 4 }, m);
      mk("circle", { cx: 0, cy: 0, r: 13, fill: "none", stroke: "#c98f22", "stroke-width": 3 }, m);
      const tx = mk("text", { x: 0, y: 9, "text-anchor": "middle", "font-family": "Lilita", "font-size": 24, fill: "#8a5a10" }, m); tx.textContent = "+";
      m._x = x; monedas.push(m);
    });
    // tablón de la «nota»
    capas.nota = mk("g", { opacity: 0 }, svg);
    mk("rect", { x: TABLON - 8, y: 470, width: 16, height: S - 470, fill: "#8a6038", stroke: TINTA, "stroke-width": 4 }, capas.nota);
    mk("rect", { x: TABLON - 96, y: 230, width: 192, height: 262, rx: 10, fill: "#f3ead6", stroke: TINTA, "stroke-width": 5 }, capas.nota);
    const tn = mk("text", { x: TABLON, y: 274, "text-anchor": "middle", "font-family": "Lilita", "font-size": 34, fill: "#3a2614" }, capas.nota); tn.textContent = "NOTA";
    mk("rect", { x: TABLON - 40, y: 290, width: 80, height: 180, rx: 6, fill: "#dfd2b4", stroke: TINTA, "stroke-width": 4 }, capas.nota);
    barraNota = mk("rect", { x: TABLON - 36, y: 466, width: 72, height: 0, rx: 4, fill: "#3fb7a6" }, capas.nota);
    igual = mk("text", { x: TABLON, y: 212, "text-anchor": "middle", "font-family": "Lilita", "font-size": 42, fill: "#c2412d", stroke: "#f3ead6", "stroke-width": 8, "paint-order": "stroke", opacity: 0 }, capas.nota); igual.textContent = "¡YA NO SUBE!";

    // marcador del crítico (tramo 4)
    capas.marcador = mk("g", { transform: `translate(${MARCADOR},360)` }, svg);
    mk("rect", { x: -9, y: 120, width: 18, height: S - 480, fill: "#8a6038", stroke: TINTA, "stroke-width": 4 }, capas.marcador);
    mk("circle", { r: 136, fill: "#3b4248", stroke: TINTA, "stroke-width": 6 }, capas.marcador);
    mk("circle", { r: 120, fill: "#f3ead6" }, capas.marcador);
    for (let k = 0; k <= 20; k++) {
      const a = (-120 + k * 12) * Math.PI / 180, L = k % 10 ? 10 : 18;
      mk("line", { x1: Math.sin(a) * (112 - L), y1: -Math.cos(a) * (112 - L), x2: Math.sin(a) * 112, y2: -Math.cos(a) * 112, stroke: TINTA, "stroke-width": k % 5 ? 3 : 5 }, capas.marcador);
    }
    for (const [v, a] of [[0, -120], [10, 0], [20, 120]]) {
      const r = a * Math.PI / 180, n = mk("text", { x: Math.sin(r) * 80, y: -Math.cos(r) * 80 + 10, "text-anchor": "middle", "font-family": "Lilita", "font-size": 26, fill: "#3a2614" }, capas.marcador);
      n.textContent = v;
    }
    mk("path", { d: "M-16 -158 L16 -158 L0 -134 Z", fill: "#3fb7a6", stroke: TINTA, "stroke-width": 3 }, capas.marcador);
    const tEsp = mk("text", { x: 0, y: -170, "text-anchor": "middle", "font-family": "Lilita", "font-size": 26, fill: "#1f7f73", stroke: "#ffffff", "stroke-width": 6, "paint-order": "stroke" }, capas.marcador); tEsp.textContent = "LO QUE ESPERA EL CRÍTICO";
    const tRec = mk("text", { x: 0, y: 62, "text-anchor": "middle", "font-family": "Lilita", "font-size": 24, fill: "#3a2614" }, capas.marcador); tRec.textContent = "PUNTOS";
    aguja = mk("g", {}, capas.marcador);
    mk("path", { d: "M-7 0 L0 -104 L7 0 Z", fill: "#c2412d", stroke: TINTA, "stroke-width": 2 }, aguja);
    mk("circle", { r: 13, fill: TINTA }, capas.marcador);

    // bandera de 300 puntos
    capas.meta = mk("g", {}, svg);
    mk("rect", { x: BANDERA - 8, y: 380, width: 16, height: S - 380, fill: "#8a6038", stroke: TINTA, "stroke-width": 4 }, capas.meta);
    bandera = mk("g", {}, capas.meta);
    mk("path", { d: `M${BANDERA + 8} 390 Q${BANDERA + 110} 370 ${BANDERA + 200} 400 L${BANDERA + 180} 450 L${BANDERA + 200} 500 Q${BANDERA + 110} 470 ${BANDERA + 8} 490 Z`, fill: "#c2412d", stroke: TINTA, "stroke-width": 5 }, bandera);
    const tb = mk("text", { x: BANDERA + 96, y: 458, "text-anchor": "middle", "font-family": "Lilita", "font-size": 50, fill: "#f3ead6" }, bandera); tb.textContent = "300";
    gsap.to(bandera, { skewY: 3, svgOrigin: `${BANDERA} 440`, duration: 1.2, yoyo: true, repeat: -1, ease: "sine.inOut" });

    // roca del atardecer (última página)
    mk("path", { d: `M${ROCA - 110} ${S + 6} Q${ROCA - 120} ${S - 70} ${ROCA - 60} ${S - 96} Q${ROCA} ${S - 118} ${ROCA + 70} ${S - 90} Q${ROCA + 120} ${S - 60} ${ROCA + 110} ${S + 6} Z`, fill: "url(#roca)", stroke: TINTA, "stroke-width": 6 }, svg);

    // personajes
    capas.gente = mk("g", {}, svg);
    gente.noraCamp = Personas.crear(capas.gente, "nora", 170, S - 24, .8);
    gente.ikerCamp = Personas.crear(capas.gente, "iker", 280, S - 34, .76);
    gente.noraRecorte = Personas.crear(capas.gente, "nora", 6540, S - 24, .8);
    gente.ikerCritico = Personas.crear(capas.gente, "iker", 8820, S - 30, .76);
    gente.noraMeta = Personas.crear(capas.gente, "nora", 12290, S - 24, .8, { espejo: true });
    gente.ikerMeta = Personas.crear(capas.gente, "iker", 12400, S - 34, .76, { espejo: true });

    capas.fantasmas = mk("g", {}, svg);
    capas.robot = mk("g", {}, svg);
    capas.efectos = mk("g", {}, svg);
    bipi = Robot.crear(capas.robot);
    for (let k = 0; k < 3; k++) fantasmas.push(Robot.crear(capas.fantasmas, { holo: true }));

    gsap.ticker.add(t => {
      aplicarCamara();
      bipi.render(t);
      fantasmas.forEach(f => f.raiz.style.display !== "none" && f.render(t));
      moverNubes(t);
    });
    iniciarPolen();
  }

  /* ---------- cámara (con parallax en el fondo) ---------- */
  const cam = { x: 640, y: 540, z: 1, sx: 0, sy: 0, seguir: false, cielo: 0 };
  let cieloPrevio = -1;
  function aplicarCamara() {
    if (cam.seguir) cam.x = Math.max(10800, Math.min(12150, bipi.st.x + 160));
    svg.style.transform = `translate(${(FOCO_X - cam.x * cam.z + cam.sx).toFixed(1)}px, ${(540 - cam.y * cam.z + cam.sy).toFixed(1)}px) scale(${cam.z.toFixed(4)})`;
    const dy = -(cam.y - 540) * 0.25;
    fondoCapas.lejanas.setAttribute("transform", `translate(${(-cam.x * 0.12).toFixed(1)},${dy.toFixed(1)})`);
    fondoCapas.medias.setAttribute("transform", `translate(${(-cam.x * 0.3).toFixed(1)},${(dy * 1.4).toFixed(1)})`);
    if (cam.cielo !== cieloPrevio) {
      cieloPrevio = cam.cielo;
      document.getElementById("cielo-tarde-r").setAttribute("opacity", cam.cielo);
      fondoCapas.sol.setAttribute("transform", `translate(${1500 - 400 * cam.cielo},${210 + 330 * cam.cielo})`);
      document.getElementById("atardecer").style.opacity = cam.cielo;
    }
    polen.offset = cam.x;
  }
  function moverNubes(t) {
    for (const n of fondoCapas.nubes.children) {
      const x = ((n._x + t * n._v - cam.x * 0.06) % 5600 + 5600) % 5600 - 400;
      n.setAttribute("transform", `translate(${x.toFixed(1)},${n._y}) scale(${n._e})`);
    }
  }

  /* ---------- efectos ---------- */
  function golpe(x, fuerza = 1, y = S) {
    gsap.fromTo(cam, { sx: -18 * fuerza, sy: 12 * fuerza }, { sx: 0, sy: 0, duration: 0.7, ease: "elastic.out(1, 0.25)" });
    for (let k = 0; k < 26; k++) {
      const c = mk("circle", { cx: x + (azar() - 0.5) * 160, cy: y - 4, r: 4 + azar() * 10, fill: "#c9a77c", opacity: .6 }, capas.efectos);
      gsap.to(c, { attr: { cx: "+=" + (azar() - 0.5) * 340, cy: "-=" + (30 + azar() * 110), r: "+=" + azar() * 14 }, opacity: 0, duration: 1 + azar() * 0.9, ease: "power2.out", onComplete: () => c.remove() });
    }
  }
  function chispas(x, y, color = "#ffd27a", n = 14) {
    for (let k = 0; k < n; k++) {
      const l = mk("line", { x1: x, y1: y, x2: x, y2: y, stroke: color, "stroke-width": 4, "stroke-linecap": "round", opacity: 1 }, capas.efectos);
      const a = azar() * Math.PI * 2, d = 40 + azar() * 70;
      gsap.to(l, { attr: { x2: x + Math.cos(a) * d, y2: y + Math.sin(a) * d }, opacity: 0, duration: 0.45 + azar() * 0.3, ease: "power2.out", onComplete: () => l.remove() });
    }
  }
  function flotar(x, y, texto, color = "#c2412d", tam = 64) {
    const t = mk("text", { x, y, "text-anchor": "middle", "font-family": "Lilita", "font-size": tam, fill: color, stroke: "#ffffff", "stroke-width": 9, "paint-order": "stroke" }, capas.efectos);
    t.textContent = texto;
    gsap.fromTo(t, { opacity: 0, attr: { y } }, { opacity: 1, attr: { y: y - 60 }, duration: 0.5, ease: "power2.out" });
    gsap.to(t, { opacity: 0, delay: 1.4, duration: 0.6, onComplete: () => t.remove() });
  }
  function rotulo(x, y, texto, color, tam = 44) {
    const t = mk("text", { x, y, "text-anchor": "middle", "font-family": "Lilita", "font-size": tam, fill: color, stroke: "#ffffff", "stroke-width": 8, "paint-order": "stroke", opacity: 0 }, capas.efectos);
    t.textContent = texto;
    return t;
  }
  function estrellas(x, y) {
    for (let k = 0; k < 9; k++) {
      const s = mk("path", { d: "M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z", fill: "#f2b631", stroke: TINTA, "stroke-width": 2 }, capas.efectos);
      const a = k / 9 * Math.PI * 2;
      gsap.fromTo(s, { x, y, scale: 0, rotation: 0 }, { x: x + Math.cos(a) * 170, y: y + Math.sin(a) * 130, scale: 1.2, rotation: 180, duration: .9, ease: "power2.out", delay: k * .04 });
      gsap.to(s, { opacity: 0, delay: 1.3 + k * .04, duration: .5, onComplete: () => s.remove() });
    }
  }

  /* ---------- polen en el aire ---------- */
  const polen = { offset: 0 };
  function iniciarPolen() {
    const cv = document.getElementById("polvo"), cx = cv.getContext("2d");
    const ps = Array.from({ length: 70 }, () => ({ x: Math.random() * 2400, y: Math.random() * 1000, r: 1 + Math.random() * 2.2, v: .1 + Math.random() * .35, f: Math.random() * 6 }));
    gsap.ticker.add(t => {
      cx.clearRect(0, 0, 1920, 1080);
      if (document.body.classList.contains("en-terminal")) return;
      for (const p of ps) {
        p.y -= p.v * 0.35; p.x += Math.sin(t * 0.5 + p.f) * 0.35 + 0.15;
        if (p.y < -10) { p.y = 1010; p.x = Math.random() * 2400; }
        const sx = ((p.x - polen.offset * 0.35) % 2400 + 2400) % 2400 - 240;
        cx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 1.3 + p.f);
        cx.fillStyle = cam.cielo > .5 ? "#ffe9a8" : "#fffbe8";
        cx.beginPath(); cx.arc(sx, p.y, p.r, 0, 6.283); cx.fill();
      }
    });
  }

  /* ---------- estado por defecto de todo lo que se anima ---------- */
  function reiniciar() {
    gsap.killTweensOf([bipi.st, bipi.st.ov, bipi.st.piezas, cam, aguja, capas.recorte, ...monedas, ...vitrinas.flatMap(v => [v.luz, v.sombra, v.farol]), ...fantasmas.flatMap(f => [f.st, f.st.ov])]);
    Object.assign(bipi.st, { x: 0, y: 0, rot: 0, px: 50, py: 220, dir: 1, libre: false, andar: 0, inclin: 0, cabeza: 0, visor: 1, visorMix: 0, luz: "#7dffb0", opacidad: 1, temblor: 0, dy: 0, wP: 0, wB: 0 });
    Object.assign(bipi.st.ov, { hA: 0, kA: 0, hB: 0, kB: 0, sA: 0, eA: 0, sB: 0, eB: 0 });
    Object.assign(bipi.st.piezas, { grabadora: 0, tope: 0, critico: 0, explorador: 0 });
    Object.assign(bipi.st, { carretes: 0, agujaTope: -50 });
    bipi.reiniciarFase();
    Object.assign(cam, { y: 540, z: 1, sx: 0, sy: 0, seguir: false });
    vitrinas.forEach(v => { v.luz.setAttribute("opacity", 0); v.sombra.setAttribute("opacity", .78); v.farol.setAttribute("fill", "#5a4a32"); });
    gsap.set(aguja, { rotation: -120, svgOrigin: "0 0" });
    gsap.set(capas.recorte, { opacity: 0 });
    monedas.forEach(m => gsap.set(m, { x: m._x, y: S - 150, scale: 1, opacity: 1, rotation: 0 }));
    gsap.killTweensOf([capas.nota, barraNota, igual]);
    gsap.set(capas.nota, { opacity: 0 }); gsap.set(barraNota, { attr: { y: 466, height: 0 }, fill: "#3fb7a6" }); gsap.set(igual, { opacity: 0 });
    fantasmas.forEach(f => { f.raiz.style.display = "none"; Object.assign(f.st, { opacidad: 0, andar: 0, temblor: 0, visorMix: 0, libre: false, rot: 0, dir: 1 }); f.reiniciarFase(); });
    capas.efectos.innerHTML = "";
    gente.noraMeta.reiniciar(); gente.ikerMeta.reiniciar();
  }

  /* ---------- coreografías ---------- */
  const R = Robot, P = () => bipi;
  const agachado = { hA: -64, kA: 120, hB: -54, kB: 112 };
  const tumbado = { hA: -8, kA: 8, hB: 6, kB: 10, sA: -118, eA: -16, sB: -100, eB: -24 };
  const encendidoVitrina = (tl, i, pos) => {
    tl.set(vitrinas[i].farol, { attr: { fill: "#ffd76a" } }, pos);
    tl.to(vitrinas[i].luz, { attr: { opacity: 1 }, duration: .06, repeat: 3, yoyo: true }, pos);
    tl.to(vitrinas[i].luz, { attr: { opacity: .9 }, duration: .2 }, ">");
    tl.to(vitrinas[i].sombra, { attr: { opacity: 0 }, duration: .5, ease: "power2.out" }, "<-.2");
  };
  const fantasmaPaso = (tl, f, desde, hasta, pos, op = {}) => {
    tl.set(f.raiz, { display: "block" }, pos);
    tl.set(f.st, { x: desde, opacidad: 0, temblor: op.temblor || 0, andar: 0 }, pos);
    tl.call(() => f.reiniciarFase(), null, pos);
    tl.to(f.st, { opacidad: op.op ?? .85, duration: .35 }, pos);
    tl.add(R.andar(f, hasta, op.dur || 2.2, { ease: "none", amp: 1 }), pos);
    tl.to(f.st, { opacidad: 0, duration: .45 }, `>-.45`);
  };
  // levantarse desde boca abajo (tras caer hacia delante)
  const levantarse = (r, t0 = 0) => {
    const tl = gsap.timeline();
    tl.add(R.pose(r, { sA: -95, eA: 34, sB: -80, eB: 30 }, { dur: .4 }), t0);
    tl.to(r.st, { rot: 38, duration: .8, ease: "power2.out" }, t0 + .25);
    tl.add(R.pose(r, agachado, { dur: .55 }), t0 + .5);
    tl.to(r.st, { rot: 0, duration: .55, ease: "power2.inOut" }, t0 + 1.05);
    tl.to(r.st, { y: () => r.caderaPose({ ...agachado }), duration: .55, ease: "power2.inOut" }, t0 + 1.05);
    tl.set(r.st, { libre: false, rot: 0, inclin: 14, visor: 1 }, t0 + 1.6);
    tl.to(r.st, { wP: 0, wB: 0, inclin: 0, cabeza: 0, duration: .9, ease: "power2.inOut" }, t0 + 1.62);
    return tl;
  };
  // instala una pieza nueva en Bipi: aparece con un pequeño rebote, chispas y su nombre
  const instalar = (r, nombre, num, texto) => {
    const tl = gsap.timeline();
    tl.call(() => {
      const t = rotulo(r.st.x + 30, 380, `PIEZA ${num} · ${texto}`, "#c98f22", 46);
      gsap.fromTo(t, { opacity: 0, attr: { y: 400 } }, { opacity: 1, attr: { y: 360 }, duration: .4, ease: "back.out(2)" });
      gsap.to(t, { opacity: 0, delay: 2.6, duration: .5, onComplete: () => t.remove() });
    }, null, 0);
    tl.to(r.st.piezas, { [nombre]: 1.3, duration: .35, ease: "back.out(2.5)" }, .1);
    tl.to(r.st.piezas, { [nombre]: 1, duration: .25, ease: "power2.out" }, .45);
    tl.call(() => { chispas(r.st.x - 10, r.caderaY() - 110, "#f2b631", 18); }, null, .2);
    tl.to(r.st, { keyframes: [{ visor: .2, duration: .06 }, { visor: 1, duration: .1 }, { visor: .3, duration: .06 }, { visor: 1, duration: .12 }] }, .3);
    tl.to(r.st, { luz: "#f2b631", duration: .05 }, .3).to(r.st, { luz: "#7dffb0", duration: .4 }, 1.1);
    tl.to({}, { duration: .6 }, 1);
    return tl;
  };
  const ponerPiezas = (r, lista) => lista.forEach(n => { r.st.piezas[n] = 1; });

  const tumbar = (r, x) => {
    Object.assign(r.st, { x, libre: true, rot: 84, px: 66, py: 222, wP: 1, wB: 1, inclin: 4, cabeza: 8 });
    Object.assign(r.st.ov, tumbado);
    r.st.y = r.caderaPose({ hA: -8, kA: 8, hB: 6, kB: 10 });
  };

  const escenas = {
    despertar: {
      foco: 640,
      preparar() {
        const r = P();
        Object.assign(r.st, { x: 600, wP: 1, wB: 1, inclin: 24, cabeza: 30, visor: 0, luz: "#2b3238" });
        Object.assign(r.st.ov, agachado, { sA: -16, eA: -52, sB: -6, eB: -52 });
      },
      inicio() {
        const r = P(), tl = gsap.timeline({ delay: .3 });
        tl.to(r.st, { visor: 1, duration: .05 }).to(r.st, { visor: 0, duration: .08 }).to(r.st, { visor: .7, duration: .05 })
          .to(r.st, { visor: .1, duration: .1 }).to(r.st, { visor: 1, duration: .1 }).set(r.st, { luz: "#7dffb0" })
          .to(r.st, { cabeza: 8, duration: .7, ease: "power2.out" }, "+=.1");
        return tl;
      },
      cues: {
        pie() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { wP: 0, wB: 0, inclin: 0, cabeza: 0, duration: 1.5, ease: "power2.inOut" });
          tl.to(r.st, { cabeza: -14, duration: .6, ease: "power2.inOut" }, "+=.1");
          tl.to(r.st, { cabeza: 0, duration: .5, ease: "power2.inOut" }, "+=.4");
          return tl;
        },
        pasos() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 860, 2.1, { amp: .75, ease: "sine.inOut" }), 0);
          tl.add(R.pose(r, { sA: -55, eA: -25, sB: 45, eB: -30 }, { dur: .4, wB: .8 }), 0);
          tl.to(r.st, { keyframes: [{ inclin: 9, duration: .35 }, { inclin: -7, duration: .4 }, { inclin: 11, duration: .35 }, { inclin: -4, duration: .4 }, { inclin: 6, duration: .3 }], ease: "sine.inOut" }, 0);
          return tl;
        },
        caida() {
          const r = P(), tl = gsap.timeline();
          R.soltar(tl, r, -22, 220, 0);
          tl.to(r.st, { rot: -14, duration: .28, ease: "sine.out" }, 0);
          tl.add(R.pose(r, { hA: -55, kA: 12, hB: -38, kB: 22, sA: -150, eA: -12, sB: -125, eB: -24 }, { dur: .5 }), 0.1);
          tl.to(r.st, { rot: -80, duration: .55, ease: "power2.in" }, .28);
          tl.to(r.st, { cabeza: -14, duration: .5 }, .3);
          tl.call(() => { golpe(r.st.x - 120, .8); flotar(r.st.x - 60, 600, "−100"); }, null, .83);
          tl.to(r.st, { rot: -74, duration: .12, ease: "power1.out" }, .83).to(r.st, { rot: -80, duration: .25, ease: "bounce.out" });
          tl.add(R.pose(r, { hA: -40, kA: 30, hB: -20, kB: 40, sA: -120, eA: -30, sB: -100, eB: -30 }, { dur: .5 }), .95);
          tl.to(r.st, { keyframes: [{ visor: .2, duration: .06 }, { visor: 1, duration: .06 }, { visor: .4, duration: .06 }, { visor: 1, duration: .1 }] }, .9);
          return tl;
        },
      },
    },

    archivo: {
      foco: 2160,
      preparar() { Object.assign(P().st, { x: 1460 }); },
      inicio() { return R.andar(P(), 1690, 1.6, { ease: "power1.out" }); },
      cues: Object.fromEntries([0, 1, 2, 3].map(i => ["v" + (i + 1), () => {
        const r = P(), tl = gsap.timeline();
        if (i > 0) tl.add(R.andar(r, VITRINAS[i] - 150, 1.25));
        encendidoVitrina(tl, i, i > 0 ? "-=.35" : 0);
        tl.to(r.st, { cabeza: -10, duration: .45, ease: "power2.out" }, "<");
        if (i === 3) {
          tl.to(r.st, { keyframes: [{ luz: "#f2b631", duration: .01 }, { luz: "#7dffb0", duration: .3, delay: .3 }, { luz: "#f2b631", duration: .01, delay: .2 }, { luz: "#7dffb0", duration: .3, delay: .3 }] }, ">");
          tl.to(r.st, { cabeza: 10, duration: .5, ease: "power2.inOut" }, "<");
          tl.to(r.st, { cabeza: -2, duration: .6, ease: "power2.inOut" });
        } else tl.to(r.st, { cabeza: 0, duration: .5 }, "+=.35");
        return tl;
      }])),
    },

    repaso: {
      foco: 3700,
      preparar() { Object.assign(P().st, { x: 3420 }); },
      inicio() { return gsap.timeline(); },
      cues: {
        tira() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, 3680, 1.9), 0);
          const bola = mk("g", { opacity: 0 }, capas.efectos), bolaIn = mk("g", { transform: "scale(1.7)" }, bola);
          mk("path", { d: "M-22 -4 Q-24 -24 -2 -24 Q22 -26 22 -4 Q26 18 2 22 Q-24 22 -22 -4 Z", fill: "#f3ead6", stroke: TINTA, "stroke-width": 3 }, bolaIn);
          mk("path", { d: "M-12 -10 L8 -2 M-6 8 L12 -14", stroke: "#8a7a5c", "stroke-width": 2.5 }, bolaIn);
          tl.set(bola, { opacity: 1, x: 3700, y: 600 }, 2);
          tl.to(bola, { x: PAPELERA, duration: 1.1, ease: "none" }, 2.05);
          tl.to(bola, { keyframes: [{ y: 420, duration: .5, ease: "power2.out" }, { y: S - 120, duration: .6, ease: "power2.in" }] }, 2.05);
          tl.to(bolaIn, { rotation: 540, duration: 1.1, svgOrigin: "0 0" }, 2.05);
          tl.to(bola, { opacity: 0, duration: .15 }, 3.15);
          tl.add(R.pose(r, { sA: -120, eA: -40 }, { dur: .3 }), 1.85).to(r.st, { wB: 0, duration: .4 }, 2.3);
          tl.call(() => flotar(PAPELERA + 60, 640, "¡1 SOLO USO!", "#c2412d", 46), null, 3.1);
          tl.to(r.st, { dir: -1, duration: .3 }, 3.4);
          tl.add(R.andar(r, 3420, 1.7), 3.7);
          tl.to(r.st, { dir: 1, duration: .3 }, 5.4);
          return tl;
        },
        instala() { return instalar(P(), "grabadora", 1, "GRABADORA"); },
        graba() {
          const r = P(), tl = gsap.timeline();
          const rec = rotulo(r.st.x + 30, 450, "● REC", "#c2412d", 50);
          tl.to(rec, { opacity: 1, duration: .05 }, 0);
          tl.to(rec, { opacity: .2, duration: .3, yoyo: true, repeat: 5 }, .1);
          tl.add(R.andar(r, 3760, 2, { ease: "power1.inOut" }), 0);
          tl.to(r.st, { carretes: "+=540", duration: 2, ease: "none" }, 0);
          tl.to(rec, { attr: { x: 3790 }, duration: 2, ease: "power1.inOut" }, 0);
          tl.to(rec, { opacity: 0, duration: .3 }, 2.05);
          tl.to(r.st, { dir: -1, duration: .35, ease: "power2.inOut" }, 2.1);
          tl.add(R.andar(r, 3330, 2.1, {}), 2.45);
          tl.to(r.st, { dir: 1, duration: .35, ease: "power2.inOut" }, 4.6);
          return tl;
        },
        repasa() {
          const r = P(), tl = gsap.timeline();
          [0, 1, 2].forEach(k => {
            const t0 = k * 2.1;
            fantasmaPaso(tl, fantasmas[k], 3470, 3760, t0, { op: .75, dur: 1.9 });
            const et = rotulo(3615, 400, `REPASO ${k + 1}`, "#1f7f73", 48);
            tl.to(et, { opacity: 1, duration: .3 }, t0).to(et, { opacity: 0, duration: .3 }, t0 + 1.7);
            tl.to(r.st, { visorMix: (k + 1) / 3, inclin: [3, -2, 4][k], duration: .7 }, t0 + 1.1);
            tl.to(r.st, { cabeza: [6, -4, 8][k], duration: .5 }, t0 + .4);
          });
          tl.to(r.st, { carretes: "+=1440", duration: 6.3, ease: "none" }, 0);
          tl.to(r.st, { inclin: 0, cabeza: 0, duration: .5 }, 6.4);
          return tl;
        },
      },
    },

    caida: {
      foco: 5480,
      preparar() { Object.assign(P().st, { x: 4960, visorMix: 1 }); ponerPiezas(P(), ["grabadora"]); },
      inicio() { return R.andar(P(), 5100, 1.6, { ease: "power1.in" }); },
      cues: {
        rapido() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { andar: 1.3, inclin: 9, duration: .3 }, 0);
          tl.to(r.st, { x: 5250, duration: .8, ease: "none" }, 0);
          return tl;
        },
        gigante() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { andar: 0, duration: .15 }, 0);
          tl.add(R.pose(r, { hA: -80, kA: 6, hB: 62, kB: 18, sA: 70, eA: -10, sB: -80, eB: -20 }, { dur: .22, ease: "power3.out" }), 0);
          tl.to(r.st, { x: 5520, inclin: 16, duration: .5, ease: "power2.out" }, .05);
          tl.to(r.st, { dy: -40, duration: .25, yoyo: true, repeat: 1, ease: "sine.out" }, .05);
          tl.call(() => flotar(5420, 360, "¡PASO GIGANTE!", "#c2412d", 50), null, .1);
          tl.call(() => golpe(5560, .4), null, .55);
          // el pie de atrás se engancha: tropieza
          tl.to(r.st, { temblor: 5, inclin: 24, duration: .25 }, .6);
          tl.add(R.pose(r, { hB: 40, kB: 70, sA: -150, sB: -130 }, { dur: .25 }), .6);
          return tl;
        },
        suelo() {
          const r = P(), tl = gsap.timeline();
          R.soltar(tl, r, 66, 222, 0);
          tl.to(r.st, { temblor: 0, duration: .1 }, 0);
          tl.to(r.st, { rot: 84, duration: .7, ease: "power2.in" }, 0);
          tl.to(r.st, { y: () => r.caderaPose({ hA: -8, kA: 8, hB: 6, kB: 10 }), duration: .7, ease: "power2.in" }, 0);
          tl.add(R.pose(r, tumbado, { dur: .45 }), 0);
          tl.to(r.st, { inclin: 4, duration: .4 }, 0);
          tl.call(() => { golpe(r.st.x + 240, 1.2); chispas(r.st.x + 320, S - 40); flotar(r.st.x + 240, S - 200, "−100"); }, null, .72);
          tl.to(r.st, { rot: 79, duration: .12, ease: "power1.out" }, .72).to(r.st, { rot: 84, duration: .3, ease: "bounce.out" });
          tl.to(r.st, { keyframes: [{ visor: .1, duration: .07 }, { visor: .9, duration: .07 }, { visor: .2, duration: .1 }, { visor: .5, duration: .2 }] }, .75);
          tl.set(r.st, { luz: "#ff4a3a" }, .8);
          tl.to(r.st, { cabeza: 8, duration: .4, ease: "power2.out" }, .8);
          return tl;
        },
        bucle() {
          const r = P(), tl = gsap.timeline();
          [0, 1, 2].forEach(k => {
            tl.call(() => flotar(r.st.x + 120 + k * 140, S - 200 - k * 60, "−100", "#c2412d", 54), null, k * .7);
            tl.to(r.st, { keyframes: [{ visor: .2, duration: .06 }, { visor: .6, duration: .1 }] }, k * .7);
          });
          return tl;
        },
      },
    },

    recorte: {
      foco: 7050,
      preparar() { Object.assign(P().st, { x: SALIDA - 40 }); ponerPiezas(P(), ["grabadora"]); },
      inicio() { return gsap.timeline(); },
      cues: {
        instala() { return instalar(P(), "tope", 2, "INDICADOR CON TOPE"); },
        tope() {
          const tl = gsap.timeline();
          tl.to(capas.recorte, { opacity: 1, duration: .5 }, 0);
          tl.to(capas.nota, { opacity: 1, duration: .5 }, .2);
          monedas.forEach((m, i) => tl.from(m, { y: S - 400, opacity: 0, duration: .45, ease: "bounce.out" }, .2 + i * .08));
          monedas.forEach((m, i) => tl.call(() => { m._flota = gsap.to(m, { y: S - 162, duration: .9, yoyo: true, repeat: -1, ease: "sine.inOut" }); }, null, 1 + i * .12));
          return tl;
        },
        sube() {
          const r = P(), tl = gsap.timeline(), x0 = SALIDA - 40, x1 = TOPE - 20, T = 2.6;
          tl.add(R.andar(r, x1, T, { ease: "none" }), 0);
          tl.to(r.st, { agujaTope: 0, duration: T, ease: "none" }, 0);
          monedas.forEach((m, i) => {
            const t = Math.max(0, (m._x - 30 - x0) / (x1 - x0) * T);
            tl.call(() => m._flota && m._flota.kill(), null, t);
            tl.to(m, { x: TABLON, y: 300, scale: .4, rotation: 180, duration: .55, ease: "power2.in" }, t);
            tl.to(m, { opacity: 0, duration: .1 }, t + .5);
            tl.to(barraNota, { attr: { y: 466 - 34 * (i + 1), height: 34 * (i + 1) }, duration: .25 }, t + .55);
          });
          return tl;
        },
        pasa() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, TOPE + 130, 1.6, { ease: "power1.inOut" }), 0);
          tl.to(r.st, { agujaTope: 45, duration: 1.6, ease: "power1.inOut" }, 0);
          tl.to(igual, { opacity: 1, duration: .2 }, .9);
          tl.to(igual, { opacity: .3, duration: .3, yoyo: true, repeat: 3 }, 1.1);
          tl.to(barraNota, { fill: "#c2412d", duration: .2 }, .9);
          tl.to(r.st, { keyframes: [{ cabeza: 12, duration: .3 }, { cabeza: -8, duration: .35 }, { cabeza: 10, duration: .3 }, { cabeza: 0, duration: .3 }] }, 1.7);
          tl.add(R.pose(r, { sA: -40, eA: -110, sB: -30, eB: -110 }, { dur: .3 }), 1.7);
          tl.to(r.st, { wB: 0, duration: .4 }, 2.8);
          return tl;
        },
        vuelve() {
          const r = P(), tl = gsap.timeline();
          tl.to(r.st, { dir: -1, duration: .35 }, 0);
          tl.add(R.andar(r, TOPE - 30, 1.3), .35);
          tl.to(r.st, { agujaTope: -4, duration: 1.3 }, .35);
          tl.to(r.st, { dir: 1, duration: .35 }, 1.7);
          tl.to(barraNota, { fill: "#3fb7a6", duration: .3 }, .4);
          tl.to(igual, { opacity: 0, duration: .3 }, .4);
          return tl;
        },
      },
    },

    critico: {
      foco: 8600,
      preparar() { Object.assign(P().st, { x: 8000 }); gsap.set(aguja, { rotation: -120 }); ponerPiezas(P(), ["grabadora", "tope"]); },
      inicio() {
        const r = P(), tl = gsap.timeline();
        tl.add(R.andar(r, 8320, 2.4, { ease: "power1.out" }), 0);
        tl.to(r.st, { keyframes: [{ inclin: 10, duration: .4 }, { inclin: -8, duration: .45 }, { inclin: 9, duration: .4 }, { inclin: -5, duration: .45 }, { inclin: 0, duration: .5 }], ease: "sine.inOut" }, 0);
        return tl;
      },
      cues: {
        instala() { return instalar(P(), "critico", 3, "CRÍTICO"); },
        espera() {
          const tl = gsap.timeline();
          tl.to(aguja, { rotation: 0, duration: 1, ease: "power2.inOut" }, 0);
          tl.call(() => flotar(MARCADOR, 170, "ESPERA +10", "#1f7f73", 44), null, .3);
          tl.to(aguja, { rotation: -120, duration: .6, ease: "power2.in" }, 1.6);
          return tl;
        },
        zancada() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.pose(r, { hA: -52, kA: 8, hB: 40, kB: 24, sA: 40, eA: -20, sB: -40, eB: -30 }, { dur: .3, ease: "power2.out" }), 0);
          tl.to(r.st, { inclin: 9, duration: .3 }, 0);
          tl.to(r.st, { x: 8560, duration: .62, ease: "power2.out" }, .15);
          tl.to(r.st, { dy: -18, duration: .3, yoyo: true, repeat: 1, ease: "sine.out" }, .15);
          tl.call(() => golpe(8610, .35), null, .75);
          tl.to(r.st, { wP: 0, wB: 0, inclin: 0, duration: .55, ease: "power2.inOut" }, .85);
          return tl;
        },
        puntos() {
          const r = P(), tl = gsap.timeline();
          tl.call(() => flotar(r.st.x + 40, 470, "+18", "#1f7f73"), null, 0);
          tl.to(aguja, { rotation: 96, duration: 1.3, ease: "back.out(1.4)" }, .15);
          tl.to(r.st, { cabeza: -10, duration: .4 }, .3);
          tl.call(() => flotar(MARCADOR, 170, "VENTAJA +8", "#1f7f73", 50), null, 1.3);
          tl.add(R.pose(r, { sA: -150, eA: -95 }, { dur: .5 }), 1.1);
          tl.to(r.st, { cabeza: 12, duration: .5, ease: "sine.inOut" }, 1.1);
          tl.to(r.st.ov, { eA: -80, duration: .18, yoyo: true, repeat: 3 }, 1.6);
          tl.to(r.st, { wB: 0, cabeza: 4, duration: .6 }, 2.4);
          return tl;
        },
      },
    },

    entropia: {
      foco: 9800,
      preparar() { tumbar(P(), 9380); ponerPiezas(P(), ["grabadora", "tope", "critico"]); },
      inicio() { return gsap.timeline(); },
      cues: {
        arrastra() {
          const r = P(), tl = gsap.timeline();
          for (let k = 0; k < 4; k++) {
            const t0 = k * 1.1;
            tl.to(r.st.ov, { sA: -160, sB: -150, eA: -10, duration: .45, ease: "sine.inOut" }, t0);
            tl.to(r.st.ov, { sA: -110, sB: -96, eA: -30, duration: .55, ease: "sine.inOut" }, t0 + .45);
            tl.to(r.st.ov, { hA: -20, kA: 30, hB: 10, kB: 4, duration: .45 }, t0).to(r.st.ov, { hA: -8, kA: 8, hB: 6, kB: 10, duration: .55 }, t0 + .45);
            tl.to(r.st, { x: "+=42", duration: .55, ease: "power1.inOut" }, t0 + .45);
            if (k < 3) tl.call(() => flotar(r.st.x + 300, 700, "+0,1", "#5d7a3c", 46), null, t0 + .9);
          }
          return tl;
        },
        bonus() {
          const r = P(), tl = gsap.timeline();
          tl.call(() => { estrellas(r.st.x + 220, 760); }, null, 0);
          tl.add(instalar(r, "explorador", 4, "DADO EXPLORADOR"), .1);
          tl.call(() => flotar(r.st.x + 230, 560, "¡BONUS POR PROBAR!", "#c98f22", 46), null, 1.2);
          tl.to(r.st, { keyframes: [{ visor: .2, duration: .06 }, { visor: 1, duration: .1 }, { visor: .3, duration: .06 }, { visor: 1, duration: .1 }] }, .2);
          tl.set(r.st, { luz: "#f2b631" }, .2);
          tl.to(r.st, { cabeza: -6, duration: .4 }, .3);
          return tl;
        },
        levanta() {
          const r = P(), tl = gsap.timeline();
          tl.add(levantarse(r), 0);
          tl.set(r.st, { luz: "#7dffb0" }, 2);
          tl.add(R.andar(r, r.st.x + 420, 2.4, { amp: 1, ease: "power1.inOut" }), 2.6);
          tl.add(R.pose(r, { sA: -160, eA: -30 }, { dur: .35, ease: "back.out(2)" }), 5);
          tl.to(r.st, { wB: 0, duration: .5 }, 6);
          return tl;
        },
      },
    },

    meta: {
      foco: 10800,
      preparar() { Object.assign(P().st, { x: 10650, visorMix: 1 }); ponerPiezas(P(), ["grabadora", "tope", "critico", "explorador"]); cam.seguir = true; },
      inicio() { return gsap.timeline(); },
      cues: {
        recorrido() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.andar(r, BANDERA - 70, 7, { amp: 1.05, ease: "sine.inOut" }), 0);
          tl.to(r.st, { inclin: 4, duration: .6 }, 0);
          tl.to(cam, { cielo: .75, duration: 7, ease: "sine.inOut" }, 0);
          return tl;
        },
        meta() {
          const r = P(), tl = gsap.timeline();
          tl.add(R.pose(r, { sA: -168, eA: -38, sB: -150, eB: -30 }, { dur: .35, ease: "back.out(2)" }), 0);
          tl.to(r.st, { cabeza: -12, inclin: -3, duration: .4 }, 0);
          tl.call(() => { flotar(r.st.x + 20, 400, "¡300!", "#c2412d", 80); chispas(BANDERA + 100, 440, "#f2b631", 20); }, null, .1);
          tl.to(r.st, { dy: -14, duration: .18, yoyo: true, repeat: 1 }, .1);
          tl.add(gente.noraMeta.celebrar(), .2);
          tl.add(gente.ikerMeta.celebrar(), .35);
          tl.to(r.st, { wB: 0, cabeza: 0, inclin: 0, duration: .6 }, 1.8);
          return tl;
        },
      },
    },

    ultima: {
      foco: 13050,
      cielo: 1,
      preparar() {
        const r = P();
        const sentado = { hA: -86, kA: 86, hB: -80, kB: 82 };
        Object.assign(r.st, { x: ROCA + 36, libre: true, wP: 1, wB: 1, inclin: 5, cabeza: 20, visorMix: 1 });
        Object.assign(r.st.ov, sentado, { sA: -64, eA: -56, sB: -44, eB: -70 });
        r.st.y = r.caderaPose(sentado);
        ponerPiezas(r, ["grabadora", "tope", "critico", "explorador"]);
        gsap.to(r.st.ov, { eA: -44, sA: -58, duration: .32, yoyo: true, repeat: -1, ease: "sine.inOut" });
      },
      inicio() { return gsap.timeline(); },
      cues: {
        mira() {
          const r = P(), tl = gsap.timeline();
          gsap.killTweensOf(r.st.ov);
          tl.to(r.st.ov, { sA: -170, eA: -30, duration: .5, ease: "back.out(1.6)" }, 0);
          tl.to(r.st.ov, { eA: -60, duration: .25, yoyo: true, repeat: 5, ease: "sine.inOut" }, .5);
          tl.to(r.st, { cabeza: -6, inclin: 0, duration: .6, ease: "power2.out" }, 0);
          tl.to(r.st, { keyframes: [{ visor: .2, duration: .08 }, { visor: 1, duration: .1 }, { visor: .2, duration: .08, delay: .25 }, { visor: 1, duration: .1 }] }, .7);
          return tl;
        },
      },
    },
  };

  /* ---------- control desde la presentación ----------
     La animación arranca en cuanto aparece la página: primero «inicio» y después cada «cue» en orden,
     una tras otra (con una pausa breve), mientras quien presenta va contando la página. */
  let maestro = gsap.timeline({ paused: true }), actual = null;
  const PAUSA = .45;
  function entrar(nombre) {
    maestro.kill();
    reiniciar();
    actual = nombre;
    const e = escenas[nombre];
    cam.x = e.foco;
    cam.cielo = e.cielo || 0;
    e.preparar();
    maestro = gsap.timeline({ paused: true });
    aplicarCamara();
    bipi.render(0);
  }
  function montar() {
    const e = escenas[actual];
    if (e.inicio) maestro.add(e.inicio(), .3);
    for (const c of Object.keys(e.cues)) maestro.add(e.cues[c](), maestro.duration() + PAUSA);
  }
  function iniciar() { montar(); maestro.play(); }
  function completar() {
    montar();
    maestro.progress(1, true);
    if (actual === "meta") cam.seguir = true;
  }

  return { construir, entrar, iniciar, completar, escenas };
})();
