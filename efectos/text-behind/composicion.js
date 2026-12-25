// El sitio lo decide texto.js mirando la silueta; aquí solo se dibuja.
const tramo=u*plan.length, g=plan[Math.min(plan.length-1,Math.floor(tramo))]
const entra=ease(Math.min(1,tramo-Math.floor(tramo))*7*Math.max(1,plan.length/2)), k=.95+.05*entra
actual=g
c.resetTransform();c.globalAlpha=entra
c.translate(g.cx,g.cy);c.scale(k,k);c.translate(-g.cx,-g.cy)
c.font=fuente(g.size);c.textAlign='left';c.textBaseline='alphabetic'
c.fillStyle=amber(g.y0,g.alto)
if(g.delante){
  c.lineJoin='round';c.lineWidth=g.size*.14;c.strokeStyle=ink
  for(const l of g.lineas)c.strokeText(l.texto,l.x,l.y)
}
for(const l of g.lineas)c.fillText(l.texto,l.x,l.y)
if(!g.delante)cut()
