// Vídeos como los que tiene la gente, generados aquí mismo, y los errores que puede ver.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {render} from '../efectos.mjs'
import {ff,pistas,raiz} from '../motor.mjs'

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
  // Un destello en el segundo 2; el tramo central solo tiene un fotograma de cada tres.
  const f=crear('variable.mp4',...lavfi('color=black:size=96x96:rate=30:duration=4'),...tono(4),
    '-vf',"drawbox=x=0:y=0:w=96:h=96:color=white:t=fill:enable='between(t,1.99,2.19)',select='lt(t,1)+gt(t,3)+not(mod(n,3))'",
    '-vsync','vfr',...h264,'-c:a','aac')
  assert.notEqual(video(f).avg_frame_rate,video(f).r_frame_rate,'La prueba no tiene ritmo variable')
  const r=await render('lista',f,{entrada:3,duracion:.5})
  revisar(r,{ancho:96,alto:96,segundos:4,fps:30})
  assert(media(gris(r,1.9))<40,'El destello se adelanta')
  assert(media(gris(r,2.05))>200,'El destello no está en el segundo 2')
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
