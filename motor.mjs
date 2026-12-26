import fs from 'node:fs'
import path from 'node:path'
import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'

export const raiz = import.meta.dirname
export const leer = file => fs.readFileSync(path.resolve(raiz,file),'utf8').replace(/^\uFEFF/,'')
const require = createRequire(import.meta.url)
// Se cargan al usarlos: si falta la instalación, el error se puede explicar.
const binario = nombre => require('@'+nombre+'-installer/'+nombre).path

// El mensaje de un Aviso es lo que lee la persona: una frase que dice qué hacer.
export class Aviso extends Error {
  // Siempre en una línea: dentro puede ir un texto ajeno que quiera parecer otra línea de la salida.
  constructor(mensaje,detalle) { super(mensaje.replace(/[\p{C}\p{Zl}\p{Zp}]+/gu,' ')); this.detalle=detalle }
}
export function explicar(e) {
  let frase = e instanceof Aviso ? e.message : null
  if (e.code==='ENOSPC') frase='No queda espacio en el disco: libera unos gigas y repite.'
  if (/MODULE_NOT_FOUND/.test(e.code) || (e.code==='ENOENT' && /\.local|node_modules/.test(e.path)))
    frase='A la skill le falta una pieza: ejecuta «node instalar.mjs» en su carpeta y repite.'
  const detalle = e instanceof Aviso ? e.detalle : e.stack
  if (detalle) try {
    fs.mkdirSync(path.join(raiz,'.local'),{recursive:true})
    fs.writeFileSync(path.join(raiz,'.local/ultimo-error.txt'),String(detalle))
  } catch {}
  return frase || 'Algo ha fallado al crear el vídeo: ejecuta «node instalar.mjs» en la carpeta de la skill y repite (el detalle queda en .local/ultimo-error.txt).'
}

// Plazo sin avanzar, no plazo total: un render lento que sigue produciendo no se corta.
export const PLAZOS = {ms:120000}
const callado = extra => ({stdio:['ignore','pipe','pipe'],maxBuffer:64*1024*1024,timeout:PLAZOS.ms,killSignal:'SIGKILL',...extra})
export const ff = (...args) => execFileSync(binario('ffmpeg'), ['-v','error','-y',...args],callado())
const sonda = (file,extra,...args) => execFileSync(binario('ffprobe'),['-v','error',...args,file],callado(extra)).toString()
// ponytail: recorrer o reescribir un archivo entero tarda según su tamaño; se supone que avanza al
// menos a 500 KB/s. Un disco más lento pediría vigilar el avance real desde otro proceso.
const holgura = file => { try { return Math.ceil(fs.statSync(file).size/500) } catch { return 0 } }
export const pistas = file => JSON.parse(sonda(file,{},'-show_streams','-of','json')).streams

const razon = s => { const [n,d]=String(s||'').split('/').map(Number); return n/(d??1) || 0 }
const HDR = ['arib-std-b67','smpte2084']
// Solo contenedores de vídeo. Una lista ffconcat o HLS con nombre .mp4 haría leer otros archivos.
const SOLO_VIDEO = ['-protocol_whitelist','file,pipe','-format_whitelist','mov,matroska,avi,mpegts,mpeg,flv,asf,ogg,gif']

function esFoto(clip) {
  const b=Buffer.alloc(12), f=fs.openSync(clip,'r')
  try { fs.readSync(f,b,0,12,0) } finally { fs.closeSync(f) }
  const hex=b.toString('hex')
  return hex.startsWith('ffd8ff') || hex.startsWith('89504e47') || /^52494646.{8}57454250$/.test(hex)
}

function analizar(clip) {
  if (!fs.existsSync(clip) || !fs.statSync(clip).isFile())
    throw new Aviso('No encuentro el vídeo «'+clip+'»: comprueba el nombre y la carpeta.')
  if (esFoto(clip)) throw new Aviso('Eso es una imagen fija: elige un vídeo.')
  binario('ffprobe')
  const leerDatos = (extra,...args) => {
    try { return sonda(clip,extra,...SOLO_VIDEO,...args) }
    catch (e) {
      throw new Aviso(e.code==='ETIMEDOUT'
        ? 'El vídeo tarda demasiado en leerse: cópialo a una carpeta de tu equipo y repite.'
        : 'No puedo abrir ese archivo como vídeo: vuelve a copiarlo desde el móvil o expórtalo como MP4.',e.stderr||e.stack)
    }
  }
  const datos=JSON.parse(leerDatos({},'-show_streams','-show_format','-of','json'))
  const video=datos.streams?.find(s=>s.codec_type==='video' && !s.disposition?.attached_pic)
  if (!video) throw new Aviso('Ese archivo no tiene imagen: elige un vídeo.')
  const media=razon(video.avg_frame_rate), nominal=razon(video.r_frame_rate)
  // Con ritmo variable (móviles, capturas de pantalla) se pasa a uno constante y habitual.
  const constante=media && media<=60.5 && Math.abs(media-nominal)<nominal*.001
  const tasa=constante ? video.avg_frame_rate
    // Nunca por debajo de 30 (o de 24 y 25 si el vídeo es así): una captura quieta no debe ir a saltos.
    : String([24,25,30,50,60].find(r=>r>=Math.max(media,Math.min(nominal||30,30))*.99) || 60)
  const fps=razon(tasa)
  const comienzo=Number(datos.format.start_time)||0
  let duracion
  if (Number(video.duration))
    duracion=Math.max(0,(Number(video.start_time)||0)-comienzo)+Number(video.duration)
  else {
    // WebM y MKV: la etiqueta DURATION a veces es el instante final y a veces la longitud,
    // y lo grabado en el navegador no trae ninguna. El último paquete no engaña.
    const final=leerDatos({timeout:PLAZOS.ms+holgura(clip)},'-select_streams',String(video.index),
      '-show_entries','packet=pts_time,duration_time','-of','csv=p=0')
      .split('\n').reduce((max,linea)=>{
        const [pts,largo]=linea.split(',').map(parseFloat)
        return Number.isFinite(pts) ? Math.max(max,pts+(largo||1/fps)) : max
      },0)
    duracion=final-comienzo
  }
  const cuadros=Math.round(duracion*fps)
  if (!(cuadros>1)) throw new Aviso('Ese archivo no tiene movimiento o está dañado: elige otro vídeo.')
  return {video,tasa,fps,duracion,cuadros,hdr:HDR.includes(video.color_transfer)?video.color_transfer:null,
    audios:datos.streams.filter(s=>s.codec_type==='audio')}
}

// Tabla 3D que convierte HDR (HLG de iPhone o PQ) a SDR BT.709. Vale cualquier FFmpeg:
// no todos los que instala el paquete traen zscale para hacerlo.
function tablaSDR(transferencia) {
  const nombre=transferencia+'.cube', destino=path.join(raiz,'.local',nombre)
  if (fs.existsSync(destino)) return nombre
  const N=33, filas=['LUT_3D_SIZE '+N]
  const hlg=x=>x<=.5 ? x*x/3 : (Math.exp((x-.55991073)/.17883277)+.28466892)/12
  const pq=x=>{ const v=x**(32/2523); return 10000*(Math.max(v-.8359375,0)/(18.8515625-18.6875*v))**(16384/2610) }
  // Los tonos medios no se tocan; solo se doblan las luces. 203 nits es el blanco SDR.
  const rodilla=.75, pico=1000/203, curva=x=>(x-rodilla)/(x-rodilla+1-rodilla)
  for (let b=0;b<N;b++) for (let g=0;g<N;g++) for (let r=0;r<N;r++) {
    let luz=[r,g,b].map(v=>v/(N-1))
    if (transferencia==='smpte2084') luz=luz.map(x=>pq(x)/203)
    else {
      luz=luz.map(hlg)
      const y=.2627*luz[0]+.678*luz[1]+.0593*luz[2]
      luz=luz.map(x=>x*y**.2*pico)
    }
    const max=Math.max(...luz)
    if (max>rodilla) {
      const nuevo=rodilla+(1-rodilla)*Math.min(1,curva(max)/curva(pico))
      luz=luz.map(x=>x*nuevo/max)
    }
    const [R,G,B]=luz // Primarios BT.2020 a BT.709.
    filas.push([1.6605*R-.5876*G-.0728*B,-.1246*R+1.1329*G-.0083*B,-.0182*R-.1006*G+1.1187*B]
      .map(x=>(Math.min(1,Math.max(0,x))**(1/2.4)).toFixed(6)).join(' '))
  }
  fs.mkdirSync(path.dirname(destino),{recursive:true})
  fs.writeFileSync(destino+'.'+process.pid,filas.join('\n')+'\n')
  fs.renameSync(destino+'.'+process.pid,destino)
  return nombre
}

// Filtros comunes a todo fotograma leído: píxel cuadrado, SDR y tamaño pedido.
function filtros({video,hdr},ancho) {
  const lista=[], sar=razon(video.sample_aspect_ratio?.replace(':','/'))
  if (sar && Math.abs(sar-1)>.01) lista.push('scale=trunc(iw*sar/2)*2:ih','setsar=1')
  if (ancho) lista.push('scale='+ancho+':-2')
  if (hdr) lista.push('scale=in_color_matrix=bt2020:out_range=pc','format=rgb48le','lut3d='+tablaSDR(hdr),
    'scale=out_color_matrix=bt709:out_range=pc','format=yuvj420p')
  return lista
}
// El directorio de trabajo evita escapar la ruta de la tabla dentro del filtro.
const enLocal = () => {
  const cwd=path.join(raiz,'.local')
  fs.mkdirSync(cwd,{recursive:true})
  return cwd
}

function uno(clip,info,t,ancho) {
  const vf=filtros(info,ancho)
  return execFileSync(binario('ffmpeg'),['-v','error','-ss',String(t),...SOLO_VIDEO,'-i',clip,'-map','0:'+info.video.index,
    ...vf.length?['-vf',vf.join(',')]:[],'-frames:v','1','-q:v','2','-f','image2pipe','-c:v','mjpeg','pipe:1'],
    callado({cwd:enLocal()}))
}

/** JPEG del instante t (segundos), ya girado y en SDR; ancho opcional. */
export function fotograma(clip,t,ancho,info=analizar(clip)) {
  for (const s of [t,t-.5,0]) {
    try {
      const jpg=uno(clip,info,Math.max(0,s),ancho)
      if (jpg.length) return jpg
    } catch (e) {
      if (!s || e.code==='ETIMEDOUT') throw new Aviso('El vídeo está dañado: vuelve a copiarlo desde el móvil o expórtalo de nuevo.',e.stderr)
    }
  }
  throw new Aviso('El vídeo está dañado: vuelve a copiarlo desde el móvil o expórtalo de nuevo.')
}

function medidas(jpg) {
  for (let i=2;i<jpg.length;i+=2+jpg.readUInt16BE(i+2))
    if (jpg[i+1]>=0xC0 && jpg[i+1]<=0xC2) return {alto:jpg.readUInt16BE(i+5),ancho:jpg.readUInt16BE(i+7)}
}

/** Datos del vídeo tal como se va a ver: medidas ya giradas, fps, duración en segundos y HDR. */
export function sondear(clip) {
  const info=analizar(clip)
  return {...info,...medidas(fotograma(clip,0,undefined,info))}
}

export async function abrirChrome(exe) {
  const {default: puppeteer} = await import('puppeteer-core')
  exe ??= leer('.local/chrome.txt')
  return puppeteer.launch({executablePath:exe,headless:true,pipe:true,
    args:['--disable-gpu','--disable-background-networking','--disable-crash-reporter']})
}

const cola = proceso => {
  let texto=''
  proceso.stderr.on('data',d=>{ texto=(texto+d).slice(-4000) })
  return () => texto
}

// Mata el proceso si la huella no cambia durante el plazo. Devuelve cómo apagar la vigilancia.
function vigilar(proceso,huella=()=>'',margen=()=>0) {
  let antes=huella(), desde=Date.now()
  const reloj=setInterval(()=>{
    const ahora=huella()
    if (ahora!==antes) { antes=ahora; desde=Date.now() }
    else if (Date.now()-desde>=PLAZOS.ms+margen()) { proceso.parado=true; proceso.kill('SIGKILL') }
  },Math.min(5000,PLAZOS.ms/4))
  return () => clearInterval(reloj)
}

// El proceso lector sólo codifica las imágenes, sin metadatos de la cámara.
export async function* fotogramas(clip,info=analizar(clip)) {
  const lector = spawn(binario('ffmpeg'),['-v','error',...SOLO_VIDEO,'-i',clip,'-map','0:'+info.video.index,
    '-vf',['fps=fps='+info.tasa+':start_time=0',...filtros(info)].join(','),'-vsync','0',
    '-q:v','2','-f','image2pipe','-c:v','mjpeg','pipe:1'],{stdio:['ignore','pipe','pipe'],cwd:enLocal()})
  const fin = once(lector,'close'), errores = cola(lector)
  const marca = Buffer.from([255,217])
  let resto = Buffer.alloc(0)
  // Solo cuenta el tiempo esperando datos; lo que tarde quien consume no es del lector.
  let apagar = vigilar(lector)
  try {
    for await (const parte of lector.stdout) {
      apagar()
      let inicio = Math.max(0,resto.length-1)
      resto = Buffer.concat([resto,parte])
      let i
      while ((i=resto.indexOf(marca,inicio)) !== -1) {
        yield resto.subarray(0,i+2)
        resto = resto.subarray(i+2)
        inicio = 0
      }
      apagar = vigilar(lector)
    }
    // Un proceso muerto por una señal no tiene código de salida: solo el 0 es éxito.
    const [codigo] = await fin
    if (lector.parado)
      throw new Aviso('La lectura del vídeo se ha quedado parada: cópialo a otra carpeta del equipo y repite.',errores())
    if (codigo!==0 || resto.length)
      throw new Aviso('El vídeo está dañado: vuelve a copiarlo desde el móvil o expórtalo de nuevo.',errores())
  } finally { apagar(); lector.kill('SIGKILL') }
}

// Se copia el AAC; cualquier otro sonido se pasa a AAC. Las pistas que FFmpeg no conoce
// (audio espacial del iPhone, datos) se dejan fuera porque MP4 no puede guardarlas.
function sonido(clip,audios) {
  const legibles=audios.filter(s=>s.codec_name && s.codec_name!=='unknown')
  const a=legibles.find(s=>s.disposition?.default) || legibles[0]
  if (!a) {
    if (audios.length) console.log('No puedo leer el sonido de este vídeo: la copia saldrá sin sonido.')
    return ['-map','0:v']
  }
  return [...SOLO_VIDEO,'-i',clip,'-map','0:v','-map','1:'+a.index,
    ...a.codec_name==='aac' ? ['-c:a','copy'] : ['-c:a','aac','-b:a','192k',...a.channels>2?['-ac','2']:[]]]
}

// temporal: carpeta que se borra entera si la orden se corta a medias.
export async function codificar(destino, tasa, imagenes, clip, temporal=destino) {
  const info = clip ? analizar(clip) : null
  const color = info && (info.hdr || info.video.color_space==='bt709')
    ? ['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'] : []
  const salida = spawn(binario('ffmpeg'),['-v','error','-n','-f','image2pipe','-framerate',tasa,
    '-c:v','mjpeg','-i','pipe:0',...info?sonido(clip,info.audios):['-map','0:v'],
    '-map_metadata','-1','-map_chapters','-1','-c:v','libx264','-preset','veryfast','-crf','17',
    '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p',...color,'-movflags','+faststart',destino],
    {stdio:['pipe','ignore','pipe']})
  const fin = once(salida,'close'), errores = cola(salida)
  // Si se corta la orden a medias, no queda un MP4 roto junto al original.
  const salir = () => process.exit(130)
  // Con recursive, Node reintenta mientras Windows aún tiene el archivo abierto.
  const limpiar = () => {
    salida.kill('SIGKILL')
    try { fs.rmSync(temporal,{recursive:true,force:true,maxRetries:10,retryDelay:100}) } catch {}
  }
  process.once('exit',limpiar).once('SIGINT',salir).once('SIGTERM',salir)
  let fallo
  salida.stdin.on('error', e => { fallo=e })
  const sinGuardar = () => new Aviso(/space left/i.test(errores())
    ? 'No queda espacio en el disco: libera unos gigas y repite.'
    : salida.parado ? 'El guardado se ha quedado parado: comprueba que hay espacio libre en el disco y repite.'
    : 'No he podido guardar el MP4: comprueba que hay espacio libre en el disco y repite.',errores()||fallo?.stack)
  const esperar = async promesa => {
    // Al final, +faststart reescribe el archivo entero sin que cambie de tamaño, y en Windows o en red
    // la fecha puede no moverse hasta cerrar: el margen crece con el archivo.
    const apagar = vigilar(salida,()=>{
      try { const s=fs.statSync(destino); return s.size+':'+s.mtimeMs } catch { return '' }
    },()=>holgura(destino))
    try { return await promesa } finally { apagar() }
  }
  const muerto = () => salida.exitCode!==null || salida.signalCode!==null
  try {
    for await (const jpg of imagenes) {
      if (fallo) break
      const datos = typeof jpg==='string' ? Buffer.from(jpg,'base64') : jpg
      // Si FFmpeg muere, «drain» no llega nunca: hay que esperar también su cierre.
      if (!salida.stdin.write(datos)) await esperar(Promise.race([once(salida.stdin,'drain').catch(()=>{}),fin]))
      if (muerto()) break
    }
    salida.stdin.end()
    const [codigo] = await esperar(fin)
    if (codigo!==0 || fallo) throw sinGuardar()
  } finally {
    // Con SIGTERM, el FFmpeg de Mac sigue esperando datos en la tubería y no termina nunca.
    salida.kill('SIGKILL')
    await fin.catch(()=>{}) // En Windows no se puede borrar un archivo que sigue abierto.
    process.off('exit',limpiar).off('SIGINT',salir).off('SIGTERM',salir)
  }
}
