// En vertical la cara ocupa el centro: los paneles van en fila, por debajo de ella.
const sitios=apaisado?[[212-lateral,532],[850+lateral,540],[870+lateral,933]]:[[212,1290],[540,1350],[868,1290]]
p.items.forEach((s,i)=>{
 const k=ease((u-i*.12)*6)
 c.save();c.globalAlpha*=k
 c.translate(sitios[i][0],sitios[i][1]+19*Math.sin(u*6+i)+75*(1-k))
 c.rotate([-.07,.08,-.035][i]);c.scale(k,k)
 glass(-156,-135,312,270)
 label(s,0,-75,37,cream,260)
 txt(p.valores[i],0,18,87,amber(-40,95),269)
 if(i===2){
 box(-115,79,230,18,9,ink)
 box(-115,79,230*cl(parseFloat(p.valores[i])/100)*k,18,9,mint)
 }else for(let j=0;j<10;j++){
 const h=(15+32*Math.abs(Math.sin(j*.7+i+u*5)))*k
 box(-115+j*24,109-h,14,h,6,j<7?mint:cream)
 }
 c.restore()
})
