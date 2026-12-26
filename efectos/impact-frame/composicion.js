c.resetTransform()
const golpe=ease(u*9),salida=ease((u-.81)/.19)
// Una sola inversión sostenida, sin bucles ni alternancia por fotograma.
const negativo=u>=.32&&u<.6
const papel=negativo?'#101019':'#FFF9E9',tinta=negativo?'#FFF9E9':'#101019'
const z=1+(.09*golpe+.085*Math.sin(Math.PI*cl(u*5)))*(1-salida)
const foto=lienzo(W,H)
foto.drawImage(source,W*(1-z)/2,H*.41*(1-z),W*z,H*z)
const trama=foto.getImageData(0,0,W,H),b=trama.data
const luz=new Uint8Array(W*H),paso=Math.max(2,Math.round(H/190))
for(let j=0;j<luz.length;j++)luz[j]=.3*b[j*4]+.6*b[j*4+1]+.1*b[j*4+2]
for(let j=0;j<luz.length;j++){
 const x=j%W,y=Math.floor(j/W),v=luz[j]
 const borde=Math.abs(v-luz[j+paso])+Math.abs(v-luz[j+paso*W])
 const punto=Math.cos((x+y)*3.14/paso)+Math.cos((x-y)*3.14/paso)
 const claro=v<48||borde>59?0:v>178?1:cl(.53+(v-105)/157+punto*.27)
 const tono=negativo?1-claro:claro
 b[4*j]=16+239*tono;b[4*j+1]=16+233*tono;b[4*j+2]=25+208*tono
}
foto.putImageData(trama,0,0)
c.drawImage(foto.canvas,0,0)
c.save()
c.translate(W/2,H*.414)
c.scale(W,H)
c.fillStyle=tinta
for(let i=0;i<190;i++){
 const ang=i*2.39996+.012*Math.sin(6*u)
 const radio=.244+.21*((i*37)%89)/89+.017*Math.sin(u*11+i)
 c.save();c.rotate(ang);c.beginPath()
 c.moveTo(radio,0);c.lineTo(1,-.002);c.lineTo(1,i%7?.006:.036);c.fill();c.restore()
}
c.restore()
c.strokeStyle=tinta;c.lineWidth=H*.018;c.strokeRect(0,0,W,H)
c.translate(W/2,H*.727)
c.transform(1,-.035*H/W,-.18,1,0,0)
const ancho=Math.min(.76*W,H*.68)*(.85+.15*golpe+.029*Math.sin(13*u))
box(-ancho/2+.011*W,-.052*H,ancho,.136*H,0,gold)
box(-ancho/2,-.068*H,ancho,.136*H,0,tinta)
txt(p.titulo,0,0,H*.138,papel,ancho*.92)
c.resetTransform()
c.globalAlpha=Math.max(1-golpe,salida)
c.drawImage(source,0,0)
