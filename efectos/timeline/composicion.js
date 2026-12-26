glass(65,336,950,382)
label(p.titulo,110,400,44,cream,570,'left')
const dos=n=>String(n).padStart(2,'0')
label([Math.floor(t/60),Math.floor(t)%60,Math.round((t%1)*p.fps)].map(dos).join(':'),883,398,33,claro,192)
for(let i=0;i<41;i++)box(108+21.5*i,454,3,i%5?8:21,1,cream)
for(let i=0;i<6;i++){
 const x=110+144*i
 box(x,488,141,103,8,i%2?mint:claro)
 photo(i,x+4,493,133,93)
}
box(110,603,862,70,12,M.panel||'#103e41')
for(let i=0;i<143;i++){
 const h=7+47*Math.abs(Math.sin(i*.08)*Math.cos(i*1.77))
 box(115+i*6,638-h/2,4,h,2,mint)
}
const x=112+852*u
c.shadowColor=claro;c.shadowBlur=15
box(x-4,442,8,248,4,claro);box(x-17,438,34,25,7,claro)
