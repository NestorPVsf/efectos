# /efectos

[English](README.en.md)

![Antes y después de tres efectos en un vídeo vertical: detras pone la palabra HOY por detrás de la persona, foco oscurece el fondo y lista va marcando tres tareas](galeria/portada.gif)

35 efectos para tus vídeos, con los textos en español. Se los pides a [Claude Code](https://code.claude.com/docs/en/overview), el programa de Anthropic al que escribes lo que quieres y él lo hace en tu ordenador. Funciona en Windows, Mac y Linux.

El vídeo se monta en tu equipo y el original no se toca. Para colocar el texto y revisar el resultado, Claude mira unos cuantos fotogramas, así que esas imágenes sí se envían a Anthropic, como cualquier cosa que le enseñes.

<sub>Vídeo del ejemplo: [Cheerful smiling woman looking straight at the camera](https://mixkit.co/free-stock-video/cheerful-smiling-woman-looking-straight-at-the-camera-43828/), de Mixkit, con [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree). Recortado en vertical y con la pared alargada por arriba para dejar sitio a la palabra.</sub>

## Instalarlo

Necesitas Claude Code, que pide una cuenta de pago (el plan gratuito de Claude no lo incluye).

Abre Claude Code, pega el enlace de este repositorio y escribe «instala esto». La primera vez hace falta internet y 1,5 GB libres, y puede tardar varios minutos. En Linux, si el instalador dice que Chrome no arranca, instala Google Chrome y repite. Si después Claude Code no reconoce `/efectos`, abre una sesión nueva.

## Pedir un efecto

Escribe `/efectos`, el nombre del efecto y tu vídeo (el nombre del archivo o su ruta):

```text
/efectos foco mi-video.mp4
/efectos detras "mi viaje.mp4" con la palabra VACACIONES desde el segundo 2
```

La copia aparece junto al original, por ejemplo **mi-video-foco.mp4**. Si ya existe, lleva un número. Se conservan el encuadre, la duración y el sonido.

Claude revisa el resultado antes de dártelo y lo repite si un rótulo tapa la cara o algo no se lee. Aun así, míralo tú: a veces no sale bien a la primera.

## Los 35 efectos

| Cristal | Lista | Línea de tiempo | Titulares |
|---|---|---|---|
| ![cristal](galeria/cristal.jpg) | ![lista](galeria/lista.jpg) | ![linea-tiempo](galeria/linea-tiempo.jpg) | ![titulares](galeria/titulares.jpg) |
| **Interruptores** | **Congelar** | **Clasificación** | **Gráfico** |
| ![interruptores](galeria/interruptores.jpg) | ![congelar](galeria/congelar.jpg) | ![clasificacion](galeria/clasificacion.jpg) | ![grafico](galeria/grafico.jpg) |
| **Barrido** | **Foco** | **Detrás** | **Cifras** |
| ![barrido](galeria/barrido.jpg) | ![foco](galeria/foco.jpg) | ![detras](galeria/detras.jpg) | ![cifras](galeria/cifras.jpg) |
| **Órbita** | **Seguir** | | |
| ![orbita](galeria/orbita.jpg) | ![seguir](galeria/seguir.jpg) | | |

| Nombre y alias | Qué hace y cuándo usarlo | Ajustes | Sonido sugerido |
|---|---|---|---|
| `cristal` · `glass-widgets` | Presenta tres métricas a la vez en paneles flotantes. | `items`, `valores` | Cristal |
| `lista` · `todo` | Marca las tareas una a una para repasar lo que ya has hecho. | `titulo`, `items` | Clics |
| `linea-tiempo` · `timeline` | Miniaturas del vídeo y un cabezal que avanza. Resume un montaje. | `titulo` | Arrastre |
| `titulares` · `match-cut` | Cuatro portadas repiten una palabra para fijar una idea. | `palabra`, `titulares`, `secciones` | Papel |
| `interruptores` · `apple-toggles` | Tres botones que se encienden. Compara opciones. | `items` | Tres clics |
| `congelar` · `freeze-frame` | La imagen se para y el sonido sigue. Destaca un instante. | `titulo`, `detalle` | Obturador |
| `clasificacion` · `tier-list` | Un podio. Ordena favoritos. | `titulo`, `filas`, `items` | Fanfarria |
| `grafico` · `glass-graph` | Barras animadas. Compara resultados. | `titulo`, `items`, `valores` | Pulsos |
| `barrido` · `grade-wipe` | Una transición de color. Muestra un cambio. | `items`, `brillo`, `contraste`, `saturacion` | Barrido |
| `foco` · `spotlight` | Oscurece el fondo para destacar a quien habla. | `oscuridad` (0–1) | Clic |
| `detras` · `text-behind` | Una palabra grande por detrás de la persona. Abre con una idea. | `palabra` | Golpe |
| `cifras` · `over-the-shoulder` | Dos tarjetas con números. Contrasta dos datos. | `items`, `valores`, `unidad` | Dos toques |
| `orbita` · `orbit` | Fotos del vídeo giran alrededor de la persona. Recuerda momentos. | `items` | Barrido |
| `seguir` · `follow` | Imita el toque en un botón de seguir. No conecta con ninguna red. Invita a seguirte. | `cuenta`, `antes`, `despues` | Toque |
| `cursor` · `live-cursor` | La flecha selecciona a la persona, la arrastra sobre una trama oscura y la devuelve. Sirve para abrir una presentación. | `nombre` («Yo»). Usa una etiqueta corta. El marco está centrado y la base de la silueta queda anclada. El recorte puede incluir objetos entre los brazos. | Clic al seleccionar y soltar. |
| `reloj` · `day-dial` | Un barrido de luz y sombra recorre la esfera detrás de la cabeza. Resume una espera. | `titulo` («HOY»). La esfera da una vuelta por efecto. Los hombros ocultan parte de las horas. | Tic y un soplo al cerrar la vuelta. |
| `teclado` · `predict-keys` | Las teclas se iluminan al escribir y una pulsación completa la sugerencia. Anticipa una idea antes de decirla. | `palabra` («Imagina»). Mejor de 5 a 9 letras. Se simulan hasta cuatro pulsaciones en un teclado español de letras. | Golpes cortos de tecla y un toque más grave al aceptar. |
| `anillo` · `orbit-ring` | El texto pasa por detrás de la cabeza y se lee de frente sobre el pecho. Enfatiza una palabra clave. | `palabra` («GIRA»). Mejor de 3 a 6 letras. Las letras se estrechan en los lados y se ocultan al pasar detrás, donde se ven en espejo y más oscuras, como en un aro. | Un barrido estéreo suave. |
| `comentario` · `comment-drop` | Se escribe la llamada a la acción, cae el comentario y llegan un corazón y una respuesta. Úsalo al pedir participación. | `palabra` («GUÍA») y `respuesta` («¡Va!»). El logo sirve de avatar circular. Es una simulación local sin publicación ni envío. | Un toque de envío y una campanilla al responder. |
| `nota-de-voz` · `voice-note` | Un globo muestra el tiempo y recorre la onda de la propia grabación. Destaca una frase o una pausa. | `titulo` («Mi voz»). Hay 36 barras de amplitud relativa para todo el tramo. En silencio quedan planas. Si hay música mezclada también se refleja. | La voz original, con sus pausas. |
| `contador` · `post-wall` | Una cuadrícula se llena mientras sube el número. Remata un reto o muestra progreso. | `titulo` («DEMO») y `meta` (36). Las 36 celdas representan la proporción completada. Usa un entero positivo corto. El ejemplo cuenta las propias celdas. | Pulsos rápidos y un golpe al alcanzar la meta. |
| `clones` · `clone-row` | Las copias salen por parejas y rebotan. Abre un reto con energía. | `copias` de 1 a 5 por lado (3 de serie). Deja espacio a los lados. | Golpes cortos en estéreo. |
| `codigo` · `code-body` | Un barrido convierte el cuerpo en signos luminosos. Presenta un tema digital. | Elige caracteres sencillos con `signos` y la luz con `color`. | Tecleo rápido. |
| `torre` · `head-stack` | Tres etiquetas caen sobre la cabeza y se apilan. Enumera pasos. | `items` lleva tres palabras, de abajo arriba. Deja aire sobre la cabeza. | Tres golpes de madera. |
| `enfoque` · `rack-focus` | El foco pasa del fondo a quien habla. Destaca una frase. | `desenfoque` de 10 a 60 (32 de serie por cada 1080 píxeles del lado corto). | Giro de objetivo. |
| `tunel` · `dolly-zoom` | El fondo se acerca y retrocede sin cambiar el tamaño de la persona. Subraya una revelación. | `aumento` de 1,1 a 2,5 (1,75 de serie). Se estima lo que queda oculto. | Subida de graves. |
| `boceto` · `sketch-words` | Un lápiz dibuja y subraya una idea sobre papel detrás de la persona. Introduce un concepto. | `palabra` admite hasta tres palabras. En horizontal deja sitio a la izquierda. | Papel y grafito. |
| `soplar` · `blow-away` | La persona se deshace en partículas hacia la derecha. Cierra la toma. | `fondo` admite una foto local JPG, PNG o WebP del lugar vacío con el mismo encuadre. Sin foto se estima el fondo. Si sobra vídeo, vuelve la persona. | Ráfaga de aire. |
| `sumergir` · `letter-dive` | La cara asoma por la O de HOY. La cámara atraviesa el bisel y recupera todo el plano. Abre un tema o invita a entrar en una demostración. | `izquierda` y `derecha` admiten una letra cada una, por ejemplo S y L para SOL. La O es fija. `titulo` va debajo. Una cara lateral quedaría fuera del hueco. | Aspiración breve y soplo grave al cruzar. |
| `capas` · `layer-explode` | Fondo, cuadrícula, silueta y rótulo se separan en profundidad y vuelven a encajar. Sirve para desglosar un proceso. | `titulo` en la lámina delantera. `motor` admite auto, cpu o dml. Necesita recorte local y tarda más. El fondo se aproxima a partir de los laterales y se desenfoca. Evita manos rápidas y fondos muy ocupados. | Tres clics escalonados y un cierre seco. |
| `corte` · `blade-slice` | Un brillo diagonal abre el plano. Las dos mitades resbalan en sentidos opuestos y revelan el texto. Marca un cambio de argumento o un contraste. | `titulo` en la abertura. El zoom recorta los extremos. Deja libre la zona del pecho. | Roce metálico y golpe corto al encajar. |
| `billete` · `bank-note` | Retrato rayado, óvalo y rosetas de guilloché en un vale humorístico. Remata una exageración. | `titulo` vale «CERO DRAMAS» de serie. Usa una broma breve sin cifras, símbolos monetarios ni emblemas reales. Las líneas finas pierden detalle con mucha compresión. | Sello de goma sobre papel. |
| `impacto` · `impact-frame` | Viñeta de manga con trama, líneas de velocidad y una inversión sostenida. Subraya la sorpresa de un remate. | `titulo` es la onomatopeya. Dura 1,95 s. Hay una sola ida y vuelta al negativo, sin parpadeo periódico. Evita encadenarlo con otros destellos o usarlo sobre luces intermitentes. | Golpe de caja con cola corta. |
| `portada` · `press-front` | El vídeo se convierte en la fotografía animada de El Desvelo. Presenta un anuncio como noticia. | `cabecera` y `titulo` son independientes. Las columnas son trazos decorativos. Conviene un titular corto para que conserve cuerpo. | Rodillo de imprenta y golpe de papel. |
| `rasgar` · `paper-tear` | La misma portada se abre de arriba abajo con bordes de fibra y deja ver el vídeo en color. Devuelve la atención a quien habla. | Usa los mismos `titulo` y `cabecera` que portada. Para encadenar la noticia y la rotura en una sola pasada, elige rasgar directamente. La rotura empieza al 46 % del tramo. No admite una imagen externa como cubierta. | Papel que se rasga de cerca. |

### Elegir por objetivo

Abre con `cursor` o `sumergir`. Enumera con `torre` o `lista`. Explica por partes con `capas`. Sorprende con `tunel`. Pide participación con `comentario`. Remata un chiste con `impacto` o `billete`. Cambia de tema con `corte`. Cierra con `soplar`.

### Tiempos y encuadre

Usa cualquiera de los dos nombres de la primera columna. Elige un `color` como `#FFC740` o usa `"marca":false` para omitir tu marca guardada. Los sonidos son ideas para el montaje. Solo se conserva la pista original. Ajusta `entrada` y `duracion` en segundos. El efecto se acorta si llega al final del vídeo.

- De `cursor` a `contador` entran a los 0,35 s y duran 2,4 s. Usa rótulos cortos y un plano medio centrado.
- De `clones` a `soplar` entran a los 0,3 s y duran 2,4 s, salvo `soplar`, que termina con el vídeo. Una mano levantada puede desplazar los rótulos. Estos siete reutilizan máscaras comprimidas en `.local/mascaras/`.
- De `sumergir` a `rasgar` entran a los 0,625 s y duran 2,2 s (1,95 s para `impacto`). Usa de una a tres palabras por rótulo y centra los ojos al 40 % del alto.

`cursor`, `reloj`, `anillo`, `capas` y los siete de `clones` a `soplar` también separan la silueta. Deja `motor` en `auto` o elige `cpu`. DirectML (`dml`) es para Windows.

Los textos y los números que salen en pantalla son los que tú le digas. Si solo quieres probar un efecto, usa textos de ejemplo.

`foco`, `detras`, `cifras` y `orbita` separan a la persona del fondo. No piden tarjeta gráfica, tardan más que los otros y avisan de cuánto queda. Salen mejor con buena luz y una silueta clara. Sin decir otra cosa, duran como mucho 60 segundos.

`detras` es el más exigente: queda bien con la persona quieta, aire por encima de la cabeza y una palabra corta.

## Qué vídeos sirven

MP4, MOV o WebM, también una grabación de pantalla. No hace falta convertir nada antes. La copia es siempre un MP4 (H.264 y AAC).

- Está preparado para el vídeo de móvil: pasa el HDR a color normal, respeta el giro y fija el ritmo cuando los fotogramas van desiguales (60 por segundo como mucho).
- El sonido AAC se copia y los demás formatos se convierten. La copia lleva una sola pista. Si el vídeo es mudo, sigue mudo.

Si algo falla, verás una frase que dice qué hacer.

## Tu marca

Dilo una vez y todos los efectos usan tus colores, tu letra y tu logotipo:

```text
/efectos usa mis colores, verde #0F5C4A y coral #FF7A59, y la letra Poppins
/efectos coge los colores y la letra de mi web, www.example.com
/efectos este es mi logotipo: logo.png
```

![Los mismos efectos antes y después de guardar una marca inventada](galeria/marca.jpg)

Si un color se va a leer mal, se aclara o se le pone un borde, y te avisa. La letra puede ser un archivo tuyo o cualquiera de Google Fonts. El logotipo solo sale en `seguir`, `grafico` y `comentario`.

La marca se guarda en la carpeta `.efectos` de tu usuario, así que sigue ahí aunque actualices o reinstales. Para cambiarla o dejar de usarla, pídelo: «enséñame mi marca», «cambia el coral por un azul», «este vídeo, sin mi marca» o «quita mi marca».

## Qué está sin probar

- No se ha probado con archivos grabados por un iPhone o un Android reales, solo con vídeos que imitan sus formatos.
- En Mac, las pruebas automáticas usan un dibujo, y los 21 efectos nuevos (de `cursor` a `rasgar`) todavía no se han ejecutado en ninguno. Con vídeos de personas se ha probado en Windows y en Linux.
- Los rótulos no detectan caras, salvo `detras` y `cifras`, que miran la silueta. En un primer plano muy cerrado, pídele que mueva el rótulo.

El detalle, con tiempos, está en el [informe de pruebas](INFORME.md).

## Instalación para Claude Code

Guarda el repositorio completo en `~/.claude/skills/efectos/`, con `SKILL.md` en la raíz (con `git clone` o descomprimiendo el ZIP del repositorio). En Windows, `~` es la carpeta del usuario. Respeta las copias existentes. Comprueba Node.js ≥ 22.19 y npm. Si faltan, instala Node LTS con el gestor del equipo o indica en una frase qué falta. Ejecuta `node instalar.mjs` en esa carpeta. La primera vez necesita internet y 1,5 GB libres, y puede tardar varios minutos. En Linux, si el instalador dice que Chrome no arranca, instala Google Chrome y repite. Si el comando no aparece, abre otra sesión de Claude Code.

[Guía de uso](SKILL.md) · [Pruebas y tiempos](INFORME.md) · [Código propio bajo MIT](LICENSE)

<details>
<summary>Licencias de terceros</summary>

| Descarga del instalador | Licencia |
|---|---|
| [HyperFrames](https://github.com/heygen-com/hyperframes) y [Puppeteer](https://github.com/puppeteer/puppeteer) | Apache 2.0 |
| [GSAP](https://gsap.com/standard-license/) | Licencia estándar gratuita con restricciones para herramientas de animación visual |
| [Anybody](https://github.com/google/fonts/blob/main/ofl/anybody/OFL.txt) e [Inter](https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt) | SIL OFL 1.1 |
| [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting), MobileNetV3 FP32 | Proyecto GPL-3.0. El [modelo](https://github.com/PeterL1n/RobustVideoMatting/releases/tag/v1.0.0) se descarga por separado al instalar y no se incluye aquí. |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) | MIT |
| [FFmpeg y ffprobe](https://ffmpeg.org/legal.html) | LGPL o GPL según compilación. FFmpeg con x264 usa GPL. |
| [Chrome Headless Shell](https://developer.chrome.com/blog/chrome-for-testing/) | Condiciones de Google Chrome y avisos de sus componentes. Solo se descarga si hace falta. |

</details>
