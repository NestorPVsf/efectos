// «detras»: antes de dibujar mira la silueta y coloca el texto donde se lea entero.
// Corre en la página: usa la misma fuente y los mismos lienzos que el vídeo.
const MAX_LETRA=.12, MAX_TOTAL=.06, probeta=lienzo(8,8), glifos=new Map()
let plan=[], actual=null, peor={letra:0,total:0,t:0}
const fuente=px=>'900 '+px+'px Any'

// Como mucho tres palabras a la vez. Una larga va sola.
function partir(frase){
  const salen=[]
  for(const palabra of String(frase).trim().split(/\s+/)){
    const larga=palabra.replace(/[^\p{L}\p{N}]/gu,'').length>=9, ultimo=salen.at(-1)
    if(!ultimo||larga||ultimo.larga||ultimo.palabras.length===3) salen.push({palabras:[palabra],larga})
    else ultimo.palabras.push(palabra)
  }
  return salen.map(g=>g.palabras)
}
const repartos=palabras=>palabras.length<2?[palabras]:
  repartos(palabras.slice(1)).flatMap(r=>[[palabras[0],...r],[palabras[0]+' '+r[0],...r.slice(1)]])

// Píxeles de una letra a la escala de la máscara, desde su origen en la línea base.
function glifo(letra,px){
  const clave=letra+px.toFixed(1)
  if(!glifos.has(clave)){
    const lado=Math.ceil(px*2), ox=Math.round(px*.4), oy=Math.round(px*1.4)
    probeta.canvas.width=probeta.canvas.height=lado
    probeta.font=fuente(px);probeta.fillText(letra,ox,oy)
    const d=probeta.getImageData(0,0,lado,lado).data, puntos=[]
    for(let y=0;y<lado;y++)for(let x=0;x<lado;x++) if(d[4*(y*lado+x)+3]>127) puntos.push(x-ox,y-oy)
    glifos.set(clave,puntos)
  }
  return glifos.get(clave)
}

// Todo lo que la persona ocupa en algún instante del tramo.
function unir(alfas){
  const silueta=new Uint8Array(w*h)
  for(const a of alfas){
    const m=Uint8Array.fromBase64(a)
    for(let i=0;i<m.length;i++) if(m[i]>silueta[i]) silueta[i]=m[i]
  }
  return silueta
}

// Cuánto tapa la silueta: la peor letra y el conjunto, de 0 a 1.
function tapado(silueta,g,paso=1){
  const s=w/W
  let letra=0,suma=0,puntos=0
  for(const l of g.lineas)for(const [signo,dx] of l.letras){
    const q=glifo(signo,g.size*s), x0=Math.round((l.x+dx)*s), y0=Math.round(l.y*s)
    let tap=0,n=0
    for(let i=0;i<q.length;i+=2*paso){
      const x=x0+q[i],y=y0+q[i+1];n++
      if(x>=0&&x<w&&y>=0&&y<h) tap+=silueta[y*w+x]
    }
    if(!n) continue
    tap/=255;letra=Math.max(letra,tap/n);suma+=tap;puntos+=n
  }
  return {letra,total:suma/(puntos||1)}
}

function bloque(textos,size){
  c.font=fuente(size);c.textBaseline='alphabetic'
  const medidas=textos.map(t=>c.measureText(t))
  const arriba=medidas[0].actualBoundingBoxAscent, paso=size*1.02
  return {textos,size,arriba,paso,
    ancho:Math.max(...medidas.map(m=>m.width)),
    anchos:medidas.map(m=>m.width),
    alto:arriba+paso*(textos.length-1)+medidas.at(-1).actualBoundingBoxDescent}
}
function situar(b,cx,top){
  c.font=fuente(b.size)
  return {size:b.size,cx,cy:top+b.alto/2,y0:top,alto:b.alto,lineas:b.textos.map((texto,i)=>{
    const letras=[]
    let previo=''
    for(const signo of texto){
      if(signo.trim()) letras.push([signo,c.measureText(previo).width])
      previo+=signo
    }
    return {texto,letras,x:cx-b.anchos[i]/2,y:top+b.arriba+b.paso*i}
  })}
}

// alfas: máscaras (base64) de varios instantes del tramo. El texto queda quieto.
function colocarTexto(palabras,alfas){
  const silueta=unir(alfas), corto=Math.min(W,H), tope=corto*.4, margen=W*.035
  const opciones=repartos(palabras).map(textos=>{
    const medida=bloque(textos,100)
    return {textos,size:Math.min(tope,100*(W-2*margen)/medida.ancho,100*H*.4/medida.alto)}
  })
  let mejor=null,nota=-Infinity
  for(const factor of [1,.86,.74,.63,.54,.46,.39,.33]) for(const o of opciones){
    const size=o.size*factor
    if(size<corto*.08&&factor<1) continue
    // Una «A» sola en su línea se lee mal.
    const suelta=o.textos.length>1&&o.textos.some(t=>t.length<3)
    const b=bloque(o.textos,size), base=size/tope-.04*(o.textos.length-1)-(suelta?.1:0)
    for(const centro of [.5,.38,.62,.26,.74]) for(let top=H*.035;top<=Math.min(H*.66,H*.96-b.alto);top+=H*.02){
      const cx=Math.min(W-margen-b.ancho/2,Math.max(margen+b.ancho/2,W*centro))
      const sinSolape=base-.12*Math.abs(cx/W-.5)-.2*top/H
      if(sinSolape+.15<=nota) continue
      const g=situar(b,cx,top), grueso=tapado(silueta,g,3)
      if(grueso.letra>MAX_LETRA||grueso.total>MAX_TOTAL) continue
      const t=tapado(silueta,g)
      if(t.letra>MAX_LETRA||t.total>MAX_TOTAL) continue
      // Un poco de solape es lo que hace que parezca estar detrás.
      const valor=sinSolape+(t.total>.008?.15:0)
      if(valor>nota){nota=valor;mejor={...g,delante:false,tapado:t}}
    }
  }
  if(!mejor){
    // No hay sitio detrás: delante y abajo, que es donde menos tapa una cara.
    const o=opciones.reduce((a,b)=>b.size>a.size?b:a)
    const b=bloque(o.textos,Math.min(o.size,corto*.26))
    mejor={...situar(b,W/2,Math.min(H*.95-b.alto,H*(apaisado?.76:.72)-b.alto/2)),delante:true,tapado:{letra:0,total:0}}
  }
  plan.push(mejor)
  return {texto:palabras.join(' '),delante:mejor.delante,letra:mejor.tapado.letra}
}

// «cifras»: las tarjetas van detrás solo si la persona no las tapa.
function colocarCifras(alfas){
  const silueta=unir(alfas)
  const tapa=(d)=>Math.max(...[222-lateral,858+lateral].map(x=>{
    const px=v=>Math.round((W/2+(v-540)*zoom)*w/W), py=v=>Math.round((H/2+(v-960+d)*zoom)*h/H)
    let suma=0,n=0
    for(let j=py(470);j<py(820);j++)for(let i=px(x-165);i<px(x+165);i++,n++)
      suma+=i>=0&&i<w&&j>=0&&j<h?silueta[j*w+i]:255
    return suma/255/(n||1)
  }))
  const sitio=(p.desplazamiento===undefined?[0,-150,-300]:[p.desplazamiento]).find(d=>tapa(d)<=.08)
  p.delante=sitio===undefined
  p.desplazamiento=sitio??p.desplazamiento??Math.round(H*.22/zoom)+290
  return {delante:p.delante}
}

// Comprobación de cada fotograma dibujado contra su propia máscara.
function vigilar(alfa){
  if(!actual||actual.delante) return
  const t=tapado(alfa,actual)
  if(t.letra>peor.letra) peor={...t,t:clock.t}
}
