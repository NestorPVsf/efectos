// La misma plancha se imprime entera o se recorta por la línea del desgarro.
function pagina(d){
 const papel='#F6ECD6',negro='#221E20'
 const ancho=Math.min(.666*W,H*.79),x=(W-ancho)/2
 box(0,0,W,H,0,papel)
 function columnas(l,r,y,alto,n){
  const paso=(r-l)/n
  for(let i=0;i<n;i++){
   const base=l+i*paso
   if(i)box(base,y,H*.001,alto,0,negro)
   box(base+paso*.09,y,paso*.82,H*.009,0,negro)
   for(let j=0;j*H*.006<alto-H*.02;j++){
    const fin=(j%11===10?.55:.91)-.045*Math.sin(j*73+i)
    if(j%11!==0)box(base+paso*.09,y+H*(.014+j*.006),paso*(fin-.09),H*.0022,0,'#534C45')
   }
  }
 }
 columnas(.027*W,.973*W,.016*H,.085*H,apaisado?7:4)
 columnas(.027*W,.973*W,.832*H,.18*H,apaisado?7:4)
 for(const y of [.113,.232,.24,.348,.812])box(W*.025,y*H,W*.95,H*.003,0,negro)
 box(W*.025,H*.123,W*.95,H*.102,0,gold)
 c.globalAlpha=ease((d-.61)/.39)
 txt(p.cabecera,W/2,H*.177,H*.088,M.sobre||cream,W*.86,'center',M.letra?'Any':'Georgia, serif')
 c.globalAlpha=ease((d-.944)/.056)
 txt(p.titulo,W/2,H*.296,H*.101,negro,W*.94)
 c.globalAlpha=1
 const n=Math.max(1,Math.round((x-.025*W)/(.14*H)))
 columnas(.025*W,x,.36*H,.441*H,n)
 columnas(W-x,.975*W,.36*H,.441*H,n)
 c.save()
 const marco=[x*d,.36*H*d,W-2*x*d,H*(1-.559*d)]
 c.beginPath();c.rect(...marco);c.clip()
 const z=1-d*(.135-.024*Math.sin(u*5))
 c.filter='grayscale('+d+') contrast('+(1+.24*d)+') sepia('+(.34*d)+')'
 c.drawImage(source,W*(1-z)/2,H*(.41+.17*d-.41*z),W*z,H*z)
 c.filter='none'
 c.globalAlpha=d
 c.fillStyle='#32221a42'
 const paso=Math.max(3,Math.round(H/240))
 for(let j=0;j<.45*H/paso;j++)for(let i=0;i<ancho/paso;i++)
  c.fillRect(x+(i+.5*(j%2))*paso,H*.36+j*paso,paso*.42,paso*.42)
 c.restore()
 c.globalAlpha=d
 c.lineWidth=H*.003;c.strokeStyle=negro;c.strokeRect(...marco)
 // Pliegue y sombra del lomo.
 const g=c.createLinearGradient(W*.45,0,W*.56,0)
 for(const [t,col] of [[0,'#00000000'],[.45,'#37271722'],[.46,'#ffffff33'],[1,'#ffffff00']])g.addColorStop(t,col)
 box(0,0,W,H,0,g)
}

function imprimir(fin){
 c.resetTransform()
 c.globalAlpha=1
 const inicio=ease(u*4.5)*(1-fin)
 c.save()
 c.translate(W/2,H/2)
 const k=1+.008*inicio*Math.sin(10*u)
 c.scale(k,k);c.rotate(.006*inicio*Math.sin(9*u))
 c.translate(-W/2,-H/2)
 pagina(inicio)
 c.restore()
}
