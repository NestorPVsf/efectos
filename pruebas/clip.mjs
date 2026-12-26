import fs from 'node:fs'
import path from 'node:path'
import {abrirChrome,codificar,ff} from '../motor.mjs'

// Ilustración original. El movimiento de cabeza permite comprobar la congelación.
export function dibujar(W,H,t) {
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const c=canvas.getContext('2d')
  const cielo=c.createLinearGradient(0,0,0,H)
  const horizontal=W>H
  cielo.addColorStop(0,horizontal?'#613d86':'#286dae')
  cielo.addColorStop(.55,horizontal?'#fc8d69':'#8de3ea')
  cielo.addColorStop(1,'#ffecaa')
  c.fillStyle=cielo;c.fillRect(0,0,W,H)
  function oval(x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
  }
  function forma(color,d){
    c.fillStyle=color;c.fill(new Path2D(d))
  }
  function trazo(color,g,d){
    c.lineCap='round';c.lineWidth=g;c.strokeStyle=color;c.stroke(new Path2D(d))
  }
  oval(W*.19+t*3,H*.31,H*.083,H*.083,'#fff1a7')
  for(let i=0;i<35;i++){
    const x=(i*89+13)%W,y=(i*43+17)%(H*.34)
    oval(x,y,1+i%2,1+i%2,'#ffffffaa')
  }
  for(const [j,color] of ['#558fa5','#2a6e84','#14435a'].entries()){
    c.beginPath();c.moveTo(0,H)
    for(let i=0;i<=10;i++) c.lineTo(W*i/10,H*(.55+j*.14-.11*Math.sin(i*1.35+2*j)))
    c.lineTo(W,H);c.fillStyle=color;c.fill()
  }
  c.translate(W/2+H*.026*Math.sin(t*3),H*.43+H*.009*Math.cos(t*4))
  const k=H/(horizontal?840:1000)
  c.scale(k,k)
  const pelo='#291832',piel='#ffba85',sombra='#d56853'
  forma('#e5572e','M-234 610 L-219 293 Q-216 189 -169 171 L-51 123 H51 L169 171 Q216 189 219 293 L234 610Z')
  forma('#ff8543','M-147 185 L-51 123 H51 L147 185 L119 550 H-119Z')
  trazo('#b24037',7,'M-165 233 Q-121 275 -121 492 M165 233 Q121 275 121 492')
  oval(0,147,81,62,pelo)
  forma(piel,'M-49 61 L-54 146 Q0 213 54 146 L49 61Z')
  forma(sombra,'M-49 61 L-51 126 Q-20 165 51 130 L49 61Z')
  trazo('#ffdf9c',10,'M-78 167 Q0 257 78 167')
  trazo('#fff3bc',9,'M-37 325 L0 267 L37 325 M0 267 V354')
  c.rotate(.09*Math.sin(t*2.7))
  oval(0,-54,110,127,pelo)
  for(const s of [-1,1]){
    oval(s*96,14,24,32,piel);oval(s*100,16,10,16,sombra)
  }
  forma(piel,'M-96 -64 Q-100 10 -82 65 Q-51 119 0 121 Q51 119 82 65 Q100 10 96 -64 Q0 -175 -96 -64')
  forma('#f49671','M-96 -76 Q-103 40 -68 83 Q-26 128 19 118 Q-68 100 -71 -98Z')
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    oval(62,41,20,10,'#ff9474')
    trazo(pelo,10,'M20 -30 Q43 -43 65 -29')
    if(Math.cos(t*5)>.96) trazo(pelo,6,'M23 3 Q42 13 61 3')
    else {
      oval(42,1,20,17,'#fff8e6');oval(40+s*4*Math.sin(t*4),1,11,15,pelo);oval(44,-5,4,4,'white')
    }
    for(const x of [44,56,68]) oval(x,38+x%5,2,2,sombra)
    c.restore()
  }
  trazo(sombra,5,'M0 5 L-8 29 L4 31')
  forma(pelo,'M-31 57 Q0 68 33 51 Q10 106 -31 57')
  forma('#fff8e6','M-28 58 Q0 68 30 53 Q5 77 -28 58')
  forma(pelo,'M-100 -8 Q-136 -85 -98 -132 Q-93 -174 -43 -180 Q-22 -212 15 -193 Q80 -215 116 -156 Q128 -106 86 -87 Q-6 -44 -65 -88 Q-90 -72 -100 -8')
  forma('#56304b','M-98 -115 Q-50 -194 80 -167 Q-14 -170 -53 -120 L-41 -148Z')
  return canvas.toDataURL('image/jpeg',.98).split(',')[1]
}

export const casos={
  vertical:[360,640,24,true],
  horizontal:[640,360,30,true],
  mudo25:[360,640,25,false],
  mudo60:[640,360,60,false]
}

export async function clip(carpeta,nombre) {
  const [w,h,fps,audio]=casos[nombre]
  const ruta=path.join(carpeta,nombre+'.mp4')
  const temporal=path.join(carpeta,nombre+'-base.mp4')
  const browser=await abrirChrome()
  try {
    const page=await browser.newPage()
    async function* cuadros(){
      for(let i=0;i<fps*3;i++)yield await page.evaluate(dibujar,w,h,i/fps)
    }
    await codificar(audio?temporal:ruta,String(fps),cuadros())
    if(audio){
      ff('-i',temporal,'-f','lavfi','-i','sine=frequency=330:sample_rate=48000:duration=3',
        '-c:v','copy','-c:a','aac',ruta)
      fs.unlinkSync(temporal)
    }
    return ruta
  } finally {await browser.close()}
}
