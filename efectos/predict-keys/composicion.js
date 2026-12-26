const salida=ease((1-u)*7),rebote=Math.sin(Math.PI*cl(u*5))
const k=zoom*Math.min(1,H/1920/zoom)*(.86+.14*a+.04*rebote-.17*(1-salida))
c.resetTransform()
c.globalAlpha=a*salida
c.translate(W/2,H*(.71+.022*(1-a)+.003*Math.sin(u*11))+zoom*p.desplazamiento)
c.scale(k,k)
c.shadowColor='#08031966';c.shadowBlur=30*k;c.shadowOffsetY=16*k

box(-490,-207,980,414,49,ink,cream+'65')
c.shadowColor='transparent'
const palabra=String(p.palabra),letras=Array.from(palabra)
const pasos=Math.max(1,Math.min(4,letras.length-1)),avance=cl((u-.12)/.41)*pasos
const escrito=letras.slice(0,Math.floor(avance)).join('')
const acepta=ease((u-.6)*12),pulsacion=cl(1-Math.abs(u-.6)*17)
const texto=acepta?palabra:escrito
label(texto,-430,-144,67,cream,439,'left')
const fin=-419+Math.min(439,c.measureText(texto).width)
if(!acepta&&Math.sin(u*44)>-.6)box(fin,-181,5,72,2,claro)
c.save();c.translate(247,-145)
const escala=1-.12*pulsacion+.1*Math.sin(acepta*Math.PI)
c.scale(escala,escala)
box(-206,-45,412,90,35,acepta?mint:claro)
label(palabra,-25,0,49,ink,310)
c.strokeStyle=ink;c.lineWidth=7;c.lineCap='round'
c.stroke(new Path2D(acepta?'M143 0 l12 12 23 -26':'M139 0 h37 m-15 -15 l15 15 -15 15'))
c.restore()
const tecla=letras[Math.floor(avance)]?.toUpperCase()
const activa=tecla==='Ñ'?tecla:tecla?.normalize('NFD')[0]
for(const [fila,teclas] of ['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'].entries()){
 for(const [i,l] of Array.from(teclas).entries()){
   const x=(i-(teclas.length-1)/2)*93,y=fila*91-41
   const baja=l===activa&&u>.12&&u<.53?Math.sin(Math.PI*(avance%1)):0
   box(x-42,y-39-15*baja,84,78,15,baja?claro:cream)
   label(l,x,y-15*baja,46,ink)
 }
}
