c.resetTransform()
c.globalAlpha=1
if(!window.vacio){
  window.vacio=lienzo(W,H)
  if(window.placa){
    const escalaFoto=Math.max(W/placa.width,H/placa.height)
    const ancho=placa.width*escalaFoto, alto=placa.height*escalaFoto
    vacio.drawImage(placa,(W-ancho)/2,(H-alto)/2,ancho,alto)
  }else{
    avisos.add('Fondo estimado con los bordes visibles. Para recuperar los objetos ocultos usa «fondo» con una foto del sitio vacío.')
    const r=Math.min(W,H)*.013
    vacio.filter='blur('+r+'px)'
    vacio.drawImage(limpio(.023),-r*3,-r*3,W+r*6,H+r*6)
  }
}
c.globalAlpha=suave(u/.12)
c.drawImage(vacio.canvas,0,0)
c.globalAlpha=1
if(!window.polvo){
  separar()
  if(u>=.09){
    window.polvo=[]
    const paso=Math.max(2,Math.round(Math.min(W,H)/145))
    reducido.clearRect(0,0,w,h)
    reducido.drawImage(figura.canvas,0,0,w,h)
    const rgb=reducido.getImageData(0,0,w,h).data
    for(let y=0;y<H;y+=paso) for(let x=0;x<W;x+=paso){
      const k=4*(Math.floor(Math.min(H-1,y+paso/2)*h/H)*w+Math.floor(Math.min(W-1,x+paso/2)*w/W))
      if(rgb[k+3]<50){
        figura.clearRect(x,y,paso,paso)
        continue
      }
      const id=k/4,r=ruido(id)
      polvo.push({x,y,r,v:ruido(id+7),tam:paso*(.45+1.6*ruido(id+17)),
        inicio:.115+.34*(1-x/W)+.081*y/H+.093*r,
        color:r>.972?gold:'rgb('+rgb[k]+','+rgb[k+1]+','+rgb[k+2]+')'})
    }
  }
}
if(window.polvo){
  const radio=Math.max(2,Math.round(Math.min(W,H)/145))
  for(const punto of polvo){
    const {x,y,r,v,tam,inicio,color}=punto
    const z=(u-inicio)/.335
    if(z<=0) continue
    figura.clearRect(x,y,radio,radio)
    if(z>=1)continue
    const dx=W*(.16+v*.85)*z**1.45
    const dy=H*((r-.86)*z*.5+.053*Math.sin(z*8+v*6)*z)
    c.globalAlpha=1-suave((z-.35)/.65)
    c.fillStyle=color
    c.fillRect(x+dx,y+dy,tam*(1+z*2),tam*(1-z*.7))
  }
}
c.globalAlpha=1-suave((u-.52)/.13)
c.drawImage(figura.canvas,0,0)
