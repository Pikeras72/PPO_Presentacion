/* Nora Ferrer (ingeniera de campo) e Iker Sanz (aprendiz): ilustraciones planas con tinta, en SVG.
   Origen en los pies; miden unos 430 px. brazoI / brazoD giran desde el hombro (0 = colgando). */
window.Personas = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const TINTA = "#22262a";
  const mk = (tag, at, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  const t = { stroke: TINTA, "stroke-width": 4, "stroke-linejoin": "round" };

  function brazo(padre, x, color, piel, objeto) {
    const g = mk("g", {}, padre);
    mk("path", Object.assign({ d: `M${x - 13} -338 Q${x - 16} -280 ${x - 12} -218 L${x + 12} -218 Q${x + 16} -280 ${x + 13} -338 Z`, fill: color }, t), g);
    mk("circle", Object.assign({ cx: x, cy: -206, r: 13, fill: piel }, t), g);
    if (objeto) objeto(g, x);
    return g;
  }

  function nora(padre) {
    const g = mk("g", { class: "persona" }, padre);
    const piel = "#f0c39d", chaqueta = "#6f7b3c", pantalon = "#c9b48c";
    const cuerpo = mk("g", {}, g);
    // botas y piernas
    mk("path", Object.assign({ d: "M-44 0 L-44 -16 Q-40 -26 -18 -24 L-4 -12 L-4 0 Z", fill: "#5a3a24" }, t), cuerpo);
    mk("path", Object.assign({ d: "M6 0 L6 -16 Q10 -26 32 -24 L46 -12 L46 0 Z", fill: "#5a3a24" }, t), cuerpo);
    mk("path", Object.assign({ d: "M-42 -22 L-44 -196 L42 -196 L44 -22 L8 -22 L2 -150 L-2 -150 L-8 -22 Z", fill: pantalon }, t), cuerpo);
    mk("path", { d: "M-34 -110 h22 v26 h-22 z M14 -110 h22 v26 h-22 z", fill: "none", stroke: TINTA, "stroke-width": 3, opacity: .5 }, cuerpo);
    const brazoI = brazo(cuerpo, -54, "#5e6933", piel);
    // chaqueta con bolsillos
    mk("path", Object.assign({ d: "M-58 -176 L-56 -320 Q-52 -350 -22 -354 L24 -354 Q54 -350 58 -320 L62 -176 Q2 -164 -58 -176 Z", fill: chaqueta }, t), cuerpo);
    mk("path", { d: "M2 -350 V-172", stroke: TINTA, "stroke-width": 3, opacity: .55 }, cuerpo);
    for (const [x, y] of [[-46, -260], [12, -260], [-46, -212], [12, -212]]) mk("rect", { x, y, width: 32, height: 30, rx: 3, fill: "#5e6933", stroke: TINTA, "stroke-width": 3 }, cuerpo);
    // bufanda burdeos
    mk("path", Object.assign({ d: "M-30 -356 Q2 -336 34 -356 L36 -340 Q2 -318 -32 -340 Z", fill: "#8e2f3a" }, t), cuerpo);
    mk("path", Object.assign({ d: "M16 -336 L28 -280 L12 -276 L4 -332 Z", fill: "#8e2f3a" }, t), cuerpo);
    // cabeza
    const cabeza = mk("g", {}, cuerpo);
    mk("rect", Object.assign({ x: -12, y: -372, width: 24, height: 22, fill: piel }, t), cabeza);
    mk("path", Object.assign({ d: "M-44 -384 Q-50 -440 0 -444 Q50 -440 46 -384 L46 -356 L30 -356 L30 -392 L-30 -392 L-30 -356 L-44 -356 Z", fill: "#3b2618" }, t), cabeza);
    mk("ellipse", Object.assign({ cx: 2, cy: -396, rx: 36, ry: 40, fill: piel }, t), cabeza);
    mk("path", Object.assign({ d: "M-36 -404 Q-30 -446 6 -442 Q40 -440 40 -404 Q20 -420 -4 -418 Q-22 -416 -36 -404 Z", fill: "#3b2618" }, t), cabeza);
    mk("circle", { cx: -12, cy: -396, r: 12, fill: "#dff1f5", "fill-opacity": .5, stroke: TINTA, "stroke-width": 3.5 }, cabeza);
    mk("circle", { cx: 18, cy: -396, r: 12, fill: "#dff1f5", "fill-opacity": .5, stroke: TINTA, "stroke-width": 3.5 }, cabeza);
    mk("path", { d: "M0 -396 H6", stroke: TINTA, "stroke-width": 3 }, cabeza);
    const ojos = mk("g", { fill: TINTA }, cabeza);
    mk("circle", { cx: -10, cy: -396, r: 3.4 }, ojos); mk("circle", { cx: 20, cy: -396, r: 3.4 }, ojos);
    mk("path", { d: "M-4 -372 Q6 -366 14 -372", fill: "none", stroke: TINTA, "stroke-width": 3, "stroke-linecap": "round" }, cabeza);
    mk("path", { d: "M-44 -404 L-26 -430", stroke: "#e0a530", "stroke-width": 6, "stroke-linecap": "round" }, cabeza);
    // brazo delantero con la tableta
    const brazoD = brazo(cuerpo, 54, chaqueta, piel, (b, x) => {
      mk("rect", Object.assign({ x: x - 66, y: -250, width: 74, height: 54, rx: 8, fill: "#ee7a2d", transform: `rotate(-14 ${x - 30} -222)` }, t), b);
      mk("rect", { x: x - 58, y: -243, width: 58, height: 40, rx: 4, fill: "#1c2a33", transform: `rotate(-14 ${x - 30} -222)` }, b);
    });
    gsap.set(brazoD, { rotation: -28, svgOrigin: "54 -330" });
    gsap.set(brazoI, { rotation: 6, svgOrigin: "-54 -330" });
    return { g, cuerpo, cabeza, brazoI, brazoD, ojos, hombros: [-54, 54] };
  }

  function iker(padre) {
    const g = mk("g", { class: "persona" }, padre);
    const piel = "#b47a52", sudadera = "#2f8f8a", vaquero = "#33436b";
    const cuerpo = mk("g", {}, g);
    mk("path", Object.assign({ d: "M-46 0 L-46 -14 Q-42 -24 -18 -22 L-4 -10 L-4 0 Z", fill: "#f2f0ea" }, t), cuerpo);
    mk("path", Object.assign({ d: "M6 0 L6 -14 Q10 -24 34 -22 L48 -10 L48 0 Z", fill: "#f2f0ea" }, t), cuerpo);
    mk("path", { d: "M-46 -4 H-4 M6 -4 H48", stroke: "#e2593a", "stroke-width": 5 }, cuerpo);
    mk("path", Object.assign({ d: "M-42 -20 L-42 -196 L44 -196 L44 -20 L8 -20 L2 -150 L-2 -150 L-8 -20 Z", fill: vaquero }, t), cuerpo);
    const brazoI = brazo(cuerpo, -56, "#277874", piel);
    // mochila asomando por detrás
    mk("rect", Object.assign({ x: -84, y: -330, width: 40, height: 120, rx: 14, fill: "#b23b3b" }, t), cuerpo);
    // sudadera
    mk("path", Object.assign({ d: "M-60 -180 L-58 -318 Q-54 -352 -22 -356 L26 -356 Q56 -352 60 -318 L64 -180 Q2 -166 -60 -180 Z", fill: sudadera }, t), cuerpo);
    mk("path", Object.assign({ d: "M-32 -240 H36 L42 -196 H-38 Z", fill: "#277874" }, t), cuerpo);
    mk("path", { d: "M-8 -350 L-10 -300 M12 -350 L14 -300", stroke: "#f2f0ea", "stroke-width": 4, "stroke-linecap": "round" }, cuerpo);
    mk("path", Object.assign({ d: "M-36 -356 Q2 -330 40 -356 Q40 -372 2 -372 Q-36 -372 -36 -356 Z", fill: "#277874" }, t), cuerpo);
    mk("path", { d: "M-50 -330 L-40 -200", stroke: "#4a2a1e", "stroke-width": 8 }, cuerpo);
    // cabeza con gorro mostaza
    const cabeza = mk("g", {}, cuerpo);
    mk("rect", Object.assign({ x: -12, y: -374, width: 24, height: 22, fill: piel }, t), cabeza);
    mk("ellipse", Object.assign({ cx: 2, cy: -398, rx: 36, ry: 40, fill: piel }, t), cabeza);
    mk("path", { d: "M-34 -392 q-6 -14 4 -22 M36 -392 q6 -14 -4 -22", fill: "none", stroke: "#1c1410", "stroke-width": 8, "stroke-linecap": "round" }, cabeza);
    mk("path", Object.assign({ d: "M-38 -408 Q-40 -452 2 -456 Q44 -452 42 -408 Z", fill: "#e0a530" }, t), cabeza);
    mk("rect", Object.assign({ x: -42, y: -418, width: 88, height: 18, rx: 7, fill: "#c98f22" }, t), cabeza);
    mk("circle", Object.assign({ cx: 2, cy: -460, r: 10, fill: "#e0a530" }, t), cabeza);
    const ojos = mk("g", { fill: TINTA }, cabeza);
    mk("circle", { cx: -10, cy: -394, r: 3.6 }, ojos); mk("circle", { cx: 20, cy: -394, r: 3.6 }, ojos);
    mk("path", { d: "M-16 -406 h10 M14 -406 h10", stroke: "#1c1410", "stroke-width": 3, "stroke-linecap": "round" }, cabeza);
    mk("path", { d: "M-6 -374 Q6 -364 18 -374", fill: "none", stroke: TINTA, "stroke-width": 3, "stroke-linecap": "round" }, cabeza);
    // brazo delantero con la libreta
    const brazoD = brazo(cuerpo, 56, sudadera, piel, (b, x) => {
      mk("rect", Object.assign({ x: x - 50, y: -246, width: 50, height: 62, rx: 4, fill: "#f3ead6", transform: `rotate(-10 ${x - 25} -215)` }, t), b);
      mk("path", { d: `M${x - 44} -232 h36 M${x - 44} -220 h30 M${x - 44} -208 h34`, stroke: "#8a7a5c", "stroke-width": 3, transform: `rotate(-10 ${x - 25} -215)` }, b);
    });
    gsap.set(brazoD, { rotation: -32, svgOrigin: "56 -330" });
    gsap.set(brazoI, { rotation: 5, svgOrigin: "-56 -330" });
    return { g, cuerpo, cabeza, brazoI, brazoD, ojos, hombros: [-56, 56] };
  }

  /* coloca un personaje y le da vida: respira, parpadea y mira de vez en cuando */
  function crear(padre, quien, x, y, escala = 0.82, op = {}) {
    const p = (quien === "nora" ? nora : iker)(padre);
    p.g.setAttribute("transform", `translate(${x},${y}) scale(${(op.espejo ? -escala : escala)},${escala})`);
    gsap.to(p.cuerpo, { scaleY: 1.012, svgOrigin: "0 0", duration: 1.9 + Math.random() * .6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(p.cabeza, { rotation: quien === "nora" ? 4 : -4, svgOrigin: "2 -360", duration: 2.6 + Math.random(), yoyo: true, repeat: -1, ease: "sine.inOut", delay: Math.random() * 2 });
    gsap.to(p.ojos, { scaleY: .1, svgOrigin: "6 -396", duration: .07, yoyo: true, repeat: 1, repeatDelay: 0, delay: 1 + Math.random() * 3, onComplete: function () { this.delay(2.5 + Math.random() * 3).restart(true); } });
    const reposo = () => {
      gsap.killTweensOf([p.brazoI, p.brazoD]);
      gsap.set(p.cuerpo, { y: 0 });
      gsap.set(p.brazoI, { rotation: quien === "nora" ? 6 : 5, svgOrigin: `${p.hombros[0]} -330` });
      gsap.set(p.brazoD, { rotation: quien === "nora" ? -28 : -32, svgOrigin: `${p.hombros[1]} -330` });
      if (quien === "iker") gsap.to(p.brazoD, { rotation: -38, svgOrigin: "56 -330", duration: .35, yoyo: true, repeat: -1, repeatDelay: 1.4, ease: "sine.inOut" });
    };
    reposo();
    p.reiniciar = reposo;
    p.celebrar = () => {
      const tl = gsap.timeline();
      gsap.killTweensOf([p.brazoI, p.brazoD]);
      tl.to(p.brazoI, { rotation: 150, svgOrigin: `${p.hombros[0]} -330`, duration: .35, ease: "back.out(2)" }, 0);
      tl.to(p.brazoD, { rotation: -150, svgOrigin: `${p.hombros[1]} -330`, duration: .35, ease: "back.out(2)" }, .05);
      tl.to(p.cuerpo, { y: -24, duration: .2, yoyo: true, repeat: 3, ease: "sine.out" }, .1);
      tl.to(p.brazoI, { rotation: 130, svgOrigin: `${p.hombros[0]} -330`, duration: .25, yoyo: true, repeat: 5 }, .5);
      return tl;
    };
    return p;
  }

  return { crear };
})();
