# Bipi y las cuatro piezas · PPO

Presentación web del proyecto final de **Aprendizaje por Refuerzo** (Máster en IA Aplicada, UC3M) sobre **Proximal Policy Optimization (PPO)**.
Sigue los pasos de los dos cómics del equipo: Bipi, un robot de campo, tiene que aprender a caminar por unas colinas hasta la bandera de 300 puntos.
La historia alterna dos miradas: el **cuaderno de campo** de Bipi (escrito a mano mientras Bipi actúa lo que cuenta) y la **tableta de campo**
de Nora Ferrer, la ingeniera que lo entrena junto a su aprendiz Iker Sanz (la teoría, los datos y dos votaciones a mano alzada).

Equipo: Álvaro Espinoza · Diego Ruiz Piqueras · Luis Manso Marugán · Presentación: 16/12/2026.
Web publicada: https://pikeras72.github.io/PPO_Presentacion/
Versión anterior (laboratorio retrofuturista): https://github.com/Pikeras72/Presentacion_PPO

## El recorrido

1. El reto: estado, acción, recompensa y política (Bipi se enciende y se cae).
2. Los antepasados: REINFORCE, actor-crítico y TRPO, en el cobertizo de prototipos.
3. **Pieza 1 · repasar cada lote** (épocas): Bipi deja de tirar sus caminatas a la papelera.
4. La caída al barranco por cambiar demasiado de golpe (votación) y el cociente r.
5. **Pieza 2 · la cuerda** (el recorte, ε = 0,2), la duda de bajar α y los resultados con distintos ε.
6. **Pieza 3 · el crítico** y la ventaja (votación).
7. **Pieza 4 · el premio por explorar** (entropía): Bipi deja de arrastrarse.
8. El ciclo completo, la bandera de 300, la grabación real, qué pasa si quitas una pieza y lo que vino después.

## Cómo presentarla

Ábrela en Chrome y pulsa F para pantalla completa.

| Tecla | Acción |
| --- | --- |
| → · espacio · AvPág | Avanzar. Si algo se está escribiendo, lo completa al momento |
| ← · RePág | Volver a la pantalla anterior (ya completa) |
| A · B · C | Responder la votación (también vale hacer clic en la opción) |
| P | Vista de ponente en otra ventana: notas, fuentes, tiempo y siguiente pantalla |
| F | Pantalla completa |
| M | Pausa los efectos de fondo |
| H | Oculta la barra de progreso |

Para ensayar una pantalla concreta, añade `#número` a la dirección (por ejemplo `#8` o `#8.1`).
Si falla la red, abre la copia local de `index.html`: todo (tipografías y animaciones) va incluido en el repositorio.

## Cómo está hecha

Reutiliza el motor de la versión anterior (navegación, escritura, votaciones, vista de ponente y esqueleto articulado del robot).

- `index.html`: el guion completo. Cada `<section class="escena">` es una pantalla, en orden.
  - `data-tipo="diario"`: página del cuaderno. `<i data-cue="x">` lanza la animación `x` cuando la escritura llega a ese punto.
  - `data-tipo="terminal"`: la tableta. Los bloques con `data-paso="n"` aparecen en el clic n.
  - `<aside class="notas">`: guion para quien presenta y fuentes. Solo se ven en la vista de ponente.
- `assets/js/robot.js`: el esqueleto articulado de Bipi.
- `assets/js/personas.js`: Nora e Iker.
- `assets/js/campo.js`: las colinas (con parallax), la cámara y la coreografía de cada página del cuaderno.
- `assets/js/presentacion.js`: navegación, escritura a mano, tableta, votaciones y vista de ponente.
- Animaciones con [GSAP](https://gsap.com) (`assets/vendor/gsap.min.js`, licencia estándar gratuita de GSAP).
- Tipografías (SIL Open Font License): Patrick Hand (cuaderno), Lilita One (títulos y carteles), Atkinson Hyperlegible (tableta) y Noto Sans (letras griegas).

## Dónde van nuestros datos

Los recuadros «DATOS PENDIENTES» de la tableta se rellenan solos al dejar el archivo en `media/` con el nombre indicado en
[`media/LEEME.md`](media/LEEME.md). Los valores por completar aparecen como `[__]`.

## Recursos externos

Gymnasium (BipedalWalker-v3), Stable-Baselines3 y Shao et al. (2024), DeepSeekMath (GRPO). El uso de IA se detalla en la memoria.
