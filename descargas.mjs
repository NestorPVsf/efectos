// Lo que viene de fuera: descargas de la web y archivos de la persona. Aquí se pone el límite antes de abrir nada.
import dns from 'node:dns'
import fs from 'node:fs'
import https from 'node:https'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import {Aviso} from './motor.mjs'

export const TOPE=10*1024*1024
const pesado=(tope,que='Ese archivo')=>new Aviso(que+' pesa demasiado: usa uno de menos de '+Math.round(tope/1024/1024)+' MB.')

// Direcciones de casa, de la oficina o del propio equipo: una web no puede mandar a leer ahí.
const internas=new net.BlockList(), globales=new net.BlockList()
for(const [red,bits] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],
  ['192.0.0.0',24],['192.0.2.0',24],['192.88.99.0',24],['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],
  ['203.0.113.0',24],['224.0.0.0',3]]) internas.addSubnet(red,bits,'ipv4')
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

/** Descarga por https público, mirando cada salto. Devuelve {datos,tipo,url}, o null si no existe. */
export async function traer(direccion,tope=TOPE) {
  const signal=AbortSignal.timeout(30000)
  try {
    for(let salto=0;salto<6;salto++) {
      const url=URL.canParse(direccion)&&new URL(direccion)
      if(!url||url.protocol!=='https:'||url.username||url.password) throw new Aviso('Solo descargo direcciones públicas que empiecen por https://.')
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
  } catch(e) {
    if(e instanceof Aviso) throw e
    if(e.code==='RED_INTERNA') throw new Aviso('Solo descargo direcciones públicas: esa lleva a una red interna.')
    throw new Aviso('No he podido descargarlo: comprueba la dirección y tu conexión a internet y repite.',e.stack)
  }
}

/** Un archivo normal de la persona, o null. Ni carpetas, ni tuberías, ni /dev/zero. */
export function leerArchivo(ruta,tope,que) {
  const s=fs.statSync(ruta,{throwIfNoEntry:false})
  if(!s?.isFile()) return null
  if(s.size>tope) throw pesado(tope,que)
  const datos=Buffer.alloc(s.size), f=fs.openSync(ruta,'r')
  let n=0
  try { for(let leidos;n<s.size&&(leidos=fs.readSync(f,datos,n,s.size-n,null));) n+=leidos } finally { fs.closeSync(f) }
  return datos.subarray(0,n)
}

/** Tipo y medidas de un PNG, JPG o WebP leyendo solo la cabecera, sin abrir la imagen. */
export function medirImagen(b) {
  const hex=b.toString('hex',0,16)
  try {
    if(hex.startsWith('89504e470d0a1a0a')&&b.toString('latin1',12,16)==='IHDR') return {tipo:'png',ancho:b.readUInt32BE(16),alto:b.readUInt32BE(20)}
    if(hex.startsWith('ffd8ff')) for(let i=2;b[i]===0xFF;) {
      const marca=b[i+1]
      if(marca===0xFF) { i++; continue }
      if(marca>=0xC0&&marca<=0xCF&&![0xC4,0xC8,0xCC].includes(marca)) return {tipo:'jpg',ancho:b.readUInt16BE(i+7),alto:b.readUInt16BE(i+5)}
      i+=2+b.readUInt16BE(i+2)
    }
    if(/^52494646.{8}57454250/.test(hex)) {
      const clase=b.toString('latin1',12,16), bits=b.readUInt32LE(21)
      if(clase==='VP8X') return {tipo:'webp',ancho:1+b.readUIntLE(24,3),alto:1+b.readUIntLE(27,3)}
      if(clase==='VP8L') return {tipo:'webp',ancho:1+(bits&0x3FFF),alto:1+(bits>>>14&0x3FFF)}
      if(clase==='VP8 ') return {tipo:'webp',ancho:b.readUInt16LE(26)&0x3FFF,alto:b.readUInt16LE(28)&0x3FFF}
    }
  } catch {} // Cabecera cortada.
  return null
}

/** node efectos.mjs web direcciones.json: así ninguna dirección sacada de una web pasa por la terminal. */
export async function bajarWeb({direcciones}={}) {
  if(!Array.isArray(direcciones)||!direcciones.length||direcciones.length>10||!direcciones.every(d=>typeof d==='string'))
    throw new Aviso('En «direcciones» escribe entre una y diez direcciones https entre comillas.')
  const carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'efectos-web-'))
  let hechas=0, fallo
  for(const [i,direccion] of direcciones.entries()) {
    try {
      const r=await traer(direccion,TOPE/2)
      if(!r) throw new Aviso('Esa dirección no existe.')
      // El nombre lo pone el script: nada de lo que diga la web acaba en una ruta.
      const tipo=/svg|html|css|png|jpeg|webp/.exec(r.tipo)?.[0]??'txt', destino=path.join(carpeta,(i+1)+'.'+tipo)
      fs.writeFileSync(destino,r.datos,{flag:'wx'})
      hechas++
      console.log((i+1)+'. '+destino+(r.url===new URL(direccion).href?'':' (redirigida a '+JSON.stringify(r.url)+')'))
    } catch(e) { if(!(e instanceof Aviso)) throw e; fallo=e; console.log((i+1)+'. AVISO: '+e.message) }
  }
  if(!hechas) { fs.rmdirSync(carpeta); throw fallo }
}
