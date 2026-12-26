// «detras»: antes de dibujar mira la silueta y coloca el texto lo más grande que se pueda,
// centrado en la persona y con la cabeza tapando la parte baja de las letras.
// Corre en la página: usa la misma fuente y los mismos lienzos que el vídeo.

// Lo que puede tapar de una letra y del conjunto sin que deje de leerse.
const MAX_LETRA=.12, MAX_TOTAL=.06, MAX_ARRIBA=.02
// Y lo mínimo que tiene que tapar para que parezca que está detrás.
const MIN_LETRA=.06, MIN_TOTAL=.01
// Cuánto puede sumar un sitio al valor de su tamaño.
const EXTRA=.29
const probeta=lienzo(8,8), glifos=new Map()
let plan=[], fondos=[], actual=null, peor={letra:0,total:0,t:0,hay:false}
const fuente=px=>'900 '+px+'px Any', fuenteRotulo=px=>'700 '+px+'px Inter'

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

// Píxeles de una letra a la escala de la máscara, desde su origen.
function glifo(letra,px,cara,base){
  const clave=cara(px.toFixed(1))+base+letra
  if(!glifos.has(clave)){
    const lado=Math.ceil(px*2)+4, ox=Math.round(px*.4)+2, oy=Math.round(px*1.4)+2
    probeta.canvas.width=probeta.canvas.height=lado
    probeta.font=cara(px);probeta.textBaseline=base;probeta.fillText(letra,ox,oy)
    const d=probeta.getImageData(0,0,lado,lado).data, puntos=[]
    for(let y=0;y<lado;y++)for(let x=0;x<lado;x++) if(d[4*(y*lado+x)+3]>127) puntos.push(x-ox,y-oy)
    glifos.set(clave,puntos)
  }
  return glifos.get(clave)
}

// Todo lo que la persona ocupa en algún instante del tramo.
function unir(mascaras){
  const silueta=new Uint8Array(w*h)
  for(const m of mascaras) for(let i=0;i<m.length;i++) if(m[i]>silueta[i]) silueta[i]=m[i]
  return silueta
}

// Cuánto tapa la silueta, de 0 a 1: la peor letra, el conjunto y lo peor de una mitad de arriba.
// Lo que queda fuera del encuadre cuenta como tapado.
function tapado(silueta,g,paso=1){
  const s=w/W
  let letra=0,arriba=0,suma=0,puntos=0
  for(const l of g.lineas){
    const size=l.size??g.size, mitad=l.y-size*.36
    for(const [signo,dx] of l.letras){
      const q=glifo(signo,size*s,l.cara??fuente,l.base??'alphabetic')
      const x0=Math.round((l.x+dx)*s), y0=Math.round(l.y*s), corte=mitad*s-y0
      let tap=0,alto=0,n=0
      for(let i=0;i<q.length;i+=2*paso){
        const x=x0+q[i],y=y0+q[i+1];n++
        const v=x>=0&&x<w&&y>=0&&y<h?silueta[y*w+x]:255
        tap+=v
        if(q[i+1]<corte) alto+=v
      }
      if(!n) continue
      tap/=255;letra=Math.max(letra,tap/n);arriba=Math.max(arriba,alto/255/n);suma+=tap;puntos+=n
    }
  }
  return {letra,arriba,total:suma/(puntos||1)}
}

// Una línea de texto lista para dibujar y para medir letra a letra.
function linea(texto,x,y,size,cara=fuente){
  texto=String(texto) // en «cifras» los valores pueden llegar como números
  c.font=cara(size)
  const letras=[]
  let previo=''
  for(const signo of texto){
    if(signo.trim()) letras.push([signo,c.measureText(previo).width])
    previo+=signo
  }
  return {texto,letras,x,y}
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
  c.textBaseline='alphabetic'
  return {size:b.size,cx,cy:top+b.alto/2,y0:top,alto:b.alto,ancho:b.ancho,
    lineas:b.textos.map((texto,i)=>linea(texto,cx-b.anchos[i]/2,top+b.arriba+b.paso*i,b.size))}
}
// El mismo texto ampliado o reducido desde su centro: la entrada se mide como se dibuja.
const escalado=(g,k)=>({size:g.size*k,lineas:g.lineas.map(l=>({
  x:g.cx+(l.x-g.cx)*k,y:g.cy+(l.y-g.cy)*k,letras:l.letras.map(([signo,dx])=>[signo,dx*k])}))})

// Dónde está la persona: el centro de su parte de arriba y la altura a la que empieza.
function cabeza(silueta){
  let y0=0
  for(;y0<h;y0++){
    let n=0
    for(let x=0;x<w;x++) if(silueta[y0*w+x]>127) n++
    if(n>=w*.02) break
  }
  let suma=0,n=0
  for(let y=y0;y<Math.min(h,y0+h*.15);y++)
    for(let x=0;x<w;x++) if(silueta[y*w+x]>127){suma+=x;n++}
  return {x:n?suma/n*W/w:W/2,y:n?y0*H/h:H}
}

const mediana=(cada,k)=>cada.map(t=>t[k]).sort((a,b)=>a-b)[cada.length>>1]
// En la mitad de los instantes o más, la persona tapa lo bastante para que se note.
const casiSiempre=cada=>mediana(cada,'letra')>=MIN_LETRA&&mediana(cada,'total')>=MIN_TOTAL

// Grande, centrado en la persona y mordido por abajo. Devuelve null si así no cabe.
function detrasDeLaPersona(opciones,mayor,mascaras,silueta){
  const margen=W*.035, minimo=Math.min(W,H)*.08, {x:persona,y:cima}=cabeza(silueta), medio=mascaras[mascaras.length>>1]
  let mejor=null,nota=-Infinity
  for(const factor of [1,.93,.86,.8,.74,.68,.62,.56]) for(const o of opciones){
    const size=o.size*factor
    if(size<minimo) continue
    const b=bloque(o.textos,size), base=size/mayor-.04*(o.textos.length-1)
    if(base+EXTRA<=nota) continue
    // La franja en la que la cabeza muerde es estrecha: el paso va con el tamaño de la letra.
    const paso=Math.max(W/w,size*.02), primero=Math.max(H*.02,cima-b.alto)
    const sitios=new Set([0,-.07,.07,-.15,.15].map(d=>Math.min(W-margen-b.ancho/2,Math.max(margen+b.ancho/2,persona+d*W))))
    for(const cx of sitios){
      const centrado=base-.6*Math.abs(cx-persona)/W
      if(centrado+EXTRA<=nota) continue
      for(let top=primero;top<=H*.96-b.alto;top+=paso){
        const g=situar(b,cx,top), grueso=tapado(medio,g,3)
        // Al bajar solo se tapa más.
        if(grueso.total>.3) break
        if(grueso.letra>MAX_LETRA+.02||grueso.total>MAX_TOTAL+.01) continue
        const cada=mascaras.map(m=>tapado(m,g))
        const max=k=>Math.max(...cada.map(t=>t[k]))
        if(max('letra')>MAX_LETRA||max('total')>MAX_TOTAL||max('arriba')>MAX_ARRIBA) continue
        if(max('letra')<MIN_LETRA||max('total')<MIN_TOTAL) continue
        // Mejor si se tapa algo casi siempre, no solo en el instante en que la persona se asoma.
        const valor=centrado+Math.min(mediana(cada,'total'),.04)+(casiSiempre(cada)?.25:0)
        if(valor>nota){nota=valor;mejor={...g,delante:false,tapado:{letra:max('letra'),total:max('total')}}}
      }
    }
  }
  return mejor
}

// Si así no cabe: donde se lea entero, a ser posible rozando a la persona.
function dondeSeLea(opciones,silueta){
  const corto=Math.min(W,H), tope=corto*.4, margen=W*.035
  let mejor=null,nota=-Infinity
  for(const factor of [1,.86,.74,.63,.54,.46,.39,.33]) for(const o of opciones){
    const size=Math.min(tope,o.size)*factor
    if(size<corto*.08) continue
    const b=bloque(o.textos,size), base=size/tope-.04*(o.textos.length-1)
    for(const centro of [.5,.38,.62,.26,.74]) for(let top=H*.035;top<=Math.min(H*.66,H*.96-b.alto);top+=H*.02){
      const cx=Math.min(W-margen-b.ancho/2,Math.max(margen+b.ancho/2,W*centro))
      const sinSolape=base-.12*Math.abs(cx/W-.5)-.2*top/H
      if(sinSolape+.15<=nota) continue
      const g=situar(b,cx,top), grueso=tapado(silueta,g,3)
      if(grueso.letra>MAX_LETRA||grueso.total>MAX_TOTAL) continue
      const t=tapado(silueta,g)
      if(t.letra>MAX_LETRA||t.total>MAX_TOTAL) continue
      const valor=sinSolape+(t.total>.008?.15:0)
      if(valor>nota){nota=valor;mejor={...g,delante:false,tapado:t}}
    }
  }
  return mejor
}

// El color de la marca puede ser el mismo que el de la pared de detrás. Si alguna letra se pierde en
// algún instante, se usa su versión clara y, si tampoco basta, un borde que contrasta con el color.
const luz=(r,g,b)=>{
  const [x,y,z]=[r,g,b].map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return .2126*x+.7152*y+.0722*z
}
function teñir(g,mascaras){
  const s=w/W, letras=[]
  fondos.forEach((d,k)=>{
    for(const l of g.lineas) for(const [signo,dx] of l.letras){
      const q=glifo(signo,g.size*s,fuente,'alphabetic'), x0=Math.round((l.x+dx)*s), y0=Math.round(l.y*s), luces=[]
      for(let i=0;i<q.length;i+=6){
        const x=x0+q[i], y=y0+q[i+1], j=y*w+x
        if(x>=0&&x<w&&y>=0&&y<h&&mascaras[k][j]<128) luces.push(luz(d[4*j],d[4*j+1],d[4*j+2]))
      }
      if(luces.length) letras.push(luces)
    }
  })
  // Una letra se pierde si más de una quinta parte se confunde con lo que tiene detrás.
  const seLee=hex=>{
    const a=luz(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
    return letras.every(luces=>luces.filter(b=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05)<3).length<=luces.length*.2)
  }
  if(seLee(gold)) return ''
  if(claro!==gold&&seLee(claro)){ g.color=claro; return 'sale más claro, '+claro+'.' }
  g.borde=true
  return 'lleva un borde para que se distinga.'
}

// alfas: máscaras (base64) de varios instantes del tramo. El texto queda quieto.
function colocarTexto(palabras,alfas){
  const mascaras=alfas.map(a=>Uint8Array.fromBase64(a)), silueta=unir(mascaras)
  const corto=Math.min(W,H), margen=W*.035
  // Una «A» sola en su línea parece otro rótulo: esos repartos no valen.
  const opciones=repartos(palabras).filter(t=>t.length<2||t.every(x=>x.length>=3)).map(textos=>{
    const medida=bloque(textos,100)
    return {textos,size:Math.min(corto*.55,100*(W-2*margen)/medida.ancho,100*H*.45/medida.alto)}
  })
  const mayor=Math.max(...opciones.map(o=>o.size)), texto=palabras.join(' ')
  // Más pequeño que esto no se lee en un móvil: hay que pedir otro texto.
  if(mayor<corto*.08) return {texto,ilegible:true}
  let mejor=detrasDeLaPersona(opciones,mayor,mascaras,silueta)??dondeSeLea(opciones,silueta)
  if(!mejor){
    // No hay sitio detrás: delante y abajo, que es donde menos tapa una cara.
    const o=opciones.reduce((a,b)=>b.size>a.size?b:a)
    const b=bloque(o.textos,Math.min(o.size,corto*.26))
    mejor={...situar(b,W/2,Math.min(H*.95-b.alto,H*(apaisado?.76:.72)-b.alto/2)),delante:true,tapado:{letra:0,total:0}}
  }
  // Solo parece detrás si la persona lo tapa casi siempre, no en un instante suelto.
  mejor.solapa=!mejor.delante&&casiSiempre(mascaras.map(m=>tapado(m,mejor)))
  const color=mejor.delante?'':teñir(mejor,mascaras)
  fondos=[]
  plan.push(mejor)
  return {texto,delante:mejor.delante,solapa:mejor.solapa,letra:mejor.tapado.letra,color}
}

// Un rótulo de «cifras» en los píxeles del vídeo, con las mismas medidas que usa txt().
function rotulo(texto,x,y,size,max,d,cara){
  c.font=cara(size)
  const ancho=c.measureText(texto).width
  const px=size*Math.min(1,max/ancho)*zoom
  c.font=cara(px)
  const l=linea(texto,W/2+(x-540)*zoom-c.measureText(texto).width/2,H/2+(y-960+d)*zoom,px,cara)
  return {...l,size:px,cara,base:'middle'}
}
// Los tres textos de una tarjeta, desplazados d en vertical.
function tarjeta(i,d){
  const x=[222-lateral,858+lateral][i]
  return [rotulo(p.items[i],x,501,48,310,d,fuenteRotulo),
    rotulo(p.valores[i],x,670,253,367,d,fuente),
    rotulo(p.unidad,x,790,59,250,d,fuenteRotulo)]
}

// «cifras»: las tarjetas van detrás solo si cada rótulo y cada número se siguen leyendo.
function colocarCifras(alfas){
  const mascaras=alfas.map(a=>Uint8Array.fromBase64(a))
  const tapa=d=>{
    const g={lineas:[...tarjeta(0,d),...tarjeta(1,d)]}
    return Math.max(...mascaras.map(m=>tapado(m,g).letra))
  }
  const sitio=(p.desplazamiento===undefined?[0,-150,-300]:[p.desplazamiento]).find(d=>tapa(d)<=MAX_LETRA)
  p.delante=sitio===undefined
  // Si no caben detrás van abajo, como dice el aviso: un ajuste a mano podía dejarlas cortadas.
  p.desplazamiento=sitio??Math.round(H*.22/zoom)+290
  return {delante:p.delante}
}

// Comprobación de cada fotograma dibujado contra su propia máscara.
function vigilar(alfa){
  if(!actual) return
  const t=tapado(alfa,actual)
  if(!peor.hay||t.letra>peor.letra) peor={...t,t:clock.t,hay:true}
}
