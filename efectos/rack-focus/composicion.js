c.resetTransform()
const pulso=suave(u/.12)*suave((1-u)/.21)
const foco=suave((u-.17)/.27)
const radio=Math.min(W,H)*p.desenfoque/1080*pulso
const fondo=limpio(),persona=separar()
c.globalAlpha=pulso
const r=radio*foco*(1+.06*Math.sin(u*17))
c.filter='blur('+r+'px) brightness('+(1-.19*foco)+')'
c.drawImage(fondo,-r*2,-r*2,W+4*r,H+4*r)
c.globalAlpha=1
c.filter='blur('+radio*(1-foco)+'px)'
c.drawImage(persona,0,0)
