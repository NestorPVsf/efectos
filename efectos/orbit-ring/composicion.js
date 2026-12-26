const letras=Array.from(String(p.palabra).toUpperCase()),n=letras.length+1
const vuelta=Math.PI*2, radio=Math.min(W*.39,H*.56)
const alto=.174*H,centro=.51*H+p.desplazamiento*zoom
const fase=vuelta*(.25-.66*(u-.5)-.08*(1-a))
c.resetTransform()
c.globalAlpha=a*ease((1-u)*8)
c.translate(W/2,centro)
const k=.76+.24*a+.036*Math.sin(Math.PI*cl(u*4))
c.scale(k,k)
for(const frente of [false,true]){
 // The far half of a real ring shows its inside face: darker, with mirrored glyphs.
 c.save();if(!frente)c.filter='brightness(.55)'
 c.beginPath();c.ellipse(0,0,radio,alto,0,frente?0:Math.PI,frente?Math.PI:vuelta)
 c.lineWidth=4*zoom;c.strokeStyle=claro+'bc';c.stroke()
 for(let i=0;i<3*n;i++){
   const ang=fase-(i-(n-2)/2)*vuelta/(3*n),z=Math.sin(ang)
   if((z>=0)!==frente)continue
   const x=Math.cos(ang),size=Math.min(148*zoom,radio*1.86/n)*(1+.26*z)
   c.save();c.translate(radio*x,alto*z)
   c.rotate(Math.atan2(alto*x,radio*Math.max(.2,Math.abs(z)))*(frente?-1:1))
   c.scale((frente?1:-1)*(.34+.66*Math.abs(z)),1)
   c.shadowColor=ink;c.shadowBlur=12*zoom;c.shadowOffsetY=5*zoom
   const letra=letras[i%n]
   if(letra===undefined)box(-size*.13,-size*.13,size*.26,size*.26,size*.13,claro)
   else txt(letra,0,size*.05,size,Math.floor(i/n)===0?claro:cream,size*.96,'center','Any',size*.18)
   c.restore()
 }
 c.restore()
 if(!frente)cut()
}
