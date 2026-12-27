import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {borrar} from './borrar.mjs'
import {abrirChrome,Aviso,codificar,esFoto,explicar,fotograma,fotogramas,leer,raiz,sondear,ff} from './motor.mjs'
import {colocar,hoja,medida,mirarTandas} from './mirar.mjs'
import {bajarWeb} from './descargas.mjs'
import {describir,leerMarca,ordenar,vestir} from './marca.mjs'

const siluetas={
  clones:'clone-row',codigo:'code-body',torre:'head-stack',enfoque:'rack-focus',
  tunel:'dolly-zoom',boceto:'sketch-words',soplar:'blow-away'
}
export const alias={
  cursor:'live-cursor',reloj:'day-dial',teclado:'predict-keys',anillo:'orbit-ring',
  comentario:'comment-drop','nota-de-voz':'voice-note',contador:'post-wall',
  cristal:'glass-widgets',lista:'todo','linea-tiempo':'timeline',titulares:'match-cut',
  interruptores:'apple-toggles',congelar:'freeze-frame',clasificacion:'tier-list',
  grafico:'glass-graph',barrido:'grade-wipe',foco:'spotlight',detras:'text-behind',
  cifras:'over-the-shoulder',orbita:'orbit',seguir:'follow',
  sumergir:'letter-dive',capas:'layer-explode',corte:'blade-slice',billete:'bank-note',
  impacto:'impact-frame',portada:'press-front',rasgar:'paper-tear',
  ...siluetas
}
export const conRecorte=['foco','detras','cifras','orbita','capas',...Object.keys(siluetas)]
conRecorte.push('cursor','reloj','anillo')

// Energía por barra del tramo audible, incluida la espera si el audio empieza tarde.
function onda(clip,audios,p) {
  const pistas=audios.filter(s=>s.codec_name && s.codec_name!=='unknown')
  const pista=pistas.find(s=>s.disposition?.default)||pistas[0]
  const barras=Array(36).fill(0)
  if(!pista)return barras
  const pcm=ff('-protocol_whitelist','file,pipe','-i',clip,'-map','0:'+pista.index,
    '-af','aresample=8000:async=1:first_pts=0','-ss',String(p.entrada),'-t',String(p.duracion),
    '-ac','1','-f','s16le','pipe:1')
  const paso=8000*p.duracion/barras.length
  for(let i=0;i<pcm.length/2;i++){
    const j=Math.floor(i/paso)
    if(j<barras.length)barras[j]+=pcm.readInt16LE(i*2)**2
  }
  const pico=Math.max(1,...barras)
  return barras.map(v=>Math.sqrt(v/pico))
}
// Separar la silueta cuesta mucho: sin duración pedida, como mucho un minuto.
export const TOPE=60
// Margen de los valores de color: fuera de él sale un vídeo negro, quemado o ilegible.
const RANGOS={brillo:[.5,2],contraste:[.5,2],saturacion:[0,3],oscuridad:[0,1],
  copias:[1,5],desenfoque:[10,60],aumento:[1.1,2.5]}

// Da nombre definitivo sin pisar nada, aunque otra orden esté publicando a la vez.
export function publicar(parcial,base) {
  for(let n=1;;n++){
    const destino=base+(n>1?'-'+n:'')+'.mp4'
    try { fs.linkSync(parcial,destino); return destino }
    catch(e) { if(e.code==='EEXIST') continue }
    // Discos sin enlaces (USB en exFAT, carpetas de red): se reserva el nombre y se mueve encima.
    // Copiar dejaría un MP4 a medias si algo se corta.
    try { fs.closeSync(fs.openSync(destino,'wx')) }
    catch(e) { if(e.code==='EEXIST') continue; throw e }
    try { fs.renameSync(parcial,destino); return destino }
    // Solo la reserva vacía: nunca un borrado de carpetas con el nombre del vídeo.
    catch(e) { fs.unlinkSync(destino); throw e }
  }
}

const vivo = pid => { try { process.kill(pid,0); return true } catch(e) { return e.code==='EPERM' } }
// Corto, para que quepa con nombres de vídeo largos, y con el equipo resumido: en una carpeta
// compartida el número de proceso de otro ordenador no dice nada aquí y su render no se toca.
const PROVISIONAL='sin-terminar-'+createHash('sha256').update(os.hostname()).digest('hex').slice(0,8)+'-'
// Si una orden anterior murió de golpe (cerrar la ventana, apagar), su carpeta provisional sobra.
function barrer(carpeta) {
  for(const nombre of fs.readdirSync(carpeta)){
    const pid=nombre.startsWith(PROVISIONAL) && /^(\d+)-\w{6}$/.exec(nombre.slice(PROVISIONAL.length))?.[1]
    if(pid && !vivo(Number(pid))) try { borrar(path.join(carpeta,nombre)) } catch {}
  }
}

export async function preparar(browser,dir,p,W,H,total,clip,letra) {
  const page=await browser.newPage()
  const fuente=archivo=>fs.readFileSync(path.join(raiz,'node_modules',archivo)).toString('base64')
  const html=leer('base.html').replaceAll('@W@',W).replaceAll('@H@',H).replaceAll('@D@',total)
    .replace('@ANY@',fuente('@fontsource-variable/anybody/files/anybody-latin-wght-normal.woff2'))
    .replace('@INTER@',fuente('@fontsource/inter/files/inter-latin-700-normal.woff2'))
    .replace('@FX@',()=>{
      const prensa=dir==='efectos/press-front'||dir==='efectos/paper-tear'
      return (prensa?leer('efectos/press-front/pagina.js')+'\n':'')+leer(dir+'/composicion.js')
    })
    .replace('@PARAMS@',()=>JSON.stringify(p).replaceAll('<','\\u003c'))
  await page.setContent(html)
  if(Object.values(siluetas).includes(path.basename(dir)))
    await page.addScriptTag({path:path.join(raiz,'silueta.js')})
  await page.addScriptTag({path:path.join(raiz,'node_modules/gsap/dist/gsap.min.js')})
  await page.evaluate(d=>{
    window.__timelines={main:gsap.timeline({paused:true}).to(clock,{t:d,duration:d,ease:'none'})}
  },total)
  await page.addScriptTag({path:path.join(raiz,'node_modules/hyperframes/dist/hyperframe.runtime.iife.js')})
  await page.waitForFunction(()=>window.__playerReady)
  const fotos=[]
  if(p.fotos) for(let j=0;j<6;j++){
    const t=Math.min(total-1/p.fps,p.entrada+j*p.duracion/6)
    fotos.push(fotograma(clip,t,320).toString('base64'))
  }
  const rotas=await page.evaluate(async(fotos,letra)=>{
    const rotas=[]
    // La letra de la marca toma el nombre de las de serie: se dibuja y se mide con ella, y los signos
    // que le falten salen de la de serie. «lnum»: cifras de la altura de las mayúsculas, no las antiguas.
    if(letra) try {
      const caras=[['Any','100 900'],['Inter','700']].map(([familia,weight])=>new FontFace(familia,Uint8Array.fromBase64(letra),{weight,featureSettings:'"lnum"'}))
      await Promise.all(caras.map(cara=>cara.load()))
      for(const cara of caras) document.fonts.add(cara)
    } catch { M.letra=false; rotas.push('la letra') }
    await Promise.all([document.fonts.load('900 80px Any'),document.fonts.load('700 50px Inter')])
    for(const jpg of fotos){
      const im=new Image()
      im.src='data:image/jpeg;base64,'+jpg
      await im.decode()
      photos.push(im)
    }
    if(logo) try { logo.src='data:image/png;base64,'+M.logo.png; await logo.decode() }
    catch { logo=null; rotas.push('el logotipo') }
    return rotas
  },fotos,letra)
  if(rotas.length) console.log('AVISO: no se puede abrir '+rotas.join(' ni ')+' de tu marca. El vídeo sale sin eso; vuelve a guardarlo.')
  return page
}

// Lo provisional de una tarea (ajustes, imágenes de revisión y apuntes de las copias hechas) va junto al
// vídeo y no al temporal del sistema: allí el asistente no puede leer ni borrar sin pedir permiso.
const REVISION='.efectos-revision'
const provisional=video=>path.join(path.dirname(path.resolve(video)),REVISION)
const sello=f=>{ const s=fs.statSync(f); return s.size+':'+s.mtimeMs+':'+s.ino }

// «corrige»: quita la copia que la nueva reemplaza. Solo una que este script apuntó y que sigue igual,
// y nunca el vídeo de partida ni la copia recién hecha.
function sustituir(anterior,clip,nueva) {
  try {
    const viejo=path.resolve(path.dirname(clip),anterior), dir=provisional(clip)
    const apunte=path.join(dir,path.basename(viejo)+'.copia')
    const [a,...intocables]=[viejo,clip,nueva].map(f=>fs.statSync(f,{bigint:true}))
    if(path.dirname(viejo)!==path.dirname(clip)||intocables.some(b=>a.ino===b.ino&&a.dev===b.dev)||fs.readFileSync(apunte,'utf8')!==sello(viejo)) throw Error()
    fs.unlinkSync(viejo)
    try { fs.unlinkSync(apunte) } catch {}
    console.log('Copia anterior sustituida: '+path.basename(viejo))
  } catch { console.log('AVISO: no he borrado «'+anterior+'»: no es una copia que yo haya hecho en esta tarea, ha cambiado o está abierta.') }
}

function limpiar(video) {
  if(!video) throw new Aviso('Falta el vídeo: escribe node efectos.mjs limpiar "ruta del vídeo".')
  const dir=provisional(video)
  if(fs.existsSync(dir)) borrar(dir)
}

function revisar(video,desde,hasta,elegidos) {
  if(!video) throw new Aviso('Falta el vídeo: escribe node efectos.mjs revisar "ruta del vídeo".')
  const imagen=path.join(provisional(video),'revision-'+process.pid+'-'+Date.now()+'.jpg')
  fs.mkdirSync(path.dirname(imagen),{recursive:true})
  const tiempos=hoja(path.resolve(video),imagen,desde,hasta,elegidos)
  console.log('Revisión (segundos '+tiempos.join(', ')+'): '+imagen)
}

export async function render(nombre,entrada,params={}) {
  const key=Object.keys(alias).find(k=>nombre===k || alias[k]===nombre)
  if(!key) throw new Aviso('Elige uno de estos efectos: '+Object.keys(alias).join(', ')+'.')
  if(!entrada) throw new Aviso('Falta el vídeo: escribe node efectos.mjs '+key+' "ruta del vídeo".')
  if(params.motor && !['auto','cpu','dml'].includes(params.motor)) throw new Aviso('En «motor» escribe auto, cpu o dml.')
  const dir='efectos/'+(key==='seguir'?key:alias[key])
  const clip=path.resolve(entrada), {name,dir:carpeta}=path.parse(clip)
  const info=sondear(clip)
  const {tasa,fps,duracion:total,ancho:W,alto:H}=info
  const plantilla=JSON.parse(leer(dir+'/params.json'))
  // {"marca":false} deja este vídeo con el aspecto de serie.
  const marca=params.marca===false?null:leerMarca()
  const p={...plantilla,...marca?.colores&&{color:marca.colores[0]},...params,fps,fotos:plantilla.fotos}
  const recorta=conRecorte.includes(key)
  const nuevo=Object.hasOwn(siluetas,key)
  p.entrada=params.entrada??(key==='soplar'?Math.max(0,total-(params.duracion??plantilla.duracion)):Math.min(plantilla.entrada,total*.42))
  if(!Number.isFinite(p.entrada)||p.entrada<0||p.entrada>=total)
    throw new Aviso('El vídeo dura '+total.toFixed(1)+' s: elige un segundo de inicio anterior.')
  const quedan=total-p.entrada
  p.duracion=params.duracion??plantilla.duracion??(recorta?Math.min(quedan,TOPE):quedan)
  if(['sumergir','capas','corte','billete','impacto','portada','rasgar'].includes(key)){
    if(key==='sumergir'&&![p.izquierda,p.derecha].every(l=>typeof l==='string'&&/^\p{L}$/u.test(l)))
      throw new Aviso('Elige una sola letra a cada lado de la O.')
    for(const campo of ['titulo','cabecera']) if(campo in plantilla){
      if(typeof p[campo]!=='string'||!p[campo].trim()||p[campo].trim().split(/\s+/).length>3)
        throw new Aviso('En «'+campo+'» escribe de una a tres palabras.')
    }
  }
  if(!Number.isFinite(p.duracion)||p.duracion<=0) throw new Aviso('La duración tiene que ser un número de segundos mayor que cero.')
  p.duracion=Math.min(p.duracion,quedan)
  if(!/^#[\da-f]{6}$/i.test(p.color)) throw new Aviso('Escribe el color como #RRGGBB, por ejemplo #FFC740.')
  for(const [k,v] of Object.entries(plantilla)){
    if(Array.isArray(v)&&(!Array.isArray(p[k])||p[k].length!==v.length))
      throw new Aviso('En «'+k+'» hacen falta exactamente '+v.length+' valores.')
    const numeros=typeof v==='number' ? [p[k]] : Array.isArray(v)&&typeof v[0]==='number' ? p[k] : []
    if(!numeros.every(Number.isFinite)) throw new Aviso('En «'+k+'» escribe números sin comillas, por ejemplo 1.2.')
    const rango=RANGOS[k]
    if(rango&&!(p[k]>=rango[0]&&p[k]<=rango[1])) throw new Aviso('En «'+k+'» usa un número entre '+rango[0]+' y '+rango[1]+'.')
    if(['palabra','respuesta','nombre','titulo'].includes(k)&&(typeof p[k]!=='string'||!p[k].trim()))
      throw new Aviso('En «'+k+'» escribe un texto entre comillas, por ejemplo "'+v+'".')
    if(k==='meta'&&!(Number.isInteger(p.meta)&&p.meta>0)) throw new Aviso('En «meta» escribe un número entero mayor que cero, por ejemplo '+v+'.')
  }
  if(key==='clones'&&!Number.isInteger(p.copias)) throw new Aviso('Usa un número entero de copias.')
  if(key==='codigo'&&(typeof p.signos!=='string'||!p.signos.trim())) throw new Aviso('Escribe los signos del código.')
  if(key==='torre'||key==='boceto'){
    const textos=key==='torre'?p.items:[p.palabra]
    if(textos.some(s=>typeof s!=='string'||!s.trim())||textos.join(' ').trim().split(/\s+/).length>3)
      throw new Aviso('Usa hasta tres palabras en total y rellena cada rótulo.')
  }
  if(key==='detras'&&params.desplazamiento!==undefined) console.log('AVISO: en detras el texto se coloca solo; «desplazamiento» no se aplica.')
  p.marca=marca?vestir(marca,params.color):undefined
  if(key==='nota-de-voz')p.onda=onda(clip,info.audios,p)
  if(marca) console.log('Con tu marca: '+describir(marca)+'.')
  // Se escribe en una carpeta provisional y solo se publica al acabar: nunca queda un MP4 a medias.
  const base=path.join(carpeta,name+'-'+key)
  let temporal
  try {
    barrer(carpeta)
    temporal=fs.mkdtempSync(path.join(carpeta,PROVISIONAL+process.pid+'-'))
  } catch(e) { throw new Aviso('No puedo escribir en la carpeta del vídeo: copia el vídeo a Descargas y repite.',e.stack) }
  const parcial=path.join(temporal,'video.mp4')
  const recoger=()=>{ try { borrar(temporal) } catch {} }
  process.once('exit',recoger)
  if(recorta && params.duracion===undefined && plantilla.duracion===undefined && quedan>TOPE)
    console.log('El vídeo es largo: aplico el efecto '+TOPE+' s desde el segundo '+(+p.entrada.toFixed(2))+' y el resto queda igual. Para otro tramo, indica inicio y duración.')
  const inicio=Date.now()
  let browser,red,destino,tandas
  try {
    browser=await abrirChrome()
    const page=await preparar(browser,dir,p,W,H,total,clip,marca?.letra?.datos)
    if(key==='soplar' && p.fondo){
      try {
        const foto=path.resolve(p.fondo)
        if(!esFoto(foto)) throw Error()
        await page.evaluate(async datos=>{
          window.placa=new Image()
          placa.src='data:image/jpeg;base64,'+datos
          await placa.decode()
        },fs.readFileSync(foto,'base64'))
      } catch { throw new Aviso('En «fondo» indica una foto local JPG, PNG o WebP del sitio vacío.') }
    }
    if(nuevo) red=await (await import('./recorte.mjs')).conCache(clip,p.motor)
    else if(recorta) red=await (await import('./recorte.mjs')).recortador(p.motor)
    if(key==='detras'||key==='cifras') tandas=await colocar(key,page,red,p,clip,info)
    // Colocar puede alargar el texto, así que se cuenta después.
    const activosTotales=Math.ceil(fps*p.duracion)
    if(recorta) console.log('Voy a separar la silueta en '+activosTotales+' fotogramas. Estimaré el tiempo al empezar.')
    async function* imagenes(){
      let i=0, activos=0, desde
      for await(const jpg of fotogramas(clip,info)){
        const t=i/fps, activo=t>=p.entrada && t<p.entrada+p.duracion
        // Fuera del tramo el fotograma va directo al codificador, sin pasar por Chrome.
        if(!activo){ yield jpg; i++; continue }
        if(!activos) desde=Date.now()
        const congelado=key==='congelar' && activos>0
        const guardada=nuevo && red.leer(i)
        const src=await page.evaluate((...args)=>cargar(...args),congelado?null:jpg.toString('base64'),recorta&&!guardada)
        const alfa=guardada||(src?await red.mascara(src,i):null)
        yield await page.evaluate((...args)=>componer(...args),i,alfa)
        i++
        if(++activos===8 && recorta){
          const falta=Math.round((Date.now()-desde)/8000*(activosTotales-activos))
          console.log('Quedan unos '+falta+' s de render según los primeros fotogramas.')
        }
      }
      if(i<info.cuadros-Math.max(3,info.cuadros*.02))
        throw new Aviso('El vídeo está incompleto o dañado: vuelve a copiarlo desde el móvil o expórtalo de nuevo.')
    }
    await codificar(parcial,tasa,imagenes(),clip,temporal)
    if(tandas!==undefined||key==='cifras') await medida(page)
    for(const aviso of await page.evaluate(()=>[...avisos])) console.log('AVISO: '+aviso)
    if(recorta && !await page.evaluate(()=>seVe)) console.log('AVISO: no veo a ninguna persona en el tramo del efecto, así que puede que no se note o salga raro. Prueba otro momento o un vídeo en el que se te vea bien.')
    destino=publicar(parcial,base)
  } finally {
    process.off('exit',recoger)
    recoger()
    await red?.cerrar()
    await browser?.close()
  }
  console.log(destino+' ('+((Date.now()-inicio)/1000).toFixed(1)+' s)')
  try {
    fs.mkdirSync(provisional(clip),{recursive:true})
    fs.writeFileSync(path.join(provisional(clip),path.basename(destino)+'.copia'),sello(destino))
  } catch {}
  if(params.corrige) sustituir(String(params.corrige),clip,destino)
  // El MP4 ya está hecho: si falla la imagen de revisión no se pierde.
  try {
    const hasta=p.entrada+p.duracion
    revisar(destino,p.entrada,hasta,tandas&&mirarTandas(p.entrada,hasta,tandas))
    console.log('Abre esa imagen y mírala antes de entregar.')
  } catch(e) { console.log('AVISO: no pude crear la imagen de revisión. Ejecuta node efectos.mjs revisar con el MP4.') }
  return destino
}

function ajustes(archivo) {
  try { return JSON.parse(leer(path.resolve(archivo))) }
  catch(e) { throw new Aviso('No puedo leer los ajustes: revisa que el archivo exista y sea un JSON válido.',e.stack) }
}

// Si la skill está instalada con un enlace, la ruta de la orden no es la del archivo: sin esto no haría nada.
const real=ruta=>{ try { return fs.realpathSync(ruta) } catch { return ruta } }
if(process.argv[1]&&real(process.argv[1])===real(fileURLToPath(import.meta.url))){
  const [nombre,clip,json]=process.argv.slice(2)
  try {
    if(nombre==='revisar') revisar(clip)
    else if(nombre==='limpiar') limpiar(clip)
    else if(nombre==='web') await bajarWeb(ajustes(clip??''))
    else if(nombre==='marca') await ordenar(clip,ajustes)
    else await render(nombre,clip,json?ajustes(json):{})
  }
  catch(e) { console.error(explicar(e)); process.exitCode=1 }
}
