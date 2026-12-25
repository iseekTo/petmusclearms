import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../functions/worker.js'

const golden=readFileSync('public/art/golden.jpg')
const origin='https://iseekto.github.io'
const api='https://petmusclearms-api.liyubo683.workers.dev'

function env(db,extra={}){
  return {
    OPENAI_API_KEY:'test',IP_SALT:'test',DB:{prepare:sql=>({bind:(...args)=>({run:()=>({meta:db.prepare(sql).run(...args)})}),first:()=>db.prepare(sql).get()})},
    ...extra,
  }
}

function request(path,{method='POST',body,headers={}}={}){
  return new Request(api+path,{method,body,headers:{origin,'cf-connecting-ip':'198.51.100.1',...headers}})
}

test('photo API loads its reference images from the live Pages base path',async t=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('scripts/schema.sql','utf8'))
  const calls=[]
  const realFetch=globalThis.fetch
  globalThis.fetch=async (url,init)=>{
    calls.push(String(url))
    if(String(url).startsWith(origin+'/')){
      assert.match(String(url),/^https:\/\/iseekto\.github\.io\/dog-middle-finger-arms\/art\/(tattoo|props)\.png$/)
      return new Response('reference')
    }
    assert.equal(String(url),'https://api.openai.com/v1/images/edits')
    assert.equal(init.method,'POST')
    return Response.json({usage:{input_tokens:1000,output_tokens:1000},data:[{b64_json:'YQ=='}]})
  }
  t.after(()=>{globalThis.fetch=realFetch;db.close()})
  const e=env(db)

  const preflight=await worker.fetch(request('/api/photo?look=middle',{method:'OPTIONS'}),e)
  assert.equal(preflight.status,204)
  assert.equal(preflight.headers.get('access-control-allow-origin'),origin)

  const res=await worker.fetch(request('/api/photo?look=middle',{
    body:golden,headers:{'content-type':'image/jpeg','content-length':String(golden.length)},
  }),e)
  assert.equal(res.status,200)
  assert.equal(await res.text(),'a')
  assert.deepEqual(calls.slice(0,2),[
    origin+'/dog-middle-finger-arms/art/tattoo.png',
    origin+'/dog-middle-finger-arms/art/props.png',
  ])
  assert.equal(db.prepare('SELECT count(*) AS n FROM edits').get().n,1)
})

test('feedback accepts the live site path and returns the expected 204',async t=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('scripts/schema.sql','utf8'))
  t.after(()=>db.close())
  const body=JSON.stringify({id:crypto.randomUUID(),platform:'ChatGPT',path:'/dog-middle-finger-arms/',answer:'dog middle finger arms'})
  const res=await worker.fetch(request('/feedback',{
    body,headers:{'content-type':'application/json','content-length':String(Buffer.byteLength(body))},
  }),env(db,{LIMIT:{limit:async()=>({success:true})}}))
  assert.equal(res.status,204)
  assert.equal(db.prepare('SELECT count(*) AS n FROM feedback').get().n,1)
})
