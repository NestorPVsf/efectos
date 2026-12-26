import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync, execSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {borrar} from './borrar.mjs'

const require = createRequire(import.meta.url)
const hash = data => createHash('sha256').update(data).digest('hex')
const faltaEspacio = e => /ENOSPC|\bnospc\b|no space left/i.test([e?.code,e?.message,e?.cause?.message,e?.stderr,e?.stdout].join('\n'))
// Lo que lee la persona si falla el paso en curso; el detalle técnico va a un archivo.
let consejo = 'La instalación no ha terminado: repite «node instalar.mjs».'
const SIN_RED = 'comprueba tu conexión a internet y repite «node instalar.mjs».'

async function instalar() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || major === 22 && minor < 19) {
    consejo = 'Instala Node.js LTS 22.19 o posterior desde https://nodejs.org y repite «node instalar.mjs».'
    throw Error(process.versions.node)
  }
  process.chdir(import.meta.dirname)
  const local = path.resolve('.local')
  consejo = 'No puedo escribir en la carpeta de la skill: cópiala en tu carpeta de usuario y repite.'
  fs.mkdirSync(local, {recursive:true})
  // Dentro de .local se borran carpetas: si es un enlace, se borraría en otro sitio.
  if (!fs.lstatSync(local).isDirectory()) {
    consejo = 'La carpeta .local de la skill es un enlace a otro sitio: bórralo y repite «node instalar.mjs».'
    throw Error('.local no es una carpeta')
  }
  const sello = '.local/instalacion'
  const id = [process.platform,process.arch,hash(fs.readFileSync('package-lock.json'))].join('-')
  const paquetes = Object.keys(require('./package.json').dependencies)
  const descargar = () => {
    consejo = 'No he podido descargar las herramientas: '+SIN_RED
    // Orden fija en una sola cadena: npm es un .cmd en Windows y así Node 24 no avisa (DEP0190).
    execSync('npm ci --ignore-scripts --no-fund --no-audit --fetch-retries=1',
      {stdio:'pipe',timeout:600000,maxBuffer:64*1024*1024})
  }
  if (!fs.existsSync(sello) || fs.readFileSync(sello,'utf8') !== id ||
      paquetes.some(n => !fs.existsSync('node_modules/'+n+'/package.json'))) {
    const disco = fs.statfsSync('.')
    if (disco.bavail*disco.bsize < 1.5e9) {
      consejo = 'Libera al menos 1,5 GB de disco y repite «node instalar.mjs».'
      throw Error('Poco espacio libre')
    }
    console.log('Instalando herramientas y fuentes (puede tardar unos minutos)…')
    descargar()
  }
  const arrancar = () => {
    consejo = 'Las herramientas de vídeo no arrancan: repite «node instalar.mjs» y, si sigue igual, reinicia el equipo.'
    for (const bin of ['ffmpeg','ffprobe']) {
      const file = require('@'+bin+'-installer/'+bin).path
      if (process.platform !== 'win32') fs.chmodSync(file,0o755)
      console.log(execFileSync(file,['-version'],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:60000,killSignal:'SIGKILL'}).split('\n')[0])
    }
  }
  try { arrancar() }
  catch (e) {
    // npm termina bien aunque falle la descarga de un paquete opcional, y los binarios de cada
    // sistema lo son. Se descarga otra vez antes de molestar a nadie.
    console.log('Falta alguna herramienta de vídeo; la descargo otra vez…')
    if (process.env.CI) console.log(e.stack || e) // El paquete lanza cadenas, sin pila.
    descargar()
    arrancar()
  }
  const {default: puppeteer,PUPPETEER_REVISIONS} = await import('puppeteer-core')
  const {install, Browser, computeExecutablePath} = await import('@puppeteer/browsers')
  const {abrirChrome} = await import('./motor.mjs')
  const registro = '.local/chrome.txt'
  async function probar(exe) {
    const browser = await abrirChrome(exe)
    try {
      const page = await browser.newPage()
      if (!await page.evaluate(()=>typeof Uint8Array.fromBase64==='function'))
        throw Error('Se necesita una versión más reciente de Chrome.')
      console.log(await browser.version())
    }
    finally { await browser.close() }
    return exe
  }
  const browser = Browser.CHROMEHEADLESSSHELL
  const buildId = PUPPETEER_REVISIONS[browser]
  // Una caché dañada hace que esto lance: se trata como que no hay descarga y se vuelve a bajar.
  let propio
  try { propio = computeExecutablePath({cacheDir:local, browser, buildId}) } catch {}
  // El que funcionó la última vez, el del equipo y la descarga propia; si ninguno arranca, se descarga.
  const candidatos = []
  if (fs.existsSync(registro)) candidatos.push(() => fs.readFileSync(registro,'utf8'))
  if (!process.argv.includes('--chrome-local')) candidatos.push(() => puppeteer.executablePath('chrome'))
  if (propio && fs.existsSync(propio)) candidatos.push(() => propio)
  let funciona
  for (const candidato of candidatos) {
    try { funciona = await probar(await candidato()); break }
    catch(e) {
      // Sin sitio en el disco no arranca ninguno: eso no dice que el Chrome esté roto.
      if (faltaEspacio(e)) throw e
      console.log('No se pudo usar un Chrome del equipo.')
    }
  }
  if (!funciona) {
    console.log('Descargando Chrome Headless Shell…')
    consejo = 'No he podido descargar Chrome: '+SIN_RED
    // Una descarga cortada deja la carpeta a medias y bloquea la siguiente.
    borrar(path.join(local,browser))
    const chrome = await install({cacheDir:local, browser, buildId})
    consejo = process.platform === 'linux'
      ? 'Chrome no arranca: en Linux instala Google Chrome desde google.com/chrome y repite «node instalar.mjs».'
      : 'Chrome no arranca en este equipo: reinícialo y repite «node instalar.mjs».'
    funciona = await probar(chrome.executablePath)
  }
  // El render lee este archivo: sin él no hay instalación terminada.
  consejo = 'No puedo escribir en la carpeta de la skill: cópiala en tu carpeta de usuario y repite.'
  fs.writeFileSync(registro,funciona)
  const modelo = '.local/rvm.onnx'
  const esperado = '88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828'
  if (!fs.existsSync(modelo) || hash(fs.readFileSync(modelo)) !== esperado) {
    console.log('Descargando Robust Video Matting desde GitHub (GPL-3.0)…')
    consejo = 'No he podido descargar el modelo de recorte: '+SIN_RED
    const r = await fetch('https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx',
      {signal:AbortSignal.timeout(60000)})
    if (!r.ok) throw Error('No se pudo descargar RVM. HTTP '+r.status)
    const data = Buffer.from(await r.arrayBuffer())
    if (hash(data) !== esperado) throw Error('El modelo descargado no coincide con la versión esperada.')
    fs.writeFileSync(modelo,data)
  }
  consejo = 'El recorte no funciona en este equipo: repite «node instalar.mjs» y, si sigue igual, usa los efectos sin recorte.'
  const ort = await import('onnxruntime-node')
  const net = await ort.InferenceSession.create(modelo,{executionProviders:['cpu']})
  await net.release()
  fs.writeFileSync(sello,id)
  console.log('Listo. Prueba /efectos foco mi-video.mp4 en Claude Code.')
}

instalar().catch(e => {
  try {
    const local = path.join(import.meta.dirname,'.local')
    fs.mkdirSync(local, {recursive:true})
    // Con .local enlazado tampoco se escribe el detalle: iría a parar a otro sitio.
    if (fs.lstatSync(local).isDirectory())
      fs.writeFileSync(path.join(local,'ultimo-error.txt'), [e.stack || e,e.stdout,e.stderr].join('\n'))
  } catch {}
  console.error(faltaEspacio(e) ? 'No queda espacio en el disco: libera unos gigas y repite «node instalar.mjs».' : consejo)
  process.exitCode=1
})
