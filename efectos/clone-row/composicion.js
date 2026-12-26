c.resetTransform()
const persona=separar(), centro=cabeza()
const borde=figura.createLinearGradient(0,H*.69,0,H)
borde.addColorStop(0,'black');borde.addColorStop(1,'transparent')
figura.fillStyle=borde
figura.fillRect(0,0,W,H)
const paso=Math.min(centro.x,W-centro.x)*.91/(1+.69*(p.copias-1))
for(let i=p.copias;i>=1;i--){
  const retraso=(i-1)/p.copias*.21
  const k=cl((u-retraso)/.23), fin=suave((1-u-retraso*.6)/.19)
  const salto=(1+2.6*(k-1)**3+1.6*(k-1)**2)*fin
  if(!salto) continue
  for(const lado of [-1,1]){
    c.save()
    c.globalAlpha=suave(k*3)*fin
    const dx=lado*paso*(1+.69*(i-1)),dy=H*(-.044*i+.005*Math.sin(t*5-i))
    c.translate(centro.x+dx*salto,centro.y+dy*salto)
    const s=1-(1-.78**i)*salto
    c.scale(s,s)
    c.shadowColor=M.tinta?gold+'66':'#080c18aa';c.shadowBlur=W*.023
    c.filter='saturate('+(1-.16*i)+') brightness('+(1-.085*i)+')'
    c.drawImage(persona,-centro.x,-centro.y)
    c.restore()
  }
}
cut()
