# Archivos de media

Guarda aquí las figuras y el vídeo que genera el notebook (bloque 9) con estos nombres exactos: la tableta los mostrará sin tocar el código.

| Archivo | Bloque del notebook | Pantalla | Qué debe mostrar |
| --- | --- | --- | --- |
| `entorno_real.gif` | — (ya incluido) | 2 · El reto de Bipi | BipedalWalker-v3 real con acciones al azar: arranca y se cae hacia atrás |
| `cucaracha.mp4` | — (ya incluido) | 15 · Día 6 | Bipi arrastrándose en un entrenamiento rápido, 7 s en bucle |
| `b5_alfa.png` | 6 | 12 · ¿Y si bajamos α? | Sin recorte con α diez veces menor, frente a PPO |
| `final.mp4` | 8 | 19 · Resultados (paso 0) | Grabación real del mejor agente (MP4 o WebM, sin sonido, en bucle) |
| `b1_comparacion.png` | 4 | 19 · Resultados (paso 1) | Con recorte (ε = 0,2) y sin recorte (ε muy grande), 10 épocas |
| `b3_epsilon.png` | 5 | 19 · Resultados (paso 2) | ε = 0,1 · 0,2 · 0,3 |
| `b2_epocas.png` | 3 | 19 · Resultados (paso 2) | 1 época frente a 10 por lote. Eje X en pasos del entorno |

Recomendaciones: gráficas PNG con fondo blanco, de unos 1800 px de ancho, media de varias semillas con su banda de desviación,
vídeo de 10–20 s en MP4 (H.264) de menos de 10 MB.

También en esta carpeta, para la memoria y el documento de teoría (no salen en la presentación): `b1_diagnostico.png` (approx_kl y clip_fraction con y sin recorte), `base_metricas.png` (métricas del PPO base), `aleatorio.gif` (agente al azar del bloque 1). `b4_entropia.png` se comenta en la pantalla 16 con un dato, sin la gráfica.
