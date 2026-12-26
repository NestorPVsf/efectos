c.resetTransform()
c.globalAlpha=1
const punta=cabeza(),alto=H*(apaisado?.071:.057)
const aire=suave(u/.15)*suave((1-u)/.15)
const inicio=window.alturaInicial??=punta.y
const baja=Math.max(0,H*.16+alto*3-Math.min(inicio,punta.y+H*.01))*aire
if(baja){
  c.save()
  c.translate(0,baja);c.scale(1,-1)
  c.drawImage(source,0,0,W,baja*.4,0,0,W,baja+1)
  c.restore()
  c.drawImage(source,0,baja)
}
const base=Math.min(H*.82,punta.y+baja)
// Solo se recorta por abajo, a la altura de la cabeza: por arriba las etiquetas entran y salen enteras.
c.beginPath();c.rect(0,0,W,base);c.clip()
for(let i=0;i<3;i++){
  const fase=(u-.035-i*.137)/.154
  if(fase<=0) continue
  const salida=suave((u-.72-(2-i)*.043)/.112)
  const golpe=Math.max(0,fase-1)
  const rebote=Math.exp(-5*golpe)*Math.sin(11*golpe)
  const ancho=Math.min(W*.66,alto*(2.5+.34*p.items[i].length))
  const giro=.035*Math.sin(t*7+i)+.09*rebote+.33*salida
  const x=punta.x+alto*(.1*i*Math.sin(t*6)+.12*(i-1)+salida*2)
  const y=base-(i+.5)*alto-(1-cl(fase)**2)*(base-H*.13-i*alto)-alto*(.32*rebote+salida*3)
  c.save()
  c.globalAlpha=suave(fase*2)*(1-salida)
  c.translate(Math.max(ancho*.55,Math.min(W-ancho*.55,x)),y)
  c.rotate(giro)
  c.scale(1+.07*rebote,1-.13*rebote)
  c.shadowBlur=alto*.16;c.shadowColor='#08041877';c.shadowOffsetY=alto*.065
  box(-ancho/2,-alto*.48,ancho,alto*.96,alto*.19,[cream,ink,gold][i])
  c.shadowColor='transparent'
  txt(p.items[i],0,alto*.04,alto*.73,[ink,cream,sobre][i],ancho*.88)
  c.restore()
}
