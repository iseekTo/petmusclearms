import test from 'node:test'
import assert from 'node:assert/strict'
import {looks} from '../public/js/data.js'
test('catalog has unique keys and tattoo arms first',()=>{
  assert.equal(looks[0].id,'middle')
  assert.equal(new Set(looks.map(x=>x.id)).size,looks.length)
})
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {edit} from '../functions/api/photo.js'
test('atomic reservation, billing, quota, IP cooldown and global stop',async()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('scripts/schema.sql','utf8'))
 const env={OPENAI_API_KEY:'dummy',DB:{prepare:sql=>({bind:(...a)=>({run:()=>({meta:db.prepare(sql).run(...a)})}),first:()=>db.prepare(sql).get()})},
 ASSETS:{fetch:async()=>new Response('mock')}}
 let calls=0
 const run=(ip='one',quota=false)=>edit(new Request('https://test/api/photo?look=middle',{method:'POST',headers:{origin:'https://test','content-type':'image/jpeg'},body:readFileSync('public/art/golden.jpg')}),env,ip,async(url,{body})=>{
   assert.equal(body.get('n'),'1')
   assert.equal(body.getAll('image[]').length,3)
   calls++
   return quota?Response.json({error:{code:'insufficient_quota'}},{status:429}):Response.json({usage:{input_tokens:2000,output_tokens:1500},data:[{b64_json:'YQ=='}]})
 })
 const results=await Promise.all([run(),run()])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,429])
 assert.equal(db.prepare('select cost from edits').get().cost,61000)
 assert.equal((await run('two',true)).status,402)
 db.exec('update edits set cost=9900000 where cost>0')
 assert.equal((await run('three')).status,402)
 assert.equal(calls,2)
 db.close()
})
