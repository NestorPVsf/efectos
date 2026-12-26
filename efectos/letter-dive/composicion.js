c.resetTransform()
const paso=cl((u-.56)/.44)**3, llegada=ease(u*4)
const k=1+.22*(1-llegada)+.018*Math.sin(u*11)+paso*3.8
const x=W/2,y=H*.41,rx=Math.min(W*.244,H*.37),ry=H*.225
c.globalAlpha=1
box(0,0,W,H,0,ink)
c.save()
c.translate(x,y)
c.scale(k,k)
// La O central de HOY es el portal. Las letras laterales salen del campo al acercarse.
// Reservar el margen en pantalla incluso durante la entrada. Al iniciar
// la inmersión, las letras acompañan al bisel fuera del plano.
const limite=W*.46/(k-3.8*cl((u-.7)/.3)**3)
const inicio=Math.min(rx*1.46+W*.01,limite-W*.065)
for(const lado of [-1,1]){
 const letra=lado<0?p.izquierda:p.derecha
 c.save()
 c.font='900 '+H*.49+'px Any'
 c.textAlign='center'
 c.textBaseline='middle'
 const m=c.measureText(letra)
 const ancho=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
 c.translate(lado*(inicio+limite)/2,0)
 c.scale(Math.min(.96,(limite-inicio)/Math.max(1,ancho)),1)
 c.fillStyle=claro
 c.fillText(letra,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,0)
 c.restore()
}
for(let i=0;i<=12;i++){
 const r=i/12
 c.beginPath()
 c.ellipse(0,0,rx*(1.46-.09*r),ry*(1.48-.08*r),0,0,2*Math.PI)
 c.fillStyle=i===12?claro:i===0?cream:'rgba(30,18,40,.35)'
 c.fill()
}
const brillo=c.createLinearGradient(-rx,-ry,rx,ry)
brillo.addColorStop(0,'#ffffffaa');brillo.addColorStop(.36,'#ffffff00');brillo.addColorStop(1,'#00000066')
c.fillStyle=brillo;c.fill()
for(let i=5;i>=0;i--){
 c.beginPath();c.ellipse(0,0,rx*(1+i*.025),ry*(1+i*.024),0,0,Math.PI*2)
 c.fillStyle=i===5?cream:i%2?ink:gold;c.fill()
}
c.clip()
c.resetTransform()
const z=1+.07*Math.sin(Math.PI*paso)
c.drawImage(source,x*(1-z),y*(1-z),W*z,H*z)
c.restore()
c.globalAlpha=ease((u-.09)*7)*(1-ease((u-.53)*6))
txt(p.titulo,x,H*.78,Math.min(W*.14,H*.088),cream,W*.83)
c.globalAlpha=1-llegada
c.drawImage(source,0,0)
