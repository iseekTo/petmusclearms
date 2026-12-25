// Sample the silhouette in normalized photo coordinates, independently of export size.
const n=320
function bounds(data){
  let left=n,top=n,right=0,bottom=0,count=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(data[(y*n+x)*4+3]<128)continue
    left=Math.min(x,left);right=Math.max(x+1,right)
    top=Math.min(y,top);bottom=Math.max(y+1,bottom)
    count++
  }
  return {left,top,right,bottom,count}
}
export async function analyze(img,signal){
  const mask=document.createElement('canvas')
  mask.width=mask.height=n
  const ctx=mask.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,n,n)
  const pixels=ctx.getImageData(0,0,n,n)
  const {left,top,right,bottom,count}=bounds(pixels.data)
  const transparent=count<(right-left)*(bottom-top)*.96
  const crop=transparent?[0,0,1,1]:[left/n,top/n,(right-left)/n,(bottom-top)/n]
  if(!count)throw Error('This image is empty. Choose another photo.')
  if(!transparent){
    ctx.clearRect(0,0,n,n)
    const [x,y,w,h]=crop
    ctx.drawImage(img,x*img.naturalWidth,y*img.naturalHeight,w*img.naturalWidth,h*img.naturalHeight,0,0,n,n)
    const worker=new Worker('/js/mask-worker.js')
    const timer=setTimeout(()=>worker.dispatchEvent(new Event('error')),15000)
    try{
      const alpha=await new Promise((resolve,reject)=>{
        worker.onmessage=e=>resolve(e.data)
        worker.onerror=reject
        signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
        worker.postMessage(ctx.getImageData(0,0,n,n).data)
      })
      if(!alpha)throw Error('Missing mask')
      for(let i=0;i<alpha.length;i++)pixels.data[i*4+3]=alpha[i]*255
      ctx.putImageData(pixels,0,0)
    }finally{clearTimeout(timer);worker.terminate()}
  }
  const box=bounds(pixels.data)
  if(box.count<500||box.count>n*n*.98)throw Error('Uncertain silhouette')
  const height=box.bottom-box.top
  // Estimate the chest from the middle rows, ignoring the tail and feet.
  let sum=0,total=0
  for(let y=Math.floor(box.top+height*.42);y<box.top+height*.66;y++){
    for(let x=0;x<n;x++)if(pixels.data[(y*n+x)*4+3]>=128){sum+=x;total++}
  }
  return {crop,transparent,mask,top:box.top/n,left:box.left/n,center:total?sum/total/n:.5,
    shoulder:(box.top+height*.59)/n,bodyHeight:height/n,bodyWidth:(box.right-box.left)/n}
}
