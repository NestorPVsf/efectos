// El sitio lo decide texto.js mirando la silueta; aquí solo se dibuja.
const n=plan.length, i=Math.min(n-1,Math.floor(u*n)), g=plan[i]
// Cada tanda entra en dos décimas, y desde su primer fotograma ya se ve algo.
const dentro=t-p.entrada-i*p.duracion/n
const entra=ease((dentro+1/p.fps)/.2), k=.95+.05*entra
actual=g.delante?null:escalado(g,k)
c.resetTransform();c.globalAlpha=entra
c.translate(g.cx,g.cy);c.scale(k,k);c.translate(-g.cx,-g.cy)
c.font=fuente(g.size);c.textAlign='left';c.textBaseline='alphabetic'
c.fillStyle=g.color||(M.tinta?gold:amber(g.y0,g.alto))
if(g.delante||g.borde){
  c.lineJoin='round';c.lineWidth=g.size*(g.delante?.14:.08);c.strokeStyle=sobre
  for(const l of g.lineas)c.strokeText(l.texto,l.x,l.y)
}
for(const l of g.lineas)c.fillText(l.texto,l.x,l.y)
if(!g.delante)cut()
