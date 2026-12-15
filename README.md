# Bipi y las cuatro piezas · PPO

Presentación web del proyecto final de **Aprendizaje por Refuerzo** (Máster en IA Aplicada, UC3M) sobre **Proximal Policy Optimization (PPO)**.
Sigue los pasos de los dos cómics del equipo: Bipi, un robot de campo, tiene que aprender a caminar por unas colinas hasta la bandera de 300 puntos.
La historia alterna dos miradas: el **cuaderno de campo** de Bipi (mientras Bipi actúa lo que cuenta) y la **tableta de campo**
del equipo que lo entrena (la teoría, las fórmulas, los datos del notebook y dos votaciones a mano alzada).

Equipo: Álvaro Espinoza · Diego Ruiz Piqueras · Luis Manso Marugán · Presentación: 16/12/2026.
Web publicada: https://pikeras72.github.io/PPO_Presentacion/
Versión anterior (laboratorio retrofuturista): https://github.com/Pikeras72/Presentacion_PPO

## El recorrido (22 pantallas)

1. El reto: estado, acción, recompensa y política (Bipi se enciende y se cae).
2. Para qué sirve PPO: robots con patas, drones de carreras, videojuegos y asistentes con RLHF.
3. Qué es PPO: un algoritmo completo que reúne piezas anteriores y cuya idea propia es el recorte.
4. Los antepasados: REINFORCE, actor-crítico y TRPO.
5. **Pieza 1 · repasar cada lote** (épocas) y el cociente r: la fórmula empieza como L = Ê[r·Â].
6. El paso gigante: Bipi cambia demasiado de golpe y se cae (votación).
7. **Pieza 2 · el recorte**: las monedas solo llegan hasta el tope, y pasarlo no está prohibido, pero ya no da premio. Gráficas del paper y la duda de bajar α.
8. **Pieza 3 · el crítico** y la ventaja (votación): la fórmula resta el error del crítico.
9. **Pieza 4 · el premio por explorar** (entropía): la fórmula suma el bonus.
10. El ciclo completo, la bandera de 300, los resultados del notebook y el cierre.

El texto aparece completo al instante y la animación de cada página del cuaderno arranca sola al entrar: se explica mientras Bipi se mueve.

## Cómo presentarla

Ábrela en Chrome y pulsa F para pantalla completa.

| Tecla | Acción |
| --- | --- |
| → · espacio · AvPág | Avanzar |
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
  - `data-tipo="diario"`: página del cuaderno. `data-anim` indica qué escena de `campo.js` se reproduce al entrar.
  - `data-tipo="terminal"`: la tableta. Los bloques con `data-paso="n"` aparecen en el clic n.
  - `<aside class="notas">`: guion para quien presenta y fuentes. Solo se ven en la vista de ponente.
- `assets/js/robot.js`: el esqueleto articulado de Bipi.
- `assets/js/personas.js`: la ingeniera y el aprendiz que acompañan a Bipi.
- `assets/js/campo.js`: las colinas (con parallax), la cámara y la coreografía de cada página del cuaderno.
- `assets/js/presentacion.js`: navegación, escritura a mano, tableta, votaciones y vista de ponente.
- Animaciones con [GSAP](https://gsap.com) (`assets/vendor/gsap.min.js`, licencia estándar gratuita de GSAP).
- Tipografías (SIL Open Font License): Patrick Hand (cuaderno), Lilita One (títulos y carteles), Atkinson Hyperlegible (tableta) y Noto Sans (letras griegas).

## Dónde van nuestros datos

Los resultados salen del notebook del equipo: cada recuadro «DATOS PENDIENTES» indica de qué bloque del notebook sale y se rellena solo al dejar el archivo en `media/` con el nombre indicado en
[`media/LEEME.md`](media/LEEME.md). Los valores por completar aparecen como `[__]`.

## Recursos externos

Gymnasium (BipedalWalker-v3), Stable-Baselines3 y Shao et al. (2024), DeepSeekMath (GRPO). El uso de IA se detalla en la memoria.
