c.resetTransform()
const g=c.createRadialGradient(W/2,H*.38,0,W/2,H*.38,Math.max(W,H)*.65)
g.addColorStop(0,'#251824ec');g.addColorStop(1,'#06040cff')
c.globalAlpha=p.oscuridad*ease(u*3)
box(0,0,W,H,0,g)
c.globalAlpha*=.06
box(0,0,W,H,0,p.color)
cut()
