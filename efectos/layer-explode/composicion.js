c.resetTransform()
c.globalAlpha=1
const r=cl(u/.33),d=(ease(r)+.1*Math.sin(r*Math.PI))*(1-ease((u-.71)/.29))
const giro=d*(1+.045*Math.sin(u*11))
box(0,0,W,H,0,'#111424')
for(let i=0;i<36;i++)for(let j=0;j<52;j++)
 box(i*W/35,j*H/51,W*.002,W*.002,0,'#ffffff50')

// El fondo desenfocado evita repetir la silueta detrás del primer plano.
const fondo=lienzo(W,H),persona=lienzo(W,H)
// Prolongamos los dos laterales hacia el centro antes de desenfocar.
const pared=lienzo(W,H)
pared.drawImage(source,0,0)
pared.globalAlpha=cl(d*3)
for(const i of [0,1])
 pared.drawImage(source,W*i*.8,0,W*.2,H,W*i/2,0,W/2,H)
fondo.filter='blur('+Math.round(.052*H*d)+'px) saturate('+(1+.45*d)+')'
fondo.drawImage(pared.canvas,-W*.18*d,-H*.18*d,W*(1+.36*d),H*(1+.36*d))
persona.drawImage(source,0,0)
persona.globalCompositeOperation='destination-in'
persona.drawImage(mask.canvas,0,0,W,H)
for(let i=0;i<4;i++){
 c.save()
 const cx=W*(.5+(.192-i*.12)*giro),cy=H*(.5+(i-1.5)*.043*d)
 const sx=1-(.52-i*.018)*d,sy=1-(.36-i*.023)*d
 c.translate(cx,cy)
 c.transform(sx,.078*giro*H/W,-.035*giro*W/H,sy,0,0)
 c.translate(-W/2,-H/2)
 c.shadowColor='#08081999';c.shadowBlur=W*.036*d;c.shadowOffsetX=W*.025*d
 if(i===0)c.drawImage(fondo.canvas,0,0)
 if(i===1){
  c.globalAlpha=d
  box(0,0,W,H,0,gold+'27')
  for(let j=0;j<=12;j++)box(W*j/12,0,W*.0015,H,0,gold+'80')
 }
 if(i===2)c.drawImage(persona.canvas,0,0)
 c.shadowBlur=0;c.shadowOffsetX=0
 c.globalAlpha=cl(d)
 c.strokeStyle=i===3?gold:cream;c.lineWidth=W*.003
 c.strokeRect(0,0,W,H)
 if(i===3){
  for(const x of [0,W])for(const y of [0,H])box(x-W*.011,y-W*.011,W*.022,W*.022,0,gold)
  box(0,H*.695,W,H*.115,0,gold)
  txt(p.titulo,W/2,H*.754,Math.min(W*.139,H*.105),sobre,W*.93)
 }
 c.restore()
}
