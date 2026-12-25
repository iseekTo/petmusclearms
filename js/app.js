import {loadArt,thumbnail} from './render.js'
import {looks} from './data.js'
import {trackEvent,ask} from './metrics.js'
const $=id=>document.getElementById(id)
let look=looks[0],source,busy=false,request=0
let sheet
const tiles={middle:0,splash:1,pizza:2,boss:3}
let chosen=false,timer,original
function refresh(){
  clearTimeout(timer)
  for(const button of $('choices').children)button.setAttribute('aria-pressed',(!source||chosen)&&button.dataset.id===look.id)
  $('save').disabled=true
  $('progress').textContent=''
  $('error').textContent=''
  if(!source){
    $('sample').src='/dog-middle-finger-arms/art/'+(look.id==='middle'?'golden':look.id)+'.jpg'
    $('sample').alt='Golden retriever wearing '+look.name
    $('sample').hidden=false
    $('photo').hidden=true
    return
  }
  $('sample').removeAttribute('src')
  $('sample').hidden=true
  if(sheet)return show(sheet)
  show(original,false)
  if(!chosen){
    $('progress').textContent='Pick an accessory to create your photo.'
    return
  }
  $('progress').textContent='Preparing your portrait…'
  timer=setTimeout(generate,650)
}
function show(result,finished=true){
  const c=$('photo')
  const tile=finished?tiles[look.id]:0
  const divisor=finished?2:1
  c.width=Math.floor(result.width/divisor)
  c.height=Math.floor(result.height/divisor)
  const x=(tile%2)*c.width,y=Math.floor(tile/2)*c.height
  c.getContext('2d').drawImage(result,x,y,c.width,c.height,0,0,c.width,c.height)
  c.hidden=false
  $('sample').hidden=true
  $('save').disabled=!finished
  c.setAttribute('aria-label',finished?'Your pet wearing '+look.name:'Your uploaded photo')
  $('progress').textContent=''
}
function lock(value){
  busy=value
  $('upload').disabled=value
  if(value)clearTimeout(timer)
  for(const b of $('choices').children)b.disabled=value
}
await loadArt()
for(const item of looks){
  const button=document.createElement('button')
  button.dataset.id=item.id
  button.append(thumbnail(item),item.name)
  button.onclick=()=>{
    chosen=true
    look=item
    refresh()
    trackEvent('select_accessory',item.id)
  }
  $('choices').append(button)
}
refresh()
async function upload(file){
  if(!file||busy)return
  const id=++request
  lock(true)
  $('error').textContent=''
  let url
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP photo.')
    if(file.size>10*1024*1024)throw Error('Choose a photo under 10 MB.')
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer())
    const ascii=String.fromCharCode(...bytes)
    if(!(bytes[0]===255&&bytes[1]===216||ascii.startsWith('\x89PNG')||ascii.startsWith('RIFF')&&ascii.endsWith('WEBP')))throw Error('This photo could not be read. Try another file.')
    const img=new Image()
    img.src=url=URL.createObjectURL(file)
    await img.decode().catch(()=>{throw Error('This photo could not be read. Try another file.')})
    if(id!==request)return
    if(img.naturalWidth*img.naturalHeight>50000000||Math.max(img.naturalWidth,img.naturalHeight)>12000)throw Error('Photo too large. Try a smaller resolution.')
    const c=document.createElement('canvas')
    const scale=Math.min(1,1024/Math.max(img.width,img.height))
    c.width=Math.max(1,img.width*scale)
    c.height=Math.max(1,img.height*scale)
    const ctx=c.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,c.width,c.height)
    ctx.drawImage(img,0,0,c.width,c.height)
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.91))
    if(!blob)throw Error('Choose another photo.')
    original=c
    sheet?.close()
    sheet=null
    chosen=false
    source=blob
    refresh()
    $('upload').querySelector('i').style.backgroundImage='url('+c.toDataURL('image/jpeg',.6)+')'
    $('upload').querySelector('i').textContent=''
  }catch(e){if(id===request)$('error').textContent=e.message}
  finally{
    if(url)URL.revokeObjectURL(url)
    if(id===request){
      $('choose').textContent=source?'Photo added · Replace':'Choose a photo'
      $('upload').classList.toggle('ready',!!source)
      lock(false)

    }
  }
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{upload(e.target.files[0]);e.target.value=''}
window.ondragover=e=>{e.preventDefault();$('upload').classList.add('over')}
window.ondragleave=()=>$('upload').classList.remove('over')
window.ondrop=e=>{e.preventDefault();window.ondragleave();upload(e.dataTransfer.files[0])}

$('save').onclick=()=>{
  const id=look.id
  const output=document.createElement('canvas')
  output.width=output.height=1080
  const ctx=output.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage($('photo'),0,0,1080,1080)
  output.toBlob(blob=>{
    if(!blob){$('error').textContent='Could not save. Please try again.';return}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download='pet-'+id+'.png'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    trackEvent('photo_download',id)
  })
}

async function generate(){
  if(!source||busy||sheet)return
  lock(true)
  $('error').textContent=''
  $('progress').textContent='Creating all four looks… This can take a minute.'
  trackEvent('generate_start',look.id)
  try{
    const res=await fetch('https://dog-middle-finger-arms-api.liyubo683.workers.dev/api/photo?look='+look.id,{method:'POST',body:source,signal:AbortSignal.timeout(165000)})
    if(!res.ok){
      const data=await res.json().catch(()=>({}))
      throw Error(data.message||'Photo service unreachable. Refresh this page and try again.')
    }
    const result=await createImageBitmap(await res.blob())
    sheet=result
    show(result)
    $('photo').scrollIntoView({block:'nearest'})
    trackEvent('try_on',look.id)
    ask()
  }catch(e){
    $('error').textContent=e.constructor===Error?e.message:'We couldn’t finish this photo. Please try again later.'
    trackEvent('generate_error',look.id)
  }finally{
    lock(false)
    $('progress').textContent=''
  }
}
