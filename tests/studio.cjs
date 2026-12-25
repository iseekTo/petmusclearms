const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME})
try{
for(const width of [1366,390]){
 const p=await browser.newPage({viewport:{width,height:860}})
 await p.goto('http://127.0.0.1:8081/')
 await p.waitForSelector('#choices button')
 await p.screenshot({path:'/tmp/photo'+width+'.jpg',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 let status=429,calls=0
 const bodies=[]
 await p.route('**/api/photo*',r=>{
   calls++
   bodies.push(r.request().postDataBuffer())
   return status===200?r.fulfill({body:r.request().postDataBuffer(),contentType:'image/jpeg'}):r.fulfill({status,json:{message:'Beta limit'}})
 })
 for(const b of await p.locator('#choices button').all()){
   await b.click()
   const id=await b.getAttribute('data-id')
   assert.equal(await p.getAttribute('#sample','src'),'/art/'+(id==='middle'?'golden':id)+'.jpg')
   await p.locator('#sample').evaluate(i=>i.decode())
 }
 assert.equal(calls,0)
 await p.setInputFiles('#file',process.env.PET_FIXTURE)
 await p.waitForTimeout(950)
 assert.equal(calls,0)
 await p.click('[data-id=boss]')
 await p.waitForSelector('#error:text("Beta limit")')
 for(status of [402,503]){
   await p.click('[data-id=boss]')
   await p.waitForSelector('#error:text("Beta limit")')
 }
 assert(await p.isHidden('#sample'))
 assert(await p.isVisible('#photo'))
 const pixels=()=>p.locator('#photo').evaluate(c=>c.toDataURL())
 const first=await pixels()
 status=200
 await p.click('[data-id=boss]')
 await p.waitForSelector('#save:enabled')
 const variants=new Set()
 for(const b of await p.locator('#choices button').all()){
   await b.click()
   assert(await p.isEnabled('#save'))
   variants.add(await pixels())
 }
 assert.equal(variants.size,4)
 await p.click('[data-id=pizza]')
 await p.waitForSelector('#save:enabled')
 await p.click('[data-id=boss]')
 await p.waitForTimeout(800)
 assert.equal(calls,4)
 const dl=p.waitForEvent('download')
 await p.click('#save')
 const file=await dl
 assert.equal(file.suggestedFilename(),'pet-boss.png')
 const png=require('node:fs').readFileSync(await file.path())
 assert.equal(png.readUInt32BE(16),1080)
 assert.equal(png.readUInt32BE(20),1080)
 await p.setInputFiles('#file','public/art/splash.jpg')
 await p.waitForFunction(()=>document.querySelector('#photo').width===643)
 await p.waitForTimeout(950)
 assert.equal(calls,4)
 await p.click('[data-id=pizza]')
 await p.waitForFunction(()=>document.querySelector('#save').disabled===false)
 assert.equal(calls,5)
 assert(!bodies.at(-1).equals(bodies[0]))
 assert.notEqual(await pixels(),first)
 assert(await p.isHidden('#sample'))
 await p.close()
}
await require('./metrics.cjs')(browser)
}finally{await browser.close()}
})()
