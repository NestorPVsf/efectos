const pick=ease((u-.12)*12),out=ease((u-.81)*6)
const drag=ease((u-.25)*5)-ease((u-.61)*5)
const dx=drag*(.095+.006*Math.sin(u*32))*Math.min(W,H)
const dy=-.034*H*drag
c.resetTransform()
// Al levantar la silueta, el tablero cubre por completo su posición anterior.
const tablero=pick*(1-out)
c.globalAlpha=tablero
box(0,0,W,H,0,ink)
for(let x=W/2% (54*zoom);x<W;x+=54*zoom)
 for(let y=0;y<H;y+=54*zoom)box(x,y,4*zoom,4*zoom,2*zoom,cream+'48')
if(!drag)cut()
if(drag>0){
 c.globalAlpha=1
 // La máscara se traslada con la persona. El pie del plano queda anclado.
 const persona=lienzo(W,H)
 persona.drawImage(source,0,0)
 persona.globalCompositeOperation='destination-in'
 persona.drawImage(mask.canvas,0,0,W,H)
 c.save()
 c.setTransform(1,0,-dx/H,1-dy/H,dx,dy)
 c.drawImage(persona.canvas,0,0)
 c.restore()
}
const ancho=Math.min(W*.66,H*.44),x=W/2+dx*.6,y=.18*H+dy*.82
c.translate(x,y)
c.scale(zoom,zoom)
const r=ancho/zoom/2,b=.49*H/zoom-dy*.5/zoom
c.globalAlpha=tablero
c.lineWidth=5;c.strokeStyle=claro;c.strokeRect(-r,0,r*2,b)
for(const i of [-r,0,r])for(const j of [0,b/2,b])
 if(i||j!==b/2)box(i-13,j-13,26,26,5,cream,ink)
c.globalAlpha=a*(1-out)
c.translate(-r+135*(1-ease(u*7)),b+60*(1-ease(u*7))+p.desplazamiento)
const s=1-.23*cl(1-Math.abs(u-.14)*21)+.09*Math.sin(pick*Math.PI)
c.scale(s,s)
c.lineJoin='round';c.lineWidth=8;c.strokeStyle=ink;c.fillStyle=cream
const flecha=new Path2D('M0 0 L18 100 L42 74 L69 117 L91 102 L65 60 L102 52 Z')
c.fill(flecha);c.stroke(flecha)
box(94,71,232,95,34,ink,claro)
label(p.nombre,210,119,53,claro,203)
