c.resetTransform()
const punta=cabeza()
const abre=suave(u/.19),sale=suave((u-.8)/.2)
const hoja=window.papel??=lienzo(W,H)
if(!window.grano){
  hoja.fillStyle='#fff5de';hoja.fillRect(0,0,W,H)
  hoja.fillStyle='#786a4e21'
  for(let j=0;j<26000;j++) hoja.fillRect(ruido(j)*W,ruido(j+29000)*H,W*.002,H*.0009)
  hoja.fillStyle='#5e99ad33'
  for(let y=0;y<H;y+=H*.036) hoja.fillRect(0,y,W,1)
  window.grano=true
}
c.globalAlpha=1
c.beginPath()
for(let j=0;j<=60;j++) c.lineTo(j*W/60,H*(1.12*abre-.1+.06*j/60+.02*ruido(j)-1.15*sale))
c.lineTo(W,0);c.lineTo(0,0);c.clip()
c.drawImage(hoja.canvas,0,0)
const lateralizar=window.alLado??=apaisado&&punta.y<.237*H
const letra=p.palabra,alto=lateralizar?H*.145:Math.min(H*.14,Math.max(.055*H,punta.y-.145*H))
const fuente=n=>'900 '+n+'px Any'
c.font=fuente(100)
const m=c.measureText(letra)
const tam=Math.min(100*W*(lateralizar?.345:.82)/m.width,100*alto/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
c.font=fuente(tam)
const medida=c.measureText(letra),largo=medida.width
const avance=suave((u-.105)/.43),linea=suave((u-.47)/.16)
c.save()
c.translate(W*(lateralizar?.23:.5),H*(lateralizar?.25:.147)+medida.actualBoundingBoxAscent+H*.002*Math.sin(t*6))
c.rotate(-.021)
c.textAlign='center'
c.lineJoin='round'
c.save()
c.beginPath();c.rect(-W*.5,-H,W*.5-largo/2+avance*(largo+tam*.06),2*H);c.clip()
c.strokeStyle=ink
for(let j=0;j<6;j++){
  c.globalAlpha=.35
  c.lineWidth=tam*.009
  c.strokeText(letra,tam*.018*(ruido(j)-.5),tam*.018*(ruido(j+10)-.5))
}
c.globalAlpha=.85
const trama=window.rayas??=lienzo(9,9)
trama.fillStyle=ink
for(let j=0;j<9;j++) trama.fillRect(0+8-j,j,1,1)
c.fillStyle=c.createPattern(trama.canvas,'repeat')
c.fillText(letra,0,0)
c.restore()
c.lineCap='round';c.lineWidth=tam*.067;c.strokeStyle=gold
c.beginPath();c.moveTo(-largo*.52,tam*.11)
c.quadraticCurveTo(-largo*.52+linea*largo*.51,tam*.04,largo*(1.04*linea-.52),tam*.095)
if(linea)c.stroke()
if(avance>0&&avance<1){
  c.translate(largo*(avance-.5),-alto*(.49+.43*Math.sin(90*avance)))
  c.rotate(.57)
  c.fillStyle=ink;c.beginPath();c.moveTo(0,0);c.lineTo(-tam*.043,-tam*.13);c.lineTo(tam*.043,-tam*.13);c.fill()
  box(-tam*.043,-tam*.57,tam*.086,tam*.45,tam*.012,gold)
}
c.restore()
cut()
