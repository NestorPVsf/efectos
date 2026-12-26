// «detras» y el recorte, sin renderizar vídeo: siluetas dibujadas y medida sobre el fotograma final.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {preparar} from '../efectos.mjs'
import {colocar,hoja,mirarTandas} from '../mirar.mjs'
import {abrirChrome,raiz,sondear} from '../motor.mjs'
import {limpiar} from '../recorte.mjs'
import {clip} from './clip.mjs'
// La marca de quien ejecuta las pruebas no cuenta.
process.env.EFECTOS_MARCA=path.join(import.meta.dirname,'salidas','sin-marca')

// Recorte: se queda la gente de delante y las manos; fuera velos y gente pequeña del fondo.
{
  const w=200,h=100,alfa=new Uint8Array(w*h)
  const caja=(x0,y0,x1,y1,v=255)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)alfa[y*w+x]=v}
  const en=(x,y)=>alfa[y*w+x]
  caja(20,20,80,100);caja(95,35,135,100)   // dos personas en primer plano
  caja(170,20,180,35)                       // alguien lejos
  caja(150,92,162,100)                      // una mano que entra por abajo
  caja(150,50,170,65,90)                    // velo suelto
  caja(145,15,165,35)                       // otra persona, pequeña pero segura
  caja(100,2,120,25,180)                    // mancha del mismo tamaño, a medias
  limpiar(alfa,w,h)
  assert.equal(en(40,60),255);assert.equal(en(110,60),255,'Falta la segunda persona')
  assert.equal(en(155,96),255,'Falta la mano')
  assert.equal(en(155,25),255,'Falta la persona pequeña');assert.equal(en(110,12),0,'Queda una mancha a medias')
  assert.equal(en(175,27),0,'Queda un punto suelto');assert.equal(en(160,57),0,'Queda un velo')
  console.log('OK recorte limpio')
}

// Las dos revisiones de la hoja caen dentro de su tanda, donde el texto ya está entero.
for(const tandas of [1,2,3,4,7]) {
  const veces=mirarTandas(2,2+tandas*3,tandas), dentro=veces.map(t=>((t-2)%3)/3)
  assert.equal(new Set(veces.map(t=>Math.floor((t-2)/3))).size,tandas,'Falta alguna tanda en la hoja')
  assert.ok(dentro.every(x=>x>.1&&x<.9)&&veces.length>=Math.min(6,tandas),'La hoja mira la entrada de una tanda')
}

// Cada silueta es una lista de instantes; cada instante, sus cabezas [x, y, tamaño].
const siluetas={
  centrada:[[[.5,.47]]], ladeada:[[[.3,.45]]], juntas:[[[.34,.5],[.66,.52]]],
  hablando:[[[.47,.47]],[[.5,.475]],[[.53,.47]],[[.5,.465]]],
  // Primer plano: la cabeza casi toca el borde de arriba.
  alta:[[[.5,0,1.5]]]
}
const textos=['HOLA','PLAYA','VERANO','TRABAJO','SILENCIO','CUIDADO!!','VACACIONES','ENTRENAMOS!','CUMPLEAÑOS!!',
  'SIN CAFÉ','POR FIN VIERNES','VAMOS A DISFRUTAR','¡QUÉ GRAN DÍA!']
const browser=await abrirChrome()
let casos=0,detras=0,fallos=[]
try {
  for(const [W,H] of [[1080,1920],[1920,1080]]) for(const [nombre,instantes] of Object.entries(siluetas)) {
    const p={entrada:0,duracion:3,fps:10,color:'#FFBD54',palabra:''}
    const page=await preparar(browser,'efectos/text-behind',p,W,H,3)
    await page.addScriptTag({path:path.join(raiz,'texto.js')})
    for(const texto of textos) {
      const r=await page.evaluate(async (texto,instantes)=>{
        // Cabeza y hombros dibujados en la máscara.
        const corto=Math.min(w,h)
        const alfas=instantes.map(cabezas=>{
          mask.clearRect(0,0,w,h);mask.fillStyle='#000'
          for(const [x,y,k=1] of cabezas){
            const rx=corto*.17*k,ry=corto*.22*k,cx=x*w,cy=y?y*h:ry+h*.012
            mask.beginPath();mask.ellipse(cx,cy,rx,ry,0,0,7);mask.fill()
            mask.beginPath();mask.roundRect(cx-rx*1.7,cy+ry*.9,rx*3.4,h,rx);mask.fill()
          }
          const m=mask.getImageData(0,0,w,h).data, alfa=new Uint8Array(w*h)
          for(let j=0;j<w*h;j++) alfa[j]=m[4*j+3]
          return alfa
        })
        // La cabeza principal, en media: ahí debe ir centrado el texto.
        const cabeza=instantes.reduce((s,c)=>s+c.reduce((a,[x])=>a+x,0)/c.length,0)/instantes.length
        plan=[]
        const grupos=partir(texto)
        for(const g of grupos) colocarTexto(g,alfas.map(a=>a.toBase64()))
        // Un grupo rechazado no entra en el plan y dejaría la cuadrícula sin medirlo.
        if(plan.length!==grupos.length) throw new Error('La cuadrícula rechazó «'+texto+'»')
        source.width=W;source.height=H
        const gris=lienzo(W,H);gris.fillStyle='#777';gris.fillRect(0,0,W,H)
        source.src=gris.canvas.toDataURL();await source.decode()
        const salida=[]
        const pinta=(cuadro,silueta)=>{componer(cuadro,silueta.toBase64());return mix.getImageData(0,0,W,H).data}
        const esTexto=(d,j)=>Math.abs(d[4*j]-119)+Math.abs(d[4*j+2]-119)>60
        const mediana=v=>v.sort((a,b)=>a-b)[v.length>>1]
        for(const [i,g] of plan.entries()){
          const primero=Math.ceil(i*30/plan.length), cuadro=Math.ceil((i+1)*30/plan.length)-1
          // Al entrar se mide el texto reducido, que es como se está dibujando.
          pinta(primero,alfas[0])
          const entrando=g.delante?1:actual.size/g.size
          const libre=pinta(cuadro,new Uint8Array(w*h))
          let fuera=0
          c.font=fuente(g.size)
          c.textBaseline='alphabetic'
          const cajas=g.lineas.flatMap(l=>l.letras.map(([signo,dx])=>{
            const m=c.measureText(signo)
            const x0=Math.floor(l.x+dx),x1=Math.ceil(l.x+dx+m.width)
            if(x0<0||x1>W||l.y-m.actualBoundingBoxAscent<0||l.y>H) fuera++
            return [x0,x1,l.y]
          }))
          const medidas=alfas.map(alfa=>{
            const tapada=pinta(cuadro,alfa)
            let peorLetra=0,total=0,oculto=0
            for(const [x0,x1,base] of cajas){
              let n=0,t=0
              for(let y=Math.max(0,Math.floor(base-g.size));y<Math.min(H,base+g.size*.25);y++)
                for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){
                  const j=y*W+x
                  if(esTexto(libre,j)){n++;if(!esTexto(tapada,j))t++}
                }
              peorLetra=Math.max(peorLetra,n?t/n:1);total+=n;oculto+=t
            }
            return {letra:peorLetra,total:oculto/total}
          })
          const margen=W*.035, ideal=Math.min(W-margen-g.ancho/2||0,Math.max(margen+g.ancho/2||0,W*cabeza))
          salida.push({texto:grupos[i].join(' '),palabras:grupos[i].length,delante:g.delante,fuera,entrando,
            lineas:g.lineas.map(l=>l.texto),
            letra:Math.max(...medidas.map(m=>m.letra)),total:Math.max(...medidas.map(m=>m.total)),
            tapaLetra:mediana(medidas.map(m=>m.letra)),tapaTotal:mediana(medidas.map(m=>m.total)),
            ancho:g.ancho/W,alto:g.alto/H,descentrado:Math.abs(g.cx-ideal)/W,px:Math.round(g.size)})
        }
        return salida
      },texto,instantes)
      for(const g of r){
        casos++;if(!g.delante)detras++
        const donde=W+'x'+H+' '+nombre+' «'+g.texto+'» '+JSON.stringify(g)
        if(g.palabras>3) fallos.push('Más de tres palabras: '+donde)
        if(g.letra>.16||g.total>.08) fallos.push('No se lee entero: '+donde)
        if(g.fuera) fallos.push('Se sale: '+donde)
        if(g.lineas.length>1&&g.lineas.some(t=>t.length<3)) fallos.push('Una letra sola en su línea: '+donde)
        if(nombre==='alta') continue
        // Con aire sobre la cabeza tiene que quedar detrás: la persona tapa algo de verdad,
        // el texto es grande y va centrado en ella.
        if(g.delante) fallos.push('Debería ir detrás: '+donde)
        // Con la persona en movimiento, una palabra larga y baja solo puede rozarse a ratos.
        const corta=g.texto.replace(/[^\p{L}\p{N}]/gu,'').length<=6&&g.palabras===1
        const siempre=instantes.length===1||corta
        if((siempre?g.tapaLetra:g.letra)<.04||(siempre?g.tapaTotal:g.total)<.006) fallos.push('No parece detrás: '+donde)
        if(g.descentrado>.16) fallos.push('No está centrado en la persona: '+donde)
        if(!g.delante&&g.entrando>=1) fallos.push('La entrada se mide sin reducir: '+donde)
        if(corta&&(W<H?g.ancho<.72:g.alto<.2)) fallos.push('Palabra corta demasiado pequeña: '+donde)
      }
    }
    await page.close()
  }

  // Si la persona solo asoma en un instante, no se da por colocado detrás.
  {
    const p={entrada:0,duracion:3,fps:10,color:'#FFBD54',palabra:'HOLA'}
    const page=await preparar(browser,'efectos/text-behind',p,1080,1920,3)
    await page.addScriptTag({path:path.join(raiz,'texto.js')})
    const [quieta,asoma]=await page.evaluate(()=>{
      const cabeza=y=>{
        mask.clearRect(0,0,w,h);mask.fillStyle='#000'
        mask.beginPath();mask.ellipse(w/2,y*h,60,80,0,0,7);mask.fill()
        mask.fillRect(w/2-60,y*h,120,h)
        const m=mask.getImageData(0,0,w,h).data, alfa=new Uint8Array(w*h)
        for(let j=0;j<w*h;j++) alfa[j]=m[4*j+3]
        return alfa.toBase64()
      }
      const alta=cabeza(.42), baja=cabeza(.6)
      return [colocarTexto(['HOLA'],[alta,alta,alta]),colocarTexto(['HOLA'],[alta,baja,baja,baja,baja])]
    })
    assert.equal(quieta.solapa,true,'Quieta y con aire, debe taparlo')
    assert.equal(asoma.solapa,false,'Da por detrás un texto que casi nunca se tapa')
    await page.close()
    console.log('OK solo es «detrás» si se tapa casi siempre')
  }

  // «cifras»: un rótulo tapado cuenta aunque sea una parte mínima de la tarjeta.
  {
    const p={...JSON.parse(fs.readFileSync(path.join(raiz,'efectos/over-the-shoulder/params.json'))),entrada:0,duracion:3,fps:10}
    const page=await preparar(browser,'efectos/over-the-shoulder',p,1080,1920,3)
    await page.addScriptTag({path:path.join(raiz,'texto.js')})
    const r=await page.evaluate(()=>{
      // Una mancha justo encima de la primera letra del rótulo izquierdo, en esas alturas.
      const sobre=desplazados=>{
        mask.clearRect(0,0,w,h);mask.fillStyle='#000'
        for(const d of desplazados){
          const l=tarjeta(0,d)[0], s=w/W
          mask.fillRect((l.x-2)*s,(l.y-l.size*.5)*s,l.size*.75*s,l.size*s)
        }
        const m=mask.getImageData(0,0,w,h).data, alfa=new Uint8Array(w*h)
        for(let j=0;j<w*h;j++) alfa[j]=m[4*j+3]
        return alfa.toBase64()
      }
      const una=colocarCifras([sobre([0])]), sube=p.desplazamiento
      delete p.desplazamiento
      const todas=colocarCifras([sobre([0,-150,-300])])
      // Colocadas detrás y luego la persona se mueve encima: tiene que medirse.
      delete p.desplazamiento;p.delante=false
      colocarCifras([sobre([])])
      componer(20,sobre([p.desplazamiento]))
      p.desplazamiento=-900 // en 1080×1920 esto saca las tarjetas por arriba
      const forzado={...colocarCifras([sobre([])]),d:p.desplazamiento}
      const sueltos=p.valores
      p.valores=sueltos.map((_,i)=>10*(i+1));delete p.desplazamiento
      const numeros=colocarCifras([sobre([])])
      p.valores=sueltos
      return {una,sube,todas,despues:peor,numeros,forzado}
    })
    assert.equal(r.numeros.delante,false,'Las cifras escritas como números deben colocarse igual')
    assert.ok(r.forzado.delante&&r.forzado.d>0,'Un ajuste a mano que no cabe deja las tarjetas cortadas: '+JSON.stringify(r.forzado))
    assert.equal(r.una.delante,false);assert.equal(r.sube,-150,'No sube las tarjetas al taparse un rótulo')
    assert.equal(r.todas.delante,true,'Con los rótulos tapados en todas las alturas debe ir delante')
    assert.ok(r.despues.hay&&r.despues.letra>.22,'No avisa cuando la persona se mueve: '+JSON.stringify(r.despues))
    await page.close()
    console.log('OK rótulos de cifras medidos uno a uno')
  }

  // Texto ilegible, tandas demasiado cortas y una carpeta temporal con «%».
  const carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'efectos-texto-'))
  const antes={TMPDIR:process.env.TMPDIR,TEMP:process.env.TEMP,TMP:process.env.TMP}
  try {
    const video=await clip(carpeta,'vertical'), info=sondear(video)
    const vacia={reinicia(){},mascara:async({w,h})=>Buffer.alloc(w*h).toString('base64')}
    const probar=async(palabra,duracion)=>{
      const p={entrada:0,duracion,fps:info.fps,color:'#FFBD54',palabra}
      const page=await preparar(browser,'efectos/text-behind',p,info.ancho,info.alto,info.duracion)
      try { return {tandas:await colocar('detras',page,vacia,p,video,info),p} } finally { await page.close() }
    }
    const corto=await probar('VAMOS A DISFRUTAR DE TODO',.5)
    assert.equal(corto.p.duracion,corto.tandas*1,'No alarga un texto que no da tiempo a leer')
    await assert.rejects(probar('SUPERCALIFRAGILISTICOESPIALIDOSO',3),/demasiado largo/)
    const rara=path.join(carpeta,'100% mía');fs.mkdirSync(rara)
    process.env.TMPDIR=process.env.TEMP=process.env.TMP=rara
    const imagen=path.join(rara,'hoja.jpg')
    const [tarde]=hoja(video,imagen,0,undefined,[info.duracion+1])
    assert.ok(tarde<info.duracion,'La hoja rotula un segundo que el vídeo no tiene')
    hoja(video,imagen)
    assert.ok(fs.statSync(imagen).size>2000,'La hoja de revisión sale vacía')
    console.log('OK texto largo, tandas cortas y ruta con «%»')
  } finally {
    for(const [k,v] of Object.entries(antes)) if(v===undefined) delete process.env[k]; else process.env[k]=v
    fs.rmSync(carpeta,{recursive:true,force:true})
  }
} finally { await browser.close() }
assert.ok(casos>0,'La cuadrícula no midió nada')
assert.deepEqual(fallos,[],fallos.length+' fallos:\n'+fallos.slice(0,40).join('\n'))
console.log('OK texto legible en '+casos+' casos, '+detras+' detrás de la persona')
