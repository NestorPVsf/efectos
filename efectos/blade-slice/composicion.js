c.resetTransform()
c.globalAlpha=1
const filo=cl(u/.19), golpe=cl((u-.14)/.22)
const d=(ease(golpe)+.13*Math.sin(golpe*Math.PI))*(1-cl((u-.69)/.26)**3)
const dx=W*.101*d,dy=H*.044*d,pendiente=-.22*H/W
const medio=H*.654
box(0,0,W,H,0,ink)
c.save()
c.translate(W/2,medio)
c.rotate(Math.atan(pendiente))
box(-W, -H*.043*d,2*W,H*.086*d,0,gold)
if(d>.6){
 c.globalAlpha=cl((d-.6)*2.5)
 txt(p.titulo,0,0,H*.064,sobre,W*.48)
}
c.restore()
for(const s of [-1,1]){
 c.save()
 c.translate(s*dx,s*(dy+pendiente*dx))
 c.beginPath()
 c.moveTo(-W,medio-1.5*W*pendiente)
 c.lineTo(2*W,medio+1.5*W*pendiente)
 c.lineTo(2*W,H*2*s);c.lineTo(-W,H*2*s);c.clip()
 const z=1+.24*d+.016*Math.sin(u*22)*d
 c.drawImage(source,W*(1-z)/2,medio*(1-z),W*z,H*z)
 c.strokeStyle=cream;c.lineWidth=H*.005*d;c.stroke()
 c.restore()
}
const punta=u<.6?filo:cl((u-.66)/.33)
c.globalAlpha=(u<.6?1-ease((u-.19)*7):.55)*Math.sin(Math.PI*punta)
c.translate(W*punta,medio+W*(punta-.5)*pendiente)
c.rotate(Math.atan(pendiente))
c.shadowColor=gold;c.shadowBlur=H*.022
c.fillStyle='white'
for(const giro of [0,Math.PI/2]){
 c.rotate(giro)
 const l=giro?H*.07:W*.72
 c.beginPath();c.moveTo(-l,0);c.lineTo(0,-H*.009);c.lineTo(l*.48,0);c.lineTo(0,H*.009);c.fill()
}
