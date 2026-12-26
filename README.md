# /efectos

Ponle un efecto a un vídeo desde Claude Code en Windows, Mac o Linux. El vídeo se procesa en tu equipo.

**Para instalarlo**, pega el enlace de este repositorio en Claude Code y dile «instala esto». Después prueba a escribir

```text
/efectos foco mi-video.mp4
/efectos detras "mi viaje.mp4" con la palabra VACACIONES desde el segundo 2
```

Busca **mi-video-foco.mp4** junto al original. Si ya existe, la copia lleva un número. Se conservan el encuadre, la duración y el sonido. Si el vídeo es mudo, sigue mudo.

### Qué vídeos sirven

Puedes usar el vídeo tal como sale del iPhone o de Android, una grabación de pantalla o un archivo MP4, MOV o WebM. No hace falta convertirlo antes. La copia es siempre un MP4 (H.264 y AAC):

- El HDR del móvil se pasa a color normal para que no se vea lavado.
- Si los fotogramas van a ritmo variable, quedan a ritmo fijo y el sonido sigue en su sitio. Por encima de 60 por segundo se entregan 60.
- El sonido AAC se copia; los demás formatos se convierten. La copia lleva una sola pista.
- foco, detras, cifras y orbita duran como mucho 60 segundos si no pides otra cosa.

Si algo falla, verás una frase que dice qué hacer.

### Elige un efecto

| Cristal | Lista | Línea de tiempo | Titulares |
|---|---|---|---|
| ![cristal](galeria/cristal.jpg) | ![lista](galeria/lista.jpg) | ![linea-tiempo](galeria/linea-tiempo.jpg) | ![titulares](galeria/titulares.jpg) |
| **Interruptores** | **Congelar** | **Clasificación** | **Gráfico** |
| ![interruptores](galeria/interruptores.jpg) | ![congelar](galeria/congelar.jpg) | ![clasificacion](galeria/clasificacion.jpg) | ![grafico](galeria/grafico.jpg) |
| **Barrido** | **Foco** | **Detrás** | **Cifras** |
| ![barrido](galeria/barrido.jpg) | ![foco](galeria/foco.jpg) | ![detras](galeria/detras.jpg) | ![cifras](galeria/cifras.jpg) |
| **Órbita** | **Seguir** | | |
| ![orbita](galeria/orbita.jpg) | ![seguir](galeria/seguir.jpg) | | |

Foco, detrás, cifras y órbita separan a la persona del fondo. Funcionan sin tarjeta gráfica y avisan de cuánto queda. Elige un plano con buena luz y una silueta clara.

Claude mira varios fotogramas del resultado antes de dártelo y repite si un rótulo tapa la cara o algo no se lee. En detrás, el texto sale grande, centrado en ti y con tu cabeza tapando un poco las letras por abajo. Queda mejor con una palabra corta y con algo de aire por encima de la cabeza.

### Con tu marca

Dilo una vez y todos los efectos saldrán con tus colores, tu letra y tu logotipo:

```text
/efectos usa mis colores, verde #0F5C4A y coral #FF7A59, y la letra Poppins
/efectos coge los colores y la letra de mi web, www.example.com
/efectos este es mi logotipo: logo.png
```

![Los mismos efectos antes y después de guardar una marca inventada](galeria/marca.jpg)

Si un color no se lee bien, se aclara o lleva un borde, y te lo dice. La letra puede ser un archivo tuyo o cualquiera de Google Fonts. El logotipo solo aparece en seguir y en gráfico.

La marca se guarda en la carpeta `.efectos` de tu usuario, así que sigue ahí aunque actualices o reinstales. Para cambiarla o dejar de usarla, pídelo igual: «enséñame mi marca», «cambia el coral por un azul», «este vídeo, sin mi marca» o «quita mi marca».

### Instalación para Claude Code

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
