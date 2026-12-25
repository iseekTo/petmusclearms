const images={}
function surface(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
}
export async function loadArt(){
  await Promise.all(['tattoo.png','props.png'].map(async name=>{
    const img=new Image()
    img.src='/dog-middle-finger-arms/art/'+name
    await img.decode()
    images[name.split('.')[0]]=img
  }))
}
export function thumbnail(item){
  const el=surface(252,156),c=el.getContext('2d')
  {
    const [x,y,w,h]=item.rect||[0,0,887,887]
    const factor=144/h
    c.drawImage(item.rect?images.props:images.tattoo,x,y,w,h,126-w*factor/2,7,w*factor,144)
  }
  return el
}
