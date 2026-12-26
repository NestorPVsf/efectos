import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {alias,conRecorte,render} from '../efectos.mjs'
import {ff,pistas} from '../motor.mjs'
import {casos,clip} from './clip.mjs'
// La marca de quien ejecuta las pruebas no cuenta.
process.env.EFECTOS_MARCA=path.join(import.meta.dirname,'salidas','sin-marca')

const [modo='cpu',tipo='todos',...seleccion]=process.argv.slice(2)
assert(['cpu','dml','auto'].includes(modo))
assert(tipo==='todos'||Object.hasOwn(casos,tipo))
assert(seleccion.every(n=>Object.hasOwn(alias,n)))
const salida=path.join(import.meta.dirname,'salidas')
fs.mkdirSync(salida,{recursive:true})
const carpeta=fs.mkdtempSync(path.join(salida,modo+'-'))
const hashAudio=f=>ff('-i',f,'-map','0:a','-c:a','copy','-f','hash','-hash','sha256','pipe:1').toString()
const cuadro=(f,t)=>ff('-ss',String(t),'-i',f,'-frames:v','1','-pix_fmt','gray','-f','rawvideo','pipe:1')

function verificar(original,destino,efecto,caso) {
  assert(fs.statSync(destino).size>0,'Falta el MP4')
  const [w,h,fps,audio]=casos[caso], streams=pistas(destino)
  const v=streams.find(s=>s.codec_type==='video')
  assert.deepEqual([v.width,v.height],[w,h])
  assert.equal(v.avg_frame_rate,fps+'/1')
  assert.equal(Number(v.nb_frames),fps*3)
  assert(Math.abs(Number(v.duration)-3)<.001,'Duración distinta')
  assert.equal(streams.some(s=>s.codec_type==='audio'),audio)
  if(audio) assert.equal(hashAudio(destino),hashAudio(original),'Cambió el audio')
  const a=cuadro(original,2),b=cuadro(destino,2)
  assert.equal(a.length,w*h)
  assert.equal(b.length,a.length)
  let cambios=0
  for(let i=0;i<a.length;i++) if(Math.abs(a[i]-b[i])>30)cambios++
  assert(cambios>a.length*.01,'Cambia menos del 1 % de los píxeles')
  if(efecto==='foco'){
    // Cara iluminada y cielo oscurecido. Un simple velo negro no vale.
    const cara=Math.floor(h*.46)*w+Math.floor(w*.5)
    assert(Math.abs(a[cara]-b[cara])<25,'La cara está oscurecida')
    const fondo=Math.floor(h*.25)*w+Math.floor(w*.85)
    assert(a[fondo]-b[fondo]>35,'El cielo no se oscurece')
  }
  if(efecto==='congelar'){
    const antes=cuadro(destino,1.5)
    let delta=0
    for(let i=0;i<w*Math.floor(h*.5);i++)delta+=Math.abs(antes[i]-b[i])
    assert(delta/(w*h*.5)<2,'El personaje se sigue moviendo')
  }
  return (100*cambios/a.length).toFixed(2)
}

let errores=0, realizadas=0
for(const caso of tipo==='todos'?Object.keys(casos):[tipo]){
  const original=await clip(carpeta,caso)
  const efectos=seleccion.length?seleccion:casos[caso][3]?Object.keys(alias):['foco','lista']
  for(const efecto of efectos){
    realizadas++
    try{
      const inicio=performance.now()
      const destino=await render(efecto,original,{motor:modo})
      const tiempo=(performance.now()-inicio)/1000
      const porcentaje=verificar(original,destino,efecto,caso)
      const fila=[caso,efecto,conRecorte.includes(efecto)?modo:'cpu',tiempo.toFixed(2),porcentaje]
      fs.appendFileSync(path.join(carpeta,'resultados.csv'),fila.join(',')+'\n')
      console.log('OK',fila.join(' '))
    }catch(e){
      errores++
      console.error('FALLO',caso,efecto,e.message)
    }
  }
}
console.log(realizadas-errores+'/'+realizadas+' correctas en '+carpeta)
if(errores)process.exitCode=1
