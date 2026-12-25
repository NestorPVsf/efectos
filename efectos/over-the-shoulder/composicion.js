p.items.forEach((s,i)=>{
 const x=[222-lateral,858+lateral][i],k=ease((u-i*.26)*4)
 c.save();c.globalAlpha*=k;c.translate(x,670+95*(1-k))
 box(-194,-205,388,378,54,'#151320dd')
 label(s,0,-169,48,cream,310)
 txt(p.valores[i],0,0,253,i?amber(-116,206):cream,367)
 label(p.unidad,0,120,59,cream,250);c.restore()
})
// colocarCifras decide: detrás del hombro si se leen; si no, delante y abajo.
if(!p.delante) cut()
