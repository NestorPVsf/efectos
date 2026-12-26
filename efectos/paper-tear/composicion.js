imprimir(0)
if(u>.46) rasgar()

function rasgar(){
 const hoja=lienzo(W,H)
 hoja.drawImage(c.canvas,0,0)
 const avance=cl((u-.46)/.34),abrir=cl((u-.54)/.45)**2
 // Mantener los ojos a la altura de la foto al abrirse la primera rendija.
 const desplazado=1-ease((u-.66)/.29)
 const escalaFoto=1+.42*desplazado
 c.drawImage(source,W*(1-escalaFoto)/2,0,W*escalaFoto,H*escalaFoto)
 const paso=Math.max(2,H/360)
 for(const s of [-1,1]){
  c.save()
  c.translate(s*W*abrir*.69,0)
  const borde=new Path2D()
  borde.moveTo(W*(.5+s),-H)
  for(let j=0;j<=H/paso+1;j++){
   const y=j*paso
   const fibra=.011*Math.sin(j*.33)+.008*Math.cos(j*8.15)+.004*Math.sin(j*127)
   const curva=.5+.032*Math.sin(y/H*9)+fibra
   const hueco=Math.max(0,avance*1.35-y/H)*avance
   borde.lineTo(W*(curva+s*hueco*.135),y)
  }
  borde.lineTo(W*(.5+s),H*2);borde.closePath()
  c.shadowColor='#160A0699';c.shadowBlur=H*.023*avance;c.shadowOffsetX=-s*H*.01*avance
  c.fillStyle='#fffef4';c.fill(borde)
  c.shadowColor='transparent'
  c.clip(borde)
  c.drawImage(hoja.canvas,0,0)
  if(avance){
   c.beginPath();c.rect(-W,0,3*W,H*avance*1.35);c.clip()
   c.strokeStyle='#fffdf2';c.lineWidth=W*.022;c.stroke(borde)
   c.strokeStyle='#D3C4B7';c.lineWidth=W*.005;c.stroke(borde)
  }
  c.restore()
 }
}
