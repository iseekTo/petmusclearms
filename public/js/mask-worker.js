// Run U²-Net on a reduced copy. Only the alpha mask is returned to the page.
importScripts('/vendor/ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths='/vendor/'
self.onmessage=async ({data:pixels})=>{
  try{
    const session=await ort.InferenceSession.create('/vendor/u2netp.onnx',{executionProviders:['wasm']})
    const n=320*320, input=new Float32Array(3*n)
    const mean=[.485,.456,.406],std=[.229,.224,.225]
    for(let i=0;i<n;i++){
      for(let k=0;k<3;k++)input[k*n+i]=(pixels[4*i+k]/255-mean[k])/std[k]
    }
    const result=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',input,[1,3,320,320])})
    const alpha=result[session.outputNames[0]].data
    postMessage(alpha)
  }catch(e){console.error(e);postMessage(null)}
}
