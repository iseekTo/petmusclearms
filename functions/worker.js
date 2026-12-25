import {edit} from './api/photo.js'
import {onRequestPost} from './feedback.js'
const site='https://iseekto.github.io'
const cors={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'}
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(url.pathname==='/health')return Response.json({ready:!!(env.DB&&env.OPENAI_API_KEY)})
  if(req.headers.get('Origin')!==site)return new Response(null,{status:403})
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
  const ip=req.headers.get('cf-connecting-ip')
  if(!ip||req.method!=='POST'||!['/api/photo','/feedback'].includes(url.pathname))return new Response(null,{status:403})
  if(!req.headers.has('content-length')||Number(req.headers.get('content-length'))>(url.pathname==='/feedback'?5000:2000000))return new Response(null,{status:413,headers:cors})
  try{
   const request=new Request(site+url.pathname+url.search,req)
   const ASSETS={fetch:src=>fetch(site+'/petmusclearms'+new URL(src).pathname)}
   const res=url.pathname==='/feedback'?await onRequestPost({request,env}):
    await edit(request,{...env,ASSETS},ip)
   const response=new Response(res.body,res)
   for(const [k,v] of Object.entries(cors))response.headers.set(k,v)
   return response
  }catch(e){console.error(e.name);return Response.json({message:'Please try again in a minute.'},{status:503,headers:cors})}
 }
}
