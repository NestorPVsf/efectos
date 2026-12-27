// Vídeos como los que tiene la gente, generados aquí mismo, y los errores que puede ver.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync,spawn,spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {alias,preparar,publicar,render} from '../efectos.mjs'
import {clip} from './clip.mjs'
import {abrirChrome,codificar,ff,fotogramas,leer,pistas,PLAZOS,raiz,sondear} from '../motor.mjs'
// La marca de quien ejecuta las pruebas no cuenta.
process.env.EFECTOS_MARCA=path.join(import.meta.dirname,'salidas','sin-marca')

const salida=path.join(import.meta.dirname,'salidas')
fs.mkdirSync(salida,{recursive:true})
// Espacios, tildes y emoji en la carpeta y en los nombres.
const carpeta=path.join(fs.mkdtempSync(path.join(salida,'entradas-')),'mis vídeos 🎬 de año')
fs.mkdirSync(carpeta)
const en=nombre=>path.join(carpeta,nombre)

const crear=(nombre,...args)=>{ ff(...args,en(nombre)); return en(nombre) }
const lavfi=filtro=>['-f','lavfi','-i',filtro]
const imagen=(w,h,fps,s)=>lavfi('testsrc2=size='+w+'x'+h+':rate='+fps+':duration='+s)
const tono=s=>lavfi('sine=frequency=330:sample_rate=48000:duration='+s)
const h264=['-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p']
const hevc=['-c:v','libx265','-preset','ultrafast','-tag:v','hvc1','-x265-params','log-level=error']
const video=f=>pistas(f).find(s=>s.codec_type==='video')
const sonidos=f=>pistas(f).filter(s=>s.codec_type==='audio')
const huella=f=>ff('-i',f,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','pipe:1').toString()
const gris=(f,t)=>ff('-ss',String(t),'-i',f,'-map','0:v:0','-frames:v','1','-pix_fmt','gray','-f','rawvideo','pipe:1')
const media=b=>b.reduce((a,x)=>a+x,0)/b.length
const distancia=(a,b)=>{ assert.equal(a.length,b.length); return a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length }

// Segundo en que aparece el primer fotograma claro y el primer sonido fuerte.
function cuando(f,pixeles,fps) {
  // Contando desde el segundo 0 del archivo: sin esto, un sonido que empieza tarde parece puntual.
  const imagen=ff('-i',f,'-map','0:v:0','-vf','fps='+fps+':start_time=0','-pix_fmt','gray','-f','rawvideo','pipe:1')
  const sonido=ff('-i',f,'-map','0:a:0','-af','aresample=async=1:first_pts=0','-ac','1','-ar','8000','-f','s16le','pipe:1')
  let i=0,j=0
  while(i*pixeles<imagen.length && media(imagen.subarray(i*pixeles,(i+1)*pixeles))<200) i++
  while(2*j<sonido.length && Math.abs(sonido.readInt16LE(2*j))<8000) j++
  return {destello:i/fps,pitido:j/8000}
}

// Todo MP4 entregado: se decodifica entero sin errores y tiene las medidas, fotogramas y sonido esperados.
function revisar(mp4,{ancho,alto,segundos,fps,audio='aac'}) {
  ff('-xerror','-i',mp4,'-f','null','-')
  const v=video(mp4)
  assert.equal(v.codec_name,'h264'); assert.equal(v.pix_fmt,'yuv420p')
  assert.deepEqual([v.width,v.height],[ancho,alto])
  if(fps) assert.equal(v.avg_frame_rate,fps+'/1')
  assert(Math.abs(Number(v.duration)-segundos)<.15,'Duración '+v.duration+' en vez de '+segundos)
  const a=sonidos(mp4)
  assert.deepEqual(a.map(s=>s.codec_name),audio?[audio]:[])
  if(audio) assert(Math.abs(Number(a[0].duration)-Number(v.duration))<.25,'Sonido desfasado')
}
const breve={entrada:.5,duracion:.5}
const casos={}

casos['iPhone HEVC 8 bits (.mov con pista de datos)']=async()=>{
  const f=crear('iphone.mov',...imagen(180,320,30,2),...tono(2),...hevc,'-c:a','aac','-timecode','00:00:00:00')
  assert(pistas(f).some(s=>s.codec_type==='data'),'La prueba no lleva pista de datos')
  const r=await render('lista',f,breve)
  revisar(r,{ancho:180,alto:320,segundos:2,fps:30})
  assert.equal(huella(r),huella(f),'Cambió el audio')
  // Fuera del tramo se ve el original; dentro, el efecto.
  assert(distancia(gris(f,1.5),gris(r,1.5))<4)
  assert(distancia(gris(f,.9),gris(r,.9))>8)
}

// iPhone HDR: parches con valores conocidos en BT.2020 de 10 bits. Sin tono a SDR saldrían lavados.
for(const [nombre,transferencia,blanco] of [['iPhone HDR HLG','arib-std-b67',.75],['HDR10 PQ','smpte2084',.5806]]){
  casos[nombre+' de 10 bits a SDR']=async()=>{
    const W=256,H=128,parches=[[blanco,blanco,blanco],[.38,.38,.38],[0,0,0],[blanco,0,0]]
    const yuv=Buffer.alloc(W*H*3)
    parches.forEach(([r,g,b],n)=>{
      const y=.2627*r+.678*g+.0593*b
      const valores=[64+876*y,512+896*(b-y)/1.8814,512+896*(r-y)/1.4746].map(Math.round)
      for(let j=0;j<H;j++)for(let i=0;i<64;i++)yuv.writeUInt16LE(valores[0],2*(j*W+n*64+i))
      for(const plano of [0,1])for(let j=0;j<H/2;j++)for(let i=0;i<32;i++)
        yuv.writeUInt16LE(valores[1+plano],2*(W*H+plano*W*H/4+j*W/2+n*32+i))
    })
    const crudo=en('parches.yuv')
    fs.writeFileSync(crudo,Buffer.concat(Array(20).fill(yuv)))
    const f=crear('hdr '+transferencia+'.mov','-f','rawvideo','-pix_fmt','yuv420p10le','-s',W+'x'+H,'-r','10','-i',crudo,
      '-c:v','libx265','-tag:v','hvc1','-x265-params',
      'log-level=error:lossless=1:colorprim=bt2020:transfer='+transferencia+':colormatrix=bt2020nc')
    assert.equal(video(f).color_transfer,transferencia,'La prueba no es HDR')
    assert.equal(video(f).pix_fmt,'yuv420p10le')
    const r=await render('lista',f,{entrada:1,duracion:.5})
    revisar(r,{ancho:W,alto:H,segundos:2,fps:10,audio:null})
    assert.equal(video(r).color_transfer,'bt709')
    for(const t of [.2,1.2]){ // Directo al codificador y pasando por Chrome.
      const rgb=ff('-ss',String(t),'-i',r,'-frames:v','1','-vf','scale=in_color_matrix=bt709,format=rgb24','-f','rawvideo','pipe:1')
      const [claro,medio,negro,rojo]=[0,1,2,3].map(n=>[...rgb.subarray(3*(8*W+n*64+32),3*(8*W+n*64+32)+3)])
      const ver=JSON.stringify({claro,medio,negro,rojo})
      assert(claro.every(x=>x>228&&x<=252),'El blanco sale apagado o quemado '+ver)
      assert(medio.every(x=>x>90&&x<130),'Los medios tonos salen lavados '+ver)
      assert(negro.every(x=>x<12),'El negro sale gris '+ver)
      assert(rojo[0]>235&&rojo[1]<30&&rojo[2]<30,'El color sale lavado '+ver)
    }
  }
}

// La rotación del móvil es una matriz en la cabecera de la pista; se escribe a mano para no depender de la versión.
for(const [grados,[a,b,c,d],zona] of [[90,[0,1,-1,0],[80,16]],[180,[-1,0,0,-1],[136,80]],[270,[0,-1,1,0],[16,144]]]){
  casos['vertical con rotación de '+grados+' grados']=async()=>{
    const f=crear('girado '+grados+'.mp4',...lavfi('color=black:size=160x96:rate=10:duration=2'),
      '-vf','drawbox=x=0:y=0:w=48:h=32:color=white:t=fill',...h264)
    const datos=fs.readFileSync(f), matriz=datos.indexOf('tkhd')+44
    ;[a,b,0,c,d,0,a+c<0?(grados===180?160:96):0,b+d<0?(grados===180?96:160):0].forEach((v,i)=>datos.writeInt32BE(v*65536,matriz+4*i))
    fs.writeFileSync(f,datos)
    assert(video(f).side_data_list?.some(s=>s.rotation),'La prueba no lleva rotación')
    const [ancho,alto]=grados===180?[160,96]:[96,160]
    const r=await render('lista',f,{entrada:1,duracion:.2})
    revisar(r,{ancho,alto,segundos:2,fps:10,audio:null})
    const cuadro=gris(r,.3), en_=([x,y])=>cuadro[y*ancho+x]
    assert(en_(zona)>200,'La imagen no está girada como la muestra el móvil')
    assert(en_([ancho-1-zona[0],alto-1-zona[1]])<50)
  }
}

casos['ritmo variable sin desfase de audio']=async()=>{
  // Destello y pitido a la vez en el segundo 2; el tramo central solo tiene un fotograma de cada tres.
  const f=crear('variable.mp4',...lavfi('color=black:size=96x96:rate=30:duration=4'),
    ...lavfi("aevalsrc='if(between(t,2,2.2),sin(2*PI*880*t),0)':s=48000:d=4"),
    '-vf',"drawbox=x=0:y=0:w=96:h=96:color=white:t=fill:enable='between(t,1.99,2.19)',select='lt(t,1)+gt(t,3)+not(mod(n,3))'",
    '-vsync','vfr',...h264,'-c:a','aac')
  assert.notEqual(video(f).avg_frame_rate,video(f).r_frame_rate,'La prueba no tiene ritmo variable')
  const r=await render('lista',f,{entrada:3,duracion:.5})
  revisar(r,{ancho:96,alto:96,segundos:4,fps:30})
  const {destello,pitido}=cuando(r,96*96,30)
  assert(Math.abs(destello-2)<.07,'El destello está en el segundo '+destello)
  assert(Math.abs(pitido-destello)<.07,'Imagen y sonido desfasados: '+destello+' y '+pitido)
}

casos['WebM con la imagen retrasada respecto al sonido']=async()=>{
  // La imagen empieza en el segundo 2 y la etiqueta DURATION dice 4: es el final, no lo que dura.
  const f=crear('retrasada.webm','-itsoffset','2',...lavfi('color=white:size=96x96:rate=25:duration=2'),
    ...lavfi("aevalsrc='if(between(t,3,3.2),sin(2*PI*880*t),0)':s=48000:d=4"),'-c:v','libvpx','-deadline','realtime','-c:a','libopus')
  assert(Number(video(f).start_time)>1.9,'La imagen no va retrasada')
  const r=await render('lista',f,{entrada:3.5,duracion:.3})
  revisar(r,{ancho:96,alto:96,segundos:4,fps:25})
  assert.equal(Number(video(r).nb_frames),100)
  assert(Math.abs(cuando(r,96*96,25).pitido-3)<.07,'El sonido se movió')
}

for(const [nombre,archivo,codecs] of [
  ['cámara con audio PCM (.mov)','camara.mov',[...h264,'-c:a','pcm_s16le']],
  ['Android con audio MP3 en .mp4','android.mp4',[...h264,'-c:a','libmp3lame']],
  ['WebM con VP9 y Opus','pantalla.webm',['-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','8','-c:a','libopus']],
  ['Android HEVC con AAC, horizontal','android hevc.mp4',[...hevc,'-c:a','aac']]
]) casos[nombre]=async()=>{
  const f=crear(archivo,...imagen(320,180,25,2),...tono(2),...codecs)
  const r=await render('lista',f,breve)
  revisar(r,{ancho:320,alto:180,segundos:2,fps:25})
  assert(distancia(gris(f,1.5),gris(r,1.5))<6)
}

casos['WebM grabado en el navegador, sin duración escrita']=async()=>{
  fs.writeFileSync(en('grabacion.webm'),ff(...imagen(160,120,25,2),'-c:v','libvpx','-deadline','realtime','-f','webm','pipe:1'))
  assert(!video(en('grabacion.webm')).duration && !video(en('grabacion.webm')).tags?.DURATION)
  revisar(await render('lista',en('grabacion.webm'),breve),{ancho:160,alto:120,segundos:2,audio:null})
}

casos['iPhone con audio espacial que no se puede copiar']=async()=>{
  const f=crear('espacial.mov',...imagen(180,320,30,2),...tono(2),...tono(2),'-map','0','-map','1','-map','2',
    ...h264,'-c:a:0','aac','-c:a:1','pcm_s16le','-timecode','00:00:00:00')
  const datos=fs.readFileSync(f)
  datos.write('apac',datos.indexOf('sowt'))
  fs.writeFileSync(f,datos)
  assert.equal(sonidos(f).length,2)
  assert(!sonidos(f)[1].codec_name||sonidos(f)[1].codec_name==='unknown','La segunda pista se puede leer')
  const r=await render('lista',f,breve)
  revisar(r,{ancho:180,alto:320,segundos:2,fps:30})
  assert.equal(huella(r),huella(f))
}

casos['captura de pantalla con medidas impares']=async()=>{
  const f=crear('captura de pantalla.mov',...imagen(360,642,30,1),'-vf','scale=361:643',
    '-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv444p')
  assert.deepEqual([video(f).width,video(f).height],[361,643])
  revisar(await render('lista',f,{entrada:.2,duracion:.4}),{ancho:362,alto:644,segundos:1,fps:30,audio:null})
}

casos['1 minuto']=async()=>{
  const f=crear('un minuto.mp4',...imagen(90,160,10,60),...tono(60),...h264,'-c:a','aac')
  const r=await render('lista',f,{entrada:30,duracion:2})
  revisar(r,{ancho:90,alto:160,segundos:60,fps:10})
  assert.equal(Number(video(r).nb_frames),600)
  assert(distancia(gris(f,50),gris(r,50))<6)
}

casos['5 minutos: foco sin duración se queda en un minuto']=async()=>{
  const f=crear('cinco minutos.mp4',...imagen(90,160,10,300),...tono(300),...h264,'-c:a','aac')
  const r=await render('foco',f,{motor:'cpu'})
  revisar(r,{ancho:90,alto:160,segundos:300,fps:10})
  assert.equal(Number(video(r).nb_frames),3000)
  assert(media(gris(f,30))-media(gris(r,30))>30,'El efecto no está en el primer minuto')
  assert(distancia(gris(f,120),gris(r,120))<6,'El efecto sigue pasado el minuto')
}

// Errores: una sola frase que dice qué hacer, sin trazas, y nada a medias en la carpeta.
const orden=(...args)=>spawnSync(process.execPath,[path.join(raiz,'efectos.mjs'),...args],{encoding:'utf8',timeout:60000})
function falla(dice,...args) {
  const antes=fs.readdirSync(carpeta)
  const r=orden(...args), lineas=r.stderr.trim().split('\n')
  assert.equal(r.status,1,r.stdout+r.stderr)
  assert.equal(lineas.length,1,r.stderr)
  assert.match(lineas[0],dice)
  assert.doesNotMatch(r.stdout+r.stderr,/Error:|^\s+at |ffmpeg|moov/mi)
  assert.deepEqual(fs.readdirSync(carpeta),antes,'Quedó un archivo a medias')
  assert.deepEqual(provisionales(),[])
}
casos['ajustes de color que no son números']=async()=>{
  const bueno=crear('color.mp4',...imagen(96,96,10,1),...h264)
  for(const [efecto,clave,valor] of [['barrido','brillo','1.2'],['barrido','contraste',null],['barrido','saturacion','x'],
    ['foco','oscuridad','0.5'],['grafico','valores',[1,'2',3,4]],['barrido','brillo',0],['barrido','contraste',-1],
    ['barrido','saturacion',9],['foco','oscuridad',1.5]]){
    fs.writeFileSync(en('color.json'),JSON.stringify({[clave]:valor}))
    falla(new RegExp('«'+clave+'»'),efecto,bueno,en('color.json'))
  }
  await render('barrido',bueno,{...breve,brillo:2,contraste:.5,saturacion:0}) // Los extremos valen.
}

casos['destino ocupado a última hora, sin enlaces duros: nunca se pisa']=async()=>{
  const base=en('exfat'), entero=en('provisional.bin')
  fs.writeFileSync(entero,'entero'); fs.writeFileSync(base+'.mp4','de antes')
  const {linkSync,copyFileSync,renameSync}=fs
  // Alguien ocupa el nombre justo antes de la última operación.
  let pendiente=true
  const colarse=destino=>{ if(pendiente && destino.endsWith('-2.mp4')){ pendiente=false; fs.writeFileSync(destino,'ajeno') } }
  fs.linkSync=()=>{ throw Object.assign(Error('sin enlaces'),{code:'EPERM'}) }
  fs.copyFileSync=(a,b,...resto)=>{ colarse(b); return copyFileSync(a,b,...resto) }
  fs.renameSync=(a,b)=>{ colarse(b); return renameSync(a,b) }
  try { assert.equal(publicar(entero,base),base+'-3.mp4') }
  finally { Object.assign(fs,{linkSync,copyFileSync,renameSync}) }
  assert.equal(fs.readFileSync(base+'.mp4','utf8'),'de antes')
  assert.equal(fs.readFileSync(base+'-2.mp4','utf8'),'ajeno','Pisó un archivo que apareció a última hora')
  assert.equal(fs.readFileSync(base+'-3.mp4','utf8'),'entero')
}

casos['nombre muy largo, y una carpeta ajena que se llama como las provisionales de antes']=async()=>{
  // En Windows lo que está limitado es la ruta entera.
  const f=crear('n'.repeat(process.platform==='win32'?80:225)+'.mp4',...imagen(96,96,10,1),...h264)
  const equipo=createHash('sha256').update(os.hostname()).digest('hex').slice(0,8)
  const ajena=en('sin-terminar-'+equipo+'-999999999-abcdef')
  fs.mkdirSync(ajena); fs.writeFileSync(path.join(ajena,'notas.txt'),'mías')
  await render('lista',f,breve)
  assert.equal(fs.readFileSync(path.join(ajena,'notas.txt'),'utf8'),'mías','Borró una carpeta por cómo se llama')
  fs.unlinkSync(path.join(ajena,'notas.txt')); fs.rmdirSync(ajena)
}

casos['una lista disfrazada de vídeo no hace leer otros archivos']=async()=>{
  crear('ajeno.mp4',...imagen(96,96,10,1),...h264)
  fs.writeFileSync(en('lista.mp4'),'ffconcat version 1.0\nfile ajeno.mp4\n')
  crear('trozo.mkv',...imagen(96,96,10,1),...h264)
  fs.writeFileSync(en('emision.mp4'),'#EXTM3U\n#EXT-X-TARGETDURATION:1\n#EXTINF:1,\ntrozo.mkv\n#EXT-X-ENDLIST\n')
  // Se rechaza al abrirlo, antes de leer nada de lo que la lista nombra.
  for(const n of ['lista.mp4','emision.mp4']){
    assert.throws(()=>sondear(en(n)),/No puedo abrir/)
    falla(/No puedo abrir/,'lista',en(n))
  }
}

casos['dos órdenes a la vez no se pisan']=async()=>{
  const f=crear('doble.mp4',...imagen(96,96,10,2),...h264)
  fs.writeFileSync(en('doble-lista.mp4'),'de antes')
  const hechos=await Promise.all([render('lista',f,breve),render('lista',f,breve)])
  assert.deepEqual(hechos.map(r=>path.basename(r)).sort(),['doble-lista-2.mp4','doble-lista-3.mp4'])
  assert.equal(fs.readFileSync(en('doble-lista.mp4'),'utf8'),'de antes','Se pisó un archivo que ya estaba')
  for(const r of hechos) revisar(r,{ancho:96,alto:96,segundos:2,fps:10,audio:null})
}

const efectos=(...args)=>{
  const r=spawnSync(process.execPath,[path.join(raiz,'efectos.mjs'),...args],{encoding:'utf8',timeout:120000})
  assert.equal(r.status,0,r.stdout+r.stderr)
  return r.stdout
}
const probarOrden=(...args)=>spawnSync(process.execPath,[path.join(raiz,'efectos.mjs'),...args],{encoding:'utf8',timeout:120000})
const encargo=dicho=>/Encargo: ([0-9a-f]{16})/.exec(dicho)?.[1]
const contenido=dir=>fs.readdirSync(dir,{recursive:true}).map(n=>n.replaceAll('\\','/')).sort()
// Una carpeta propia con un vídeo dentro y sus ajustes breves fuera de ella.
function sitio(nombre) {
  const dir=path.join(carpeta,nombre), f=path.join(dir,'toma.mp4'), json=en(nombre+'.json')
  fs.mkdirSync(dir)
  ff(...imagen(96,96,10,2),...h264,f)
  fs.writeFileSync(json,JSON.stringify(breve))
  return {dir,f,json,rev:path.join(dir,'.efectos-revision'),original:fs.readFileSync(f)}
}
// Enlace a un archivo; en Windows sin permiso para crearlos, enlace duro, que se escribe a través igual.
function enlazar(destino,enlace) {
  try { fs.symlinkSync(destino,enlace,'file') }
  catch(e) { if(e.code!=='EPERM') throw e; fs.linkSync(destino,enlace) }
}

casos['cada encargo en su carpeta junto al vídeo, y entregar no deja nada']=async()=>{
  const {dir,f,rev}=sitio('una tarea')
  const temporales=()=>fs.readdirSync(os.tmpdir()).filter(n=>n.startsWith('efectos-revision-')||n.startsWith('efectos-hoja-'))
  const antes=temporales()
  const mirado=efectos('revisar',f), id=encargo(mirado)
  assert(id,mirado)
  const ajustes=path.join(rev,id,'ajustes.json')
  fs.writeFileSync(ajustes,JSON.stringify(breve))
  const montado=efectos('lista',f,ajustes)
  assert.equal(encargo(montado),id,'Los ajustes no llevaron la copia a su encargo')
  const otra=efectos('lista',f,id)
  for(const dicho of [mirado,montado,otra]){
    const imagen=/^Revisión \(.*?\): (.*?)\r?$/m.exec(dicho)[1]
    assert.equal(path.dirname(imagen),path.join(rev,id))
    assert(fs.statSync(imagen).size>0)
  }
  assert.deepEqual(temporales(),antes,'Quedó algo en el temporal del sistema')
  assert(!fs.existsSync(path.join(dir,'toma-lista.mp4')),'Entregó sin que se pidiera')
  // Con el nombre de una copia se entrega esa; sin él, la última.
  const primera=fs.readFileSync(path.join(rev,id,'copia.mp4'))
  efectos('entregar',id,'copia.mp4')
  assert.deepEqual(contenido(dir),['toma-lista.mp4','toma.mp4'])
  assert.deepEqual(fs.readFileSync(path.join(dir,'toma-lista.mp4')),primera)
}

casos['una carpeta que es un enlace: ni se escribe ni se borra a través']=async()=>{
  const {f,json,rev,dir}=sitio('enlace carpeta'), ajena=en('ajena de verdad')
  fs.mkdirSync(ajena); fs.writeFileSync(path.join(ajena,'notas.txt'),'mías')
  fs.symlinkSync(ajena,rev,'junction')
  for(const args of [['revisar',f],['lista',f,json]]){
    const r=probarOrden(...args)
    assert.deepEqual(contenido(ajena),['notas.txt'],'Escribió o borró a través del enlace')
    assert.equal(r.status,1,r.stdout)
    assert.match(r.stderr,/es un enlace/)
  }
  // La carpeta del encargo cambiada por un enlace después de creada.
  fs.unlinkSync(rev)
  const id=encargo(efectos('revisar',f))
  efectos('lista',f,id)
  fs.renameSync(path.join(rev,id),en('apartada'))
  fs.symlinkSync(ajena,path.join(rev,id),'junction')
  fs.writeFileSync(path.join(ajena,'copia.mp4'),'ajena'); fs.writeFileSync(path.join(ajena,'revision.jpg'),'ajena')
  for(const args of [['lista',f,id],['entregar',id],['limpiar',id]]){
    const r=probarOrden(...args)
    assert.equal(r.status,1,args[0]+': '+r.stdout)
  }
  assert.deepEqual(contenido(ajena),['copia.mp4','notas.txt','revision.jpg'])
  assert.deepEqual(contenido(dir).filter(n=>n.startsWith('toma')),['toma.mp4'])
}

casos['un archivo que es un enlace al original no se escribe a través']=async()=>{
  const {f,json,rev,dir,original}=sitio('enlace archivo')
  // El apunte que guardaba la versión anterior, plantado como enlace.
  fs.mkdirSync(rev); enlazar(f,path.join(rev,'toma-lista.mp4.copia'))
  efectos('lista',f,json)
  assert.deepEqual(fs.readFileSync(f),original,'Sobrescribió el original')
  // Los nombres que usa un encargo, ocupados con enlaces al original antes de montar.
  const id=encargo(efectos('revisar',f))
  for(const n of ['copia.mp4','revision-2.jpg']) enlazar(f,path.join(rev,id,n))
  efectos('lista',f,id)
  assert.deepEqual(fs.readFileSync(f),original,'Sobrescribió el original')
  efectos('entregar',id)
  assert.deepEqual(fs.readFileSync(f),original)
  // Lo que no creó el encargo sigue allí; lo que creó, no.
  assert.deepEqual(contenido(path.join(rev,id)),['copia.mp4','revision-2.jpg'])
  assert(fs.existsSync(path.join(rev,'toma-lista.mp4.copia')))
  assert(!fs.readFileSync(path.join(dir,'toma-lista.mp4')).equals(original))
}

casos['limpiar deja lo que no es del encargo']=async()=>{
  const {f,rev}=sitio('con notas')
  const id=encargo(efectos('revisar',f))
  // «id??…»: el mismo caso vale contra la versión anterior, que no imprimía encargo.
  const dentro=path.join(rev,id??'','notas.txt')
  fs.mkdirSync(rev,{recursive:true})
  for(const n of [path.join(rev,'notas.txt'),dentro]) fs.writeFileSync(n,'mías')
  const dicho=efectos('limpiar',id??f)
  for(const n of [path.join(rev,'notas.txt'),dentro]) assert(fs.existsSync(n),'Borró '+n)
  assert.match(dicho,/AVISO: dejo .*notas\.txt/)
  assert.deepEqual(contenido(path.join(rev,id)),['notas.txt'])
}

casos['un vídeo de entrada que es un enlace: lo enlazado no se toca']=async()=>{
  const {dir,rev,json,original}=sitio('entrada enlazada')
  const real=path.join(rev,'original.mp4'), enlace=path.join(dir,'enlace.mp4')
  fs.mkdirSync(rev); fs.renameSync(path.join(dir,'toma.mp4'),real)
  enlazar(real,enlace)
  const dicho=efectos('lista',enlace,json), id=encargo(dicho)
  efectos(...id?['entregar',id]:['limpiar',enlace])
  assert(fs.existsSync(real),'Borró el vídeo enlazado')
  assert.deepEqual(fs.readFileSync(real),original)
  assert.deepEqual(contenido(dir),['.efectos-revision','.efectos-revision/original.mp4','enlace-lista.mp4','enlace.mp4'])
}

casos['dos encargos a la vez no comparten nada']=async()=>{
  const {f,rev,dir}=sitio('dos encargos')
  const [a,b]=[efectos('revisar',f),efectos('revisar',f)]
  const [ia,ib]=[encargo(a),encargo(b)]
  const hojaB=/^Revisión \(.*?\): (.*?)\r?$/m.exec(b)[1]
  efectos('limpiar',ia??f)
  assert(fs.existsSync(hojaB),'Limpiar un encargo borró lo del otro')
  assert.notEqual(ia,ib)
  efectos('lista',f,ib)
  efectos('entregar',ib)
  assert.deepEqual(contenido(dir),['toma-lista.mp4','toma.mp4'])
}

const espera=ms=>new Promise(ok=>setTimeout(ok,ms))
const provisionales=()=>fs.readdirSync(carpeta).filter(n=>n.includes('sin-terminar'))
casos['cerrar de golpe a mitad: nada junto al vídeo y limpiar recoge lo del encargo']=async()=>{
  const {dir,f,rev}=sitio('golpe')
  ff(...imagen(96,96,10,30),...h264,f)
  const id=encargo(efectos('revisar',f))
  const hijo=spawn(process.execPath,[path.join(raiz,'efectos.mjs'),'lista',f,...id?[id]:[]],{stdio:'ignore'})
  const fin=new Promise(ok=>hijo.on('close',ok))
  const guardando=()=>contenido(dir).some(n=>n.endsWith('/video.mp4'))
  for(let n=0;n<1200 && !guardando();n++) await espera(50)
  assert(guardando(),'No llegó a guardar nada')
  hijo.kill('SIGKILL') // En Windows es terminar el proceso desde fuera.
  await fin
  await espera(3000) // El FFmpeg huérfano ve cerrada su entrada y sale.
  assert.deepEqual(fs.readdirSync(dir).sort(),['.efectos-revision','toma.mp4'],'Quedó algo suelto junto al vídeo')
  efectos('limpiar',id)
  assert.deepEqual(fs.readdirSync(dir),['toma.mp4'])
  // Sin encargo previo: la siguiente orden recoge, por su registro, lo que dejó la cortada.
  const otro=spawn(process.execPath,[path.join(raiz,'efectos.mjs'),'lista',f],{stdio:'ignore'})
  const acaba=new Promise(ok=>otro.on('close',ok))
  for(let n=0;n<1200 && !guardando();n++) await espera(50)
  assert(guardando(),'No llegó a guardar nada')
  const cortado=fs.readdirSync(path.join(dir,'.efectos-revision'))
  otro.kill('SIGKILL'); await acaba; await espera(3000)
  const nuevo=encargo(efectos('revisar',f))
  assert.deepEqual(fs.readdirSync(path.join(dir,'.efectos-revision')),[nuevo],'No recogió el encargo cortado '+cortado)
  efectos('limpiar',nuevo)
  assert.deepEqual(fs.readdirSync(dir),['toma.mp4'])
}

casos['cortar la orden mientras se guarda no deja nada']=async()=>{
  // El mismo camino que Ctrl+C: salir del proceso con FFmpeg todavía escribiendo.
  const temporal=fs.mkdtempSync(en('corte.sin-terminar-'))
  const guion=`const {codificar,ff}=await import(process.argv[1])
    const jpg=ff('-f','lavfi','-i','testsrc2=size=640x360','-frames:v','1','-f','image2pipe','-c:v','mjpeg','pipe:1')
    async function* cuadros(){ for(let i=0;i<60;i++) yield jpg
      await new Promise(ok=>setTimeout(ok,2000)); process.exit(130) }
    await codificar(process.argv[2]+'/video.mp4','30',cuadros(),undefined,process.argv[2])`
  const r=spawnSync(process.execPath,['--input-type=module','-e',guion,pathToFileURL(path.join(raiz,'motor.mjs')).href,temporal],
    {encoding:'utf8',timeout:60000})
  assert.equal(r.status,130,r.stderr)
  assert(!fs.existsSync(temporal),'Quedó la carpeta provisional')
}

casos['si Chrome no arranca no se le quita el aislamiento']=async()=>{
  const browser=await abrirChrome()
  try { assert(!browser.process().spawnargs.includes('--no-sandbox')) } finally { await browser.close() }
  if(process.platform==='win32') return
  // Un Chrome que solo arranca sin aislamiento: la orden tiene que fallar, no reintentar así.
  const falso=en('chrome.sh')
  fs.writeFileSync(falso,'#!/bin/sh\ncase "$*" in *--no-sandbox*) exec "'+leer('.local/chrome.txt')+'" "$@";; esac\nexit 1\n',{mode:0o755})
  await assert.rejects(async()=>{ await (await abrirChrome(falso)).close() })
}

// Plazo corto solo durante la prueba.
async function conPlazo(ms,fn) {
  const antes=PLAZOS.ms
  PLAZOS.ms=ms
  try { await fn() } finally { PLAZOS.ms=antes }
}
// Envía una señal al FFmpeg hijo de esta prueba (Mac y Linux).
const senal=s=>execFileSync('pkill',['-'+s,'-P',String(process.pid),'ffmpeg'])
const cuadroJpg=()=>ff(...lavfi('testsrc2=size=640x360'),'-frames:v','1','-f','image2pipe','-c:v','mjpeg','pipe:1')

casos['un render lento que avanza no se corta']=async()=>{
  const f=crear('lento.mp4',...imagen(96,96,10,1),...h264)
  await conPlazo(2000,async()=>{
    let n=0
    for await(const jpg of fotogramas(f)) if(n++===2) await espera(3000)
    assert.equal(n,10)
    const jpg=cuadroJpg()
    async function* despacio(){ yield jpg; await espera(3000); yield jpg }
    await codificar(en('lento-copia.mp4'),'10',despacio())
  })
  assert.equal(Number(video(en('lento-copia.mp4')).nb_frames),2)
}

casos['FFmpeg parado o sin respuesta se corta']=async()=>{
  const f=crear('parado.mp4',...imagen(640,360,30,20),...h264), jpg=cuadroJpg()
  await conPlazo(3000,async()=>{
    assert.throws(()=>ff(...lavfi('testsrc2'),'-f','null','-'),{code:'ETIMEDOUT'})
    if(process.platform==='win32') return
    await assert.rejects(async()=>{
      let n=0
      for await(const trozo of fotogramas(f)) if(!n++) senal('STOP')
    },/parada/)
    async function* cuadros(){ yield jpg; await espera(500); senal('STOP') }
    await assert.rejects(codificar(en('parado-copia.mp4'),'30',cuadros()),/parado/)
  })
}

casos['FFmpeg muerto por una señal no es un éxito']=async()=>{
  if(process.platform==='win32') return // Windows no tiene señales: un proceso cerrado sale con código de error.
  const jpg=cuadroJpg()
  async function* cuadros(){ for(let i=0;i<5;i++) yield jpg; await espera(500); senal('KILL'); await espera(500) }
  await assert.rejects(codificar(en('muerto.mp4'),'30',cuadros()),/guardar/)
  const f=crear('lector.mp4',...imagen(640,360,30,20),...h264)
  await assert.rejects(async()=>{
    let n=0
    for await(const trozo of fotogramas(f)) if(!n++) { await espera(500); senal('KILL') }
  },/dañado/)
}

casos['instalar no borra a través de un .local enlazado']=async()=>{
  const copia=en('copia'), fuera=en('fuera')
  fs.mkdirSync(copia); fs.mkdirSync(path.join(fuera,'chrome-headless-shell'),{recursive:true})
  for(const n of ['instalar.mjs','borrar.mjs','package.json','package-lock.json']) fs.copyFileSync(path.join(raiz,n),path.join(copia,n))
  fs.symlinkSync(fuera,path.join(copia,'.local'),'junction')
  const r=spawnSync(process.execPath,[path.join(copia,'instalar.mjs')],{encoding:'utf8',timeout:60000})
  assert.equal(r.status,1,r.stdout+r.stderr)
  assert.match(r.stderr,/enlace/)
  assert(!fs.existsSync(path.join(fuera,'ultimo-error.txt')),'Se escribió fuera de la skill')
  assert(fs.existsSync(path.join(fuera,'chrome-headless-shell')),'Se borró fuera de la skill')
}

casos['recorrer un WebM grande tiene más margen y si no llega lo dice']=async()=>{
  if(process.platform==='win32') return // El sustituto de ffprobe es un guion de consola.
  const grabar=(nombre,filtro,...args)=>{
    fs.writeFileSync(en(nombre),ff(...lavfi(filtro),...args,'-c:v','libvpx','-deadline','realtime','-f','webm','pipe:1'))
    return en(nombre)
  }
  const grande=grabar('grande.webm','nullsrc=s=640x360:r=25:d=2','-vf','noise=alls=100:allf=t','-b:v','20M')
  const chico=grabar('chico.webm','testsrc2=s=160x120:r=25:d=1')
  assert(fs.statSync(grande).size>2e6,'La prueba no es grande')
  const ffprobe=createRequire(import.meta.url)('@ffprobe-installer/ffprobe'), real=ffprobe.path
  const lento=(nombre,orden)=>{
    fs.writeFileSync(en(nombre),'#!/bin/sh\ncase "$*" in *packet=*) '+orden+';; esac\nexec "'+real+'" "$@"\n',{mode:0o755})
    ffprobe.path=en(nombre)
  }
  try {
    await conPlazo(2000,async()=>{
      lento('lento.sh','sleep 3')
      assert.equal(sondear(grande).duracion.toFixed(0),'2')
      lento('parado.sh','exec sleep 30')
      assert.throws(()=>sondear(chico),/tarda demasiado/)
    })
  } finally { ffprobe.path=real }
}

casos['la segunda pasada del guardado tiene margen según el tamaño']=async()=>{
  if(process.platform==='win32') return
  const f=crear('ruido.mp4',...lavfi('nullsrc=s=640x360:r=30:d=2'),'-vf','noise=alls=100:allf=t',...h264)
  const jpgs=[]
  for await(const jpg of fotogramas(f)) jpgs.push(Buffer.from(jpg))
  const destino=en('ruido-copia.mp4')
  await conPlazo(2000,async()=>{
    let seguir
    async function* cuadros(){
      yield* jpgs
      await espera(1000)
      assert(fs.statSync(destino).size>2e6,'El archivo aún es pequeño')
      // FFmpeg quieto más que el plazo, como cuando reescribe un archivo grande sin mover la fecha.
      senal('STOP'); seguir=setTimeout(()=>senal('CONT'),4500)
    }
    try { await codificar(destino,'30',cuadros()) } finally { clearTimeout(seguir) }
  })
  assert.equal(Number(video(destino).nb_frames),60)
}

casos['errores en una frase']=async()=>{
  const bueno=crear('bueno.mp4',...imagen(96,96,10,2),...h264,'-movflags','+faststart')
  fs.writeFileSync(en('texto.mp4'),'esto no es un vídeo')
  fs.writeFileSync(en('cortado.mp4'),fs.readFileSync(bueno).subarray(0,fs.statSync(bueno).size*.6))
  crear('foto.jpg',...imagen(96,96,1,1),'-frames:v','1')
  crear('solo audio.m4a',...tono(1),'-c:a','aac')
  fs.writeFileSync(en('ajustes rotos.json'),'{no')
  falla(/No encuentro el vídeo/,'lista',en('no está.mp4'))
  falla(/expórtalo/,'lista',en('texto.mp4'))
  falla(/incompleto o dañado|expórtalo/,'lista',en('cortado.mp4'))
  falla(/imagen fija/,'lista',en('foto.jpg'))
  falla(/no tiene imagen/,'lista',en('solo audio.m4a'))
  falla(/ajustes/,'lista',bueno,en('ajustes rotos.json'))
  falla(/Elige uno de estos efectos/,'brillitos',bueno)
  falla(/Falta el vídeo/,'lista')
}

casos['torre: los rótulos no se cortan al caer']=async()=>{
  const browser=await abrirChrome()
  try {
    for(const [W,H] of [[360,640],[640,360]]){
      const p={...JSON.parse(leer('efectos/head-stack/params.json')),entrada:0,fps:10}
      const page=await preparar(browser,'efectos/head-stack',p,W,H,3)
      const pintados=await page.evaluate(async()=>{
        const gris=lienzo(W,H);gris.fillStyle='#777';gris.fillRect(0,0,W,H)
        source.src=gris.canvas.toDataURL();await source.decode()
        // Cabeza baja: así el vídeo no se desplaza y lo único pintado son los rótulos.
        const alfa=new Uint8Array(w*h)
        for(let y=Math.round(h*.5);y<h;y++) alfa.fill(255,y*w+Math.round(w*.3),y*w+Math.round(w*.7))
        componer(2,alfa.toBase64())
        const d=c.getImageData(0,0,W,Math.floor(H*.13)).data
        let n=0
        for(let i=3;i<d.length;i+=4) if(d[i]) n++
        return n
      })
      assert(pintados>W,'El rótulo que cae se corta al 13 % del alto ('+W+'x'+H+': '+pintados+' píxeles)')
      await page.close()
    }
  } finally { await browser.close() }
}

casos['textos vacíos y meta que no vale']=async()=>{
  const f=crear('textos.mp4',...imagen(96,96,10,1),...h264)
  for(const [efecto,clave,valor] of [['comentario','respuesta',null],['comentario','respuesta',''],['comentario','palabra','  '],
    ['detras','palabra',null],['cursor','nombre',null],['cursor','nombre',''],['congelar','titulo',null],['reloj','titulo',' '],
    ['contador','meta',0],['contador','meta',-3],['contador','meta',2.5],['contador','meta','36']]){
    fs.writeFileSync(en('textos.json'),JSON.stringify({[clave]:valor}))
    falla(new RegExp('En «'+clave+'» escribe'),efecto,f,en('textos.json'))
  }
}

casos['sin nadie en el vídeo se avisa']=async()=>{
  const vacio=crear('sin nadie.mp4',...imagen(180,320,10,1),...h264)
  const persona=await clip(carpeta,'vertical')
  fs.writeFileSync(en('corto.json'),JSON.stringify({entrada:.2,duracion:.3,motor:'cpu'}))
  // codigo reutiliza las máscaras guardadas y cursor no: son los dos caminos del recorte.
  for(const efecto of ['codigo','cursor']) for(const [f,avisa] of [[vacio,true],[persona,false],[vacio,true]]){
    const r=orden(efecto,f,en('corto.json'))
    assert.equal(r.status,0,r.stdout+r.stderr)
    assert.equal(r.stdout.includes('AVISO: no veo a ninguna persona'),avisa,efecto+' en '+path.basename(f)+': '+r.stdout)
  }
}

casos['la documentación dice lo mismo que el programa']=async()=>{
  const total=Object.keys(alias).length
  assert(leer('.github/workflows/pruebas.yml').includes('Los '+total+' efectos'),'El CI cuenta mal los efectos')
  for(const n of ['README.md','README.en.md','INFORME.md','SKILL.md']) assert(leer(n).includes(String(total)),n+' no dice '+total)
  const apartados=n=>leer(n).match(/^## /gm).length
  assert.equal(apartados('README.md'),apartados('README.en.md'),'A un README le falta un apartado')
  // «desplazamiento» solo en los nuevos de cursor a contador.
  // Las 21 plantillas nuevas son las que traen «duracion».
  const mueven=Object.keys(alias).filter(n=>n!=='seguir').filter(n=>{
    const p=JSON.parse(leer('efectos/'+alias[n]+'/params.json'))
    return 'duracion' in p && 'desplazamiento' in p
  })
  assert.deepEqual(mueven,['cursor','reloj','teclado','anillo','comentario','nota-de-voz','contador'])
  assert(leer('SKILL.md').includes('De los efectos nuevos, solo los de `cursor` a `contador`'))
}

// Un proceso que muere al coger turno deja el archivo vacío: el siguiente no puede esperar para siempre.
casos['turno abandonado sin dueño']=async()=>{
  const {conCache}=await import('../recorte.mjs')
  const v=crear('turno.mp4',...imagen(64,64,10,.2),...h264)
  const hash=createHash('sha256').update('rvm-1:cpu').update(fs.readFileSync(v)).digest('hex')
  const dir=path.join(raiz,'.local','mascaras',hash),f=path.join(dir,'ocupado')
  fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(f,''); const viejo=Date.now()/1000-60; fs.utimesSync(f,viejo,viejo)
  const cache=await conCache(v,'cpu'),fin=cache.mascara('no es una imagen',0).catch(()=>{})
  let dueño=''
  for(let i=0;i<30&&dueño!==String(process.pid);i++){ await new Promise(r=>setTimeout(r,100)); try{ dueño=fs.readFileSync(f,'utf8') }catch{} }
  assert.equal(dueño,String(process.pid),'El turno abandonado sigue bloqueando')
  await fin; await cache.cerrar(); fs.rmSync(dir,{recursive:true,force:true})
}

let errores=0
const elegidos=Object.entries(casos).filter(([n])=>!process.argv[2]||n.includes(process.argv[2]))
assert(elegidos.length,'Ningún caso coincide')
console.log(ff('-version').toString().split('\n')[0])
for(const [nombre,caso] of elegidos){
  const inicio=performance.now()
  try{ await caso(); console.log('OK',nombre,((performance.now()-inicio)/1000).toFixed(1)+' s') }
  catch(e){ errores++; console.error('FALLO',nombre,e.message) }
}
console.log(elegidos.length-errores+'/'+elegidos.length+' correctas')
if(errores)process.exitCode=1
else fs.rmSync(path.dirname(carpeta),{recursive:true,force:true})
