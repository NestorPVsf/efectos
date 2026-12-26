# Siete efectos para una toma hablada

Usa el nombre en español o el alias. Por ejemplo, `node efectos.mjs comentario toma.mp4 ajustes.json` admite un archivo como este.

```json
{"palabra":"MAPA","respuesta":"¡Listo!","entrada":1,"duracion":3}
```

Por defecto entran a los 0,35 s y duran 2,4 s, hasta donde permita el vídeo. Los tiempos se expresan en segundos. Usa hasta tres palabras por rótulo. Elige un plano medio con la persona centrada y la barbilla por encima del 59 % del alto. Revisa la cara y el margen del 13 al 83 % al cambiar de plano. No hay detección facial. `desplazamiento` positivo baja el elemento sobre la escala del lienzo. En cursor mueve la flecha y su etiqueta, en reloj solo el título.

Se aplican la letra y los colores de la marca guardada. Puedes elegir otro `color` en formato `#RRGGBB` o indicar `"marca":false`. Cursor, reloj y anillo separan la silueta y admiten `motor` automático (`auto`), `cpu` o `dml`. Conviene evitar contraluces y cortes de plano. Las sugerencias de sonido son para el montaje. Se conserva la pista original y los vídeos mudos siguen mudos.

| Nombre y alias | Qué se ve y cuándo usarlo | Ajustes y límites | Sonido sugerido |
|---|---|---|---|
| Cursor · `live-cursor` | La flecha selecciona a la persona, la arrastra sobre una trama oscura y la devuelve. Sirve para abrir una presentación. | `nombre` («Yo»). Usa una etiqueta corta. El marco está centrado y la base de la silueta queda anclada. El recorte puede incluir objetos entre los brazos. | Clic al seleccionar y soltar. |
| Reloj · `day-dial` | Un barrido de luz y sombra recorre la esfera detrás de la cabeza. Resume una espera. | `titulo` («HOY»). La esfera da una vuelta por efecto. Los hombros ocultan parte de las horas. | Tic y un soplo al cerrar la vuelta. |
| Teclado · `predict-keys` | Las teclas se iluminan al escribir y una pulsación completa la sugerencia. Anticipa una idea antes de decirla. | `palabra` («Imagina»). Mejor de 5 a 9 letras. Se simulan hasta cuatro pulsaciones en un teclado español de letras. | Golpes cortos de tecla y un toque más grave al aceptar. |
| Anillo · `orbit-ring` | El texto pasa por detrás de la cabeza y se lee de frente sobre el pecho. Enfatiza una palabra clave. | `palabra` («GIRA»). Mejor de 3 a 6 letras. Las letras se estrechan en los lados y se ocultan al pasar detrás. | Un barrido estéreo suave. |
| Comentario · `comment-drop` | Se escribe la llamada a la acción, cae el comentario y llegan un corazón y una respuesta. Úsalo al pedir participación. | `palabra` («GUÍA») y `respuesta` («¡Va!»). El logo sirve de avatar circular. Es una simulación local sin publicación ni envío. | Un toque de envío y una campanilla al responder. |
| Nota de voz · `voice-note` | Un globo muestra el tiempo y recorre la onda de la propia grabación. Destaca una frase o una pausa. | `titulo` («Mi voz»). Hay 36 barras de amplitud relativa para todo el tramo. En silencio quedan planas. Si hay música mezclada también se refleja. | La voz original, con sus pausas. |
| Contador · `post-wall` | Una cuadrícula se llena mientras sube el número. Remata un reto o muestra progreso. | `titulo` («DEMO») y `meta` (36). Las 36 celdas representan la proporción completada. Usa un entero positivo corto. El ejemplo cuenta las propias celdas. | Pulsos rápidos y un golpe al alcanzar la meta. |

## Integración

En `efectos.mjs` se registran los siete alias y los tres recortes. Se usa la duración de la plantilla cuando existe y no se pide otra. Solo para la nota de voz, FFmpeg lee la pista elegida por el mismo criterio del codificador y calcula la energía de cada intervalo en mono a 8 kHz. Las catorce plantillas anteriores mantienen sus tiempos. No hay cambios en `motor.mjs` ni en `recorte.mjs`.
