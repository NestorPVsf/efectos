// La marca de la persona: guardarla, verla, cambiarla y quitarla, y que con ella todo se lea.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {alias,preparar,render} from '../efectos.mjs'
import {contraste,ordenar,paleta,suelo,vestir} from '../marca.mjs'
import {abrirChrome,ff,raiz} from '../motor.mjs'
import {recortador} from '../recorte.mjs'
import {clip,dibujar} from './clip.mjs'

const salida=path.join(import.meta.dirname,'salidas')
fs.mkdirSync(salida,{recursive:true})
const carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'efectos marca ñ '))
const casa=path.join(carpeta,'marca'), archivo=path.join(casa,'marca.json')
process.env.EFECTOS_MARCA=casa
const en=n=>path.join(carpeta,n)
const guardada=()=>JSON.parse(fs.readFileSync(archivo,'utf8'))
const orden=(env,...args)=>spawnSync(process.execPath,[path.join(raiz,'efectos.mjs'),'marca',...args],{encoding:'utf8',timeout:120000,env:{...process.env,...env}})
const pedir=(cambios,env)=>{ fs.writeFileSync(en('cambios.json'),JSON.stringify(cambios)); return orden(env,en('cambios.json')) }
const bien=r=>{ assert.equal(r.status,0,r.stdout+r.stderr); return r.stdout }
const mal=(dice,r)=>{
  assert.equal(r.status,1,r.stdout); assert.match(r.stderr,dice)
  assert.equal(r.stderr.trim().split('\n').length,1,r.stderr)
}
// Una panadería inventada: una luna y sus colores.
const LUNA='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="#FF7A59"/><circle cx="76" cy="50" r="36" fill="#0F5C4A"/><circle cx="88" cy="40" r="6" fill="#FFD9A0"/></svg>'
const HORNO=['#0F5C4A','#FF7A59']

// Ningún color, por raro que sea, deja un texto sin contraste.
{
  const tonos=['00','33','66','99','CC','FF'], todos=tonos.flatMap(r=>tonos.flatMap(g=>tonos.map(b=>'#'+r+g+b)))
  let n=0
  for(const lista of todos.flatMap((c,i)=>[[c],[c,todos[(i*7+31)%216]],[c,todos[(i*5+77)%216],todos[(i*11+13)%216]]])) {
    const m=paleta(lista), fondo=suelo(m.tinta), ver=lista+' '+JSON.stringify(m)
    assert.ok(contraste('#FFFFFF',fondo)>=7,'Blanco sobre el panel: '+ver)
    for(const k of ['claro','segundo','tercero']) {
      assert.ok(contraste(m[k],fondo)>=3.5,k+' sobre el panel: '+ver)
      assert.ok(contraste(m.tinta,m[k])>=3.5,'Texto encima de '+k+': '+ver)
    }
    assert.ok(contraste(m.sobre,lista[0])>=4,'Texto encima del principal: '+ver)
    assert.ok(contraste(m.tinta,m.tinte)>=4.5,'Titular: '+ver)
    n++
  }
  // Un color que ya se lee no se toca.
  assert.equal(paleta(HORNO).claro,'#FF7A59')
  console.log('OK contraste en '+n+' marcas')
}

// Guardar, ver, cambiar y quitar.
assert.match(bien(orden()),/No hay ninguna marca/)
assert.match(bien(pedir({colores:['#0f5c4a','#ff7a59']})),/#0F5C4A, #FF7A59/)
assert.deepEqual(guardada(),{colores:HORNO})
assert.match(bien(pedir({colores:['#0B1F3A']})),/AVISO: #0B1F3A es demasiado oscuro/)
mal(/colores/,pedir({colores:['verde']}))
mal(/colores/,pedir({colores:['#111111','#222222','#333333','#444444']}))
mal(/colores/,pedir({colores:[]}))
mal(/«colores», «letra» y «logo»/,pedir({tamaño:3}))
mal(/ajustes/,orden({},en('no está.json')))
mal(/No encuentro la letra/,pedir({letra:en('no está.ttf')}))
mal(/TTF, OTF o WOFF/,pedir({letra:en('Helvetica.ttc')}))
mal(/No encuentro el logotipo/,pedir({logo:en('no está.png')}))
fs.writeFileSync(en('roto.png'),'esto no es una imagen'); mal(/No puedo abrir el logotipo/,pedir({logo:en('roto.png')}))
fs.copyFileSync(en('roto.png'),en('rota.ttf')); mal(/no se puede usar/,pedir({letra:en('rota.ttf')}))
const griega=path.join(raiz,'node_modules/@fontsource/inter/files/inter-greek-700-normal.woff2')
mal(/no se puede usar/,pedir({letra:griega}))
assert.deepEqual(guardada(),{colores:['#0B1F3A']},'Un error cambió la marca')

// Letra libre por su nombre, como la dice la gente, y logotipo con sus colores.
mal(/No encuentro «Letra Que No Existe» entre las letras libres/,pedir({letra:'Letra Que No Existe'}))
assert.match(bien(pedir({letra:'bricolage grotesque'})),/letra Bricolage Grotesque/)
assert.deepEqual(guardada().colores,['#0B1F3A'],'Cambiar la letra borró los colores')
fs.writeFileSync(en('luna ñ.svg'),LUNA)
assert.doesNotMatch(bien(pedir({logo:en('luna ñ.svg')})),/Colores sacados/)
assert.match(bien(pedir({colores:null,logo:en('luna ñ.svg')})),/Colores sacados del logotipo/)
assert.ok(HORNO.every(c=>guardada().colores.some(x=>contraste(c,x)<1.1)),'Colores del logotipo: '+guardada().colores)
assert.ok(Math.abs(guardada().logo.ancho/guardada().logo.alto-1)<.15,'El logotipo guarda los márgenes')
ff('-f','lavfi','-i','color=0xC8102E:size=400x100','-frames:v','1',en('largo.jpg'))
bien(pedir({colores:null,logo:en('largo.jpg')}))
assert.ok(guardada().logo.ancho===400&&guardada().colores.length===1,'JPG alargado: '+guardada().colores)
bien(pedir({letra:null,logo:null})); assert.deepEqual(Object.keys(guardada()),['colores'])
{
  const {fetch}=globalThis
  globalThis.fetch=async()=>{ throw TypeError('fetch failed') }
  try { await assert.rejects(async()=>ordenar('x',()=>({letra:'Poppins'})),/conexión a internet/) } finally { globalThis.fetch=fetch }
}
assert.match(bien(orden({},'quitar')),/Marca quitada/); assert(!fs.existsSync(archivo))
bien(orden({},'quitar'))
{
  // Sin nada configurado va a la carpeta de la persona, nunca dentro de la skill.
  const HOME=en('persona'); fs.mkdirSync(HOME)
  bien(pedir({colores:HORNO},{EFECTOS_MARCA:'',HOME,USERPROFILE:HOME}))
  assert.deepEqual(fs.readdirSync(path.join(HOME,'.efectos')),['marca.json'])
}
{
  // Una skill instalada con un enlace a otra carpeta también responde.
  fs.symlinkSync(raiz,en('enlace'),'junction')
  const r=spawnSync(process.execPath,[path.join(en('enlace'),'efectos.mjs'),'marca'],{encoding:'utf8',timeout:60000})
  fs.unlinkSync(en('enlace')) // Solo el enlace: detrás está el repositorio.
  assert.match(bien(r),/No hay ninguna marca/)
}
console.log('OK guardar, ver, cambiar y quitar')

// La marca de ejemplo, completa, para todo lo que sigue.
bien(pedir({colores:HORNO,letra:'Bricolage Grotesque',logo:en('luna ñ.svg')}))
const horno=guardada()
const browser=await abrirChrome()
let red
const ajustes=(efecto,marca)=>{
  const dir='efectos/'+(efecto==='seguir'?efecto:alias[efecto]), plantilla=JSON.parse(fs.readFileSync(path.join(raiz,dir,'params.json')))
  return {dir,fotos:plantilla.fotos,p:{...plantilla,...marca?.colores&&{color:marca.colores[0]},entrada:0,duracion:3,fps:10,fotos:false,marca:marca?vestir(marca):undefined}}
}
const abrir=async(efecto,marca,W,H)=>{
  const {dir,fotos,p}=ajustes(efecto,marca), page=await preparar(browser,dir,p,W,H,3,null,marca?.letra?.datos)
  if(efecto==='detras'||efecto==='cifras') await page.addScriptTag({path:path.join(raiz,'texto.js')})
  return {page,fotos}
}
try {
  // Lo que se mide y se dibuja es la letra de la marca; el signo que le falta sale de la de serie.
  {
    const medir=async letra=>{
      const {dir,p}=ajustes('detras'), page=await preparar(browser,dir,p,360,640,3,null,letra)
      await page.addScriptTag({path:path.join(raiz,'texto.js')})
      try { return await page.evaluate(()=>[bloque(['VERANO'],100).ancho,(c.font=fuenteRotulo(100),c.measureText('Verano').width)]) } finally { await page.close() }
    }
    const serie=await medir(), marca=await medir(horno.letra.datos), sinSignos=await medir(fs.readFileSync(griega).toString('base64'))
    assert.ok(serie.every((x,i)=>Math.abs(x-marca[i])>5),'Se mide con la letra de serie: '+serie+' y '+marca)
    assert.deepEqual(sinSignos,serie,'Un signo que falta no sale de la letra de serie')
  }

  // Un logotipo alargado y sin transparencia se ve entero en la esquina de grafico: rojo y azul son sus extremos.
  {
    ff('-f','lavfi','-i','color=0x00FF00:size=600x100','-vf','drawbox=0:0:30:100:0xFF0000:fill,drawbox=570:0:30:100:0x0000FF:fill','-frames:v','1',en('extremos.png'))
    bien(pedir({logo:en('extremos.png')}))
    const {page}=await abrir('grafico',guardada(),1080,1920)
    const n=await page.evaluate(async()=>{
      const gris=lienzo(W,H); gris.fillStyle='#777'; gris.fillRect(0,0,W,H)
      await cargar(gris.canvas.toDataURL('image/jpeg').split(',')[1]); componer(28)
      const d=mix.getImageData(0,0,W,H).data, n=[0,0]
      for(let j=0;j<W*H;j++) { const [r,g,b]=d.subarray(4*j,4*j+3); if(r>220&&g<40&&b<40) n[0]++; if(b>220&&g<40&&r<40) n[1]++ }
      return n
    })
    await page.close()
    assert.ok(n.every(x=>x>50),'El logotipo sale cortado: '+n)
  }

  // Contraste real de cada texto, medido en los píxeles antes y después de pintarlo.
  const marcas=[['#000022'],['#FFFFFF'],['#C8102E'],HORNO,['#FFF200','#808080']], flojos=[]
  let textos=0
  for(const colores of marcas) for(const efecto of Object.keys(alias)) {
    const {page}=await abrir(efecto,{...horno,colores},360,640)
    // El último fondo es del color de la marca: el peor sitio para ponerlo detrás de alguien.
    const r=await page.evaluate(async(efecto,colores)=>{
      const salen=[], nada=new Uint8Array(w*h).toBase64(), junto=lienzo(W,H), molde=lienzo(W,H)
      for(let i=0;i<6;i++) photos.push(junto.canvas)
      const mira=()=>{ junto.drawImage(source,0,0); junto.drawImage(c.canvas,0,0); return junto.getImageData(0,0,W,H).data }
      const claridad=(d,j)=>[.2126,.7152,.0722].reduce((s,k,i)=>{ const v=d[4*j+i]/255; return s+k*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4) },0)
      const pinta=c.fillText.bind(c)
      c.fillText=(...a)=>{
        const lleno=c.globalAlpha>.95, antes=lleno&&mira()
        pinta(...a)
        if(!lleno) return
        const despues=mira(), v=[]
        molde.resetTransform();molde.clearRect(0,0,W,H);molde.setTransform(c.getTransform())
        for(const k of ['font','textAlign','textBaseline']) molde[k]=c[k]
        molde.fillText(...a)
        const m=molde.getImageData(0,0,W,H).data
        for(let j=0;j<W*H;j++) if(m[4*j+3]>250) { const x=claridad(antes,j),y=claridad(despues,j); v.push((Math.max(x,y)+.05)/(Math.min(x,y)+.05)) }
        if(v.length) salen.push({texto:a[0],contraste:v.sort((a,b)=>a-b)[v.length>>1]})
      }
      for(const color of ['#FFFFFF','#000000','#7F8C99',colores[0]]) {
        const liso=lienzo(W,H); liso.fillStyle=color; liso.fillRect(0,0,W,H)
        await cargar(liso.canvas.toDataURL('image/jpeg').split(',')[1],true)
        if(efecto==='detras') { plan=[]; fondos.push(mask.getImageData(0,0,w,h).data); colocarTexto(partir(p.palabra)[0],[nada]) }
        if(efecto==='cifras') colocarCifras([nada])
        for(const cuadro of [13,28]) { const n=salen.length; componer(cuadro,['foco','detras','cifras','orbita'].includes(efecto)?nada:null); for(const s of salen.slice(n)) s.donde=color+' '+cuadro }
      }
      return salen
    },efecto,colores)
    assert.ok(efecto==='foco'||r.length>4,'No midió ningún texto en '+efecto)
    textos+=r.length
    for(const t of r) if(t.contraste<2.9) flojos.push(colores+' '+efecto+' «'+t.texto+'» '+t.contraste.toFixed(2)+' sobre '+t.donde)
    await page.close()
  }
  assert.deepEqual(flojos,[],flojos.length+' de '+textos+' textos no se leen:\n'+flojos.slice(0,30).join('\n'))
  console.log('OK '+textos+' textos legibles con colores de marca extremos')

  // Antes y después, para que lo juzgue una persona.
  {
    red=await recortador('cpu')
    const W=360,H=640,efectos=['detras','cifras','grafico','seguir','congelar','clasificacion'], filas=[]
    const lamina=await browser.newPage(), foto=await lamina.evaluate(dibujar,W,H,.6)
    for(const marca of [undefined,horno]) for(const efecto of efectos) {
      const {page}=await abrir(efecto,marca,W,H), recorta=['detras','cifras'].includes(efecto)
      const src=await page.evaluate((...a)=>cargar(...a),foto,recorta)
      red.reinicia()
      const alfa=src?await red.mascara(src):null
      if(efecto==='detras') await page.evaluate(a=>{ if(p.marca) fondos.push(mask.getImageData(0,0,w,h).data); colocarTexto(['HOLA'],[a]) },alfa)
      if(efecto==='cifras') await page.evaluate(a=>colocarCifras([a]),alfa)
      filas.push(await page.evaluate((...a)=>componer(...a),24,alfa))
      await page.close()
    }
    const hecha=await lamina.evaluate(async(filas,n,W,H)=>{
      const k=document.createElement('canvas'), c=k.getContext('2d'), alto=H+44
      k.width=n*(W+8)-8;k.height=2*alto
      c.fillStyle='#fff';c.fillRect(0,0,k.width,k.height);c.fillStyle='#222';c.font='700 26px sans-serif'
      for(const [i,jpg] of filas.entries()){
        const im=new Image(); im.src='data:image/jpeg;base64,'+jpg; await im.decode()
        const fila=Math.floor(i/n)
        if(i%n===0) c.fillText(fila?'Después, con la marca':'Antes',8,fila*alto+31)
        c.drawImage(im,i%n*(W+8),fila*alto+44)
      }
      return k.toDataURL('image/jpeg',.88).split(',')[1]
    },filas,efectos.length,W,H)
    fs.writeFileSync(path.join(salida,'marca-antes-y-despues.jpg'),Buffer.from(hecha,'base64'))
    console.log('Míralo: '+path.join(salida,'marca-antes-y-despues.jpg'))
  }

  // Vídeos de verdad: la marca sale sola, se puede apagar en uno y una marca estropeada no lo impide.
  {
    const video=await clip(carpeta,'vertical'), huella=f=>ff('-i',f,'-map','0:v','-f','hash','pipe:1').toString()
    const con=huella(await render('lista',video)), apagada=huella(await render('lista',video,{marca:false}))
    for(const efecto of ['detras','cifras','seguir']) assert.ok(fs.statSync(await render(efecto,video,{motor:'cpu'})).size>0)
    fs.writeFileSync(archivo,'{"colores":["azul"]}')
    const rota=huella(await render('lista',video))
    ordenar('quitar')
    const serie=huella(await render('lista',video))
    assert.notEqual(con,serie,'La marca no se aplicó'); assert.equal(apagada,serie); assert.equal(rota,serie)
    console.log('OK la marca sale en los vídeos y se puede apagar')
  }
} finally { await red?.cerrar(); await browser.close(); fs.rmSync(carpeta,{recursive:true,force:true}) }
