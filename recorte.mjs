import * as ort from 'onnxruntime-node'
import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {deflateSync,inflateSync} from 'node:zlib'
import {setTimeout as esperar} from 'node:timers/promises'

// Solo alfa, nunca RGB. Cada índice corresponde al vídeo normalizado por el motor.
export async function conCache(clip,modo='auto') {
  const hash=createHash('sha256').update('rvm-1:'+modo)
  for await(const parte of fs.createReadStream(clip)) hash.update(parte)
  const dir=path.join(import.meta.dirname,'.local','mascaras',hash.digest('hex'))
  fs.mkdirSync(dir,{recursive:true})
  const ruta=i=>path.join(dir,String(i))
  let red,ultimo=-2,turno=false
  const soltar=()=>{ if(turno) fs.rmSync(ruta('ocupado'),{force:true}); turno=false }
  const leer=i=>{
    if(fs.existsSync(ruta(i))) return inflateSync(fs.readFileSync(ruta(i))).toString('base64')
  }
  return {
    leer,
    async mascara(src,i){
      // Si dos efectos arrancan juntos, solo el primero abre la red.
      while(!turno){
        try {
          const mio=fs.openSync(ruta('ocupado'),'wx')
          turno=true
          try { fs.writeSync(mio,String(process.pid)) } catch(e) { soltar(); throw e } finally { fs.closeSync(mio) }
          process.once('exit',soltar)
        } catch(e) {
          if(e.code!=='EEXIST') throw e
          await esperar(100)
          try {
            const pid=Number(fs.readFileSync(ruta('ocupado'),'utf8'))
            if(pid) process.kill(pid,0)
            // Un turno sin dueño tras diez segundos es de un proceso que murió al crearlo.
            else if(Date.now()-fs.statSync(ruta('ocupado')).mtimeMs>10000) fs.rmSync(ruta('ocupado'),{force:true})
          } catch(e) { if(e.code==='ESRCH') fs.rmSync(ruta('ocupado'),{force:true}) }
        }
        const lista=leer(i)
        if(lista) return lista
      }
      red??=await recortador(modo)
      if(i!==ultimo+1) red.reinicia()
      const alfa=await red.mascara(src)
      ultimo=i
      const tmp=ruta(i+'.tmp')
      fs.writeFileSync(tmp,deflateSync(Buffer.from(alfa,'base64'),{level:1}))
      fs.renameSync(tmp,ruta(i))
      return alfa
    },
    async cerrar(){
      process.off('exit',soltar)
      soltar()
      await red?.cerrar()
    }
  }
}

// RVM conserva cuatro tensores recurrentes entre fotogramas de la misma toma.
export async function recortador(modo='auto') {
  if (!['auto','cpu','dml'].includes(modo)) throw Error('Usa motor auto, cpu o dml.')
  let proveedor = modo === 'auto' ? (process.platform === 'win32' ? 'dml' : 'cpu') : modo
  let net, estado
  const tensor = (datos, forma) => new ort.Tensor('float32',datos,forma)
  const cero = () => Array.from({length:4},()=>tensor([0],[1,1,1,1]))
  let previa
  async function iniciar() {
    net = await ort.InferenceSession.create(path.join(import.meta.dirname,'.local/rvm.onnx'),{
      executionProviders:[proveedor],intraOpNumThreads:4,logSeverityLevel:3
    })
    estado = cero()
    console.log('Recorte en '+(proveedor==='cpu'?'CPU (puede tardar más)':'GPU con DirectML')+'.')
  }
  async function proteger(fn) {
    try { return await fn() }
    catch (e) {
      if (modo!=='auto' || proveedor==='cpu') throw e
      console.warn('DirectML no está disponible. Continúo en CPU.')
      await net?.release()
      proveedor='cpu'
      await iniciar()
      if (fn!==iniciar) return fn()
    }
  }
  await proteger(iniciar)
  return {
    cerrar:()=>net.release(),
    // Entre fotogramas sueltos no hay memoria de la toma anterior.
    reinicia() { estado=cero(); previa=undefined },
    async mascara({rgb,w,h}) {
      const datos = Buffer.from(rgb,'base64'), n=w*h
      const canales = new Float32Array(3*n)
      for (let i=0;i<n;i++) {
        canales[i]=datos[4*i]/255
        canales[i+n]=datos[4*i+1]/255
        canales[i+2*n]=datos[4*i+2]/255
      }
      const result = await proteger(()=>net.run({
        // La proporción que recomienda RVM: con 0,5 un vertical se analizaba a 180 px de ancho.
        src:tensor(canales,[1,3,h,w]),downsample_ratio:tensor([Math.min(1,512/Math.max(w,h))],[1]),
        r1i:estado[0],r2i:estado[1],r3i:estado[2],r4i:estado[3]
      }))
      estado=[result.r1o,result.r2o,result.r3o,result.r4o]
      const alfa = Buffer.allocUnsafe(n), valores=result.pha.data
      for (let i=0;i<n;i++) alfa[i]=255*Math.max(0,Math.min(1,(valores[i]-.16)/.72))
      previa=limpiar(alfa,w,h,previa)
      return alfa.toString('base64')
    }
  }
}

// Deja la silueta firme: fuera los velos sueltos, que salían como manchas claras.
// Otra persona puede ser pequeña, así que se decide por lo seguro que está el modelo
// y por si ya estaba, no solo por el tamaño. Modifica alfa y devuelve las zonas conservadas.
export function limpiar(alfa,w,h,previa) {
  const n=w*h, zona=new Int32Array(n), cola=new Int32Array(n), piezas=[]
  const vecinos=(j,f)=>{
    const x=j%w
    if(x) f(j-1)
    if(x<w-1) f(j+1)
    if(j>=w) f(j-w)
    if(j<n-w) f(j+w)
  }
  for(let i=0;i<n;i++) {
    if(zona[i]||alfa[i]<128) continue
    const pieza={area:0,firme:0,borde:false,antes:0}, id=piezas.push(pieza)
    let fin=1
    cola[0]=i; zona[i]=id
    for(let k=0;k<fin;k++) {
      const j=cola[k], x=j%w
      pieza.area++
      if(alfa[j]>=230) pieza.firme++
      if(!x||x===w-1||j>=n-w) pieza.borde=true
      if(previa?.[j]) pieza.antes++
      vecinos(j,v=>{ if(!zona[v]&&alfa[v]>=128) { zona[v]=id; cola[fin++]=v } })
    }
  }
  const mayor=Math.max(0,...piezas.map(p=>p.area))
  // Una mano que entra por un lado o por abajo se queda aunque sea pequeña. El borde de arriba
  // no cuenta: ahí lo suelto suele ser una lámpara o un estante. El margen entre
  // 10 % y 18 % evita que una pieza aparezca y desaparezca entre fotogramas.
  const queda=piezas.map(p=>{
    if(!p.firme) return false
    const estaba=p.antes>p.area/2
    if(p.area>=mayor*(estaba?.1:.18) || (p.borde&&p.area>=n*.003)) return true
    // Alguien más al fondo: ocupa algo y el modelo lo ve con seguridad. Una mancha se queda a medias.
    return p.area>=n*.01 && p.firme>=p.area*(estaba?.5:.7)
  })
  const conservada=new Uint8Array(n), cerca=new Uint8Array(n)
  let fin=0, desde=0
  for(let i=0;i<n;i++) if(zona[i]&&queda[zona[i]-1]) { conservada[i]=1; cerca[i]=255; cola[fin++]=i }
  // El pelo y los dedos viven a pocos píxeles de lo conservado. Fuera de ahí se
  // desvanece: un corte seco dejaba el borde dentado.
  for(let paso=1,alcance=Math.round(Math.max(w,h)*.02);paso<=alcance;paso++) {
    const hasta=fin, peso=Math.min(255,Math.ceil(510*(1-(paso-1)/alcance)))
    for(let k=desde;k<hasta;k++) vecinos(cola[k],v=>{ if(!cerca[v]) { cerca[v]=peso; cola[fin++]=v } })
    desde=hasta
  }
  for(let i=0;i<n;i++) if(alfa[i]>cerca[i]) alfa[i]=cerca[i]
  return conservada
}
