c.resetTransform()
const llegada=ease(u*5),salida=ease((u-.77)/.23)
const papel='#FFF0D6',tinta='#381633',cx=W/2,cy=.42*H
const rx=Math.min(W*.346,H*.295),ry=.245*H
c.globalAlpha=1
c.translate(cx,cy)
const k=1+.035*(1-llegada)+.009*Math.sin(u*12)+.042*salida
c.scale(k,k);c.rotate(.023*(1-llegada)+.009*Math.sin(u*7))
c.translate(-cx,-cy)
box(-W,-H,3*W,3*H,0,papel)
c.lineWidth=H*.001
c.strokeStyle=gold
for(let j=-10;j<140;j++){
 c.beginPath()
 for(let i=0;i<=200;i++){
  const y=j/122+.045*Math.sin(i*.19+j*.23+u)+.013*Math.cos(i*.32-j*.26)
  c.lineTo(W*i/200,H*y)
 }
 c.stroke()
}
function roseta(x,y,r,s,n){
 c.save();c.translate(x,y);c.scale(r,s)
 c.fillStyle=papel;c.beginPath();c.arc(0,0,1,0,7);c.fill()
 c.lineWidth=.004
 for(let j=0;j<18;j++){
  c.beginPath()
  for(let i=0;i<=720;i++){
   const a=i*Math.PI/360,q=.934+.058*Math.sin(n*a+j*.36+u)
   c.lineTo(q*Math.cos(a),q*Math.sin(a))
  }
  c.stroke()
 }
 c.restore()
}
for(const x of [.09,.91])for(const y of [.07,.93])roseta(x*W,y*H,H*.054,H*.054,12)
roseta(cx,cy,rx*1.23,ry*1.23,42)
c.save()
c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.clip()
const foto=lienzo(W,H)
foto.drawImage(source,0,0)
const grabado=foto.getImageData(0,0,W,H),b=grabado.data
for(let j=0;j<W*H;j++){
 const x=j%W,y=Math.floor(j/W)
 const l=(b[4*j]+2*b[4*j+1]+b[4*j+2])/1020
 const raya=Math.sin(1200*(y+.17*x)/H+4*Math.sin(x*15/W))
 const v=cl((l-.09)*1.31+raya*.18)
 b[j*4]=56+199*v;b[j*4+1]=22+218*v;b[j*4+2]=51+163*v
}
foto.putImageData(grabado,0,0)
c.drawImage(foto.canvas,0,0);c.restore()
c.strokeStyle=tinta;c.lineWidth=H*.004;c.stroke()
for(const m of [.021,.031,.039])c.strokeRect(W*m,H*m,W*(1-2*m),H*(1-2*m))
c.resetTransform()
box(W*.052,H*.715,W*.896,H*.11,0,papel,tinta)
txt(p.titulo,cx,H*.77,H*.095,tinta,W*.86)
c.resetTransform()
c.globalAlpha=Math.max(1-llegada,salida)
c.drawImage(source,0,0)
