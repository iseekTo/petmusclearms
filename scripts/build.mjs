import {cpSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {gitLastmod} from './git-lastmod.mjs'
const {SITE_ORIGIN='https://iseekto.github.io/dog-middle-finger-arms',GA_ID:ga='',CLARITY_ID:clarity='',API_ORIGIN:api=''}=process.env
const site=new URL(SITE_ORIGIN)
if(site.protocol!=='https:'||api&&!/^https:\/\/[a-z0-9.-]+$/.test(api))throw Error('Invalid site or API URL')
const base=site.pathname.replace(/\/$/,'')
const origin=site.origin+base
const output=process.argv[2]||'dist'
if(existsSync(output))throw Error('Use an empty new output path')
cpSync('public',output,{recursive:true,filter:path=>!/(^|\/)(vendor|shop|arm.svg|boss.svg|dog.svg|boxing.svg|middle.svg|fit\.js|mask-worker\.js)$/.test(path)})
const urls=[]
for(const name of readdirSync(output,{recursive:true})){
  if(!/\.(html|js|css)$/.test(name))continue
  let html=readFileSync(output+'/'+name,'utf8')
  if(name==='js/metrics.js')html=html.replace(/^const config=.*$/m,()=> 'const config='+JSON.stringify({origin:site.origin,ga,clarity,feedback:!!api}))
  if(name.endsWith('index.html')&&!/noindex/.test(html)){
    const url=origin+'/'+name.slice(0,-10)
    const deps=['public/'+name,'public/style.css','scripts/build.mjs']
    if(name==='index.html')deps.push('public/art','public/js')
    const date=gitLastmod('.',deps)
    const title=html.match(/<title>(.*?)<\/title>/)[1]
    const desc=html.match(/name="description" content="([^"]+)"/)[1]
    const image=origin+'/art/golden.jpg'
    const meta=`<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pet Muscle Arms">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}"><meta property="og:image" content="${image}">
<meta property="og:image:alt" content="Golden retriever wearing tattooed dog middle finger arms">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}">`
    html=html.replace('</title>','</title>'+meta)
    if(name==='index.html')html=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:'Dog Middle Finger Arms',url,image,description:desc,applicationCategory:'MultimediaApplication',operatingSystem:'Web',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}})}</script></head>`)
    urls.push('<url><loc>'+url+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>')
  }
  html=html.replace(/(href="|src="|url\(|')\/(?=art\/|js\/|style\.css|terms\/|privacy\/|")/g,'$1'+base+'/').replace("fetch('/api/","fetch('"+api+"/api/").replace("fetch('/feedback","fetch('"+api+"/feedback")
  writeFileSync(output+'/'+name,html)
}
writeFileSync(output+'/.nojekyll','')
writeFileSync(output+'/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('\n')+'</urlset>')
writeFileSync(output+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
