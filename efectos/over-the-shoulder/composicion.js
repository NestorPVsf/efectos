const visibles=[]
p.items.forEach((s,i)=>{
 const x=[222-lateral,858+lateral][i],k=ease((u-i*.26)*4)
 c.save();c.globalAlpha*=k;c.translate(x,670+95*(1-k))
 box(-194,-205,388,378,54,ink+(M.tinta?'ee':'dd'))
 label(s,0,-169,48,cream,310)
 txt(p.valores[i],0,0,253,i?amber(-116,206):cream,367)
 label(p.unidad,0,120,59,cream,250);c.restore()
 // Se vigila cada tarjeta en cuanto ya se lee, donde esté en este fotograma.
 if(!p.delante&&k>.9&&typeof tarjeta==='function') visibles.push(...tarjeta(i,(p.desplazamiento||0)+95*(1-k)))
})
if(typeof vigilar==='function') actual=visibles.length?{lineas:visibles}:null
// colocarCifras decide: detrás del hombro si se leen; si no, delante y abajo.
if(!p.delante) cut()
