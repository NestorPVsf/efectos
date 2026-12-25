import fs from 'node:fs'
import path from 'node:path'
import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import puppeteer from 'puppeteer-core'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import ffprobe from '@ffprobe-installer/ffprobe'

export const raiz = import.meta.dirname
export const leer = file => fs.readFileSync(path.resolve(raiz,file),'utf8').replace(/^\uFEFF/,'')
export const ff = (...args) => execFileSync(ffmpeg.path, ['-v','error','-y',...args],{maxBuffer:32*1024*1024})
export const pistas = file => JSON.parse(execFileSync(ffprobe.path,
  ['-v','error','-show_streams','-of','json',file])).streams

export function abrirChrome(exe=leer('.local/chrome.txt')) {
  return puppeteer.launch({executablePath:exe,headless:true,pipe:true,
    args:['--disable-gpu','--disable-background-networking','--disable-crash-reporter']})
}

// El proceso lector sólo codifica las imágenes, sin metadatos de la cámara.
export async function* fotogramas(clip) {
  const lector = spawn(ffmpeg.path,['-v','error','-i',clip,'-map','0:v:0','-vsync','0',
    '-q:v','2','-f','image2pipe','-c:v','mjpeg','pipe:1'],{stdio:['ignore','pipe','inherit']})
  const fin = once(lector,'close')
  const marca = Buffer.from([255,217])
  let resto = Buffer.alloc(0)
  try {
    for await (const parte of lector.stdout) {
      let inicio = Math.max(0,resto.length-1)
      resto = Buffer.concat([resto,parte])
      let i
      while ((i=resto.indexOf(marca,inicio)) !== -1) {
        yield resto.toString('base64',0,i+2)
        resto = resto.subarray(i+2)
        inicio = 0
      }
    }
    if ((await fin)[0] || resto.length) throw Error('FFmpeg no pudo leer todos los fotogramas.')
  } finally { lector.kill() }
}

export async function codificar(destino, tasa, imagenes, clip) {
  const audio = clip ? ['-i',clip,'-map','0:v','-map','1:a?','-c:a','copy']
    : ['-map','0:v']
  const salida = spawn(ffmpeg.path,['-v','error','-n','-f','image2pipe','-framerate',tasa,
    '-c:v','mjpeg','-i','pipe:0',...audio,'-c:v','libx264','-preset','veryfast','-crf','17',
    '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p','-movflags','+faststart',destino],
    {stdio:['pipe','ignore','inherit']})
  const fin = once(salida,'close')
  let fallo
  salida.stdin.on('error', e => { fallo=e })
  try {
    for await (const jpg of imagenes) {
      if (fallo) throw fallo
      if (!salida.stdin.write(Buffer.from(jpg,'base64'))) await once(salida.stdin,'drain')
    }
    salida.stdin.end()
    if ((await fin)[0] || fallo) throw Error('FFmpeg no pudo guardar el MP4 con sus pistas de audio.')
  } finally { salida.kill() }
}
