// Lo que viene de fuera: descargas de la web y archivos de la persona. Aquí se pone el límite antes de abrir nada.
import dns from 'node:dns'
import fs from 'node:fs'
import https from 'node:https'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import {borrar} from './borrar.mjs'
import {Aviso} from './motor.mjs'

export const TOPE=10*1024*1024
const pesado=(tope,que='Ese archivo')=>new Aviso(que+' pesa demasiado: usa uno de menos de '+Math.round(tope/1024/1024)+' MB.')

// Direcciones de casa, de la oficina o del propio equipo: una web no puede mandar a leer ahí.
const internas=new net.BlockList(), globales=new net.BlockList()
for(const [red,bits] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],
  ['192.0.0.0',24],['192.0.2.0',24],['192.88.99.0',24],['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],
  ['203.0.113.0',24],['224.0.0.0',3],['168.63.129.16',32]]) internas.addSubnet(red,bits,'ipv4')
for(const [red,bits] of [['2001::',23],['2001:db8::',32],['2002::',16],['3fff::',20]]) internas.addSubnet(red,bits,'ipv6')
globales.addSubnet('2000::',3,'ipv6')
export const esPublica=ip=>net.isIPv4(ip)?!internas.check(ip,'ipv4')
  :net.isIPv6(ip)&&!ip.includes('%')&&globales.check(ip,'ipv6')&&!internas.check(ip,'ipv6')

// Se conecta a la misma dirección que se ha comprobado: entre mirar y conectar el nombre no puede cambiar.
const interna=()=>Object.assign(Error('red interna'),{code:'RED_INTERNA'})
function resolver(nombre,opciones,listo) {
  dns.lookup(nombre,{...opciones,all:true},(e,todas)=>{
    if(e) return listo(e)
    const buenas=todas.filter(d=>esPublica(d.address))
    if(!buenas.length) return listo(interna())
    if(opciones.all) listo(null,buenas)
    else listo(null,buenas[0].address,buenas[0].family)
  })
}

const responder=(url,signal)=>new Promise((bien,mal)=>
  https.get(url,{lookup:resolver,agent:false,signal,headers:{'user-agent':'Mozilla/5.0 (efectos)','accept-encoding':'identity'}},bien).on('error',mal))

async function bajar(direccion,tope,signal) {
  // Tal cual, sin espacios, controles ni barras invertidas: lo que se comprueba es lo que se pide.
  if(!/^https:\/\/[^\s\\\p{C}]+$/iu.test(direccion)) direccion=''
  for(let salto=0;salto<6;salto++) {
    const url=URL.canParse(direccion)&&new URL(direccion)
    if(!url||url.protocol!=='https:'||url.port||url.username||url.password) throw new Aviso('Solo descargo direcciones públicas completas que empiecen por https://.')
    const ip=url.hostname.replace(/^\[|\]$/g,'')
    if(net.isIP(ip)&&!esPublica(ip)) throw interna()
    const r=await responder(url,signal), estado=r.statusCode
    if(estado>=300&&estado<400&&r.headers.location) {
      r.destroy()
      direccion=URL.canParse(r.headers.location,url)?new URL(r.headers.location,url).href:''
      continue
    }
    if(estado!==200||Number(r.headers['content-length'])>tope) {
      r.destroy()
      if(estado===404||estado===410) return null
      throw estado===200?pesado(tope):new Aviso('Esa web no ha dejado descargarlo: espera un minuto y repite.','HTTP '+estado+' '+url)
    }
    // El tamaño que anuncia puede ser mentira: se corta en cuanto pasa del tope.
    const partes=[]
    let total=0
    for await(const parte of r) {
      total+=parte.length
      if(total>tope) throw pesado(tope)
      partes.push(parte)
    }
    return {datos:Buffer.concat(partes),tipo:String(r.headers['content-type']||''),url:url.href}
  }
  throw new Aviso('Esa dirección redirige demasiadas veces: usa otra.')
}

/** Descarga por https público, mirando cada salto. Devuelve {datos,tipo,url}, o null si no existe. fin: hora límite de todo, también del DNS. */
export async function traer(direccion,tope=TOPE,fin=Date.now()+30000) {
  const corte=new AbortController()
  let reloj
  const plazo=new Promise((_,mal)=>{ reloj=setTimeout(()=>mal(Error('plazo agotado')),Math.max(0,fin-Date.now())) })
  try { return await Promise.race([bajar(direccion,tope,corte.signal),plazo]) }
  catch(e) {
    if(e instanceof Aviso) throw e
    if(e.code==='RED_INTERNA') throw new Aviso('Solo descargo direcciones públicas: esa lleva a una red interna.')
    throw new Aviso('No he podido descargarlo: comprueba la dirección y tu conexión a internet y repite.',e.stack)
  } finally { clearTimeout(reloj); corte.abort() }
}

/** Un archivo normal de la persona, o null. Ni carpetas, ni tuberías, ni /dev/zero. */
export function leerArchivo(ruta,tope,que) {
  if(!fs.statSync(ruta,{throwIfNoEntry:false})?.isFile()) return null
  // Se vuelve a mirar ya abierto: entre medias pueden haberlo cambiado, y una tubería no debe dejarlo esperando.
  const f=fs.openSync(ruta,fs.constants.O_RDONLY|(fs.constants.O_NONBLOCK??0))
  try {
    const s=fs.fstatSync(f)
    if(!s.isFile()) return null
    if(s.size>tope) throw pesado(tope,que)
    const datos=Buffer.alloc(s.size)
    let n=0
    for(let leidos;n<s.size&&(leidos=fs.readSync(f,datos,n,s.size-n,null));) n+=leidos
    if(n!==s.size) throw Error('el archivo ha cambiado mientras se leía')
    return datos
  } finally { fs.closeSync(f) }
}

/** Tipo y medidas de un PNG, JPG o WebP leyendo solo la cabecera, sin abrir la imagen. Ante algo raro, null. */
export function medirImagen(b) {
  const hex=b.toString('hex',0,16), con=(tipo,ancho,alto)=>ancho>0&&alto>0?{tipo,ancho,alto}:null
  try {
    if(hex==='89504e470d0a1a0a0000000d49484452') return con('png',b.readUInt32BE(16),b.readUInt32BE(20))
    if(hex.startsWith('ffd8ff')) for(let i=2;;) {
      while(b[i]===0xFF&&b[i+1]===0xFF) i++
      const marca=b[i+1], largo=b.readUInt16BE(i+2)
      if(b[i]!==0xFF||largo<2) return null
      if(marca>=0xC0&&marca<=0xCF&&![0xC4,0xC8,0xCC].includes(marca)) return con('jpg',b.readUInt16BE(i+7),b.readUInt16BE(i+5))
      // Antes de las medidas solo caben tablas, comentarios y datos de la cámara. Otra cosa sirve para despistar.
      if(![0xC4,0xCC,0xDB,0xDD,0xFE].includes(marca)&&!(marca>=0xE0&&marca<=0xEF)) return null
      i+=2+largo
    }
    if(/^52494646.{8}57454250/.test(hex)) {
      const clase=b.toString('latin1',12,16), bits=b.readUInt32LE(21)
      if(clase==='VP8X') return con('webp',1+b.readUIntLE(24,3),1+b.readUIntLE(27,3))
      if(clase==='VP8L') return con('webp',1+(bits&0x3FFF),1+(bits>>>14&0x3FFF))
      if(clase==='VP8 ') return con('webp',b.readUInt16LE(26)&0x3FFF,b.readUInt16LE(28)&0x3FFF)
    }
  } catch {} // Cabecera cortada.
  return null
}

/** Corre en Chrome. Devuelve el SVG solo con dibujo, o null si lleva algo que no está en la lista: imágenes, filtros, enlaces, animaciones… */
export function limpiarSvg(texto) {
  const SVG='http://www.w3.org/2000/svg', XLINK='http://www.w3.org/1999/xlink'
  const DIBUJO=new Set(('svg g defs symbol use switch path rect circle ellipse line polyline polygon text tspan textPath '
    +'linearGradient radialGradient stop clipPath mask pattern marker style').split(' '))
  const SOBRA=new Set(['title','desc','metadata','script'])
  const FUNCIONES=new Set(['rgb','rgba','hsl','hsla','matrix','translate','scale','rotate','skewx','skewy'])
  // Se interpreta aquí, sin cargar nada, y se dibuja lo que salga de aquí: las entidades y los escapes ya están resueltos.
  const doc=new DOMParser().parseFromString(texto,'image/svg+xml'), raiz=doc.documentElement
  if(raiz.namespaceURI!==SVG||raiz.localName!=='svg'||doc.querySelector('parsererror')) return null
  for(const e of [...doc.querySelectorAll('*')]) if(e.namespaceURI!==SVG||SOBRA.has(e.localName)) e.remove()
  const todos=[...doc.querySelectorAll('*')], citas=new Map(todos.map(e=>[e,[]]))
  if(todos.length>5000||!todos.every(e=>DIBUJO.has(e.localName))) return null
  // Solo funciones conocidas y, en url(), solo algo de este mismo dibujo. Apunta a quién se cita.
  const vale=(quienes,k,valor)=>{
    if(/[\\@]/.test(valor)) return false
    if(valor.includes('(')) for(const [,f,dentro] of valor.matchAll(/([^\s(),;:]*)\s*\(([^)]*)/g)) {
      const id=/^\s*(["']?)#([^"'()\s]+)\1\s*$/.exec(dentro)?.[2]
      if(FUNCIONES.has(f.toLowerCase())) continue
      if(f.toLowerCase()!=='url'||!id) return false
      for(const e of quienes) citas.get(e).push([k,id])
    }
    return true
  }
  const estilo=(quienes,s)=>{
    const lista=[...s].filter(k=>!k.startsWith('--')).map(k=>[k,s.getPropertyValue(k)])
    return lista.every(([k,v])=>vale(quienes,k,v))?lista.map(par=>par.join(':')).join(';'):null
  }
  for(const e of todos) {
    for(const {name,localName:k,namespaceURI:ns,value} of [...e.attributes]) {
      if(name==='xmlns'||name==='xmlns:xlink') continue
      if(ns&&ns!==XLINK||/^(on|data-|aria-)/i.test(k)||name.includes(':')&&k!=='href') { e.removeAttribute(name); continue }
      if(k==='href') { if(!/^#[^\s]+$/.test(value)) return null; citas.get(e).push([k,value.slice(1)]) }
      else if(k==='style') { const limpio=estilo([e],e.style); if(limpio===null) return null; e.setAttribute('style',limpio) }
      else if(k!=='id'&&k!=='class'&&!vale([e],k,value)) return null
    }
    if(e.localName==='style') {
      const hoja=new CSSStyleSheet(); hoja.replaceSync(e.textContent)
      const reglas=[...hoja.cssRules].filter(r=>r instanceof CSSStyleRule).map(r=>[r.selectorText,estilo([...doc.querySelectorAll(r.selectorText)],r.style)])
      if(reglas.some(r=>r[1]===null)) return null
      e.textContent=reglas.map(([s,d])=>s+'{'+d+'}').join('\n')
    }
  }
  // Un dibujo pequeño que se cita a sí mismo muchas veces puede tardar horas: se cuenta lo que acabaría pintando.
  const hechos=new Map(), cuesta=e=>{
    if(!e) return 0
    if(hechos.has(e)) return hechos.get(e)
    hechos.set(e,Infinity) // Si vuelve a salir antes de acabar, es un círculo.
    let suma=1, veces=1
    for(const hijo of e.children) suma+=cuesta(hijo)
    for(const [k,id] of citas.get(e)) { const n=cuesta(doc.getElementById(id)); if(/^(fill|stroke|marker)/.test(k)) veces+=n; else suma+=n }
    hechos.set(e,suma*veces)
    return suma*veces
  }
  return cuesta(raiz)<=1e5?new XMLSerializer().serializeToString(raiz):null
}

/** node efectos.mjs web direcciones.json: así ninguna dirección sacada de una web pasa por la terminal. */
export async function bajarWeb({direcciones}={},plazo=60000) {
  if(!Array.isArray(direcciones)||!direcciones.length||direcciones.length>10||!direcciones.every(d=>typeof d==='string'))
    throw new Aviso('En «direcciones» escribe entre una y diez direcciones https entre comillas.')
  const carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'efectos-web-'))
  const fin=Date.now()+plazo
  let hechas=0, fallo
  for(const [i,direccion] of direcciones.entries()) {
    try {
      const r=await traer(direccion,TOPE/2,fin)
      if(!r) throw new Aviso('Esa dirección no existe.')
      // El nombre lo pone el script: nada de lo que diga la web acaba en una ruta, ni en lo que se imprime salvo el dominio.
      const tipo=/svg|html|css|png|jpeg|webp/.exec(r.tipo)?.[0]??'txt', destino=path.join(carpeta,(i+1)+'.'+tipo), {host}=new URL(r.url)
      fs.writeFileSync(destino,r.datos,{flag:'wx'})
      hechas++
      console.log((i+1)+'. '+destino+(host===new URL(direccion).host?'':' (redirigida a '+host+')'))
    } catch(e) { if(!(e instanceof Aviso)) { borrar(carpeta); throw e } fallo=e; console.log((i+1)+'. AVISO: '+e.message) }
  }
  if(!hechas) { borrar(carpeta); throw fallo }
}
