import {randomBytes} from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {leerArchivo,medirImagen,TOPE,traer} from './descargas.mjs'
import {abrirChrome,Aviso} from './motor.mjs'

// La marca vive en la carpeta del usuario, fuera de la skill: actualizarla o reinstalarla no la toca.
const archivo=()=>path.join(process.env.EFECTOS_MARCA||path.join(os.homedir(),'.efectos'),'marca.json')

const BLANCO='#FFFFFF', NEGRO='#111111'
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const aHex=v=>'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase()
const mezcla=(a,b,k)=>{ const B=rgb(b); return aHex(rgb(a).map((x,i)=>x+(B[i]-x)*k)) }
const luz=hex=>{
  const [r,g,b]=rgb(hex).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
export const contraste=(a,b)=>{ const [x,y]=[luz(a),luz(b)]; return (Math.max(x,y)+.05)/(Math.min(x,y)+.05) }
function hsl(hex) {
  const [r,g,b]=rgb(hex).map(x=>x/255), max=Math.max(r,g,b), min=Math.min(r,g,b), d=max-min, l=(max+min)/2
  const h=!d?0:max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4
  return [h*60,d?d/(1-Math.abs(2*l-1)):0,l]
}
function deHsl(h,s,l) {
  const a=s*Math.min(l,1-l), f=n=>{ const k=(n+h/30+12)%12; return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))) }
  return aHex([f(0),f(8),f(4)])
}
// Aclara u oscurece sin cambiar de tono, solo hasta que se lea.
function mover(color,paso,vale) {
  const [h,s,l]=hsl(color)
  for(let n=0;!vale(color)&&n<=100;n++) color=deHsl(h,s,Math.min(1,Math.max(0,l+n*paso)))
  return color
}

const panelDe=tinta=>mezcla(tinta,BLANCO,.05)
// El panel más claro que puede salir: opaco al 93 %, sobre un vídeo blanco.
export const suelo=tinta=>mezcla(panelDe(tinta),BLANCO,.067)

// Reparte de uno a tres colores entre los papeles que usan los efectos. El principal sale tal cual
// sobre el vídeo; encima de un panel se aclara lo justo para que un texto grande se lea (3,5 a 1).
export function paleta(colores) {
  const [principal]=colores, oscuro=colores.filter(c=>luz(c)<.1).sort((a,b)=>luz(a)-luz(b))[0]
  const [h,s]=hsl(principal)
  const tinta=mover(oscuro??deHsl(h,Math.min(s,.3),.1),-.01,t=>contraste(BLANCO,suelo(t))>=10)
  const legible=c=>mover(c,.01,x=>contraste(x,suelo(tinta))>=3.5)
  const otros=colores.filter(c=>c!==oscuro), claro=legible(otros[0]??oscuro)
  const tinte=k=>legible(luz(claro)>.6?mezcla(claro,tinta,k*.6):mezcla(claro,BLANCO,k))
  return {tinta,panel:panelDe(tinta),claro,brillo:mezcla(claro,BLANCO,.4),
    segundo:otros[1]?legible(otros[1]):tinte(.5),tercero:otros[2]?legible(otros[2]):tinte(.25),
    tinte:mezcla(principal,BLANCO,.8),
    sobre:contraste(tinta,principal)>=4.5?tinta:contraste(NEGRO,principal)>contraste(BLANCO,principal)?NEGRO:BLANCO}
}
function avisos(colores) {
  const {tinta,claro,segundo,tercero}=paleta(colores), panel=colores.filter(c=>luz(c)<.1).sort((a,b)=>luz(a)-luz(b))[0]
  const otros=colores.filter(c=>c!==panel), usados=[claro,segundo,tercero]
  return (otros.length?otros:[panel]).flatMap((c,i)=>c===usados[i]?[]:
    ['AVISO: '+c+' es demasiado oscuro para leerse sobre los paneles ('+tinta+'). Ahí sale más claro, '+usados[i]+'.'])
}

const esColor=c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c)
const esTexto=t=>typeof t==='string'&&t
const esNombre=t=>typeof t==='string'&&/^[^\p{C}]{1,80}$/u.test(t)
// Base64 estricto: lo guardado puede venir de un archivo tocado a mano y acaba dentro de una página.
const deBase64=t=>typeof t==='string'&&t.length<=TOPE*1.4&&t.length%4===0&&/^[A-Za-z\d+/]+={0,2}$/.test(t)?Buffer.from(t,'base64'):Buffer.alloc(0)
const VALE={
  colores:c=>Array.isArray(c)&&c.length>0&&c.length<4&&c.every(esColor),
  letra:l=>esNombre(l.nombre)&&/^(774f4632|774f4646|4f54544f|00010000|74727565)/.test(deBase64(l.datos).toString('hex',0,4)),
  logo:l=>{ const i=medirImagen(deBase64(l.png)); return i?.tipo==='png'&&i.ancho>0&&i.alto>0&&i.ancho<=512&&i.alto<=512 }
}

/** La marca guardada, o null. Lo que esté estropeado se deja fuera con un aviso: nunca impide hacer el vídeo. */
export function leerMarca() {
  let m
  try {
    const datos=leerArchivo(archivo(),3*TOPE)
    if(!datos) return null
    m=JSON.parse(datos)
  } catch {}
  const sana={}, rotas=[]
  if(m&&typeof m==='object'&&!Array.isArray(m)) {
    for(const [k,vale] of Object.entries(VALE)) if(m[k]!=null) { if(vale(m[k])) sana[k]=m[k]; else rotas.push(k) }
  } else rotas.push('nada')
  if(rotas.length) console.log('AVISO: '+(m?'en tu marca guardada está estropeado: '+rotas.join(', ')+'. Eso':'no puedo leer tu marca guardada. El vídeo')
    +' sale de serie; vuelve a guardarla.')
  return Object.keys(sana).length?sana:null
}
export const describir=m=>[m.colores&&'colores '+m.colores.join(', '),m.letra&&'letra '+m.letra.nombre,m.logo&&'logotipo'].filter(Boolean).join(' · ')

/** Lo que necesita la página para dibujar con la marca. color: el pedido solo para este vídeo. */
export function vestir(marca,color) {
  const colores=marca.colores&&[...new Set([color,...marca.colores].filter(Boolean).map(c=>c.toUpperCase()))].slice(0,3)
  return {...colores&&paleta(colores),logo:marca.logo,letra:!!marca.letra}
}

async function bytes(origen,que) {
  const datos=/^[a-z][a-z\d+.-]+:\/\//i.test(origen)?(await traer(origen))?.datos:leerArchivo(path.resolve(origen),TOPE,('El archivo de '+que).replace('de el ','del '))
  if(!datos?.length) throw new Aviso('No encuentro '+que+' en «'+origen+'»: comprueba la ruta.')
  return datos
}

// Se miden antes de abrirse: un archivo de pocos KB puede ocupar gigas al descomprimirse.
const PIXELES=40e6
function revisarLogo(datos) {
  if(/<svg[\s>]/i.test(datos.toString('utf8',0,4096))) {
    if(datos.length>1024*1024||/<!ENTITY|\bdata:|<([\w.-]+:)?(feImage|foreignObject)\b/i.test(datos.toString('utf8')))
      throw new Aviso('Ese SVG es muy grande o lleva imágenes dentro: guarda el logotipo como PNG y repite.')
    return true
  }
  const i=medirImagen(datos)
  if(!i) throw new Aviso('No puedo abrir el logotipo: guárdalo como PNG, JPG, WebP o SVG y repite.')
  if(i.ancho*i.alto>PIXELES) throw new Aviso('El logotipo tiene demasiados píxeles ('+i.ancho+' × '+i.alto+'): usa uno más pequeño.')
  return false
}

// Un archivo de la persona o el nombre de una letra libre (Google Fonts), que se descarga una vez.
async function buscarLetra(valor) {
  valor=valor.trim()
  if(/\.(ttf|otf|woff2?)$/i.test(valor)) return {nombre:path.parse(valor).name.replace(/\p{C}/gu,'').slice(0,80)||'propia',datos:await bytes(valor,'la letra')}
  if(/[\\/]|\.\w+$/.test(valor)) throw new Aviso('La letra tiene que ser un archivo TTF, OTF o WOFF, o el nombre de una letra de Google Fonts.')
  const id=valor.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z\d]+/g,'-').replace(/^-|-$/g,'')
  const sitio='https://cdn.jsdelivr.net/npm/@fontsource/'+id
  const ficha=id&&await traer(sitio+'/metadata.json',1024*1024)
  let weights, subsets, family
  try { ({weights,subsets,family}=JSON.parse(ficha.datos)) } catch {}
  if(!subsets?.includes?.('latin')||!weights?.every?.(Number.isInteger)||!esNombre(family))
    throw new Aviso('No encuentro «'+valor+'» entre las letras libres: usa el archivo de la letra o el nombre de una parecida de Google Fonts.')
  const peso=weights.find(p=>p>=700)??weights.at(-1)
  return {nombre:family,datos:await bytes(sitio+'/files/'+id+'-latin-'+peso+'-normal.woff2','la letra')}
}

// Corre en Chrome. Si la letra no se abre devuelve null; si se abre, los signos del español que le faltan.
async function probarLetra(datos) {
  const f=new FontFace('Marca',Uint8Array.fromBase64(datos))
  try { await f.load() } catch { return null }
  document.fonts.add(f)
  const c=document.createElement('canvas').getContext('2d')
  // Con dos letras de reserva distintas, un signo que falta mide distinto.
  const ancho=(s,reserva)=>{ c.font='200px Marca,'+reserva; return c.measureText(s).width }
  return [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜabcdefghijklmnñopqrstuvwxyzáéíóúü0123456789¿?¡!%'].filter(s=>ancho(s,'monospace')!==ancho(s,'serif'))
}

// Corre en Chrome. Deja el logotipo en un PNG sin márgenes y saca sus colores principales.
async function abrirLogo(datos,svg) {
  const im=new Image()
  im.src='data:image/'+(svg?'svg+xml':'png')+';base64,'+datos
  try { await im.decode() } catch { return null }
  const lienzo=(w,h)=>{ const k=document.createElement('canvas'); k.width=w; k.height=h; return k.getContext('2d',{willReadFrequently:true}) }
  const [W,H]=[im.naturalWidth||300,im.naturalHeight||300], k=512/Math.max(W,H)*(svg?1:Math.min(1,Math.max(W,H)/512))
  const w=Math.max(1,Math.round(W*k)), h=Math.max(1,Math.round(H*k)), c=lienzo(w,h)
  c.drawImage(im,0,0,w,h)
  const d=c.getImageData(0,0,w,h).data, cubos=new Map()
  let x0=w,y0=h,x1=-1,y1=-1,claridad=0,n=0
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const [r,g,b,a]=d.subarray(4*(y*w+x),4*(y*w+x)+4)
    if(a<32) continue
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
    if(a<200) continue
    n++;claridad+=(.299*r+.587*g+.114*b)/255
    const id=(r>>4)*256+(g>>4)*16+(b>>4), q=cubos.get(id)??[0,0,0,0]
    q[0]+=r;q[1]+=g;q[2]+=b;q[3]++;cubos.set(id,q)
  }
  if(!n) return null
  const tonos=[...cubos.values()].map(([r,g,b,n])=>({v:[r/n,g/n,b/n],n}))
  // El blanco suele ser el papel. Un color vivo cuenta más que el negro del texto.
  const deColor=tonos.filter(t=>Math.min(...t.v)<235), total=deColor.reduce((s,t)=>s+t.n,0), elegidos=[]
  const peso=t=>t.n*(.15+(Math.max(...t.v)-Math.min(...t.v))/255)
  for(const t of deColor.sort((a,b)=>peso(b)-peso(a)))
    if(elegidos.length<3&&t.n>total*.03&&elegidos.every(e=>Math.hypot(...e.v.map((x,i)=>x-t.v[i]))>80)) elegidos.push(t)
  const ancho=x1-x0+1, alto=y1-y0+1, corte=lienzo(ancho,alto)
  corte.drawImage(c.canvas,-x0,-y0)
  return {png:corte.canvas.toDataURL('image/png').split(',')[1],ancho,alto,lleno:n>ancho*alto*.95,claro:claridad/n>.6,
    colores:(elegidos.length?elegidos:[{v:[255,255,255]}]).map(e=>'#'+e.v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase())}
}

// Si la carpeta o el archivo son un enlace, se escribiría o borraría en otro sitio.
function sinEnlaces() {
  for(const ruta of [path.dirname(archivo()),archivo()])
    if(fs.lstatSync(ruta,{throwIfNoEntry:false})?.isSymbolicLink())
      throw new Aviso('«'+ruta+'» es un enlace a otro sitio y ahí no toco nada: quita el enlace y repite.')
}
function escribir(marca) {
  const destino=archivo(), parcial=destino+'.'+randomBytes(8).toString('hex')
  sinEnlaces()
  try {
    fs.mkdirSync(path.dirname(destino),{recursive:true})
    fs.writeFileSync(parcial,JSON.stringify(marca),{flag:'wx'})
    fs.renameSync(parcial,destino)
  } catch(e) {
    try { fs.unlinkSync(parcial) } catch {}
    throw new Aviso('No puedo guardar tu marca en «'+path.dirname(destino)+'»: comprueba que puedes escribir en esa carpeta.',e.stack)
  }
}
// unlink y no rm: en Windows, con tildes en la ruta, el rmSync de algunas versiones de Node no borra ni avisa.
const quitar=()=>{
  sinEnlaces()
  try { fs.unlinkSync(archivo()) }
  catch(e) { if(e.code!=='ENOENT') throw new Aviso('No puedo borrar tu marca en «'+archivo()+'»: comprueba que nada la tiene abierta y repite.',e.stack) }
  console.log('Marca quitada: los efectos vuelven a sus colores y letra de serie.')
}

function ver(marca=leerMarca()) {
  console.log(marca?'Tu marca: '+describir(marca)+'. Guardada en '+archivo():'No hay ninguna marca guardada: los efectos salen con sus colores y letra de serie.')
}

// Solo cambia lo que viene en cambios; null quita esa parte.
async function guardar(cambios) {
  if(!cambios||typeof cambios!=='object'||Array.isArray(cambios)||!Object.keys(cambios).length||Object.keys(cambios).some(k=>!['colores','letra','logo'].includes(k)))
    throw new Aviso('En la marca puedes poner «colores», «letra» y «logo».')
  const {colores,letra,logo}=cambios, marca={...leerMarca()}
  if(colores!=null&&!(Array.isArray(colores)&&colores.length>0&&colores.length<4&&colores.every(esColor)))
    throw new Aviso('En «colores» escribe de uno a tres colores como #RRGGBB, por ejemplo ["#0F5C4A","#FF7A59"].')
  for(const [k,v] of Object.entries({letra,logo})) if(v!=null&&!esTexto(v)) throw new Aviso('En «'+k+'» escribe una ruta o un nombre entre comillas.')
  for(const k of Object.keys(cambios)) if(cambios[k]===null) delete marca[k]
  if(colores) marca.colores=[...new Set(colores.map(c=>c.toUpperCase()))]
  const nueva=letra&&await buscarLetra(letra), dibujo=logo&&await bytes(logo,'el logotipo'), svg=dibujo&&revisarLogo(dibujo)
  if(nueva||dibujo) {
    const browser=await abrirChrome()
    try {
      const page=await browser.newPage()
      if(nueva) {
        const datos=nueva.datos.toString('base64'), faltan=await page.evaluate(probarLetra,datos)
        if(!faltan||faltan.length>40) throw new Aviso('La letra «'+nueva.nombre+'» no se puede usar: prueba con otro archivo o con una de Google Fonts.')
        if(faltan.length) console.log('AVISO: a la letra '+nueva.nombre+' le faltan estos signos y saldrán con la de serie: '+faltan.join(' '))
        marca.letra={nombre:nueva.nombre,datos}
      }
      if(dibujo) {
        const r=await page.evaluate(abrirLogo,dibujo.toString('base64'),svg).catch(()=>null)
        if(!r) throw new Aviso('No puedo abrir el logotipo: guárdalo como PNG, JPG, WebP o SVG y repite.')
        const {colores:suyos,...imagen}=r
        marca.logo=imagen
        if(!marca.colores) { marca.colores=suyos; console.log('Colores sacados del logotipo: '+suyos.join(', ')) }
      }
    } finally { await browser.close() }
  }
  if(!Object.keys(marca).length) return quitar()
  escribir(marca)
  ver(marca)
  if(marca.colores) for(const frase of avisos(marca.colores)) console.log(frase)
}

/** node efectos.mjs marca [quitar | ajustes.json] */
export const ordenar=(orden,ajustes)=>!orden||orden==='ver'?ver():orden==='quitar'?quitar():guardar(ajustes(orden))
