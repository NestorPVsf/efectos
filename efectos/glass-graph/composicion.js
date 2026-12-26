glass(83,325,914,423)
const marcaW=logo?Math.min(200,60*logo.width/logo.height):0
if(logo)ficha(962-marcaW,345,marcaW,60,14)
label(p.titulo,135,392,49,cream,logo?797-marcaW:790,'left')
p.valores.forEach((v,i)=>{
 const x=235+202*i,q=cl((u-.08-.21*i)*6),k=ease(q)+.13*Math.sin(q*Math.PI),h=168*k*v/Math.max(...p.valores)
 box(x-72,648-h,144,h,14,amber(648-h,h||1))
 label(p.items[i],x,699,32,cream,165)
 if(q)txt(v,x,611-h,52*k,claro,159)
})
