// Replaced only by the production build. No tracking on local or preview hosts.
const config={"origin":"https://iseekto.github.io","ga":"","clarity":"","feedback":true}
const platforms={ChatGPT:['chatgpt.com','chat.openai.com'],Perplexity:['perplexity.ai'],Claude:['claude.ai'],Gemini:['gemini.google.com'],DeepSeek:['chat.deepseek.com'],Grok:['grok.com'],Copilot:['copilot.microsoft.com']}
export function source(utm,host){
  for(const name of Object.keys(platforms))
    if(name.toLowerCase()===utm||platforms[name].includes(utm))return name
  return Object.keys(platforms).find(k=>platforms[k].some(h=>host===h||host.endsWith('.'+h)))
}
function store(key,value,local=false){
  try{
    const db=local?localStorage:sessionStorage
    if(value!==undefined)db.setItem(key,value)
    return db.getItem(key)
  }catch{return null}
}
const ref=document.referrer?new URL(document.referrer).hostname:''
const landing=source((new URLSearchParams(location.search).get('utm_source')||'').toLowerCase(),ref)
const platform=store('source')||store('source',landing||'direct')||landing
const path=store('entry')||store('entry',location.pathname)
const live=location.origin===config.origin
const allowed=live&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'
let enabled=false
function script(src){
  const el=document.createElement('script')
  el.async=true;el.src=src;document.head.append(el)
}
function enable(){
  if(!allowed||enabled)return
  enabled=true
  if(config.ga){
    window.dataLayer=[]
    window.gtag=function(){window.dataLayer.push(arguments)}
    window.gtag('js',new Date())
    window.gtag('config',config.ga,{page_location:location.origin+location.pathname,page_referrer:'',page_title:document.title})
    script('https://www.googletagmanager.com/gtag/js?id='+config.ga)
  }
  if(config.clarity&&!location.search&&!location.hash){
    window.clarity=function(...args){(window.clarity.q??=[]).push(args)}
    script('https://www.clarity.ms/tag/'+config.clarity)
  }
}
const events=['generate_start','generate_error','select_accessory','try_on','photo_download','ai_referral','ai_survey_show','ai_survey_skip','ai_survey_submit']

export function trackEvent(name,look){
  if(!enabled||!events.includes(name))return
  const params={source_platform:Object.hasOwn(platforms,platform)?platform:'other'}
  if(['middle','boss','pizza','splash'].includes(look))params.accessory=look

  try{window.gtag?.('event',name,params);window.clarity?.('event',name)}catch{}
}
const settings=allowed&&(config.ga||config.clarity)
const prefs=document.getElementById('preferences')
if(settings&&store('analytics',undefined,true)==='yes')enable()
if(prefs){
  prefs.textContent=enabled?'Analytics are on.':'Analytics are off.'
  if(settings){
    const choice=document.createElement('button')
    choice.className='wide'
    choice.textContent=enabled?'Turn off analytics':'Allow analytics'
    choice.onclick=()=>{
      store('analytics',enabled?'no':'yes',true)
      if(enabled)window.clarity?.('consent',false)
      location.reload()
    }
    prefs.append(choice)
  }
}
if(Object.hasOwn(platforms,platform)&&!store('refSeen')){
  trackEvent('ai_referral');store('refSeen','1')
}
export function ask(){
  const box=document.getElementById('survey')
  if(!live||!config.feedback||!Object.hasOwn(platforms,platform)||!box||box.children.length||Number(store('cooldown',undefined,true))>Date.now())return
  box.dataset.clarityMask='true'
  box.innerHTML='<p>Looks like you came from '+platform+'. What did you ask? Paste your exact words if you remember. Leave out personal details.</p><textarea aria-label="Your question" maxlength="800"></textarea><small>Only your answer, source, landing page, language and date will be saved.</small><div class="row"><button>Share answer</button><button>Skip</button></div><span role="status"></span>'
  trackEvent('ai_survey_show')
  const [send,skip]=box.querySelectorAll('button')
  const id=store('submission')||store('submission',crypto.randomUUID())
  skip.onclick=()=>{store('cooldown',Date.now()+2592000000,true);trackEvent('ai_survey_skip');box.replaceChildren()}
  send.onclick=async()=>{
    const answer=box.querySelector('textarea').value.trim()
    if(!answer)return
    send.disabled=skip.disabled=true
    try{
      const r=await fetch('https://dog-middle-finger-arms-api.liyubo683.workers.dev/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,answer,platform,path})})
      if(!r.ok)throw Error()
      store('cooldown',Number.MAX_SAFE_INTEGER,true)
      trackEvent('ai_survey_submit')
      box.textContent='Thanks for sharing!'
    }catch{
      box.querySelector('span').textContent='Could not save. Please try again.'
      send.disabled=skip.disabled=false
    }
  }
}
