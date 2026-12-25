import * as ort from 'onnxruntime-node'
import path from 'node:path'

// RVM conserva cuatro tensores recurrentes entre fotogramas de la misma toma.
export async function recortador(modo='auto') {
  if (!['auto','cpu','dml'].includes(modo)) throw Error('Usa motor auto, cpu o dml.')
  let proveedor = modo === 'auto' ? (process.platform === 'win32' ? 'dml' : 'cpu') : modo
  let net, estado
  const tensor = (datos, forma) => new ort.Tensor('float32',datos,forma)
  async function iniciar() {
    net = await ort.InferenceSession.create(path.join(import.meta.dirname,'.local/rvm.onnx'),{
      executionProviders:[proveedor],intraOpNumThreads:4,logSeverityLevel:3
    })
    estado = Array.from({length:4},()=>tensor([0],[1,1,1,1]))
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
    async mascara({rgb,w,h}) {
      const datos = Buffer.from(rgb,'base64'), n=w*h
      const canales = new Float32Array(3*n)
      for (let i=0;i<n;i++) {
        canales[i]=datos[4*i]/255
        canales[i+n]=datos[4*i+1]/255
        canales[i+2*n]=datos[4*i+2]/255
      }
      const result = await proteger(()=>net.run({
        src:tensor(canales,[1,3,h,w]),downsample_ratio:tensor([0.5],[1]),
        r1i:estado[0],r2i:estado[1],r3i:estado[2],r4i:estado[3]
      }))
      estado=[result.r1o,result.r2o,result.r3o,result.r4o]
      const alfa = Buffer.allocUnsafe(n), valores=result.pha.data
      for (let i=0;i<n;i++) alfa[i]=255*Math.max(0,Math.min(1,(valores[i]-.16)/.72))
      return alfa.toString('base64')
    }
  }
}
