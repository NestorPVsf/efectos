import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {ff,fotograma,raiz,sondear} from './motor.mjs'

export const instantes=(desde,hasta,n)=>Array.from({length:n},(_,i)=>desde+(hasta-desde)*(i+.5)/n)

// La silueta en varios instantes del tramo, para colocar antes de dibujar.
async function siluetas(page,red,clip,info,desde,hasta) {
  const alfas=[]
  for(const t of instantes(desde,hasta,Math.min(16,Math.max(4,Math.ceil((hasta-desde)*4))))) {
    const src=await page.evaluate((...a)=>cargar(...a),fotograma(clip,t,undefined,info).toString('base64'),true)
    red.reinicia()
    alfas.push(await red.mascara(src))
  }
  red.reinicia()
  return alfas
}

export async function colocar(key,page,red,p,clip,info) {
  await page.addScriptTag({path:path.join(raiz,'texto.js')})
  if(key==='cifras') {
    const alfas=await siluetas(page,red,clip,info,p.entrada,p.entrada+p.duracion)
    const r=await page.evaluate(a=>colocarCifras(a),alfas)
    if(r.delante) console.log('Detrás no se leerían las tarjetas: van delante, abajo.')
    return
  }
  const grupos=await page.evaluate(frase=>partir(frase),p.palabra), tramo=p.duracion/grupos.length
  for(const [i,palabras] of grupos.entries()) {
    const desde=p.entrada+i*tramo, alfas=await siluetas(page,red,clip,info,desde,desde+tramo)
    const r=await page.evaluate((...a)=>colocarTexto(...a),palabras,alfas)
    console.log(r.delante
      ? 'AVISO: «'+r.texto+'» no cabe detrás sin que la persona lo tape. Va delante, abajo. Para que quede detrás, usa otro momento o un texto más corto.'
      : '«'+r.texto+'» colocado detrás.')
  }
}

// Lo medido en todos los fotogramas, no solo en los que sirvieron para colocar.
export async function medida(page) {
  const {peor,hay}=await page.evaluate(()=>({peor,hay:plan.some(g=>!g.delante)}))
  if(!hay) return
  const pc=Math.round(peor.letra*100)
  console.log('Letras tapadas: como mucho un '+pc+' % de una letra'+(pc?' (segundo '+peor.t.toFixed(1)+').':'.'))
  if(peor.letra>.22) console.log('AVISO: en el segundo '+peor.t.toFixed(1)+' la persona se mueve y tapa demasiado una letra. Elige otro momento u otro texto.')
  return peor
}

// Una sola imagen con varios instantes, para mirar antes de elegir el momento o de entregar.
export function hoja(clip,destino,desde=0,hasta) {
  const info=sondear(clip), tiempos=instantes(desde,hasta??info.duracion,6)
  const apaisado=info.ancho>info.alto, carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'efectos-hoja-'))
  try {
    tiempos.forEach((t,i)=>fs.writeFileSync(path.join(carpeta,i+'.jpg'),fotograma(clip,t,apaisado?640:360,info)))
    ff('-i',path.join(carpeta,'%d.jpg'),'-vf','tile='+(apaisado?'2x3':'3x2')+':padding=8:color=white',
      '-frames:v','1','-q:v','3',destino)
  } finally { fs.rmSync(carpeta,{recursive:true,force:true}) }
  return tiempos.map(t=>+t.toFixed(2))
}
