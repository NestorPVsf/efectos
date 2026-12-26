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

// Excluir también el borde suave del pelo. Cada nivel promedia solo el
// decorado visible (alfa premultiplicado). Al volver a subir, el color
// interpolado entra por detrás de los huecos y conserva el detalle exterior.
const niveles=[]
function limpio(margen=.009){
  reducido.clearRect(0,0,w,h)
  reducido.filter='blur('+Math.max(w,h)*margen+'px)'
  reducido.drawImage(mask.canvas,0,0)
  reducido.filter='none'
  const borde=reducido.getImageData(0,0,w,h)
  for(let i=3;i<borde.data.length;i+=4)
    borde.data[i]=Math.min(255,borde.data[i]*18)
  reducido.putImageData(borde,0,0)
  const fondo=niveles[0]??=lienzo(W,H)
  fondo.globalCompositeOperation='copy'
  fondo.drawImage(source,0,0)
  fondo.globalCompositeOperation='destination-out'
  fondo.drawImage(reducido.canvas,0,0,W,H)
  let a=W,b=H,n=0
  while(a>1||b>1){
    a=Math.ceil(a/2); b=Math.ceil(b/2)
    const nivel=niveles[++n]??=lienzo(a,b)
    nivel.globalCompositeOperation='copy'
    nivel.drawImage(niveles[n-1].canvas,0,0,a,b)
  }
  const pixel=niveles[n].getImageData(0,0,1,1).data
  niveles[n].fillStyle=pixel[3]?'rgb('+pixel.slice(0,3).join(',')+')':'#2d2d2d'
  niveles[n].fillRect(0,0,1,1)
  while(n){
    const grande=niveles[n-1]
    grande.globalCompositeOperation='destination-over'
    grande.drawImage(niveles[n--].canvas,0,0,grande.canvas.width,grande.canvas.height)
  }
  return fondo.canvas
}
