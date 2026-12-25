// Cloudflare Pages Function. Bind D1 as DB and a rate limiter as LIMIT.
const paths=['','/petmusclearms','/dog-middle-finger-arms'].flatMap(root=>[root+'/',root+'/privacy/',root+'/terms/'])
export async function onRequestPost({env,request}){
  if(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Content-Type')!=='application/json')return new Response(null,{status:403})
  if(!env.DB||!env.LIMIT)return new Response(null,{status:503})
  const {success}=await env.LIMIT.limit({key:request.headers.get('CF-Connecting-IP')})
  if(!success)return new Response(null,{status:429})
  const {id,platform,path,answer}=await request.json().catch(()=>null)||{}
  if(typeof id!=='string'||!/^[-a-f0-9]{36}$/.test(id)||!['ChatGPT','Perplexity','Claude','Gemini','DeepSeek','Grok','Copilot'].includes(platform)||
    !paths.includes(path)||typeof answer!=='string'||!answer.trim()||answer.length>800)return new Response(null,{status:400})
  await env.DB.prepare('INSERT OR IGNORE INTO feedback(id,platform,path,answer) VALUES(?,?,?,?)').bind(id,platform,path,answer.trim()).run()
  return new Response(null,{status:204})
}
