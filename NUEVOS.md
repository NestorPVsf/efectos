# Siete efectos de pantalla completa

Ejecuta desde la raíz `node efectos.mjs portada video.mp4`. Puedes usar el nombre español o el alias y añadir como último argumento un JSON UTF-8 con los cambios. Por ejemplo, para anunciar una novedad en el segundo 3, usa `{"entrada":3,"duracion":2.5,"titulo":"Abrimos mañana","cabecera":"La Chispa"}`.

Todos admiten `entrada` (0,625 s), `duracion` (2,2 s salvo impacto), `titulo` (una a tres palabras por rótulo), `color` (#RRGGBB) y `marca` (false para omitir la marca guardada). Al alargar la duración, también se estiran los movimientos. El efecto se acorta si llega al final del clip. La letra y el color de marca se aplican al diseño, sin añadir logotipo. Los sonidos son sugerencias de montaje. El render conserva el audio del vídeo.

Elige una toma con una persona centrada, ojos cerca del 40 % del alto y aire por encima. Revisa antes de entregar, especialmente en primeros planos o si hay varias personas. Los encuadres son fijos y no siguen caras.

| Nombre y alias | Qué ocurre y para qué usarlo | Ajustes y límites | Sonido sugerido |
|---|---|---|---|
| Sumergir · `sumergir` · `letter-dive` | La cara asoma por la O de HOY. La cámara atraviesa el bisel y recupera todo el plano. Abre un tema o invita a entrar en una demostración. | `izquierda` y `derecha` admiten una letra cada una, por ejemplo S y L para SOL. La O es fija. `titulo` va debajo. Una cara lateral quedaría fuera del hueco. | Aspiración breve y soplo grave al cruzar. |
| Capas · `capas` · `layer-explode` | Fondo, cuadrícula, silueta y rótulo se separan en profundidad y vuelven a encajar. Sirve para desglosar un proceso. | `titulo` en la lámina delantera. `motor` admite auto, cpu o dml. Necesita recorte local y tarda más. El fondo se aproxima a partir de los laterales y se desenfoca. Evita manos rápidas y fondos muy ocupados. | Tres clics escalonados y un cierre seco. |
| Corte · `corte` · `blade-slice` | Un brillo diagonal abre el plano. Las dos mitades resbalan en sentidos opuestos y revelan el texto. Marca un cambio de argumento o un contraste. | `titulo` en la abertura. El zoom recorta los extremos. Deja libre la zona del pecho. | Roce metálico y golpe corto al encajar. |
| Billete · `billete` · `bank-note` | Retrato rayado, óvalo y rosetas de guilloché en un vale humorístico. Remata una exageración. | `titulo` vale «CERO DRAMAS» de serie. Usa una broma breve sin cifras, símbolos monetarios ni emblemas reales. Las líneas finas pierden detalle con mucha compresión. | Sello de goma sobre papel. |
| Impacto · `impacto` · `impact-frame` | Viñeta de manga con trama, líneas de velocidad y una inversión sostenida. Subraya la sorpresa de un remate. | `titulo` es la onomatopeya. Dura 1,95 s. Hay una sola ida y vuelta al negativo, sin parpadeo periódico. Evita encadenarlo con otros destellos o usarlo sobre luces intermitentes. | Golpe de caja con cola corta. |
| Portada · `portada` · `press-front` | El vídeo se convierte en la fotografía animada de El Desvelo. Presenta un anuncio como noticia. | `cabecera` y `titulo` son independientes. Las columnas son trazos decorativos. Conviene un titular corto para que conserve cuerpo. | Rodillo de imprenta y golpe de papel. |
| Rasgar · `rasgar` · `paper-tear` | La misma portada se abre de arriba abajo con bordes de fibra y deja ver el vídeo en color. Devuelve la atención a quien habla. | Usa los mismos `titulo` y `cabecera` que portada. Para encadenar la noticia y la rotura en una sola pasada, elige rasgar directamente. La rotura empieza al 46 % del tramo. No admite una imagen externa como cubierta. | Papel que se rasga de cerca. |

## Integración

En `efectos.mjs` se registran los siete alias, se activa el recorte para capas y se leen la duración y los límites de texto de las nuevas plantillas. Para portada y rasgar se carga el mismo dibujo de `efectos/press-front/pagina.js`. Las catorce plantillas anteriores mantienen sus tiempos y su composición. No se modifican el motor, el modelo de recorte ni las dependencias.

La hoja de revisión sigue el orden de esta tabla. Cada fila reúne seis instantes del clip real, desde el plano original hasta la salida.
