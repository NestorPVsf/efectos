# /efectos

[Español](README.md)

![Before and after with three effects on a portrait video: detras puts the word HOY behind the person, foco darkens the background and lista ticks off three tasks](galeria/portada.gif)

35 effects for your videos, with on-screen text in Spanish. You ask [Claude Code](https://code.claude.com/docs/en/overview) for them. That's Anthropic's tool where you type what you want and it does it on your computer. Works on Windows, Mac and Linux.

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

## The 35 effects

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

| Name and alias | What it does and when to use it | Settings | Suggested sound |
|---|---|---|---|
| `cristal` · `glass-widgets` | Present three metrics side by side in floating panels. | `items`, `valores` | Glass chime |
| `lista` · `todo` | Tick tasks off one by one to recap what you’ve done. | `titulo`, `items` | Clicks |
| `linea-tiempo` · `timeline` | Thumbnails of your video with a moving playhead. Recap an edit. | `titulo` | Scrub |
| `titulares` · `match-cut` | Four magazine-style covers that share one word. Reinforce an idea. | `palabra`, `titulares`, `secciones` | Paper |
| `interruptores` · `apple-toggles` | Three toggles switching on. Compare options. | `items` | Three clicks |
| `congelar` · `freeze-frame` | The picture freezes while the sound carries on. Highlight a moment. | `titulo`, `detalle` | Shutter |
| `clasificacion` · `tier-list` | A podium. Rank favourites. | `titulo`, `filas`, `items` | Fanfare |
| `grafico` · `glass-graph` | Animated bar chart. Compare results. | `titulo`, `items`, `valores` | Pulses |
| `barrido` · `grade-wipe` | A colour wipe. Show a change. | `items`, `brillo`, `contraste`, `saturacion` | Whoosh |
| `foco` · `spotlight` | Darken the background to highlight the speaker. | `oscuridad` (0–1) | Click |
| `detras` · `text-behind` | A big word behind the person. Open with an idea. | `palabra` | Hit |
| `cifras` · `over-the-shoulder` | Two cards with numbers. Compare two figures. | `items`, `valores`, `unidad` | Two taps |
| `orbita` · `orbit` | Stills from your video circle around the person. Recap highlights. | `items` | Sweep |
| `seguir` · `follow` | Mimics a tap on a follow button. It doesn't connect to any social network. Invite follows. | `cuenta`, `antes`, `despues` | Tap |
| `cursor` · `live-cursor` | A pointer selects the speaker, drags them across a dark grid and puts them back. Open an introduction. | Keep `nombre` short. The frame is centred and the base stays anchored. | Click on pickup and release. |
| `reloj` · `day-dial` | Light sweeps around a dial behind the head. Show time passing. | Set `titulo`. The dial turns once and the shoulders hide some numbers. | Tick and a soft whoosh. |
| `teclado` · `predict-keys` | Keys light up and a tap accepts a suggestion. Hint at the next idea. | Use 5–9 letters for `palabra`. Up to four taps on a Spanish keyboard. | Short taps and a deeper final key. |
| `anillo` · `orbit-ring` | Letters circle behind the head and cross the chest. Emphasise a keyword. | Use 3–6 letters for `palabra`. Letters narrow at the sides; behind, they show mirrored and darker, as on a real ring. | Soft stereo sweep. |
| `comentario` · `comment-drop` | A comment drops in and gets a heart and a reply. Invite participation. | Set `palabra` and `respuesta`. The logo becomes an avatar. Nothing is posted. | Send tap and reply chime. |
| `nota-de-voz` · `voice-note` | A voice bubble tracks the recording. Highlight a phrase or pause. | Set `titulo`. The 36 bars include any music in the mix and stay flat in silence. | Original voice and pauses. |
| `contador` · `post-wall` | A grid fills as the count climbs. Show progress or finish a challenge. | Set `titulo` and a short positive integer `meta` (36 by default). The 36 cells show the fraction complete. | Quick pulses and a final hit. |
| `clones` · `clone-row` | Pairs of copies bounce outwards. Open a challenge with energy. | Set `copias` to 1–5 per side (default 3). Leave space on both sides. | Short stereo hits. |
| `codigo` · `code-body` | A sweep turns the body into glowing characters. Introduce a digital topic. | Choose simple `signos` and set the glow with `color`. | Fast typing. |
| `torre` · `head-stack` | Three labels stack on the head. List steps in order. | Give `items` three single words, bottom to top. Leave headroom. | Three wooden knocks. |
| `enfoque` · `rack-focus` | Focus moves from the background to the speaker. Draw attention to a phrase. | Set `desenfoque` to 10–60 (default 32 per 1080 pixels on the short side). | Lens turn. |
| `tunel` · `dolly-zoom` | The background zooms in and out while the speaker stays the same size. Highlight a reveal. | Set `aumento` to 1.1–2.5 (default 1.75). Hidden areas are estimated. | Rising bass. |
| `boceto` · `sketch-words` | A pencil sketches and underlines a concept on paper behind the speaker. Introduce an idea. | Use up to three words for `palabra`. Leave space on the left in landscape. | Paper and pencil. |
| `soplar` · `blow-away` | The speaker breaks into particles drifting right. End a shot. | Use `fondo` with a local JPG, PNG or WebP of the empty scene framed identically. Otherwise the background is estimated. The speaker returns if the clip continues. | Gust of wind. |
| `sumergir` · `letter-dive` | The face appears inside the O in HOY, then the camera dives through. Open a demo. | Set one letter each for `izquierda` and `derecha`. The O stays fixed. `titulo` goes below. | Short intake and low whoosh. |
| `capas` · `layer-explode` | Background, grid, cutout and caption separate in depth and reassemble. Explain a process. | Set `titulo` on the front layer. The estimated backdrop is blurred. Avoid fast hands. | Three clicks and a snap. |
| `corte` · `blade-slice` | A diagonal glint splits the frame to reveal text. Change topic. | Set `titulo`. Leave the chest area clear and allow for cropped edges. | Metallic scrape and short hit. |
| `billete` · `bank-note` | An engraved portrait and fine rosettes turn the shot into a joke voucher. Cap an exaggeration. | Keep `titulo` short. Avoid currency symbols, numbers and official emblems. | Rubber stamp. |
| `impacto` · `impact-frame` | A manga panel adds speed lines and a single negative inversion. Emphasise a punchline. | Use `titulo` for the sound word. Avoid combining with flashes or flickering footage. | Short snare hit. |
| `portada` · `press-front` | The video becomes a moving newspaper photo. Announce news. | Set `cabecera` and `titulo` separately. Keep the headline short. Columns are decorative. | Printing roller and paper slap. |
| `rasgar` · `paper-tear` | A newspaper tears downwards to reveal the colour video. Return to the speaker. | Set `cabecera` and `titulo`. The tear starts 46% through the effect. The cover is built in. | Close paper rip. |

### Choose by goal

Open with `cursor` or `sumergir`. List steps with `torre` or `lista`. Break down a process with `capas`. Surprise viewers with `tunel`. Invite replies with `comentario`. Land a punchline with `impacto` or `billete`. Switch topics with `corte`. Close with `soplar`.

### Timing and framing

Use either name in the first column. Set `color` to a hex value such as `#FFC740` or use `"marca":false` to skip your saved brand. The sounds are editing suggestions. Only the original soundtrack is used. Set `entrada` and `duracion` in seconds. The effect stops at the end of the video.

- `cursor` through `contador` start at 0.35 s and last 2.4 s. Use short captions and a centred medium shot.
- `clones` through `soplar` start at 0.3 s and last 2.4 s, except that `soplar` ends with the clip. Raised hands can shift labels. These seven reuse compressed masks in `.local/mascaras/`.
- `sumergir` through `rasgar` start at 0.625 s and last 2.2 s (1.95 s for `impacto`). Use one to three words per caption and centre the eyes around 40% down the frame.

`cursor`, `reloj`, `anillo`, `capas` and all seven from `clones` to `soplar` also use cutouts. Leave `motor` on `auto` or select `cpu`. DirectML (`dml`) is for Windows.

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

If a colour would be hard to read, it gets lightened or outlined, and you're told. The font can be your own file or any Google Font. The logo only shows up in `seguir`, `grafico` and `comentario`.

The brand is stored in the `.efectos` folder in your user directory, so it survives updates and reinstalls. To change it or stop using it, just ask: «enséñame mi marca» (show my brand), «cambia el coral por un azul» (swap the coral for blue), «este vídeo, sin mi marca» (this video without my brand) or «quita mi marca» (remove my brand).

## Not tested yet

- No files recorded on a real iPhone or Android phone, only videos that imitate their formats.
- On Mac, the automated tests use a drawing, and the 21 new effects (`cursor` through `rasgar`) haven't been run on one yet. Footage of real people has been tried on Windows and Linux.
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
