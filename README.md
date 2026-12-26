# /efectos

[English](README.en.md)

![Antes y después de tres efectos en un vídeo vertical: detras pone la palabra HOY por detrás de la persona, foco oscurece el fondo y lista va marcando tres tareas](galeria/portada.gif)

Catorce efectos para tus vídeos, con los textos en español. Se los pides a [Claude Code](https://code.claude.com/docs/en/overview), el programa de Anthropic al que escribes lo que quieres y él lo hace en tu ordenador. Funciona en Windows, Mac y Linux.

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

## Los 14 efectos

| Cristal | Lista | Línea de tiempo | Titulares |
|---|---|---|---|
| ![cristal](galeria/cristal.jpg) | ![lista](galeria/lista.jpg) | ![linea-tiempo](galeria/linea-tiempo.jpg) | ![titulares](galeria/titulares.jpg) |
| **Interruptores** | **Congelar** | **Clasificación** | **Gráfico** |
| ![interruptores](galeria/interruptores.jpg) | ![congelar](galeria/congelar.jpg) | ![clasificacion](galeria/clasificacion.jpg) | ![grafico](galeria/grafico.jpg) |
| **Barrido** | **Foco** | **Detrás** | **Cifras** |
| ![barrido](galeria/barrido.jpg) | ![foco](galeria/foco.jpg) | ![detras](galeria/detras.jpg) | ![cifras](galeria/cifras.jpg) |
| **Órbita** | **Seguir** | | |
| ![orbita](galeria/orbita.jpg) | ![seguir](galeria/seguir.jpg) | | |

| Escribe | Qué hace |
|---|---|
| `cristal` | Tres paneles flotantes con tus datos |
| `lista` | Una lista de tareas que se van marcando |
| `linea-tiempo` | Miniaturas del vídeo y un cabezal que avanza |
| `titulares` | Cuatro portadas que repiten una palabra |
| `interruptores` | Tres botones que se encienden |
| `congelar` | La imagen se para y el sonido sigue |
| `clasificacion` | Un podio |
| `grafico` | Barras animadas |
| `barrido` | Una transición de color |
| `foco` | Oscurece el fondo y deja iluminada a la persona |
| `detras` | Una palabra grande por detrás de la persona |
| `cifras` | Dos tarjetas con números |
| `orbita` | Fotos del vídeo giran alrededor de la persona |
| `seguir` | Imita el toque en un botón de seguir. No conecta con ninguna red |

Los textos y los números que salen en pantalla son los que tú le digas. Si solo quieres probar un efecto, usa textos de ejemplo.

`foco`, `detras`, `cifras` y `orbita` separan a la persona del fondo. No piden tarjeta gráfica, tardan más que los otros y avisan de cuánto queda. Salen mejor con buena luz y una silueta clara. Sin decir otra cosa, duran como mucho 60 segundos.

`detras` es el más exigente: queda bien con la persona quieta, aire por encima de la cabeza y una palabra corta.

## Qué vídeos sirven

MP4, MOV o WebM, también una grabación de pantalla. No hace falta convertir nada antes. La copia es siempre un MP4 (H.264 y AAC).

- Está preparado para el vídeo de móvil: pasa el HDR a color normal, respeta el giro y fija el ritmo cuando los fotogramas van desiguales (60 por segundo como mucho).
- El sonido AAC se copia y los demás formatos se convierten. La copia lleva una sola pista. Si el vídeo es mudo, sigue mudo.

Si algo falla, verás una frase que dice qué hacer.

## Qué está sin probar

- No se ha probado con archivos grabados por un iPhone o un Android reales, solo con vídeos que imitan sus formatos.
- En Mac, las pruebas automáticas usan un dibujo. Con vídeos de personas se ha probado en Windows y en Linux.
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
