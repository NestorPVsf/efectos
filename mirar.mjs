import fs from 'node:fs'
import path from 'node:path'
import {Aviso,ff,fotograma,raiz,sondear} from './motor.mjs'

export const instantes=(desde,hasta,n)=>Array.from({length:n},(_,i)=>desde+(hasta-desde)*(i+.5)/n)

// Menos que esto no da tiempo a leer una tanda de «detras».
export const MINIMO=1

// Dónde mirar cuando el texto sale por tandas: en el medio de cada una, donde ya se ve entero.
export function mirarTandas(desde,hasta,tandas) {
  const tramo=(hasta-desde)/tandas, veces=Math.max(1,Math.floor(6/tandas))
  return Array.from({length:tandas},(_,i)=>
    Array.from({length:veces},(_,j)=>desde+tramo*(i+(j+1)/(veces+1)))).flat()
}

// La silueta en varios instantes del tramo, para colocar antes de dibujar.
async function siluetas(key,page,red,p,clip,info,desde,hasta) {
  const alfas=[]
  for(const t of instantes(desde,hasta,Math.min(16,Math.max(4,Math.ceil((hasta-desde)*4))))) {
    const src=await page.evaluate((...a)=>cargar(...a),fotograma(clip,t,undefined,info).toString('base64'),true)
    red.reinicia()
    alfas.push(await red.mascara(src))
    // Con la marca, el color del texto se decide mirando también el fondo.
    if(key==='detras'&&p.marca?.tinta) await page.evaluate(()=>fondos.push(mask.getImageData(0,0,w,h).data))
  }
  red.reinicia()
  return alfas
}

export async function colocar(key,page,red,p,clip,info) {
  await page.addScriptTag({path:path.join(raiz,'texto.js')})
  if(key==='cifras') {
    const alfas=await siluetas(key,page,red,p,clip,info,p.entrada,p.entrada+p.duracion)
    const r=await page.evaluate(a=>colocarCifras(a),alfas)
    if(r.delante) console.log('Detrás no se leerían las tarjetas: van delante, abajo.')
    return
  }
  const grupos=await page.evaluate(frase=>partir(frase),p.palabra)
  const hace=grupos.length*MINIMO
  if(p.duracion<hace) {
    p.duracion=Math.min(hace,info.duracion-p.entrada)
    await page.evaluate(d=>{p.duracion=d},p.duracion)
    console.log(p.duracion<hace
      ? 'AVISO: no da tiempo a leer el texto. Empieza antes o usa un texto más corto.'
      : 'He dejado el texto '+p.duracion+' s para que dé tiempo a leerlo.')
  }
  const tramo=p.duracion/grupos.length
  for(const [i,palabras] of grupos.entries()) {
    const desde=p.entrada+i*tramo, alfas=await siluetas(key,page,red,p,clip,info,desde,desde+tramo)
    const r=await page.evaluate((...a)=>colocarTexto(...a),palabras,alfas)
    if(r.ilegible) throw new Aviso('«'+r.texto+'» es demasiado largo para leerse: usa una palabra más corta o sepárala con un espacio.')
    if(r.color) console.log('AVISO: con ese fondo tu color no se leería en «'+r.texto+'»: '+r.color)
    console.log(r.delante
      ? 'AVISO: «'+r.texto+'» no cabe detrás sin que la persona lo tape. Va delante, abajo. Para que quede detrás, usa otro momento o un texto más corto.'
      : r.solapa ? '«'+r.texto+'» colocado detrás.'
      : 'AVISO: «'+r.texto+'» se lee entero, pero la persona casi no llega a taparlo y no parece que esté detrás. Prueba un momento en el que esté quieta y con aire por encima de la cabeza, o un texto más corto.')
  }
  return grupos.length
}

// Lo medido en todos los fotogramas, no solo en los que sirvieron para colocar.
export async function medida(page) {
  const peor=await page.evaluate(()=>peor)
  if(!peor.hay) return
  const pc=Math.round(peor.letra*100)
  console.log('Letras tapadas: como mucho un '+pc+' % de una letra'+(pc?' (segundo '+peor.t.toFixed(1)+').':'.'))
  if(peor.letra>.22) console.log('AVISO: en el segundo '+peor.t.toFixed(1)+' la persona se mueve y tapa demasiado una letra. Elige otro momento u otro texto.')
  return peor
}

// Una sola imagen con varios instantes, para mirar antes de elegir el momento o de entregar.
export function hoja(clip,destino,desde=0,hasta,elegidos) {
  const info=sondear(clip)
  // Nada más allá del último fotograma: la hoja diría un segundo que no es el que enseña.
  const ultimo=Math.max(0,info.duracion-1.5/info.fps)
  const tiempos=(elegidos??instantes(desde,hasta??info.duracion,6)).map(t=>Math.min(t,ultimo))
  // Los cuadros van junto al destino, con nombres nuevos: nunca se escribe sobre uno que ya estaba.
  const apaisado=info.ancho>info.alto, carpeta=path.dirname(destino), cuadros=[]
  try {
    tiempos.forEach((t,i)=>{
      const cuadro=path.join(carpeta,'cuadro-'+i+'.jpg')
      fs.writeFileSync(cuadro,fotograma(clip,t,apaisado?640:360,info),{flag:'wx'})
      cuadros.push(cuadro)
    })
    // Un «%» en la ruta se toma como parte del patrón: se escribe doble.
    const columnas=apaisado?2:3
    ff('-i',path.join(carpeta.replaceAll('%','%%'),'cuadro-%d.jpg'),
      '-vf','tile='+columnas+'x'+Math.ceil(tiempos.length/columnas)+':padding=8:color=white',
      '-frames:v','1','-update','1','-q:v','3',destino)
  } finally { for(const cuadro of cuadros) fs.unlinkSync(cuadro) }
  return tiempos.map(t=>+t.toFixed(2))
}
