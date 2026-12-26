c.resetTransform()
const paso=Math.max(7,Math.min(W,H)/62), nx=Math.ceil(W/paso),ny=Math.ceil(H/paso)
const letras=Array.from(p.signos)
const luz=window.muestra??=lienzo(nx,ny)
luz.drawImage(source,0,0,nx,ny)
const rgb=luz.getImageData(0,0,nx,ny).data
const rostro=cabeza()
c.font='bold '+paso*1.1+'px '+(M.letra?'Any':'monospace')
c.textAlign='center';c.textBaseline='middle'
for(let j=0;j<ny;j++){
  const y=(j+.5)*paso
  for(let i=0;i<nx;i++){
    const x=(i+.5)*paso, id=j*nx+i, k=id*4
    const fila=j/ny+.09*ruido(i)
    const pasoLuz=(u*1.45-ruido(i)+2)%1.25
    const brillo=Math.max(0,1-Math.abs(pasoLuz-fila)*12)
    const v=suave(u*5+fila-1.11)*suave((1-u)*5-fila)
    if(!v) continue
    const tono=(rgb[k]*.3+rgb[k+1]*.6+rgb[k+2]*.1)/255
    const cara=Math.hypot((x-rostro.x)/(.21*H),(y-rostro.y-.15*H)/(.21*H))
    const peso=suave((cara-.38)*2)
    c.globalAlpha=v*(.46+.52*peso)
    c.fillStyle='#061521'
    c.fillRect(i*paso,j*paso,paso+1,paso+1)
    c.fillStyle=brillo>.6?'#fff':claro
    c.globalAlpha=v*(.53+.47*peso)*cl(.12+tono**1.5+brillo)
    c.fillText(letras[Math.floor(ruido(id+nx*ny*Math.floor(t*5+ruido(id)))*letras.length)],x,y)
  }
}
c.globalAlpha=1;c.globalCompositeOperation='destination-in'
c.drawImage(mask.canvas,0,0,W,H)
