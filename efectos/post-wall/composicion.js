const salida=ease((1-u)*7),rebote=Math.sin(Math.PI*cl(u*5))
const k=zoom*Math.min(1,H/1920/zoom)*(.86+.14*a+.04*rebote-.17*(1-salida))
c.resetTransform()
c.globalAlpha=a*salida
c.translate(W/2,H*(.71+.022*(1-a)+.003*Math.sin(u*11))+zoom*p.desplazamiento)
c.scale(k,k)
c.shadowColor='#08031966';c.shadowBlur=30*k;c.shadowOffsetY=16*k

box(-478,-182,956,364,55,ink,cream+'73')
c.shadowColor='transparent'
const progreso=cl((u-.08)/.65),llenos=36*(1-(1-progreso)**1.5)
const golpe=Math.sin(Math.PI*cl((u-.73)*8))
label(p.titulo,-265,-84,52,cream,328)
txt(Math.round(p.meta*(llenos/36)),-265,47,158+19*golpe,claro,344)
for(let i=0;i<36;i++){
 const x=-54+i%9*55,y=-91+Math.floor(i/9)*61
 const paso=cl(llenos-i),r=22+4*Math.sin(paso*Math.PI)
 box(x-22,y-24,44,48,9,cream+'28')
 if(paso){
   c.save();c.globalAlpha*=paso
   box(x-r,y-r-15*(1-paso),r*2,r*2,9,i%5?claro:mint)
   c.restore()
 }
}
