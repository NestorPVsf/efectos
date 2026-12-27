# Prueba en limpio · 25 de diciembre de 2026

Lo primero que sigue es la prueba de los 14 efectos iniciales. Los 21 que se añadieron después están al final, en «Los 21 efectos nuevos».

**84 de 84 exportaciones correctas** en Windows x64. Los 14 efectos pasaron en vertical y horizontal con sonido, tanto en modo CPU como en modo DirectML. También pasaron los 14 en ambos formatos sin sonido, en CPU. Las imágenes del [README](README.md) son fotogramas de las salidas verticales en CPU. El personaje y el paisaje se dibujan por código.

## Instalación y alcance

- Para usarlo hace falta Claude Code, acceso a internet al instalar y Node.js 22.19 o posterior con npm. Claude puede instalar Node LTS si tiene permisos. El instalador trae FFmpeg, ffprobe, fuentes y bibliotecas. Prueba Chrome en segundo plano, descarga Chrome Headless Shell si hace falta y comprueba la huella SHA-256 del modelo descargado aparte. No requiere Python, CUDA ni una cuenta de render.
- Copié los archivos del repositorio a una carpeta nueva en el directorio temporal del sistema. Excluí el directorio de trabajo de las pruebas. Usé una caché npm vacía, un perfil temporal y Node 22.24.0 con npm 10.9.9. No reutilicé prototipos, modelos, perfiles, dependencias ni skills. La galería y este informe se completaron después del render.
- Ejecuté `node instalar.mjs --chrome-local` para probar la descarga incluso con Chrome instalado. Se instalaron 110 paquetes, FFmpeg N-92722, ffprobe de febrero de 2023, Headless Chrome 152.0.7977.75 y RVM MobileNetV3 FP32. Al repetir `node instalar.mjs` pasó las comprobaciones sin repetir las descargas. En el ensayo previo también funcionó el Chrome 159 del sistema.
- Equipo con Intel Core Ultra 9 285K, GeForce RTX 5080 e Intel Graphics. En CPU se desactivó la aceleración de Chrome y se seleccionó solo CPU en ONNX Runtime. En la segunda serie se exigió DirectML para el recorte. Windows registró actividad de GPU en procesos Node. No se identificó qué adaptador eligió DirectML. La tarjeta física permaneció instalada.

## Segundos por exportación

Cada vídeo dura 3 s. Vertical usa 360 × 640 y horizontal 640 × 360. Las dos primeras parejas de columnas incluyen audio AAC. Las dos últimas son mudas. Los números de la cabecera indican fps. Cada celda es una ejecución, desde la lectura de la entrada hasta cerrar Chrome, sin contar la generación de la prueba ni la verificación. Se ejecutaron dos formatos en paralelo, sin reutilizar máscaras.

**Solo foco, detras, cifras y orbita usan la GPU en la serie DML.** Las otras diez filas miden una segunda ejecución en CPU. DirectML puede tardar más al iniciar el modelo, como ocurrió en foco vertical.

| Efecto | Vertical 24 CPU | Vertical 24 DML | Horizontal 30 CPU | Horizontal 30 DML | Vertical 25 CPU | Horizontal 60 CPU |
|---|---:|---:|---:|---:|---:|---:|
| cristal | 0,90 | 0,88 | 0,92 | 0,94 | 0,97 | 1,53 |
| lista | 0,89 | 0,91 | 0,93 | 0,92 | 0,94 | 1,40 |
| linea-tiempo | 1,23 | 1,19 | 1,27 | 1,21 | 1,23 | 1,71 |
| titulares | 0,81 | 0,81 | 0,85 | 0,86 | 0,82 | 1,29 |
| interruptores | 0,87 | 0,87 | 0,90 | 0,90 | 0,88 | 1,38 |
| congelar | 0,68 | 0,70 | 0,71 | 0,74 | 0,69 | 1,05 |
| clasificacion | 0,80 | 0,85 | 0,86 | 0,89 | 0,83 | 1,40 |
| grafico | 0,87 | 0,87 | 0,92 | 0,91 | 0,86 | 1,43 |
| barrido | 0,86 | 0,87 | 0,94 | 0,93 | 0,85 | 1,57 |
| foco | 4,07 | 4,72 | 5,03 | 4,87 | 4,08 | 9,25 |
| detras | 4,37 | 3,43 | 5,24 | 4,04 | 3,97 | 12,82 |
| cifras | 4,01 | 3,51 | 4,93 | 4,02 | 4,01 | 13,88 |
| orbita | 4,38 | 3,88 | 6,41 | 4,24 | 4,69 | 14,12 |
| seguir | 0,98 | 0,86 | 0,91 | 0,92 | 0,83 | 1,44 |

## Qué se comprobó

- El MP4 existe, tiene contenido y conserva ancho, alto, duración, fotogramas y fps. En los 56 casos con sonido coincidió el SHA-256 del flujo de audio copiado. Los otros 28 siguieron sin pista de audio.
- En el segundo 2 se comparó la luminancia de cada píxel con la entrada. Se exigió que más del 1 % cambiara en más de 30 niveles sobre 255. En foco se comprobó además que la cara siguiera iluminada y el cielo se oscureciera. En congelar se comprobó que la mitad superior dejara de moverse.
- Revisé fotogramas de los dos formatos. En una prueba adicional de foco a 1080 × 1920, 24 fps y 6 s, el modo automático eligió DirectML. Tardó 16,4 s, conservó 144 fotogramas y el audio tuvo la misma huella. La estimación inicial fue de 22 s restantes.
- Probé un MP4 con rotación de 90°, los alias `todo`, `follow` y `spotlight`, rutas con espacios y tildes, un JSON con inicio y duración y dos exportaciones seguidas sin sobrescribir. En seguir, el rótulo apareció dentro del intervalo de 1,5 a 2,5 s y desapareció al terminar.

## Límites observados

En el plano horizontal, foco deja visible parte de una montaña junto al hombro en algunos fotogramas. El recorte depende de la escena. La prueba usa un dibujo y no valida pelo fino ni movimientos rápidos de una persona real. Los rótulos tienen posiciones predefinidas.

npm avisa de que la dependencia indirecta `boolean@3.2.0` está obsoleta. La compilación de FFmpeg incluida para Windows es de 2018. Estas series se hicieron antes de los cambios del apartado siguiente.

## Vídeos de móvil y errores

GitHub Actions ejecuta `npm test` en Windows x64 (con y sin Chrome), Mac con Apple Silicon (con y sin Chrome), Mac Intel y Linux x64. En los seis pasaron los 32 casos de `pruebas/entradas.mjs` y las 32 exportaciones de `pruebas/probar.mjs`, todo en CPU.

Los casos usan archivos generados por la propia prueba, que imitan lo que sale de un móvil: HEVC de 8 bits con pista de datos, HDR HLG y PQ de 10 bits, rotación de 90, 180 y 270 grados, ritmo variable, audio PCM y MP3, WebM con y sin duración escrita, una segunda pista de audio ilegible como la espacial del iPhone, medidas impares, 1 y 5 minutos y los archivos que no se pueden abrir. También cubren un WebM con la imagen retrasada, listas disfrazadas de vídeo, dos órdenes a la vez, órdenes cortadas, FFmpeg parado, discos sin enlaces duros y carpetas compartidas. Las pruebas que envían señales a FFmpeg o lo sustituyen por un guion solo corren en Mac y Linux. La carpeta de las pruebas lleva espacios, tildes y un emoji.

Los binarios no cambian. El FFmpeg para Mac con Apple Silicon (4.4) no trae `zscale`, así que el HDR se convierte con una tabla 3D calculada en el propio equipo y el filtro `lut3d`. En los parches de prueba el blanco de referencia queda entre 228 y 252 sobre 255 y el gris medio entre 90 y 130. Sin conversión quedarían cerca de 191 y 97.

Fuera del tramo del efecto, el fotograma ya no pasa por Chrome. En un Linux compartido, un vídeo de 4 s a 720 × 1280 y 60 fps con un efecto de 1 s tardó 11,7 s frente a 33,8 s antes.

Leer un WebM sin duración escrita y el último paso del guardado tienen un margen que crece con el tamaño del archivo (se supone al menos 500 KB/s).

El HDR se ajusta a un máximo de 1000 nits: en un vídeo HDR10 (PQ) con luces más intensas, esas zonas salen en blanco sin detalle.

No probé archivos grabados con un iPhone o un Android reales. El 4K y DirectML se probaron después (último apartado). El vídeo de 5 minutos de la prueba es de 90 × 160.

## Repetir las pruebas

Desde una copia instalada, `npm test` ejecuta los casos de `pruebas/entradas.mjs`, los dos clips con sonido en CPU y dos efectos de control por cada clip mudo. Para repetir las seis series completas por separado, usa estas órdenes. Las dos de DirectML requieren Windows con GPU compatible. Cada serie guarda sus MP4 y un CSV con formato, efecto, motor, segundos y porcentaje de píxeles cambiados en una carpeta nueva dentro de `pruebas/salidas/`.

```text
node pruebas/probar.mjs cpu vertical
node pruebas/probar.mjs cpu horizontal
node pruebas/probar.mjs dml vertical
node pruebas/probar.mjs dml horizontal
node pruebas/probar.mjs cpu mudo25 cristal lista linea-tiempo titulares interruptores congelar clasificacion grafico barrido seguir foco detras cifras orbita
node pruebas/probar.mjs cpu mudo60 cristal lista linea-tiempo titulares interruptores congelar clasificacion grafico barrido seguir foco detras cifras orbita
```

## Personas reales, 25 de diciembre de 2026

Las pruebas anteriores usaban un dibujo. Con vídeos de banco de una y dos personas fallaban tres cosas: en detras la cabeza tapaba las letras, en foco quedaban manchas claras y en cristal y cifras los paneles caían sobre la cara o detrás de ella.

- detras mira la silueta en varios instantes del tramo. Pone el texto lo más grande que puede, centrado en la persona, con la cabeza tapando la parte baja de las letras: como mucho un 12 % de una letra al colocarlo. Si así no cabe, lo pone donde se lea, y si tampoco, delante. Avisa cuando va delante y cuando la persona casi no llega a taparlo. El texto no se mueve. Cada fotograma se mide contra su máscara y avisa si una letra queda tapada en más de un 22 %.
- El recorte usa la proporción de análisis que recomienda RVM y descarta los velos sueltos. Una persona pequeña se conserva si el modelo está seguro de ella. El modelo tarda entre dos y tres veces más por fotograma que antes; el render completo tarda menos que eso de más, porque el resto no cambia.
- cifras mide cada rótulo y cada número, pone las tarjetas delante y abajo si detrás no se leerían y avisa si la persona se mueve y los tapa. cristal va en fila bajo la cara en vertical.
- Cada encargo tiene una carpeta nueva en `.efectos-revision/`, junto al vídeo, con sus ajustes, sus copias y una imagen con seis instantes de cada una; la skill obliga a mirarla antes de entregar. `entregar` deja la copia junto al original sin reemplazar nada y quita solo lo que creó el encargo.
- `node pruebas/texto.mjs` mide sobre el fotograma final cuánto de cada letra queda tapado, con palabras de 4 a 12 letras y frases de dos y tres, en vertical y horizontal, con la cabeza centrada, ladeada, en movimiento, pegada al borde y con dos personas juntas. Con sitio, exige además que la persona tape algo y que el texto sea grande y esté centrado en ella.

Se probó en Linux y en Windows con DirectML, con clips de 3 s. detras solo queda claramente detrás cuando hay aire sobre la cabeza y la persona se mueve poco; si no, avisa. Los rótulos de los demás efectos no detectan caras: en un primerísimo plano hay que moverlos con `desplazamiento` tras ver la revisión. Un objeto que la persona sostiene puede quedar oscurecido o a medias en foco.

## La marca de la persona, 26 de diciembre de 2026

La marca se guarda en `.efectos/marca.json`, en la carpeta del usuario. Lleva dentro la letra y el logotipo, así que no depende de otros archivos ni de internet después de guardarla.

- Sin marca, los 14 efectos dan la misma imagen, byte a byte, que la versión anterior: se compararon cinco fotogramas de cada uno, en vertical y en horizontal, en Linux.
- El color principal sale tal cual sobre el vídeo. Encima de un panel, un color que no llega a un contraste de 3,5 a 1 se aclara sin cambiar de tono, contando con el peor caso, un vídeo blanco detrás.
- En detras se mide el fondo detrás de cada letra. Si más de una quinta parte de una letra no llega a 3 a 1, el texto pasa a la versión clara del color o lleva un borde.
- `node pruebas/marca.mjs` prueba 648 combinaciones de uno a tres colores. Después dibuja los 14 efectos con cinco marcas extremas (casi negro, blanco, rojo, verde con coral y amarillo con gris) sobre fondos blanco, negro, gris y del mismo color de la marca, y mide en los píxeles el contraste de 2220 textos. También guarda, cambia y quita la marca, y descarga una letra de Google Fonts por su nombre.
- La imagen [antes y después](galeria/marca.jpg) usa una panadería inventada. La prueba la vuelve a crear en `pruebas/salidas/`.

Una letra se busca en [Fontsource](https://fontsource.org), que reparte letras libres, y se guarda un solo grosor: el 700 o el más parecido. No se admiten colecciones TTC. El fondo de detras se mira en los instantes que sirven para colocar el texto, entre 4 y 16; si cambia de golpe entre dos de ellos, no se nota.

Lo que llega de fuera tiene límites, y cada uno tiene su prueba en `pruebas/marca.mjs`:

- Solo se descarga por https, por el puerto normal y de direcciones públicas. Se mira la dirección real a la que se conecta, también en cada redirección. Hay un plazo de 30 segundos (60 para toda una web), que también corta un DNS que no contesta.
- `logo` solo admite direcciones https y `letra` solo un nombre. Los archivos de la persona van aparte, en `archivoLogo` y `archivoLetra`, y no se abren rutas de red como `\\equipo\carpeta`: en Windows, abrirlas manda la contraseña cifrada de la persona a ese equipo. La página de la persona se baja con `efectos.mjs web`, que lee las direcciones de un JSON, así que nada escrito en una web pasa por la terminal.
- La descarga se corta en cuanto pasa de 10 MB (5 MB por archivo en `efectos.mjs web`). Un logotipo de más de 40 millones de píxeles se rechaza antes de abrirlo. De un SVG solo se dibujan las formas de una lista; si lleva imágenes, filtros, animaciones o cita algo de fuera, se rechaza y se pide un PNG.
- Si `.efectos` o `marca.json` son enlaces a otro sitio, no se escribe ni se borra nada.
- Los nombres que se imprimen solo llevan letras, números y algún signo, y de una redirección solo sale el dominio: una web no puede fabricar líneas en lo que lee Claude.
- Si la letra, el logotipo o los colores guardados están estropeados, esa parte sale de serie y el script lo avisa.

## Inventario de la entrega

Las dependencias descargadas y los vídeos de prueba quedan fuera de la entrega.

| Archivos | Finalidad |
|---|---|
| `README.md`, `SKILL.md`, `LICENSE`, `INFORME.md` | Uso y licencias de terceros, instrucciones para Claude Code, licencia MIT y resultados. |
| `instalar.mjs`, `package.json`, `package-lock.json`, `.gitignore` | Instalación repetible, versiones y exclusión de archivos locales. |
| `marca.mjs` | Guarda la marca de la persona y reparte sus colores. |
| `descargas.mjs` | Descargas y archivos de la persona, con sus límites. |
| `efectos.mjs`, `tarea.mjs`, `motor.mjs`, `base.html`, `recorte.mjs` | Selección y tiempos, codificación y audio, composición y recorte local. |
| `pruebas/clip.mjs`, `pruebas/probar.mjs` | Generación del dibujo y verificación automática. |
| `pruebas/entradas.mjs` | Vídeos de móvil generados y mensajes de error. |
| `pruebas/marca.mjs` | Marca de ejemplo, contraste de cada texto e imagen de antes y después. |
| `pruebas/instalar.mjs`, `borrar.mjs` | Fallos del instalador, y borrado de carpetas que también funciona con tildes en Windows. |

Cada carpeta de la segunda columna contiene exactamente `composicion.js` para el dibujo del efecto y `params.json` para sus ejemplos. La tercera columna identifica cada vista previa.

| Efecto | Carpeta | Imagen |
|---|---|---|
| cristal | `efectos/glass-widgets/` | `galeria/cristal.jpg` |
| lista | `efectos/todo/` | `galeria/lista.jpg` |
| linea-tiempo | `efectos/timeline/` | `galeria/linea-tiempo.jpg` |
| titulares | `efectos/match-cut/` | `galeria/titulares.jpg` |
| interruptores | `efectos/apple-toggles/` | `galeria/interruptores.jpg` |
| congelar | `efectos/freeze-frame/` | `galeria/congelar.jpg` |
| clasificacion | `efectos/tier-list/` | `galeria/clasificacion.jpg` |
| grafico | `efectos/glass-graph/` | `galeria/grafico.jpg` |
| barrido | `efectos/grade-wipe/` | `galeria/barrido.jpg` |
| foco | `efectos/spotlight/` | `galeria/foco.jpg` |
| detras | `efectos/text-behind/` | `galeria/detras.jpg` |
| cifras | `efectos/over-the-shoulder/` | `galeria/cifras.jpg` |
| orbita | `efectos/orbit/` | `galeria/orbita.jpg` |
| seguir | `efectos/seguir/` | `galeria/seguir.jpg` |


## Prueba en limpio, 26 de diciembre de 2026

Clon nuevo en Windows 11 (AMD Radeon 890M, Node 24.11.1), en una carpeta temporal con espacios, tildes y «%» que se borró al acabar. `node instalar.mjs` tardó 20 s con el Chrome del equipo y, al repetirlo, 2 s.

Los 14 efectos se probaron sobre ocho vídeos: HEVC, HDR HLG, vertical girado por rotación, ritmo variable, sin sonido, horizontal con dos personas, 4K y uno de 1 minuto. Las 112 salidas se decodifican enteras y conservan medidas, duración y sonido. El recorte fue siempre por DirectML. Las personas salen de vídeos de banco (Mixkit); el HDR y el giro se generaron a partir de ellos.

| Vídeo | Efectos sin recorte | foco, detras, cifras y orbita |
|---|---:|---:|
| 1080p, 4 s | 5 a 14 s | 15 a 34 s |
| 4K, 4 s | 12 a 27 s | 72 a 86 s |
| 720 × 1280, 1 minuto | 25 a 61 s | 143 a 146 s |

Se corrigieron tres fallos:

- Con Node 24.11.1 en Windows, `fs.rmSync` no borraba carpetas si la ruta llevaba tildes o eñes, y no daba error. Quedaban carpetas «sin-terminar» junto a los vídeos. El job de Windows de GitHub Actions usa ahora esa versión: sin el arreglo fallaban 7 de 32 casos.
- Con el disco lleno, el instalador culpaba a la conexión.
- Con `--chrome-local`, repetir la instalación podía borrar un Chrome ya descargado.

Al cancelar con Ctrl+C no queda ningún MP4 junto al vídeo. Si se mata el proceso a la fuerza, lo provisional queda dentro de la carpeta del encargo, en `.efectos-revision/`, y la siguiente orden lo quita: solo en encargos con su registro en `.local/`. Ninguna orden borra nada por cómo se llama.

Límites que siguen:

- En Ubuntu 24.04 sin Google Chrome, el Chrome que descarga el instalador no arranca y hay que instalar Google Chrome.
- detras con la palabra de ejemplo va delante o casi no se tapa en varios vídeos. En un plano que se acerca mucho puede caer sobre la boca, y en otro la cabeza tapó tanto la P de «¡UPS!» que cuesta leerla. Hay que mirar la revisión y repetir.
- No se ha probado con un vídeo HDR grabado por un iPhone ni con otros archivos de un móvil real.

## Los 21 efectos nuevos, 26 de diciembre de 2026

Con los de `cursor` a `rasgar` son 35 efectos. Las cifras y los tiempos de los apartados anteriores son de los 14 primeros.

- En Windows x64, con el recorte en CPU, se probaron los 35 en vertical y los 21 nuevos también en horizontal, a 25 y 60 fps, con sonido AAC y sin él: 224 exportaciones correctas sobre tramos de 0,4 s de un vídeo de una persona. Coincidieron medidas, duración y fotogramas, y el audio no cambió. Se miró una hoja de seis instantes por efecto, no cada fotograma de cada formato.
- Una revisión posterior los ejecutó en Windows y en Linux (WSL), en CPU.
- No se han ejecutado en macOS. La comprobación automática de GitHub (Windows, Mac y Linux) todavía no ha corrido con los 35.
- De los 21 nuevos no se ha probado el recorte con DirectML.
- `npm test` incluye casos para los rótulos de `torre`, los textos vacíos, el aviso cuando no aparece ninguna persona y los 35 efectos con clips de tres segundos.
