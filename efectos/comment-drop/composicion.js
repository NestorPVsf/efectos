const salida=ease((1-u)*7),rebote=Math.sin(Math.PI*cl(u*5))
const k=zoom*Math.min(1,H/1920/zoom)*(.86+.14*a+.04*rebote-.17*(1-salida))
c.resetTransform()
c.globalAlpha=a*salida
c.translate(W/2,H*(.71+.022*(1-a)+.003*Math.sin(u*11))+zoom*p.desplazamiento)
c.scale(k,k)
c.shadowColor='#08031966';c.shadowBlur=30*k;c.shadowOffsetY=16*k

const enviar=ease((u-.39)*9),late=cl((u-.5)*6),llega=ease((u-.63)*8)
const palabra=Array.from(String(p.palabra)),n=Math.floor(cl((u-.09)*4)*palabra.length)
c.translate(0,-117*llega-45*(1-enviar)+26*Math.sin(enviar*Math.PI))
box(-454,-93,908,186,63,ink,cream+'70')
c.shadowColor='transparent'
if(logo)ficha(-418,-60,120,120,60)
else{
 box(-418,-60,120,120,60,claro)
 box(-380,-38,44,44,22,ink)
 box(-397,14,78,27,13,ink)
}
const escrito=palabra.slice(0,n).join('')
txt(escrito,-259,7,90,cream,508,'left')
if(!enviar)box(-245+Math.min(508,c.measureText(escrito).width),-40,6,80,3,claro)
c.save();c.translate(349,0)
const s=1-.2*cl(1-Math.abs(u-.39)*22)+.38*Math.sin(late*Math.PI)
c.scale(s,s)
if(!enviar){
 box(-61,-61,122,122,61,claro)
 c.lineWidth=10;c.strokeStyle=ink;c.lineCap='round'
 c.stroke(new Path2D('M0 30 V-27 M-26 -1 L0 -27 26 -1'))
}else{
 const corazon=new Path2D('M0 49 C-100 -15 -34 -73 0 -33 C34 -73 100 -15 0 49')
 c.strokeStyle=cream;c.lineWidth=6;c.stroke(corazon)
 if(late){c.fillStyle=M.segundo||'#ff536e';c.fill(corazon)}
}
c.restore()
if(llega){
 c.globalAlpha*=llega
 c.translate(0,185+42*(1-llega)-10*Math.sin(Math.PI*llega))
 c.lineWidth=8;c.strokeStyle=ink;c.stroke(new Path2D('M-345 -100 V-40 Q-345 0 -302 0 H-240'))
 box(-281,-68,725,136,54,claro)
 label(p.respuesta,84,0,70,ink,626)
}
