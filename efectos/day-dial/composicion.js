const visible=a*ease((1-u)*7),turn=2*Math.PI*(u+.04*Math.sin(6*u))
c.resetTransform()
c.globalAlpha=visible
box(0,0,W,H,0,ink+'b8')
c.translate(W/2,H*.407)
const k=Math.min(W*.46,H*.308)/500*(.65+.35*a+.045*Math.sin(Math.PI*cl(u*4)))
c.scale(k,k)
c.shadowColor=claro+'79';c.shadowBlur=42*zoom
box(-500,-500,1000,1000,500,claro)
c.shadowColor='transparent'
box(-490,-490,980,980,490,ink)
const sombra=c.createConicGradient(turn-Math.PI/2,0,0)
sombra.addColorStop(0,ink);sombra.addColorStop(.52,ink)
sombra.addColorStop(.96,claro);sombra.addColorStop(1,cream)
box(-483,-483,966,966,483,sombra)
box(-350,-350,700,700,350,ink+'ad',cream+'90')
for(let i=0;i<60;i++){
 const mayor=i%5===0,ang=i*Math.PI/30
 c.save();c.rotate(ang)
 box(mayor?-6:-2,-472,mayor?12:4,mayor?45:20,3,cream)
 c.restore()
 if(mayor){
   c.shadowColor=ink;c.shadowBlur=9*zoom
   txt(i/5||12,394*Math.sin(ang),-394*Math.cos(ang),59,cream,800,'center','Inter',10)
   c.shadowColor='transparent'
 }
}
c.save();c.rotate(turn)
box(-5,-500,10,500,5,cream)
box(-18,-509,36,36,18,claro,ink)
c.restore()
cut()
c.resetTransform();c.translate(W/2,H*.708+p.desplazamiento*zoom);c.scale(zoom,zoom)
box(-171,-64,342,128,64,ink,claro)
txt(p.titulo,0,5,81,claro,280)
