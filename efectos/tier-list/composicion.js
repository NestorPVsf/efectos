txt(p.titulo,540,384,74,cream)
p.items.forEach((s,i)=>{
 const y=441+i*105,k=ease((u-.12-i*.28)*6),col=[gold,mint,'#FFA58D'][i]
 box(123,y,834,95,20,'#14121fee')
 box(123,y,112,95,18,col)
 txt(p.filas[i],179,y+53,60,ink,90)
 c.save();c.globalAlpha*=k
 const top=y+9-140*(1-k)
 box(249,top,693,77,14,col)
 label(s,595,top+38,47,ink,647)
 c.restore()
})
