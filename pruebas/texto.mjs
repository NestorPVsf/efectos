// «detras» y el recorte, sin renderizar vídeo: siluetas dibujadas y medida sobre el fotograma final.
import assert from 'node:assert/strict'
import path from 'node:path'
import {preparar} from '../efectos.mjs'
import {abrirChrome,raiz} from '../motor.mjs'
import {limpiar} from '../recorte.mjs'

// Recorte: se queda la gente de delante y las manos; fuera velos y gente pequeña del fondo.
{
  const w=200,h=100,alfa=new Uint8Array(w*h)
  const caja=(x0,y0,x1,y1,v=255)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)alfa[y*w+x]=v}
  const en=(x,y)=>alfa[y*w+x]
  caja(20,20,80,100);caja(95,35,135,100)   // dos personas en primer plano
  caja(170,20,180,35)                       // alguien lejos
  caja(150,92,162,100)                      // una mano que entra por abajo
  caja(150,50,170,65,90)                    // velo suelto
  limpiar(alfa,w,h)
  assert.equal(en(40,60),255);assert.equal(en(110,60),255,'Falta la segunda persona')
  assert.equal(en(155,96),255,'Falta la mano')
  assert.equal(en(175,27),0,'Queda la persona del fondo');assert.equal(en(160,57),0,'Queda un velo')
  console.log('OK recorte limpio')
}

const siluetas={
  centrada:[[.5,.47]], ladeada:[[.3,.45]], juntas:[[.34,.5],[.66,.52]],
  // Primer plano: la cabeza casi toca el borde de arriba.
  alta:[[.5,0,1.5]]
}
const textos=['HOLA','PLAYA','VERANO','TRABAJO','SILENCIO','CUIDADO!!','VACACIONES','ENTRENAMOS!','CUMPLEAÑOS!!',
  'SIN CAFÉ','POR FIN VIERNES','VAMOS A DISFRUTAR','¡QUÉ GRAN DÍA!']
const browser=await abrirChrome()
let casos=0,detras=0,fallos=[]
try {
  for(const [W,H] of [[1080,1920],[1920,1080]]) for(const [nombre,cabezas] of Object.entries(siluetas)) {
    const p={entrada:0,duracion:3,fps:10,color:'#FFBD54',palabra:''}
    const page=await preparar(browser,'efectos/text-behind',p,W,H,3)
    await page.addScriptTag({path:path.join(raiz,'texto.js')})
    for(const texto of textos) {
      const r=await page.evaluate(async (texto,cabezas)=>{
        // Cabeza y hombros dibujados en la máscara.
        mask.clearRect(0,0,w,h);mask.fillStyle='#000'
        const corto=Math.min(w,h)
        for(const [x,y,k=1] of cabezas){
          const rx=corto*.17*k,ry=corto*.22*k,cx=x*w,cy=y?y*h:ry+h*.012
          mask.beginPath();mask.ellipse(cx,cy,rx,ry,0,0,7);mask.fill()
          mask.beginPath();mask.roundRect(cx-rx*1.7,cy+ry*.9,rx*3.4,h,rx);mask.fill()
        }
        const m=mask.getImageData(0,0,w,h).data, alfa=new Uint8Array(w*h)
        for(let j=0;j<w*h;j++) alfa[j]=m[4*j+3]
        plan=[];peor={letra:0,total:0,t:0}
        const grupos=partir(texto)
        for(const g of grupos) colocarTexto(g,[alfa.toBase64()])
        source.width=W;source.height=H
        const gris=lienzo(W,H);gris.fillStyle='#777';gris.fillRect(0,0,W,H)
        source.src=gris.canvas.toDataURL();await source.decode()
        const salida=[]
        for(const [i,g] of plan.entries()){
          const cuadro=Math.ceil((i+1)*30/plan.length)-1
          const pinta=silueta=>{componer(cuadro,silueta.toBase64());return mix.getImageData(0,0,W,H).data}
          const libre=pinta(new Uint8Array(w*h)), tapada=pinta(alfa)
          const esTexto=(d,j)=>Math.abs(d[4*j]-119)+Math.abs(d[4*j+2]-119)>60
          let peorLetra=0,total=0,oculto=0,fuera=0
          c.font=fuente(g.size)
          for(const l of g.lineas) for(const [signo,dx] of l.letras){
            const x0=Math.floor(l.x+dx),x1=Math.ceil(l.x+dx+c.measureText(signo).width)
            if(x0<0||x1>W||l.y-g.size<-g.size*.25||l.y>H) fuera++
            let n=0,t=0
            for(let y=Math.max(0,Math.floor(l.y-g.size));y<Math.min(H,l.y+g.size*.25);y++)
              for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){
                const j=y*W+x
                if(esTexto(libre,j)){n++;if(!esTexto(tapada,j))t++}
              }
            peorLetra=Math.max(peorLetra,n?t/n:1);total+=n;oculto+=t
          }
          salida.push({texto:grupos[i].join(' '),palabras:grupos[i].length,delante:g.delante,
            letra:peorLetra,total:oculto/total,fuera,px:g.size})
        }
        return salida
      },texto,cabezas)
      for(const g of r){
        casos++;if(!g.delante)detras++
        const donde=W+'x'+H+' '+nombre+' «'+g.texto+'» '+JSON.stringify(g)
        if(g.palabras>3) fallos.push('Más de tres palabras: '+donde)
        if(g.letra>.16||g.total>.08) fallos.push('No se lee entero: '+donde)
        if(g.fuera) fallos.push('Se sale: '+donde)
        // Con aire sobre la cabeza tiene que quedar detrás, no salirse por la vía fácil.
        if(g.delante&&nombre!=='alta') fallos.push('Debería ir detrás: '+donde)
      }
    }
    await page.close()
  }
} finally { await browser.close() }
assert.deepEqual(fallos,[],fallos.length+' fallos')
console.log('OK texto legible en '+casos+' casos, '+detras+' detrás de la persona')
