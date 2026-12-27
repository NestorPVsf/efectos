// One task is a new random folder next to the video plus a record under .local. No path is ever read
// from the person's folder, nothing there is replaced, and only files the task created are removed.
import fs from 'node:fs'
import path from 'node:path'
import {randomBytes} from 'node:crypto'
import {Aviso,raiz} from './motor.mjs'

export const REVISION='.efectos-revision'
export const ID=/^[0-9a-f]{16}$/
const registro=id=>path.join(raiz,'.local','tareas',id+'.json')
// Everything a temporary folder of ours can hold.
const SUELTOS=['video.mp4','hoja.jpg',...Array.from({length:100},(_,i)=>'cuadro-'+i+'.jpg')]

const mirar=f=>{ try { return fs.lstatSync(f) } catch(e) { if(e.code!=='ENOENT') throw e } }
// A link (junctions included) or a file where a folder of ours should be: stop before writing or removing.
function carpeta(dir) {
  const s=mirar(dir)
  if(s && !s.isDirectory()) throw new Aviso('«'+dir+'» es un enlace o un archivo, no una carpeta mía: no escribo ni borro ahí. Cámbiale el nombre y repite.')
  return !!s
}
export function guardar(tarea) {
  const {id,video,copias,revisiones,pid}=tarea
  fs.mkdirSync(path.dirname(registro(id)),{recursive:true})
  fs.writeFileSync(registro(id),JSON.stringify({video,copias,revisiones,pid}))
}

const vivo=pid=>{ try { process.kill(pid,0); return true } catch(e) { return e.code==='EPERM' } }
// An order killed halfway leaves its temporary folder. Only tasks with their own record are swept, only
// that folder, and the whole task only if it never got to produce anything.
function barrer() {
  let nombres=[]
  try { nombres=fs.readdirSync(path.dirname(registro('x'))) } catch {}
  for(const nombre of nombres) try {
    const tarea=abrirTarea(nombre.replace(/\.json$/,'')), tmp=path.join(tarea.dir,'tmp')
    if(!tarea.pid || vivo(tarea.pid) || !tarea.existe || !mirar(tmp)?.isDirectory()) continue
    vaciar(tmp)
    if(!tarea.copias.length && !tarea.revisiones.length) limpiar(tarea.id)
  } catch {}
}

export function crearTarea(video) {
  barrer()
  const clip=path.resolve(video)
  if(clip.split(path.sep).includes(REVISION))
    throw new Aviso('Ese vídeo es una copia sin entregar: entrégala antes con node efectos.mjs entregar y su encargo.')
  const arriba=path.join(path.dirname(clip),REVISION), id=randomBytes(8).toString('hex'), dir=path.join(arriba,id)
  for(let intento=0;;intento++) {
    try {
      try { fs.mkdirSync(arriba) } catch(e) { if(e.code!=='EEXIST') throw e }
      carpeta(arriba)
      fs.mkdirSync(dir)
      break
    } catch(e) {
      if(e instanceof Aviso) throw e
      // Another task may have just removed the empty parent folder.
      if(e.code!=='ENOENT' || intento>5) throw new Aviso('No puedo escribir en la carpeta del vídeo: copia el vídeo a Descargas y repite.',e.stack)
    }
  }
  const tarea={id,video:clip,dir,copias:[],revisiones:[]}
  guardar(tarea)
  return tarea
}

export function abrirTarea(id) {
  let datos
  if(ID.test(id??'')) try { datos=JSON.parse(fs.readFileSync(registro(id),'utf8')) } catch {}
  if(!datos) throw new Aviso('No conozco ese encargo: usa el que imprimió «revisar» o el efecto.')
  const arriba=path.join(path.dirname(datos.video),REVISION), dir=path.join(arriba,id)
  return {id,...datos,dir,existe:carpeta(arriba) && carpeta(dir)}
}

// Gives the final name without replacing anything, even if another order is publishing right now.
export function publicar(parcial,base,ext='.mp4') {
  for(let n=1;;n++){
    const destino=base+(n>1?'-'+n:'')+ext
    try { fs.linkSync(parcial,destino); return destino }
    catch(e) { if(e.code==='EEXIST') continue }
    // Disks without hard links (exFAT sticks, network folders): an exclusive copy, which also fails if the
    // name is taken. Cut halfway it can leave a partial file under that new name, never over another one.
    try { fs.copyFileSync(parcial,destino,fs.constants.COPYFILE_EXCL); return destino }
    catch(e) { if(e.code!=='EEXIST') throw e }
  }
}

// Removes one regular file by its name. A link is not something we made, so it stays.
export function quitar(f) {
  for(let intento=0;intento<10;intento++) {
    try { if(mirar(f)?.isFile()) fs.unlinkSync(f); return }
    // Windows may keep a file open for a moment.
    catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100) }
  }
}
export function vaciar(tmp) {
  if(!mirar(tmp)?.isDirectory()) return
  for(const nombre of SUELTOS) quitar(path.join(tmp,nombre))
  try { fs.rmdirSync(tmp) } catch {}
}
// ponytail: one order at a time per task (fixed tmp folder and record); two effects mean two tasks.
export function temporal(tarea) {
  const tmp=path.join(tarea.dir,'tmp')
  vaciar(tmp)
  try { fs.mkdirSync(tmp) }
  catch(e) { throw new Aviso('No puedo crear la carpeta provisional de este encargo: empieza uno nuevo.',e.stack) }
  tarea.pid=process.pid
  guardar(tarea)
  return tmp
}

export function limpiar(id) {
  const tarea=abrirTarea(id)
  if(tarea.existe) {
    vaciar(path.join(tarea.dir,'tmp'))
    for(const nombre of ['ajustes.json',...tarea.copias.map(c=>c.archivo),...tarea.revisiones]) quitar(path.join(tarea.dir,path.basename(nombre)))
    try { fs.rmdirSync(tarea.dir) }
    catch { console.log('AVISO: dejo «'+tarea.dir+'» porque tiene cosas que no he creado yo: '+fs.readdirSync(tarea.dir).join(', ')+'.'); return }
    // Only goes if no other task is using it.
    try { fs.rmdirSync(path.dirname(tarea.dir)) } catch {}
  }
  quitar(registro(id))
}

export function entregar(id,copia) {
  const tarea=abrirTarea(id)
  const elegida=copia ? tarea.copias.find(c=>c.archivo===path.basename(copia)) : tarea.copias.at(-1)
  const origen=elegida && path.join(tarea.dir,elegida.archivo)
  if(!tarea.existe || !origen || !mirar(origen)?.isFile()) throw new Aviso('En ese encargo no hay ninguna copia que entregar: monta antes el efecto.')
  const {name,dir}=path.parse(tarea.video)
  let destino
  try { destino=publicar(origen,path.join(dir,name+'-'+elegida.efecto)) }
  catch(e) { throw new Aviso('No puedo dejar la copia junto al vídeo: comprueba el espacio libre y repite. Sigue en «'+origen+'».',e.stack) }
  console.log('Entregado: '+destino)
  limpiar(id)
  return destino
}
