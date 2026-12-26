// Coordenadas de vídeo. Las capas se reutilizan entre fotogramas.
const figura=lienzo(W,H), reducido=lienzo(w,h)
function separar(){
  figura.globalCompositeOperation='copy'
  figura.drawImage(source,0,0)
  figura.globalCompositeOperation='destination-in'
  figura.drawImage(mask.canvas,0,0,W,H)
  return figura.canvas
}
function suave(x){
  const k=cl(x)
  return k*k*(3-2*k)
}
function ruido(i){
  const x=Math.sin(i*12.9898+78.233)*43758.5453
  return x-Math.floor(x)
}
let cima
function cabeza(){
  const alfa=mask.getImageData(0,0,w,h).data
  let suma=0,n=0,y=0
  for(;y<h;y++){
    for(let x=0;x<w;x++) if(alfa[4*(y*w+x)+3]>160){suma+=x;n++}
    if(n>w*.035) break
    suma=n=0
  }
  if(!n) return cima||{x:W/2,y:H*.25}
  for(let j=y+1;j<Math.min(h,y+h*.055);j++)
    for(let x=0;x<w;x++) if(alfa[4*(j*w+x)+3]>160){suma+=x;n++}
  const x=W*suma/n/w,alto=H*y/h,k=1-Math.exp(-22/p.fps)
  cima=cima?{x:cima.x+k*(x-cima.x),y:cima.y+k*(alto-cima.y)}:{x,y:alto}
  return cima
}

// Prolonga las líneas horizontales del decorado. Se descarta el contorno
// (pelo, reflejos) y los huecos interiores, por ejemplo entre brazo y pecho.
const fondoPlano=lienzo(w,h)
function limpio(){
  reducido.clearRect(0,0,w,h)
  reducido.filter='blur('+Math.max(w,h)*.009+'px)'
  reducido.drawImage(mask.canvas,0,0)
  reducido.filter='none'
  const alfa=reducido.getImageData(0,0,w,h).data
  fondoPlano.drawImage(source,0,0,w,h)
  const imagen=fondoPlano.getImageData(0,0,w,h), rgb=imagen.data
  let ultima=-1
  for(let y=0;y<h;y++){
    const fila=y*w
    let izq=0,der=w-1
    while(izq<w&&alfa[4*(fila+izq)+3]<3) izq++
    while(der>=0&&alfa[4*(fila+der)+3]<3) der--
    if(!izq&&der===w-1) continue
    for(let x=izq;x<=der;x++){
      const a=izq?izq-1:der+1,b=der<w-1?der+1:a
      const k=suave((x-izq+1)/(der-izq+2))
      for(let j=0;j<3;j++)
        rgb[4*(fila+x)+j]=rgb[4*(fila+a)+j]*(1-k)+rgb[4*(fila+b)+j]*k
    }
    // Si la persona ocupa toda la fila, interpolar entre las dos más cercanas.
    for(let z=ultima+1;z<y;z++){
      const k=ultima<0?1:suave((z-ultima)/(y-ultima))
      for(let j=0;j<w*4;j++)
        rgb[4*z*w+j]=rgb[4*Math.max(0,ultima)*w+j]*(1-k)+rgb[4*fila+j]*k
    }
    ultima=y
  }
  for(let y=ultima+1;y<h;y++){
    if(ultima<0) for(let j=4*y*w;j<4*(y+1)*w;j++) rgb[j]=j%4===3?255:45
    else rgb.copyWithin(4*y*w,4*ultima*w,4*(ultima+1)*w)
  }
  fondoPlano.putImageData(imagen,0,0)
  return fondoPlano.canvas
}
