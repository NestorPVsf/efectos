import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'

const require = createRequire(import.meta.url)
const hash = data => createHash('sha256').update(data).digest('hex')

async function instalar() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || major === 22 && minor < 19)
    throw Error('Instala Node.js LTS 22.19 o posterior con npm y vuelve a intentarlo.')
  process.chdir(import.meta.dirname)
  const local = path.resolve('.local')
  fs.mkdirSync(local, {recursive:true})
  const sello = '.local/instalacion'
  const id = [process.platform,process.arch,hash(fs.readFileSync('package-lock.json'))].join('-')
  const paquetes = Object.keys(require('./package.json').dependencies)
  if (!fs.existsSync(sello) || fs.readFileSync(sello,'utf8') !== id ||
      paquetes.some(n => !fs.existsSync('node_modules/'+n+'/package.json'))) {
    console.log('Instalando herramientas y fuentes…')
    const win = process.platform === 'win32'
    execFileSync(win ? 'npm.cmd' : 'npm',
      ['ci','--ignore-scripts','--no-fund','--no-audit','--fetch-retries=1'],
      {shell:win, stdio:'inherit'})
  }
  for (const bin of ['ffmpeg','ffprobe']) {
    const file = require('@'+bin+'-installer/'+bin).path
    if (process.platform !== 'win32') fs.chmodSync(file,0o755)
    console.log(execFileSync(file,['-version'],{encoding:'utf8'}).split('\n')[0])
  }
  const {default: puppeteer,PUPPETEER_REVISIONS} = await import('puppeteer-core')
  const {install, Browser} = await import('@puppeteer/browsers')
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
    fs.writeFileSync(registro,exe)
  }
  let disponible = false
  if (fs.existsSync(registro) || !process.argv.includes('--chrome-local')) {
    try {
      await probar(fs.existsSync(registro) ? fs.readFileSync(registro,'utf8') : await puppeteer.executablePath('chrome'))
      disponible = true
    } catch { console.log('No se pudo usar el Chrome del equipo.') }
  }
  if (!disponible) {
    console.log('Descargando Chrome Headless Shell…')
    const browser = Browser.CHROMEHEADLESSSHELL
    const chrome = await install({cacheDir:local, browser, buildId:PUPPETEER_REVISIONS[browser]})
    await probar(chrome.executablePath)
  }
  const modelo = '.local/rvm.onnx'
  const esperado = '88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828'
  if (!fs.existsSync(modelo) || hash(fs.readFileSync(modelo)) !== esperado) {
    console.log('Descargando Robust Video Matting desde GitHub (GPL-3.0)…')
    const r = await fetch('https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx',
      {signal:AbortSignal.timeout(60000)})
    if (!r.ok) throw Error('No se pudo descargar RVM. HTTP '+r.status)
    const data = Buffer.from(await r.arrayBuffer())
    if (hash(data) !== esperado) throw Error('El modelo descargado no coincide con la versión esperada.')
    fs.writeFileSync(modelo,data)
  }
  const ort = await import('onnxruntime-node')
  const net = await ort.InferenceSession.create(modelo,{executionProviders:['cpu']})
  await net.release()
  fs.writeFileSync(sello,id)
  console.log('Listo. Prueba /efectos foco mi-video.mp4 en Claude Code.')
}

instalar().catch(e => { console.error('Instalación incompleta. '+e.message); process.exitCode=1 })
