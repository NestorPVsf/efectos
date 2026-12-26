import fs from 'node:fs'
import path from 'node:path'

// En Windows, fs.rmSync de Node 24 no borra carpetas (y no avisa) si la ruta lleva tildes o eñes.
// Se borra pieza a pieza; si Windows aún tiene un archivo abierto, se reintenta durante un segundo.
export function borrar(ruta) {
  for(let intento=0;;intento++) {
    try { return quitar(ruta) }
    catch(e) {
      if(e.code==='ENOENT' && !fs.existsSync(ruta)) return
      if(intento>=10) throw e
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100)
    }
  }
}

function quitar(ruta) {
  // Un enlace se quita sin entrar en él.
  if(!fs.lstatSync(ruta).isDirectory()) return fs.unlinkSync(ruta)
  for(const nombre of fs.readdirSync(ruta)) quitar(path.join(ruta,nombre))
  fs.rmdirSync(ruta)
}
