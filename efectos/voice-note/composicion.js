const salida=ease((1-u)*7),rebote=Math.sin(Math.PI*cl(u*5))
const k=zoom*Math.min(1,H/1920/zoom)*(.86+.14*a+.04*rebote-.17*(1-salida))
c.resetTransform()
c.globalAlpha=a*salida
c.translate(W/2,H*(.71+.022*(1-a)+.003*Math.sin(u*11))+zoom*p.desplazamiento)
c.scale(k,k)
c.shadowColor='#08031966';c.shadowBlur=30*k;c.shadowOffsetY=16*k

box(-471,-141,942,282,[82,82,12,82],ink,cream+'77')
c.shadowColor='transparent'
const i=Math.min(35,Math.floor(u*36)),nivel=p.onda[i]
box(-430-10*nivel,-79-10*nivel,158+20*nivel,158+20*nivel,100,claro+'4a')
box(-419,-68,136,136,68,claro)
for(const x of [-376,-344])box(x,-30,18,60,8,ink)
label(p.titulo,-224,-79,49,cream,450,'left')
const seg=Math.floor(u*p.duracion)
label(Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0'),409,-79,43,claro,156,'right')
if(!p.onda.some(Boolean))avisos.add('El tramo no tiene sonido. La onda queda plana.')
p.onda.forEach((v,j)=>{
 const altura=12+113*v*ease((u-j*.003)*10)
 box(-224+j*18,34-altura/2,11,altura,6,j<=i?claro:cream+'68')
})
box(-233+u*641,24,20,20,10,cream)
