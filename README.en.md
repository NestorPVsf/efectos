# /efectos

[Español](README.md)

![Before and after with three effects on a portrait video: detras puts the word HOY behind the person, foco darkens the background and lista ticks off three tasks](galeria/portada.gif)

Fourteen effects for your videos, with on-screen text in Spanish. You ask [Claude Code](https://code.claude.com/docs/en/overview) for them. That's Anthropic's tool where you type what you want and it does it on your computer. Works on Windows, Mac and Linux.

**You ask for effects in Spanish.** The command and the effect names are Spanish, and so are the example captions, the warnings and the rest of this project's documentation. The examples below can be copied as they are.

Your video is rendered on your own machine and the original stays untouched. To place the text and check the result, Claude looks at a few frames, so those images are sent to Anthropic, like anything else you show it.

<sub>Example footage: [Cheerful smiling woman looking straight at the camera](https://mixkit.co/free-stock-video/cheerful-smiling-woman-looking-straight-at-the-camera-43828/) from Mixkit, under the [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree). Cropped to portrait, with the wall extended upwards to make room for the word.</sub>

## Install

You need Claude Code, which requires a paid account (Claude's free plan doesn't include it).

Open Claude Code, paste the link to this repository and type `instala esto` ("install this"). The first run needs an internet connection and 1.5 GB of free space, and can take several minutes. On Linux, if the installer says Chrome won't start, install Google Chrome and run it again. If Claude Code doesn't recognise `/efectos` afterwards, open a new session.

## Ask for an effect

Type `/efectos`, the effect name and your video (file name or path):

```text
/efectos foco mi-video.mp4
/efectos detras "mi viaje.mp4" con la palabra VACACIONES desde el segundo 2
```

The first one puts a spotlight on the person in `mi-video.mp4`. The second puts the word VACACIONES ("holidays") behind the person, starting at second 2.

The copy is saved next to the original, for example **mi-video-foco.mp4**. If that name is taken, it gets a number. Framing, length and sound are kept.

Claude checks the result before handing it over and renders it again if a caption covers a face or something can't be read. Watch it yourself too: it doesn't always get it right the first time.

## The 14 effects

The pictures are labelled with the Spanish names.

| Cristal | Lista | Línea de tiempo | Titulares |
|---|---|---|---|
| ![cristal](galeria/cristal.jpg) | ![lista](galeria/lista.jpg) | ![linea-tiempo](galeria/linea-tiempo.jpg) | ![titulares](galeria/titulares.jpg) |
| **Interruptores** | **Congelar** | **Clasificación** | **Gráfico** |
| ![interruptores](galeria/interruptores.jpg) | ![congelar](galeria/congelar.jpg) | ![clasificacion](galeria/clasificacion.jpg) | ![grafico](galeria/grafico.jpg) |
| **Barrido** | **Foco** | **Detrás** | **Cifras** |
| ![barrido](galeria/barrido.jpg) | ![foco](galeria/foco.jpg) | ![detras](galeria/detras.jpg) | ![cifras](galeria/cifras.jpg) |
| **Órbita** | **Seguir** | | |
| ![orbita](galeria/orbita.jpg) | ![seguir](galeria/seguir.jpg) | | |

| Type | What it does |
|---|---|
| `cristal` | Three floating panels with your data |
| `lista` | A to-do list that gets ticked off |
| `linea-tiempo` | Thumbnails of your video with a moving playhead |
| `titulares` | Four magazine-style covers that share one word |
| `interruptores` | Three toggles switching on |
| `congelar` | The picture freezes while the sound carries on |
| `clasificacion` | A podium |
| `grafico` | Animated bar chart |
| `barrido` | A colour wipe |
| `foco` | Darkens the background and keeps the person lit |
| `detras` | A big word behind the person |
| `cifras` | Two cards with numbers |
| `orbita` | Stills from your video circle around the person |
| `seguir` | Mimics a tap on a follow button. It doesn't connect to any social network |

The text and numbers on screen are the ones you give it. If you just want to try an effect, it uses sample captions.

`foco`, `detras`, `cifras` and `orbita` cut the person out from the background. No graphics card is needed. They take longer than the others and tell you how long is left. Good light and a clear outline help. Unless you ask otherwise, they last 60 seconds at most.

`detras` is the pickiest one: it looks right when the person holds still, has some space above their head and the word is short.

## Which videos work

MP4, MOV or WebM, screen recordings included. No need to convert anything first. The output is always an MP4 (H.264 and AAC).

- It's built for phone footage: it converts HDR to standard colour, respects rotation and evens out variable frame rates (60 fps at most).
- AAC audio is copied and other formats are converted. The copy has a single audio track. A silent video stays silent.

If something fails, you get one sentence, in Spanish, saying what to do.

## Your brand

Say it once and every effect uses your colours, font and logo:

```text
/efectos usa mis colores, verde #0F5C4A y coral #FF7A59, y la letra Poppins
/efectos coge los colores y la letra de mi web, www.example.com
/efectos este es mi logotipo: logo.png
```

In order: use these colours and the Poppins font; take colours and font from my website; this is my logo.

![The same effects before and after saving a made-up brand](galeria/marca.jpg)

If a colour would be hard to read, it gets lightened or outlined, and you're told. The font can be your own file or any Google Font. The logo only shows up in `seguir` and `grafico`.

The brand is stored in the `.efectos` folder in your user directory, so it survives updates and reinstalls. To change it or stop using it, just ask: «enséñame mi marca» (show my brand), «cambia el coral por un azul» (swap the coral for blue), «este vídeo, sin mi marca» (this video without my brand) or «quita mi marca» (remove my brand).

## Not tested yet

- No files recorded on a real iPhone or Android phone, only videos that imitate their formats.
- On Mac, the automated tests use a drawing. Footage of real people has been tried on Windows and Linux.
- Captions don't detect faces, except in `detras` and `cifras`, which look at the person's outline. In a very tight close-up, ask Claude to move the caption.

Details and timings are in the [test report](INFORME.md) (Spanish).

## Manual install

Put the whole repository in `~/.claude/skills/efectos/`, with `SKILL.md` at the root (`git clone` it, or unzip the repository ZIP). On Windows, `~` is your user folder. You need Node.js 22.19 or later and npm. Then run `node instalar.mjs` in that folder.

[Usage guide](SKILL.md) (Spanish) · [Tests and timings](INFORME.md) (Spanish) · [Own code under MIT](LICENSE)

<details>
<summary>Third-party licences</summary>

| Downloaded by the installer | Licence |
|---|---|
| [HyperFrames](https://github.com/heygen-com/hyperframes) and [Puppeteer](https://github.com/puppeteer/puppeteer) | Apache 2.0 |
| [GSAP](https://gsap.com/standard-license/) | Free standard licence, with restrictions for visual animation tools |
| [Anybody](https://github.com/google/fonts/blob/main/ofl/anybody/OFL.txt) and [Inter](https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt) | SIL OFL 1.1 |
| [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting), MobileNetV3 FP32 | GPL-3.0 project. The [model](https://github.com/PeterL1n/RobustVideoMatting/releases/tag/v1.0.0) is downloaded separately at install time and isn't included here. |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) | MIT |
| [FFmpeg and ffprobe](https://ffmpeg.org/legal.html) | LGPL or GPL depending on the build. FFmpeg with x264 uses GPL. |
| [Chrome Headless Shell](https://developer.chrome.com/blog/chrome-for-testing/) | Google Chrome terms and the notices of its components. Only downloaded if needed. |

</details>
