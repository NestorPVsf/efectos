import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {abrirChrome,codificar,ff,fotogramas,leer,pistas,raiz} from './motor.mjs'
import {recortador} from './recorte.mjs'

export const alias={
  cristal:'glass-widgets',lista:'todo','linea-tiempo':'timeline',titulares:'match-cut',
  interruptores:'apple-toggles',congelar:'freeze-frame',clasificacion:'tier-list',
  grafico:'glass-graph',barrido:'grade-wipe',foco:'spotlight',detras:'text-behind',
  cifras:'over-the-shoulder',orbita:'orbit',seguir:'follow'
}
export const conRecorte=['foco','detras','cifras','orbita']

async function preparar(browser,dir,p,W,H,total,clip) {
  const page=await browser.newPage()
  const fuente=archivo=>fs.readFileSync(path.join(raiz,'node_modules',archivo)).toString('base64')
  const html=leer('base.html').replaceAll('@W@',W).replaceAll('@H@',H).replaceAll('@D@',total)
    .replace('@ANY@',fuente('@fontsource-variable/anybody/files/anybody-latin-wght-normal.woff2'))
    .replace('@INTER@',fuente('@fontsource/inter/files/inter-latin-700-normal.woff2'))
    .replace('@FX@',()=>leer(dir+'/composicion.js'))
    .replace('@PARAMS@',()=>JSON.stringify(p).replaceAll('<','\\u003c'))
  await page.setContent(html)
  await page.addScriptTag({path:path.join(raiz,'node_modules/gsap/dist/gsap.min.js')})
  await page.evaluate(d=>{
    window.__timelines={main:gsap.timeline({paused:true}).to(clock,{t:d,duration:d,ease:'none'})}
  },total)
  await page.addScriptTag({path:path.join(raiz,'node_modules/hyperframes/dist/hyperframe.runtime.iife.js')})
  await page.waitForFunction(()=>window.__playerReady)
  const fotos=[]
  if(p.fotos) for(let j=0;j<6;j++){
    const t=Math.min(total-1/p.fps,p.entrada+j*p.duracion/6)
    fotos.push(ff('-ss',String(Math.max(0,t)),'-i',clip,'-frames:v','1','-vf','scale=320:-2',
      '-f','image2pipe','-c:v','mjpeg','pipe:1').toString('base64'))
  }
  await page.evaluate(async fotos=>{
    await Promise.all([document.fonts.load('900 80px Any'),document.fonts.load('700 50px Inter')])
    for(const jpg of fotos){
      const im=new Image()
      im.src='data:image/jpeg;base64,'+jpg
      await im.decode()
      photos.push(im)
    }
  },fotos)
  return page
}

export async function render(nombre,entrada,params={}) {
  const key=Object.keys(alias).find(k=>nombre===k || alias[k]===nombre)
  if(!key || !entrada) throw Error('Uso: node efectos.mjs <efecto> <vídeo> [ajustes.json]')
  const dir='efectos/'+(key==='seguir'?key:alias[key])
  const clip=path.resolve(entrada), {name,dir:carpeta}=path.parse(clip)
  const video=pistas(clip).find(s=>s.codec_type==='video')
  if(!video) throw Error('No encuentro vídeo en el archivo.')
  const tasa=video.avg_frame_rate==='0/0'?video.r_frame_rate:video.avg_frame_rate
  const [num,den]=tasa.split('/').map(Number), fps=num/den
  const total=Number(video.duration)||Number(video.nb_frames)/fps
  if(!Number.isFinite(total*fps) || total<=0 || fps<=0) throw Error('No puedo determinar la duración o los fps.')
  const giro=video.side_data_list?.find(s=>s.rotation)?.rotation || video.tags?.rotate || 0
  const [W,H]=Math.abs(giro)%180===90?[video.height,video.width]:[video.width,video.height]
  const plantilla=JSON.parse(leer(dir+'/params.json'))
  const p={...plantilla,...params,fps,fotos:plantilla.fotos}
  p.entrada=params.entrada??Math.min(plantilla.entrada,total*.42)
  p.duracion=params.duracion??(total-p.entrada)
  if(!Number.isFinite(p.entrada)||p.entrada<0||p.entrada>=total||
     !Number.isFinite(p.duracion)||p.duracion<=0||p.entrada+p.duracion>total+1e-5)
    throw Error('Elige un inicio y una duración dentro del vídeo, en segundos.')
  if(!/^#[\da-f]{6}$/i.test(p.color)) throw Error('Usa un color #RRGGBB.')
  for(const [k,v] of Object.entries(plantilla)){
    if(Array.isArray(v)&&(!Array.isArray(p[k])||p[k].length!==v.length))
      throw Error('Se necesitan '+v.length+' valores en '+k+'.')
  }
  const base=path.join(carpeta,name+'-'+key)
  let destino=base+'.mp4'
  for(let n=2;fs.existsSync(destino);n++) destino=base+'-'+n+'.mp4'
  const inicio=Date.now(), recorta=conRecorte.includes(key)
  if(recorta) console.log('Voy a separar la silueta en '+Math.ceil(fps*p.duracion)+' fotogramas. Estimaré el tiempo al empezar.')
  const browser=await abrirChrome()
  let red
  try {
    const page=await preparar(browser,dir,p,W,H,total,clip)
    if(recorta) red=await recortador(p.motor)
    async function* imagenes(){
      let i=0, activos=0, desde
      for await(const jpg of fotogramas(clip)){
        const t=i/fps, activo=t>=p.entrada && t<p.entrada+p.duracion
        if(activo && !activos) desde=Date.now()
        const congelado=key==='congelar' && activo && activos>0
        const src=await page.evaluate((...args)=>cargar(...args),congelado?null:jpg,activo&&recorta)
        const alfa=src?await red.mascara(src):null
        yield await page.evaluate((...args)=>componer(...args),i,alfa)
        i++
        if(activo && ++activos===8 && recorta){
          const quedan=Math.round((Date.now()-desde)/8000*(total*fps-i))
          console.log('Quedan unos '+quedan+' s de render según los primeros fotogramas.')
        }
      }
      if(!i || Math.abs(i-total*fps)>1.1) throw Error('La cantidad de fotogramas no cuadra con la duración.')
    }
    await codificar(destino,tasa,imagenes(),clip)
  } finally {
    await red?.cerrar()
    await browser.close()
  }
  console.log(destino+' ('+((Date.now()-inicio)/1000).toFixed(1)+' s)')
  return destino
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [nombre,clip,json]=process.argv.slice(2)
  try { await render(nombre,clip,json?JSON.parse(leer(path.resolve(json))):{}) }
  catch(e) { console.error(e.message); process.exitCode=1 }
}
