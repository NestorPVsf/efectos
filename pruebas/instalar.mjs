// Pruebas de instalar.mjs sin red, sin Chrome y sin tocar la carpeta del repo.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {Browser, computeExecutablePath} from '@puppeteer/browsers'
import {PUPPETEER_REVISIONS} from 'puppeteer-core'

const raiz = path.resolve(import.meta.dirname,'..')
const hash = data => createHash('sha256').update(data).digest('hex')

function prepararCopia() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'efectos instalar ñ-')))
  for (const archivo of ['instalar.mjs','borrar.mjs','package.json','package-lock.json'])
    fs.copyFileSync(path.join(raiz,archivo), path.join(dir,archivo))
  return dir
}

function crearNpmFalso(dir,lineas) {
  const bin = path.join(dir,'bin')
  fs.mkdirSync(bin,{recursive:true})
  const sh = path.join(bin,'npm')
  fs.writeFileSync(sh,'#!/bin/sh\ncat <<\'EOF\' >&2\n'+lineas.join('\n')+'\nEOF\nexit 1\n',{mode:0o755})
  fs.chmodSync(sh,0o755)
  const cmd = ['@echo off',...lineas.map(l => 'echo '+l+' 1>&2'),'exit /b 1',''].join('\r\n')
  fs.writeFileSync(path.join(bin,'npm.cmd'),cmd)
  return bin
}

function envConBin(bin) {
  const env = {...process.env}
  const clave = Object.keys(env).find(k => k.toLowerCase() === 'path') || 'PATH'
  env[clave] = bin+path.delimiter+(env[clave] || '')
  return env
}

function limpiarCopia(dir) {
  const nm = path.join(dir,'node_modules')
  if (fs.lstatSync(nm,{throwIfNoEntry:false})) {
    try { fs.unlinkSync(nm) } catch { fs.rmdirSync(nm) }
  }
  fs.rmSync(dir,{recursive:true,force:true})
}

async function conCopia(fn) {
  const dir = prepararCopia()
  try { await fn(dir) }
  finally { limpiarCopia(dir) }
}

function correr(dir,args,env) {
  return spawnSync(process.execPath,args,{cwd:dir,env,encoding:'utf8',timeout:30000})
}

function prepararCasoChrome(dir,contenidoExe) {
  const bin = crearNpmFalso(dir,['npm error code ENETUNREACH','npm error no debe ejecutarse npm ci'])
  fs.symlinkSync(path.join(raiz,'node_modules'), path.join(dir,'node_modules'), 'junction')
  const local = path.join(dir,'.local')
  fs.mkdirSync(local,{recursive:true})
  const id = [process.platform,process.arch,hash(fs.readFileSync(path.join(dir,'package-lock.json')))].join('-')
  fs.writeFileSync(path.join(local,'instalacion'),id)
  fs.writeFileSync(path.join(dir,'motor.mjs'),[
    'import fs from \'node:fs\'',
    'export async function abrirChrome(exe) {',
    '  if (exe && fs.readFileSync(exe,\'utf8\') === \'sin-espacio\') throw Object.assign(Error(\'mkdtemp\'),{code:\'ENOSPC\'})',
    '  if (!exe || fs.readFileSync(exe,\'utf8\') !== \'sirve\') throw Error(\'no arranca\')',
    '  return {',
    '    newPage: async () => ({evaluate: async () => true}),',
    '    version: async () => \'Chrome/falso\',',
    '    close: async () => {}',
    '  }',
    '}',
    ''
  ].join('\n'))
  const browser = Browser.CHROMEHEADLESSSHELL
  const exe = computeExecutablePath({cacheDir:local, browser, buildId:PUPPETEER_REVISIONS[browser]})
  fs.mkdirSync(path.dirname(exe),{recursive:true})
  fs.writeFileSync(exe,contenidoExe)
  const testigo = path.join(path.dirname(exe),'testigo.txt')
  fs.writeFileSync(testigo,'ok')
  const preload = path.join(dir,'sin-red.mjs')
  fs.writeFileSync(preload,[
    'import http from \'node:http\'',
    'import https from \'node:https\'',
    'import {syncBuiltinESMExports} from \'node:module\'',
    'const sinRed = () => { throw Error(\'Sin red en pruebas\') }',
    'http.request = http.get = https.request = https.get = sinRed',
    'globalThis.fetch = async () => { throw Error(\'Sin red en pruebas\') }',
    'syncBuiltinESMExports()',
    ''
  ].join('\n'))
  return {bin,exe,testigo,preload,registro:path.join(local,'chrome.txt')}
}

const casos = {}

casos['1a: npm ci sin espacio en disco avisa del disco'] = () => conCopia(dir => {
  const bin = crearNpmFalso(dir,[
    'npm error code ENOSPC',
    'npm error nospc ENOSPC: no space left on device, write'
  ])
  const r = correr(dir,['instalar.mjs'],envConBin(bin))
  assert.equal(r.status,1,'Debe salir con 1: '+r.stderr)
  assert.match(r.stderr,/espacio en el disco/i)
  assert.doesNotMatch(r.stderr,/conexi[oó]n/i)
})

casos['1b: npm ci con fallo de red sigue culpando a la conexion'] = () => conCopia(dir => {
  const bin = crearNpmFalso(dir,[
    'npm error code ETIMEDOUT',
    'npm error network request to https://registry.npmjs.org/puppeteer-core failed, reason: connect ETIMEDOUT'
  ])
  const r = correr(dir,['instalar.mjs'],envConBin(bin))
  assert.equal(r.status,1,'Debe salir con 1: '+r.stderr)
  assert.match(r.stderr,/conexi[oó]n/i)
  assert.doesNotMatch(r.stderr,/espacio/i)
})

casos['2: --chrome-local aprovecha la descarga propia sin borrarla'] = () => conCopia(dir => {
  const {bin,exe,testigo,preload,registro} = prepararCasoChrome(dir,'sirve')
  const r = correr(dir,['--import',pathToFileURL(preload).href,'instalar.mjs','--chrome-local'],envConBin(bin))
  assert.equal(r.status,1,'Debe salir con 1 al fallar el modelo sin red: '+r.stderr)
  assert.ok(fs.existsSync(testigo),'Se borro la descarga propia de Chrome')
  assert.ok(fs.existsSync(registro),'No se registro .local/chrome.txt')
  assert.equal(fs.readFileSync(registro,'utf8'),exe)
  assert.match(r.stderr,/modelo de recorte/i)
})

casos['2b: --chrome-local borra y reintenta si la descarga propia no arranca'] = () => conCopia(dir => {
  const {bin,exe,testigo,preload,registro} = prepararCasoChrome(dir,'roto')
  const r = correr(dir,['--import',pathToFileURL(preload).href,'instalar.mjs','--chrome-local'],envConBin(bin))
  assert.equal(r.status,1,'Debe salir con 1 al fallar la descarga sin red: '+r.stderr)
  assert.ok(!fs.existsSync(testigo),'Debio borrar la descarga rota')
  assert.ok(!fs.existsSync(exe),'Debio borrar el ejecutable roto')
  assert.ok(!fs.existsSync(registro),'No debio registrar un Chrome roto')
  assert.match(r.stderr,/descargar Chrome/i)
})

casos['3: sin sitio al probar Chrome no se borra la descarga y se avisa del disco'] = () => conCopia(dir => {
  const {bin,testigo,preload} = prepararCasoChrome(dir,'sin-espacio')
  const r = correr(dir,['--import',pathToFileURL(preload).href,'instalar.mjs','--chrome-local'],envConBin(bin))
  assert.equal(r.status,1,r.stderr)
  assert.ok(fs.existsSync(testigo),'Borro un Chrome sano por falta de sitio')
  assert.match(r.stderr,/espacio en el disco/i)
})

casos['4: si no se puede apuntar el Chrome no dice que esta listo'] = () => conCopia(dir => {
  const {bin,testigo,preload,registro} = prepararCasoChrome(dir,'sirve')
  fs.mkdirSync(registro)
  const r = correr(dir,['--import',pathToFileURL(preload).href,'instalar.mjs','--chrome-local'],envConBin(bin))
  assert.equal(r.status,1,r.stderr)
  assert.ok(fs.existsSync(testigo),'Borro un Chrome que arrancaba')
  assert.match(r.stderr,/No puedo escribir/)
})

casos['5: una cache de Chrome dañada no deja la instalacion en bucle'] = () => conCopia(dir => {
  const {bin,preload} = prepararCasoChrome(dir,'sirve')
  fs.writeFileSync(path.join(dir,'.local',Browser.CHROMEHEADLESSSHELL,'.metadata'),'{')
  const r = correr(dir,['--import',pathToFileURL(preload).href,'instalar.mjs','--chrome-local'],envConBin(bin))
  assert.equal(r.status,1,r.stderr)
  // Llega a intentar la descarga (aquí no hay red) en vez de atascarse en la caché.
  assert.match(r.stderr,/descargar Chrome/i)
})

casos['borrar quita carpetas con tildes y eñes'] = () => conCopia(async dir => {
  const {borrar} = await import(pathToFileURL(path.join(dir,'borrar.mjs')).href)
  const carpeta = path.join(dir,'vídeos de año','dentro')
  fs.mkdirSync(carpeta,{recursive:true})
  fs.writeFileSync(path.join(carpeta,'vídeo.mp4'),'x')
  borrar(path.dirname(carpeta))
  assert.ok(!fs.existsSync(path.dirname(carpeta)),'La carpeta sigue ahí')
  borrar(path.dirname(carpeta))
})

let errores = 0
for (const [nombre,caso] of Object.entries(casos)) {
  const inicio = performance.now()
  try { await caso(); console.log('OK',nombre,((performance.now()-inicio)/1000).toFixed(1)+' s') }
  catch (e) { errores++; console.error('FALLO',nombre,e.message) }
}
console.log(Object.keys(casos).length-errores+'/'+Object.keys(casos).length+' correctas')
if (errores) process.exitCode = 1
