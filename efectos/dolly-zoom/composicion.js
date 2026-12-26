c.resetTransform()
const v=suave(u/.57)*suave((1-u)/.28)
const k=1+(p.aumento-1)*v*(1+.033*Math.sin(u*14))
c.globalAlpha=suave(u/.04)*suave((1-u)/.03)
c.filter='blur('+v*H*.004+'px)'
c.translate(W*.5,H*.27)
c.scale(k,k)
c.drawImage(limpio(),-W*.5,-H*.27,W,H)
c.resetTransform()
c.filter='none'
cut()
