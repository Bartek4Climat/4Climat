// Rzeczywiste znaczniki logowania i lokalne pliki. Dane syntetyczne, bez połączenia z bazą.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert')
const {gzipSync}=require('node:zlib'),{spawn}=require('node:child_process')
const files=JSON.parse(fs.readFileSync('index.html','utf8').match(/const crmFiles=(.*)/)[1])
const sizes={}
for(const [version,path] of [['old','prev/index.html'],['new','index.html']]){
 const s=fs.readFileSync(path,'utf8')
 const tags=Array.from(s.matchAll(/<(?:script src|link rel="stylesheet" href)="\.\/([^"?]+)[^"]*"/g),m=>m[1])
 const bytes=[Buffer.from(s),...tags.map(t=>fs.readFileSync(t))]
 sizes[version]={requests:bytes.length,bytes:bytes.reduce((n,x)=>n+x.length,0),gzip:bytes.reduce((n,x)=>n+gzipSync(x).length,0)}
}
console.log('START-SIZE '+JSON.stringify(sizes))
assert(sizes.new.requests===1&&sizes.new.bytes<40000)
function test(){
 const scenario=new URLSearchParams(location.search).get('case')
 const q=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms))
 const check=(v,m)=>{if(!v)throw Error(m)}
 const until=async f=>{for(let n=0;n<400;n++){if(f())return;await wait(15)}throw Error('timeout '+(q('#auth-status')?.textContent||'no status'))}
 const errors=[],calls=[],external=[],initialFetch=window.fetch
 const post=result=>parent.postMessage({scenario,...result},location.origin)
 window.addEventListener('error',e=>errors.push(String(e.message).slice(0,170)))
 window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason).slice(0,170)))
 const slow=/(old|new)/.test(scenario),advisor=scenario==='advisor'
 let failAsset=scenario==='retry',releasePhotos
 const waitingPhotos=new Promise(r=>releasePhotos=r)
 const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
 window.fetch=async (target,init={})=>{
  const url=new URL(target,location.href)
  if(url.origin===location.origin){
   if(failAsset&&url.pathname.endsWith('.css')){failAsset=false;return new Response('',{status:503})}
   return initialFetch(target,init)
  }
  if(url.origin!=='https://test.invalid'){external.push(url.origin);throw Error('unexpected network')}
  const path=url.pathname.split('/').pop()
  calls.push(path)
  if(slow)await wait(50)
  const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}})
  if(path==='token'||path==='verify'){
   if(scenario==='wrong')return json({},400)
   const role=scenario==='unassigned'?'unknown':advisor||path==='verify'?'advisor':'lead'
   return json({user:{id:'u1',email:'qa@example.invalid',app_metadata:{crm_role:role,crm_name:'Próba Testowa',crm_join:'team'}},expires_at:Math.floor(Date.now()/1000)+3600,access_token:'only-fixture',refresh_token:'only-fixture'})
  }
  if(path==='user'||path==='logout')return json({})
  if((init.headers||{}).Authorization!=='Bearer only-fixture')throw Error('missing fixture')
  if(path==='split_images'&&advisor){
   await waitingPhotos
   return json(url.searchParams.has('key')?[]:[{key:'ac-photo',data:pixel}])
  }
  if(path==='split_catalog')return json([{revision:1,product:{id:'1',photo_key:advisor?'ac-photo':'',marka:'Daikin',kod:'ABC',model:'ABC',moc_kw:2.5,seria:'Test',typ:'scienny',cena_kat:2550}}])
  if(path==='split_sales')return json([{marka:'DAIKIN',sell_discount:0.1}])
  if(path==='crm_catalog_state')return json({rows:[],manage:!advisor})
  if(path==='crm_preferences')return json({role:advisor?'advisor':'lead',meRev:1,orgRev:1,me:{look:{home:advisor?'Klienci':'Pulpit'}},org:{}})
  if(path==='crm_notifications')return json({rows:[],unread:0})
  if(path==='crm_clients'&&!Number(url.searchParams.get('offset')))return json([{id:'c',name:'Klient testowy',owner_id:'u1',client_type:'company',created_at:'2026-01-01T10:00:00Z'}])
  if(path==='investments'&&!Number(url.searchParams.get('offset')))return json([{id:'j',client_id:'c',address:'Testowa',title:'Mieszkanie',scope:['Split'],stage:'Zapytanie',created_at:'2026-01-01T10:00:00Z'}])
  return json([])
 }
 window.addEventListener('DOMContentLoaded',async()=>{
  const ready=Math.round(performance.now())
  try{
   if(scenario==='activation'){
    await until(()=>q('input[name=again]'))
    check(!location.hash&&calls.length===0,'invitation setup')
    q('input[name=first]').value=q('input[name=again]').value='example-only-Pass-0'
    q('#sign-in').requestSubmit()
    await until(()=>q('h1')?.textContent==='Konto jest aktywne')
    check(calls.join()==='verify,user,logout'&&!q('body.online'),'activation flow')
   }else{
    const form=q('#sign-in'),email=form.elements.email,pass=form.elements.password
    check(!q('body.online')&&!calls.length&&!q('main').getBoundingClientRect().height,'private screen visible')
    if(scenario!=='old'){
     check(typeof caseWorkspace==='undefined'&&typeof mailSalon==='undefined'&&typeof ServiceFonts==='undefined','eager code')
     check(getComputedStyle(q('#access')).display==='grid','login visibility')
     q('#ac-reveal').click();check(pass.type==='text'&&document.activeElement===pass,'password visible')
     q('#ac-reveal').click();check(pass.type==='password','password hidden')
    }
    const submit=()=>{
     email.value='qa@example.invalid';pass.value='example-only-Pass-0'
     form.requestSubmit()
     check(pass.value==='','password not cleared')
    }
    if(!slow&&scenario!=='retry'){
     email.dispatchEvent(new Event('input',{bubbles:true}))
     await until(()=>typeof loadTeam==='function')
     check(!calls.length,'before submit')
    }
    const t=performance.now()
    submit()
    if(scenario!=='old')form.dispatchEvent(new Event('submit',{cancelable:true}))
    check(calls.filter(v=>v==='token').length===1,'duplicate')
    if(scenario==='wrong'||scenario==='unassigned'||scenario==='retry'){
     await until(()=>!q('#ac-submit').disabled)
     const pattern={wrong:/Sprawdź adres/,unassigned:/nie ma jeszcze roli/,retry:/wczytać aplikacji/}
     check(pattern[scenario].test(q('#auth-status').textContent)&&!pass.disabled&&!q('body.online'),'error handling '+scenario)
     if(scenario==='retry')submit()
     else{
      check(!calls.includes('crm_clients')&&!errors.length&&!external.length,'denied')
      return post({ok:true})
     }
    }
    await until(()=>q('body.online'))
    const elapsed=Math.round(performance.now()-t)
    check(!q('#access').getBoundingClientRect().height&&q('main').getBoundingClientRect().width>0,'visibility')
    check(calls.includes('crm_client_staff')!==advisor&&calls.includes('crm_service_systems')&&calls.includes('crm_collaboration'),'access flags')
    if(advisor)check(q('main').textContent.includes('Klient testowy'),'home preference')
    else check(q('#d2'),'dashboard')
    if(scenario!=='old'){
     check(!performance.getEntriesByType('resource').some(r=>/service-fonts|crm-salon|crm-print-art/.test(r.name)),'early assets')
     check(offerPrintCss().includes('.qp .q-house'),'missing print styles')
     if(advisor){
      await until(()=>calls.includes('split_images'))
      check(!quoteAssets['ac-photo']&&q('main').textContent.includes('Klient testowy'),'nonblocking photos')
      workspace.openHit({product:'split|1'})
      check(q('main').textContent.includes('Wczytuję zdjęcia'),'catalog pending')
      workspace.navigate('Klienci')
      releasePhotos()
      await until(()=>quoteAssets['ac-photo']===pixel)
      await wait(25)
      check(q('main').textContent.includes('Klient testowy'),'late catalog navigation')
      workspace.navigate('Katalog produktów')
      await until(()=>q('.cb-thumb img'))
      check(q('.cb-thumb img').src===pixel&&calls.filter(p=>p==='split_images').length===2,'catalog photo and paging')
      await Promise.all([crmPrintArt(),crmPrintArt(),crmScript(crmFiles.extra.salon),crmScript(crmFiles.extra.fonts)])
      check(quoteAssets['raty.jpg']?.length>300000&&mailSalon.length===2&&!!ServiceFonts,'deferred files')
      check(performance.getEntriesByType('resource').filter(r=>r.name.includes('crm-print-art')).length===1,'duplicate art')
      await loadTeam()
      check(document.querySelectorAll('#crm-menu .ui-brand').length===1,'single menu after reload')
     }
    }
    check(!errors.length&&!external.length,'runtime '+errors.join(' '))
    return post({ready,elapsed,ok:true})
   }
   check(!external.length&&!errors.length,'activation')
   post({ok:true})
  }catch(e){post({error:e.message,stack:e.stack?.slice(0,245),errors,status:q('#auth-status')?.textContent})}
 })
}
const scenarios=['old','new','new','old','old','new','advisor','wrong','unassigned','retry','activation']
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1')
 const scenario=url.searchParams.get('case')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; img-src data: 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; form-action 'none'")
 if(url.pathname==='/'){
  res.setHeader('Content-Type','text/html')
  res.end('<!doctype html><meta charset="utf-8"><body><script>const rows='+JSON.stringify(scenarios)+';let f;function next(){const v=rows.shift();if(!v)return; f=document.createElement("iframe");f.width=v==="advisor"?390:1280;f.height=860;f.src="index.html?case="+v+(v==="activation"?"#crm-activate=example-only-invitation-00":"");document.body.replaceChildren(f)} window.onmessage=e=>{if(e.source!==f.contentWindow||!e.data?.scenario)return;console.log("STARTCHECK="+encodeURIComponent(JSON.stringify(e.data))+";END");next()};next()</script>')
  return
 }
 if(url.pathname==='/index.html'&&scenarios.includes(scenario)){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  let s=fs.readFileSync(scenario==='old'?'prev/index.html':'index.html','utf8')
  s=s.replace(/const project='https:\/\/[^']+'/,"const project='https://test.invalid'").replace(/const publicKey='[^']+'/,"const publicKey='fixture-only'")
  assert(!s.includes('supabase.co'))
  s=s.replace('<body>',()=>'<body><script>('+test.toString()+')()</script>')
  return res.end(s)
 }
 if(!/^\/[a-z0-9-]+\.(js|css)$/.test(url.pathname)||!fs.existsSync('.'+url.pathname)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',url.pathname.endsWith('.js')?'application/javascript':'text/css')
 const data=fs.readFileSync('.'+url.pathname)
 setTimeout(()=>res.end(data),12)
})
server.listen(0,'127.0.0.1',()=>{
 const profile=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'crm-login-'))
 const chrome=spawn('google-chrome',['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--disable-dev-shm-usage','--enable-logging=stderr','--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'],{stdio:['ignore','ignore','pipe']})
 const rows=[]
 const stop=()=>{clearTimeout(timer);chrome.kill();server.close()}
 const timer=setTimeout(()=>{console.error('timeout',scenarios[rows.length]);process.exitCode=1;stop()},80000)
 chrome.stderr.setEncoding('utf8')
 let pending=''
 chrome.stderr.on('data',data=>{
  const parts=(pending+data).split('\n');pending=parts.pop()
  for(const s of parts){
   const match=s.match(/STARTCHECK=([^;]+);END/)
   if(!match){if(s.includes('Uncaught'))console.warn(s.slice(0,200));continue}
   const r=JSON.parse(decodeURIComponent(match[1]))
   console.log('START-CHECK '+JSON.stringify(r))
   rows.push(r)
   if(rows.length===scenarios.length){
    stop()
    assert(rows.every((r,i)=>r.scenario===scenarios[i]&&r.ok))
    const median=(set,key)=>rows.filter(r=>r.scenario===set).map(r=>r[key]).sort((a,b)=>a-b)[1]
    const before=median('old','elapsed'),after=median('new','elapsed')
    console.log('START-RESULT '+JSON.stringify({before,after,oldReady:median('old','ready'),newReady:median('new','ready')}))
    assert(after<before)
   }
  }
 })
 chrome.on('close',()=>{clearTimeout(timer);server.close();if(rows.length!==scenarios.length)process.exitCode=1})
})
