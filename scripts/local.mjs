import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {edit} from '../functions/api/photo.js'
import {loadEnvFile} from 'node:process'
try{loadEnvFile()}catch(e){if(e.code!=='ENOENT')throw e}
await mkdir('.local',{recursive:true})
const db=new DatabaseSync('.local/dev.sqlite')
db.exec(await readFile('scripts/schema.sql','utf8'))
const env={BUDGET_MICRO_USD:process.env.BUDGET_MICRO_USD,OPENAI_API_KEY:process.env.OPENAI_API_KEY,
  DB:{prepare:sql=>({bind:(...args)=>({run:()=>({meta:db.prepare(sql).run(...args)})}),first:()=>db.prepare(sql).get()})},
  ASSETS:{fetch:async url=>new Response(await readFile('public'+new URL(url).pathname),{headers:{'Content-Type':'image/png'}})}}
const port=Number(process.env.PORT||8081)
const origin='http://127.0.0.1:'+port
const mime={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',wasm:'application/wasm'}
const server=createServer(async (req,res)=>{
  try{
    if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403).end();return}
    let path=new URL(req.url,origin).pathname
    if(path==='/api/photo'&&req.method==='POST'){
      if(!(Number(req.headers['content-length'])<=2000000))return res.writeHead(413).end()
      try{
        const parts=[]
        for await(const part of req)parts.push(part)
        const r=await edit(new Request('http://'+req.headers.host+req.url,{method:'POST',headers:req.headers,body:Buffer.concat(parts)}),env,req.socket.remoteAddress)
        return res.writeHead(r.status,Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()))
       }catch(e){
        console.error('Photo API',e.cause?.code||e.name)
        return res.writeHead(503,{'Content-Type':'application/json'}).end(JSON.stringify({message:'Could not connect to the image service. Please try again in a minute.'}))
      }
    }
    if(!['HEAD','GET'].includes(req.method)){res.writeHead(405).end();return}
    if(path.endsWith('/'))path+='index.html'
    const bytes=await readFile('public'+path)
    res.writeHead(200,{'Content-Type':mime[path.split('.').pop()]||'application/octet-stream','Content-Length':bytes.length}).end(bytes)
  }catch{res.writeHead(404).end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log(origin))

if(port===8081){
  createServer((req,res)=>{
    res.writeHead(307,{Location:origin+(req.url.startsWith('/')?req.url:'/')}).end()
  }).on('error',e=>console.warn('Legacy port:',e.code)).listen(8080,'127.0.0.1')
}
