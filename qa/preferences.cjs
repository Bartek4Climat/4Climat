// Isolated layout check. Only sample fixtures and local scripts.
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),assert=require('node:assert')
const widths=[320,360,390,430,540,640,768,850,860,1024,1100,1120,1280,1366,1440,1536,1920]
const html=fs.readFileSync('index.html','utf8')
const files=JSON.parse(html.match(/const crmFiles=(.*)/)[1])
const read=path=>fs.readFileSync(path.split('?')[0],'utf8')
const style=path=>'<style>'+read(path)+'</style>'
const script=path=>'<script>'+read(path)+'</script>'
const local=html.slice(0,html.indexOf('<script>'))
 .replace('<meta charset="UTF-8">','<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'">')
 .replace('<style id="crm-base"></style>',()=>style(files.base))
 .replace('<body>',()=>files.styles.map(([f])=>style(f)).join('')+'<body>')
 +files.scripts.concat([files.core,...Object.values(files.extra)]).map(script).join('')
 +'<script>crmNavigation=setupCrmNavigation();document.querySelector("#ac-submit").disabled=false;'
assert(!local.includes('supabase.co/'))
async function tests(){ 
 async function paperFixture(){
  let current=true,corrupt=false,calls=0
  const body='%PDF-1.4\n4Climat test\n%%EOF'
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))
  const fingerprint=[...new Uint8Array(hash)].map(t=>t.toString(16).padStart(2,'0')).join('')
  const fake=(id,title,kind='card',area='ac',brand='Daikin')=>({id,title,brand,area,kind,pages:2,parts:2,bytes:body.length,fingerprint})
  const rows=[fake(8,'Comfora'),fake(4,'Nepura Comfora'),fake(11,'Perfera przypodłogowa'),fake(7,'Multi Split','card','multi'),fake(36,'Altherma 4 H','brochure','hp'),fake(29,'ComfoAir Standard VV R','card','vent','Zehnder'),fake(101,'Jak przebiega montaż klimatyzacji?','guide','ac','4Climat'),fake(102,'Jak przygotować mieszkanie do montażu?','guide','ac','4Climat'),fake(103,'Pompa ciepła','guide','hp','4Climat'),fake(104,'Rekuperacja','guide','vent','4Climat'),fake(105,'Standard montażu','guide','all','4Climat'),fake(106,'Przegląd','guide','all','4Climat')]
  const svc=CrmMaterials.connect(async(path,method,p)=>{
   calls++
   if(path.startsWith('/rest/v1/crm_product_documents?'))return rows
   if(path!=='/rest/v1/rpc/crm_product_pdf_part'||method!=='POST'||!rows.some(d=>d.id===p.p_doc))throw Error('wrong endpoint')
   return btoa(p.p_seq===0?body.slice(0,9):corrupt?'x'+body.slice(10):body.slice(9))
  },()=>current)
  return {svc,rows,body,close:()=>current=false,break:()=>corrupt=true,count:()=>calls}
 }

 const root=document.querySelector('main'),q=s=>root.querySelector(s)
 const shell=[]
 const mem=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}})
 const inspectShell=(scope,s)=>{
  const items=[...document.querySelectorAll(s)].filter(b=>b.getBoundingClientRect().width>0)
  if(!items.length||document.documentElement.scrollWidth>innerWidth+2)shell.push(scope+' empty or overflowing')
  for(const b of items){
   const rect=b.getBoundingClientRect()
   if(rect.left< -2||rect.right>innerWidth+2||b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+3)shell.push(scope+' '+(b.textContent||b.name)+' clip')
   for(const a of items){
    if(a===b)continue
    const box=a.getBoundingClientRect()
    if(Math.min(rect.right,box.right)>Math.max(rect.left,box.left)+1&&Math.min(rect.bottom,box.bottom)>Math.max(rect.top,box.top)+1)shell.push(scope+' overlap')
   }
  }
  return items.length
 }
 const login=inspectShell('login','#ac-submit,#sign-in input')
 if(login!==3)shell.push('login controls')
 const reveal=document.querySelector('#ac-reveal').getBoundingClientRect(),pass=document.querySelector('#ac-pass').getBoundingClientRect()
 if(reveal.left<pass.left+110||reveal.width<40||reveal.right>pass.right||reveal.top<pass.top||reveal.bottom>pass.bottom)shell.push('reveal layout')
 if(document.querySelector('#sign-in').scrollWidth>document.querySelector('#sign-in').clientWidth+1)shell.push('form overflow')
 const brandRect=sel=>document.querySelector(sel).getBoundingClientRect()
 const panelRect=brandRect('.ac-brand'),wordRect=brandRect('.ac-word'),artRect=brandRect('.ac-drawing')
 const compactLogin=innerWidth<=790&&artRect.width>0
 const wordCenter=wordRect.left+wordRect.width/2
 const expectedCenter=panelRect.left+panelRect.width*(compactLogin?.3:.5)
 if(Math.abs(wordCenter-expectedCenter)>1||wordRect.left<panelRect.left||wordRect.top<panelRect.top)shell.push('brand not centered')
 if(artRect.width&&(compactLogin?wordRect.right>artRect.left:wordRect.bottom>artRect.top))shell.push('brand overlap')
 if(document.querySelector('.ac-fields')||/Klimatyzacja|Pompy ciepła|Rekuperacja/.test(document.querySelector('.ac-brand').textContent))shell.push('old footer')
 document.body.classList.add('online')
 document.querySelector('#notice').textContent=''
 const nav=document.querySelector('.mobile-nav')
 if(innerWidth<=850)nav.click()
 const navCount=inspectShell('navigation','body>nav button,body>header button,body>.mobile-nav')
 if(navCount!==15)shell.push('navigation count '+navCount)
 if(innerWidth<=850)nav.click()
 const ago='2026-03-16T10:00:00Z', later='2027-03-16T10:00:00Z'
 const clients=['A','B','C'].map(id=>({id,name:'Firma '+id,owner_id:'op',client_type:'company',email:'kontakt-'+id+'@example.invalid',created_at:ago}))
 const investments=['A1','A2','B1'].map(id=>({id,client_id:id[0],title:'Obiekt '+id,address:'Przykładowa 12, 50-000 Wrocław',scope:['Split'],stage:'Zaakceptowana',created_at:ago}))
 const actions=investments.flatMap(x=>['Kontakt','Wizja','Zadanie','Dokument','Notatka','Płatność','Oferta'].map((kind,i)=>({
    id:kind+x.id,client_id:x.client_id,investment_id:x.id,title:kind+'-'+x.id,kind,created_at:ago,due_at:i<3?later:null,done:i>=3,amount_cents:14000,
    ...(kind==='Oferta'?{accepted_variant:0,quote:{vat:8,version:1,series:'seria'+x.id,variants:[{name:'Pakiet-'+x.id,systems:[{type:'Split',label:'Salon-'+x.id,rate:0,length:3,items:[{qty:1,name:'Mod-'+x.id,brand:'Sprzęt',device:true,price:2000,extra:0,discount:0,card:{specs:{iu_code:'IN-'+x.id,ou_code:'OUT-'+x.id}}}]}]}]}}:{})
 })))
 const plans=investments.map(x=>({id:x.id,offer_id:'Oferta'+x.id,variant:0,contractor:'Ekipa-'+x.id,contractor_id:'E'+x.id,confirmed:true,finished:true,scheduled_at:ago,basis:'Umowa',orders:{},paid_cents:145600,paid_on:'2026-01-03'}))
 const contractors=plans.map(p=>({id:p.contractor_id,name:p.contractor,active:true}))
 const db=caseStore({clients,investments,actions,plans,contractors,events:[],calendarOwner:'op',advisor:'Doradca',splits:[]},async(t,r,p)=>({...r,...p}))
 const systems=investments.map(x=>({id:'sys'+x.id,investment_id:x.id,label:'Klimatyzacja-'+x.id,category:'Split',brand:'Test',units:[{role:'Wewnętrzna',room:'Pokój',model:'Model',serial:'SN-'+x.id}],installed_on:'2026-09-10',period_months:12}))
 const visits=systems.flatMap(s=>['planned','done'].map(status=>({id:status+s.id,kind:'Przegląd',system_id:s.id,description:'Wizyta',status,scheduled_at:status==='planned'?later:ago,completed_at:status==='done'?ago:null,amount_cents:45500})))
 await ServiceDesk.connect(db,async()=>[],async t=>t.startsWith('crm_service_systems')?systems:visits)
 await db.loadService()
 const work=caseWorkspace(root,db),tick=()=>new Promise(r=>setTimeout(r,0))
 const cmd=async(c,k)=>{const target=q('[data-cmd="'+c+'"][data-key="'+k+'"]');if(!target)throw Error('Missing button '+c);await root.onclick({target,detail:1});await tick()}
 const results={width:innerWidth,views:2,controls:login+navCount,failures:shell,review:[]}
 const rect=x=>x.getBoundingClientRect(),yes=x=>x&&rect(x).height>0&&rect(x).width>0
 const inspect=async(name,f)=>{
  try{
   await f();await tick()
   const fail=reason=>results.failures.push(name+' '+reason)
   if(!q('.cx')&&!q('.cb'))fail('empty')
   const sw=document.documentElement.scrollWidth
   if(sw>innerWidth+2)fail('page overflow '+sw)
   for(const b of root.querySelectorAll('button,input,select,textarea')){
    if(!yes(b))continue
    results.controls++
    const a=rect(b),next=b.nextElementSibling
    let scrolled=false
    for(let p=b.parentElement;p&&p!==document.body;p=p.parentElement){
     if(['auto','scroll'].includes(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1&&rect(p).right<=innerWidth+2){scrolled=true;break}
    }
    const label=b.matches('button')?b.innerText.trim().slice(0,32):b.tagName
    if(!scrolled&&(a.left< -2||a.right>innerWidth+2))fail('outside '+label)
    if(b.matches('button')&&yes(next)&&next.matches('button,input,select')&&Math.min(a.right,rect(next).right)>Math.max(a.left,rect(next).left)+1&&Math.min(a.bottom,rect(next).bottom)>Math.max(a.top,rect(next).top)+1)fail('overlap '+label)
    if(b.matches('button')&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+3)&&!b.closest('.plan-day'))results.review.push(name+' clip '+label)
   }
   for(const a of root.querySelectorAll('.quote-actions,.q-layout article>h2+.cx-buttons,.cx-tabs,.sv-actions,.customer-filters,.cb-cats,.cx-buttons')){
    const bb=[...a.children].filter(x=>x.matches('button')&&yes(x))
    if(bb.length<3)continue
    const map=new Map()
    for(const b of bb){const k=Math.round(rect(b).top);map.set(k,(map.get(k)||0)+1)}
    const rows=[...map.values()]
    if(rows.length>1&&rows.at(-1)===1&&rows.some(x=>x>=2)&&rect(bb.at(-1)).width<rect(a).width*.85){
     const msg=name+' isolated '+bb.at(-1).innerText.slice(0,30)
     if(a.matches('.quote-actions,.q-layout article>h2+.cx-buttons'))fail(msg)
     else results.review.push(msg)
    }
   }
   if(name==='heat'){
    if(q('[data-field=validity]').value!=='25')fail('validity')
    const box=q('.quote-actions'),buttons=box.querySelectorAll('button')
    if(buttons.length!==5||getComputedStyle(box).display!=='grid')fail('quote grid')
    const rate=rect(q('[data-rate]')),price=rect(q('[data-field=install]'))
    if(Math.abs(rate.left-price.left)>2&&Math.abs(rate.top-price.top)>1)fail('fields do not align')
    const rowSums=new Map()
    for(const b of buttons){
     const key=rect(b).top
     rowSums.set(key,(rowSums.get(key)||0)+1)
    }
    const expected=rect(box).width>=740?'5':rect(box).width>=480?'3+2':'1+2+2'
    if([...rowSums.values()].join('+')!==expected)fail('row counts')
    if(price.width<110||rate.width<150)fail('small installation fields')
    results.quote=[Math.round(rect(box).width),new Set([...buttons].map(b=>rect(b).top)).size,Math.round(price.top-rate.top)]
   }
   results.views++
  }catch(error){results.failures.push(name+' '+error.message.slice(0,80))}
 }

 const check=(v,why)=>{if(!v)throw Error(why)}
 window.confirm=()=>true
 let store={role:'owner',edit:true,meRev:0,orgRev:0,me:{},org:{},history:[],staff:[{name:'Test',role:'owner',me:true}]}
 let stale=false

 let delegate=false,edited=null
 const roster=()=>['owner','lead','advisor','pending','blocked'].map((m,i)=>{
  const role=['owner','lead'][i]||'advisor',id=i===2?'adv':i===0?'op':m
  return {role,id,name:i===2?'Przykładowy Doradca':'Osoba '+i,email:'test'+i+'@4climat.pl',
    status:i>2?m:'active',me:store.role===role&&i===0,finance:i<2,delegate:false,cards:i===2?1:0,rev:'0',canInvite:i===3,
    canEdit:i>0&&(store.role==='owner'||delegate&&role==='advisor')}
 })
 const rpc=async(url,method,p)=>{
  if(url==='/rest/v1/rpc/crm_team_directory')return {members:roster(),history:[],role:store.role,canAdd:store.role==='owner'||delegate,actor:db.calendarOwner}
  if(url==='/functions/v1/crm-team'){
   edited=p
   return p.action==='invite'?{ok:true,activation:'https://bartek4climat.github.io/4Climat/#crm-activate=SAMPLE_ACTIVATION_123456'}:{ok:true}
  }
  check(url==='/rest/v1/rpc/crm_preferences'&&method==='POST','request')
  if(stale)return {error:'stale'}
  if(p.p_section){
   const key=['look','integrations','notifications','profile'].includes(p.p_section)?'me':'org'
   check(p.p_revision===store[key+'Rev'],'revision')
   store[key][p.p_section]={...store[key][p.p_section],...p.p_values}
   store[key+'Rev']++
  }
  return structuredClone(store)
 }
 ClimatUI.bind(db,work.openHit)
 const globalFind=document.querySelector('#ui-global'),finder=document.querySelector('#ui-find'),input=finder.querySelector('input')
 await inspect('Menu i karta',async()=>{
  db.history=async()=>[];db.saveClient=async()=>{}
  work.open('A');delete db.history;delete db.saveClient
  check(q('.ui-client-avatar')&&document.querySelectorAll('body>nav button').length===11,'navigation')
  if(innerWidth>850){
   const unit=document.querySelector('.ui-unit svg')
   check(yes(unit)&&rect(unit).bottom<=innerHeight+1,'unit')
   function checkUnit(){
    const face=unit.querySelector('rect'),rotor=unit.querySelector('.ui-rotor')
    const bounds=face.getBBox(),b=unit.getBBox(),vb=unit.viewBox.baseVal
    const toScreen=(el,x,y)=>new DOMPoint(x,y).matrixTransform(el.getScreenCTM())
    const p0=toScreen(face,30,40),p1=toScreen(face,178,132)
    const disk=rotor.parentNode.querySelector('circle')
    const center=toScreen(disk,0,0),grid=rect(unit)
    check(bounds.x===30&&bounds.y===40&&bounds.width===148&&bounds.height===92,'front')
    check(b.x>0&&b.y>0&&b.x+b.width<vb.width&&b.y+b.height<vb.height,'trim')
    const side=unit.querySelector('g[transform^=matrix]')
    const rear=toScreen(side,32,0)
    check(Math.abs((rear.x+p0.x-grid.left-grid.right)/2)<.55,'centered')
    check(Math.abs(rear.y-p0.y+16*(p1.y-p0.y)/92)<.1,'parallel projection')
    check(Math.abs((p1.x-p0.x)*92/148-(p1.y-p0.y))<.2,'aspect ratio')
    check(Math.abs(center.x-(p0.x+52*(p1.x-p0.x)/148))<.1&&Math.abs(center.y-(p0.y+49*(p1.y-p0.y)/92))<.1,'grille')
    const ribs=side.querySelector('g').querySelectorAll('path')
    check(ribs.length===7&&[...ribs].every(p=>Math.abs(p.getTotalLength()-70)<.01),'side vents')
    const style=rotor.getAttribute('style')
    rotor.style.animation='none'
    for(let i=0;i<360;i+=15){
     rotor.style.transform='rotate('+i+'deg)'
     const c=toScreen(rotor,0,0)
     check(Math.hypot(c.x-center.x,c.y-center.y)<.05,'rotation')
     for(const blade of rotor.querySelectorAll('path')){
      for(let j=0;j<=32;j++){
       const point=blade.getPointAtLength(blade.getTotalLength()*j/32)
       const t=toScreen(blade,point.x,point.y)
       check(Math.hypot(t.x-center.x,t.y-center.y)<(p1.x-p0.x)*35.5/148,'inside grille')
      }
     }
    }
    if(style==null)rotor.removeAttribute('style');else rotor.setAttribute('style',style)
   }
   checkUnit()
   const fold=document.querySelector('#ui-fold')
   fold.click();await new Promise(r=>setTimeout(r,270))
   check(fold.getAttribute('aria-expanded')==='false','collapse')
   checkUnit()
   inspectShell('compact','body>nav button,body>header button')
   fold.click();await new Promise(r=>setTimeout(r,270))
   check(fold.getAttribute('aria-expanded')==='true','expand')
  }
  const account=document.querySelector('#ui-account')
  check(!yes(document.querySelector('#logout')),'closed profile')
  account.querySelector('summary').click()
  check(account.open&&yes(document.querySelector('#logout')),'profile menu')
  inspectShell('profile','#ui-account button')
  account.open=false
  const tools=q('.ui-tools')
  check(tools,'client actions')
  tools.open=true;inspectShell('client actions','.ui-tools button');tools.open=false
 })
 await inspect('Wyszukiwanie urządzeń',async()=>{
  globalFind.click()
  check(finder.open&&document.activeElement===input,'search')
  input.value='SN-A1';input.oninput()
  const item=finder.querySelector('[data-hit="0"]')
  check(item&&item.textContent.includes('Urządzenie')&&rect(item).right<=innerWidth+1,'serial number')
  item.click()
  check(!finder.open&&q('.client-head h1').textContent===clients[0].name&&q('.cx-tabs .cx-on').textContent.includes('Urządzenia'),'device on correct card')
 })
 await inspect('Skrót wyszukiwania',async()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,cancelable:true}))
  check(finder.open,'keyboard shortcut')
  for(const [keyword,label] of [['Firma B','Klient'],['Obiekt A2','Inwestycja'],['Oferta-B1','Oferta']]){
   input.value=keyword;input.oninput()
   check(finder.querySelector('.ui-kind')?.textContent===label,'search '+label)
  }
  input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
  check(!finder.open&&q('.client-head h1').textContent===clients[1].name&&q('.cx-tabs .cx-on').textContent.includes('Oferty'),'offer opens from keyboard')
 })
 db.staffEmail='test@4climat.pl'
 await CrmSettings.connect(db,rpc,'owner')
 const change=(name,value)=>{const a=q('.st-form [name="'+name+'"]');a.value=value;a.dispatchEvent(new Event('input',{bubbles:true}))}
 const save=async()=>{q('.st-form').requestSubmit();await tick()}
 const tab=k=>q('.st [data-section="'+k+'"]').click()
 work.navigate('Ustawienia')
 for(const name of ['profile','look','notifications','integrations','company','quotes','letters','pricing','service','staff','security']){
  await inspect('Settings '+name,async()=>{
   tab(name)
   check(q('.st [aria-current=page]').dataset.section===name,'settings navigation')
   if(name==='profile'){
    change('phone','+48 123 000 123');check(q('.st').unsaved(),'dirty')
    await save();check(db.settings.profile.phone==='+48 123 000 123','profile')
   }
   if(name==='look'){
    change('theme','dark');change('motion','off')
    check(document.body.classList.contains('pref-dark'),'preview')
    q('[data-st="reset"]').click()
    check(!document.body.classList.contains('pref-dark'),'cancel preview')
    change('theme','dark');change('motion','off');await save()
    check(document.body.classList.contains('pref-still'),'motion')
   }
   if(name==='notifications'){
    change('follow','3');change('hour','12');await save()
    check(CrmSettings.next(db).endsWith('T12:00'),'next contact')
   }
   if(name==='quotes'){
    change('validity','25');await save()
    check(db.settings.quotes.validity===25,'validity')
   }
   if(name==='letters'){
    change('closing','Test <img>');check(!q('.st-preview img'),'escape')
    await save()
    const old=CrmSettings.snapshot(db)
    change('closing','Test 2');await save()
    check(old.preferences.mail.closing==='Test <img>','snapshot')
    q('[data-st="review"]').click()
   }
   if(name==='pricing'){
    change('pump','615,20');await save();check(db.settings.pricing.pump===61520,'fee')
    stale=true;change('pump','616');await save()
    check(q('.st-error')&&db.settings.pricing.pump===61520,'stale')
    stale=false;q('[data-st="reload"]').click();await tick()
   }
   if(name==='service'){change('acCycle','6');await save()}
   if(name==='security')q('.st-more').open=true
  })
 }

 const action=(a,id)=>q('[data-team-action="'+a+'"]'+(id?'[data-employee="'+id+'"]':''))
 const rosterScreen=async(role='owner',allowed=false)=>{
  delegate=allowed;store.role=role;store.edit=true
  await CrmSettings.connect(db,rpc,role)
  work.navigate('Ustawienia');tab('staff');await tick()
  check(q('.tm-person')&&q('.tm-list').children.length===5,'directory')
 }
 await inspect('Konta właściciela',async()=>{
  await rosterScreen()
  check(!action('block','op')&&action('invite')&&action('block','adv'),'owner protected')
  const search=q('[data-tm-search]')
  search.value='doradca';search.dispatchEvent(new Event('input'))
  check(q('.tm-list').children.length===3,'search')
  search.value='';search.dispatchEvent(new Event('input'))
 })
 await inspect('Nowe konto',async()=>{
  action('invite').click();check(q('dialog[open] [name=workEmail]'),'invite form')
 })
 await inspect('Aktywacja',async()=>{
  const f=q('.tm-form')
  f.elements.fullName.value='Nowy Pracownik'
  f.elements.workEmail.value='test@example.invalid'
  f.requestSubmit();await tick()
  check(!edited,'domain guard')
  f.elements.workEmail.value='konto.testowe@4climat.pl'
  f.requestSubmit();await tick()
  check(edited.action==='invite'&&action('copy')&&!q('.tm-box').innerHTML.includes('SAMPLE_ACTIVATION'),'activation')
 })
 await inspect('Zmiana roli',async()=>{
  action('close').click()
  action('edit','adv').click()
  const f=q('.tm-form')
  check(f.querySelector('[data-tm-grants]').hidden,'hidden access')
  f.elements.staffRole.value='lead';f.elements.staffRole.dispatchEvent(new Event('change'))
  f.elements.finance.checked=true;f.elements.delegate.checked=true
  check(!f.querySelector('[data-tm-grants]').hidden,'show rights')
 })
 await inspect('Blokada',async()=>{
  q('.tm-form').requestSubmit();await tick()
  check(edited.action==='edit'&&edited.role==='lead'&&edited.finance&&edited.delegate,'save grants')
  action('block','adv').click()
  check(q('.tm-info').textContent.includes('Przypisane karty (1)'),'cards warning')
 })
 await inspect('Przywrócenie',async()=>{
  q('.tm-form').requestSubmit();await tick()
  check(edited.action==='block'&&edited.id==='adv','block')
  action('restore','blocked').click();check(q('.tm-form'),'restore')
 })
 await inspect('Ponowny link',async()=>{
  q('.tm-form').requestSubmit();await tick()
  check(edited.action==='restore','restore save')
  action('reissue','pending').click();check(q('.tm-form'),'reissue')
 })
 await inspect('Kierownik',async()=>{
  action('close').click()
  await rosterScreen('lead')
  check(!action('invite')&&!action('block')&&!action('edit'),'read only lead')
 })
 await inspect('Kierownik z delegacją',async()=>{
  await rosterScreen('lead',true)
  check(action('invite')&&!action('edit','lead')&&!!action('edit','adv'),'delegation')
  action('edit','adv').click()
  check(!q('[name=staffRole]')&&!q('[name=finance]'),'cannot promote')
 })
 await inspect('Karty pracownika',async()=>{
  action('close').click()
  db.clients[2].owner_id='adv'
  action('cards','adv').click()
  check(db.staffFilter?.id==='adv','filter captured')
  work.navigate('Klienci')
  check(q('[data-team-owner]')&&root.querySelectorAll('[data-customer]').length===1,'filter by id')
  q('[data-team-clear]').click()
  check(root.querySelectorAll('[data-customer]').length===3,'clear filter')
  db.clients[2].owner_id='op'
 })
 delegate=false

 await inspect('Settings advisor',async()=>{
  store.role='advisor';store.edit=false;store.me={};store.staff=[]
  await CrmSettings.connect(db,rpc,'advisor')
  work.navigate('Ustawienia')
  check(!q('[data-section="staff"]'),'staff visible')
  tab('pricing');check(q('.st-form [name="pump"]').disabled&&!q('.st-save'),'read only')
 })
 await inspect('Settings offline',async()=>{
  await CrmSettings.connect(db,async()=>{throw Error('offline')},'advisor')
  work.navigate('Ustawienia');check(q('.st [data-st="reload"]')&&!q('.st-form'),'offline')
 })
 await CrmSettings.connect(db,rpc,'advisor')

 for(const v of ['Pulpit','Klienci','Inwestycje','Lejek sprzedaży','Kalendarz','Podwykonawcy','Serwis','Zadania','Oferty','Katalog produktów'])await inspect(v,()=>work.navigate(v))
 work.open('A')
 for(const t of ['Przegląd','Inwestycje','Oferty','Aktywność','Kontakty','Notatki','Dokumenty','Urządzenia','Serwis','Rozliczenia'])await inspect('Karta '+t,()=>cmd('tab',t))
 await inspect('Inwestycja',async()=>{work.open('A');await cmd('pick','A1')})
 await inspect('Karta kierownika',async()=>{
  db.manageCrews=true;db.history=async()=>[];db.saveClient=async()=>{};db.manageCard=async()=>{}
  work.open('A');await cmd('pick','A1')
  check(q('[data-cmd=assignClient]')&&q('[data-cmd=mergeCards]'),'manager tools')
 })
 delete db.history;delete db.saveClient;delete db.manageCard

 let allowed=false,viewer=false,writes=0,staleGrant=false
 const colRpc=async(path,method,p)=>{
  check(path.endsWith('/crm_collaboration')&&method==='POST','RPC')
  const name='Doradca <test> z długim nazwiskiem',owner='Opiekun Testowy'
  if(p.p_op==='index')return allowed?[{name,owner,client:'A',mine:viewer}]:[]
  check(p.p_client==='A','card scope')
  if(p.p_op==='credits')return {NotatkaA1:{actor:name,at:ago}}
  if(p.p_op==='history')return [{revision:3,actor:name,action:'grant',changes:{},happened_at:ago,caption:'Doradca <img>'},{revision:2,actor:name,action:'Zadanie · zmieniono',fields:['due_at','done'],caption:'Kontakt',changes:{},happened_at:ago},{revision:1,actor:owner,action:'edited',changes:{phone:['123','456']},happened_at:ago}]
  if(p.p_op==='grant'||p.p_op==='revoke'){
   check(!viewer&&p.p_revision===0&&p.p_staff==='second','actor')
   if(staleGrant)return {status:'stale'}
   if(p.p_op==='revoke')check(p.p_token==='random','token')
   allowed=p.p_op==='grant';writes++
  }
  return {status:'ok',client:'A',revision:0,owner,edit:!viewer,members:allowed?[{id:'second',name,mine:viewer,by:owner,token:'random',since:ago}]:[],choices:allowed||viewer?[]:[{id:'second',name}]}
 }
 const chooseAdvisor=()=>{
  const select=q('[data-person]')
  check(select&&q('[data-choose]').disabled,'no default grant')
  select.value='0';select.dispatchEvent(new Event('change'))
  q('[data-choose]').click()
 }
 const closeCollab=async()=>{q('dialog').close();await new Promise(r=>setTimeout(r,40))}
 db.manageCrews=false
 await CrmCollaboration.connect(db,colRpc)
 await inspect('Udostępnienie karty',async()=>{
  work.open('A');await cmd('collaboration','')
  check(q('dialog[open] [data-person]')&&!q('dialog test'),'picker')
 })
 await inspect('Potwierdzenie',async()=>{
  chooseAdvisor();check(!writes&&q('[data-commit]'),'confirmation')
  q('[data-back]').click()
  check(!writes,'back')
  chooseAdvisor()
 })
 await inspect('Doradca dodany',async()=>{
  q('[data-commit]').click();await tick()
  check(allowed&&writes===1&&q('[data-remove-person]')&&!q('dialog test')&&clients[0].owner_id==='op','grant')
  check(db.links.get('A')[0].name.includes('<test>'),'cache')
 })
 await closeCollab()
 await inspect('Wspólne karty',async()=>{
  work.navigate('Klienci')
  q('[data-group="shared"]').click()
  check(root.querySelectorAll('[data-customer]').length===1&&q('.co-badge')&&!q('test'),'list')
  q('[data-clear]').click()
 })
 await inspect('Dostęp współpracownika',async()=>{
  viewer=true;db.calendarOwner='second';clients[1].owner_id=clients[2].owner_id='second'
  await CrmCollaboration.connect(db,colRpc)
  work.open('A');await cmd('collaboration','')
  check(q('.co-bar').textContent.includes('Udostępniono Ci'),'recipient bar')
  check(!q('dialog [data-person]')&&!q('[data-remove-person]'),'recipient roster')
  check(!q('[data-cmd=assignClient]'),'recipient assignment')
  check(await db.checkShares()==='ok','existing')
 })
 await closeCollab()
 await inspect('Autor notatki',async()=>{
  work.open('A');await cmd('tab','Notatki')
  check(q('[data-credit="NotatkaA1"]')?.textContent.includes('Doradca')&&!q('test'),'author')
 })
 await inspect('Historia współpracy',async()=>{
  await cmd('cardHistory','')
  check(q('dialog [data-log]').children.length===3&&q('dialog .life-diff')&&q('dialog').textContent.includes('termin, wykonanie')&&!q('dialog img'),'timeline')
  allowed=false;check(await db.checkShares()==='revoked','revocation');allowed=true
 })
 await closeCollab()
 await inspect('Odebranie dostępu',async()=>{
  viewer=false;db.calendarOwner='op';clients[1].owner_id=clients[2].owner_id='op'
  await CrmCollaboration.connect(db,colRpc)
  work.open('A');await cmd('collaboration','')
  q('[data-remove-person]').click()
  check(writes===1&&allowed,'revoke confirmation')
  q('[data-commit]').click();await tick()
  check(!allowed&&writes===2&&!db.links.has('A'),'removed')
 })
 await inspect('Konflikt dostępu',async()=>{
  staleGrant=true;chooseAdvisor()
  q('[data-commit]').click();await tick()
  check(!allowed&&writes===2&&q('dialog [role=status]').textContent.includes('odśwież')&&!q('[data-commit]'),'stale')
 })
 await closeCollab()
 delete db.share;delete db.history;delete db.checkShares

 const bell=document.querySelector('#nt-bell'),badge=bell.querySelector('span')
 const inbox=Array.from({length:24},(_,n)=>({id:String(24-n),unread:n<21,stamp:ago,
  actor:n===0?'Doradca <img>':'Test',message:n===0?'Dodano notatkę':'Zmieniono termin montażu',
  category:n===0?'alertNotes':'alertInstall',customer:n===0?'Firma A <img> z wyjątkowo długą nazwą klienta':clients[1].name,
  section:n===0?'Notatki':'Przegląd',client:n===0?'A':'B',investment:n===0?null:'B1'}))
 let down=false,allow=true,gone=false,visited=null,marks=0
 const mockInbox=async(url,method,p)=>{
  check(url==='/rest/v1/rpc/crm_notifications'&&method==='POST','RPC')
  if(down)throw Error('offline')
  if(p.p_action==='read'||p.p_action==='unread'){
   const item=inbox.find(r=>r.id===p.p_event)
   if(!item)return {status:'gone'}
   item.unread=p.p_action==='unread';marks++
  }
  if(p.p_action==='all')for(const row of inbox)if(Number(row.id)<=Number(p.p_event))row.unread=false
  const page=inbox.filter(n=>(!p.p_before||Number(n.id)<Number(p.p_before))&&(!p.p_unread||n.unread))
  return {status:'ok',top:p.p_action==='list'?inbox[0]?.id:inbox.find(n=>n.unread)?.id,count:inbox.filter(n=>n.unread).length,...(p.p_action==='list'?{more:page.length>20,items:structuredClone(page.slice(0,20))}:{})}
 }
 const center=CrmNotifications.mount(mockInbox,async r=>{
  if(!allow)return false
  if(gone)return 'gone'
  if(r){visited=r.client;work.open(r.client,r.investment||'',r.section)}
  else{work.navigate('Ustawienia');tab('notifications')}
  return true
 },'op')
 const dialog=document.querySelector('#nt-center'),inside=s=>dialog.querySelector(s),press=async k=>{const target=inside('[data-nt="'+k+'"]');check(!!target,'missing '+k);await dialog.onclick({target});await tick()}
 const checkPanel=()=>{
  check(dialog.open,'dialog')
  const box=rect(dialog)
  check(box.left>=-1&&box.right<=innerWidth+1&&dialog.scrollWidth<=dialog.clientWidth+1,'dialog overflow')
  for(const b of dialog.querySelectorAll('button')){
   if(!yes(b))continue
   const x=rect(b)
   check(x.left>=-1&&x.right<=innerWidth+1&&b.scrollWidth<=b.clientWidth+2&&b.scrollHeight<=b.clientHeight+3,'control '+b.dataset.nt)
   results.controls++
  }
 }
 await inspect('Dzwonek',async()=>{
  await tick();await center.refresh();check(document.querySelector('#nt-pop').hidden,'no backlog')
  check(!badge.hidden&&badge.textContent==='21','badge')
  check(inspectShell('bell','body>header button')===(innerWidth<=850?3:4),'header')
  work.open('A');await bell.onclick()
  checkPanel()
  check(!inside('img')&&inside('.nt-client').textContent.includes('<img>'),'escaped')
  check(dialog.querySelectorAll('.nt-row').length===20&&!inside('[data-nt=older]').hidden,'first page')
 })
 await inspect('Stronicowanie',async()=>{
  await press('older');check(dialog.querySelectorAll('.nt-row').length===24&&inside('[data-nt=older]').hidden,'load more')
  checkPanel()
 })
 await inspect('Przeczytane',async()=>{
  await press('toggle');check(badge.textContent==='20'&&!inside('.nt-row').classList.contains('nt-new'),'mark read')
  await press('toggle');check(badge.textContent==='21','undo')
  await press('unread');check(inside('[data-nt=unread]').getAttribute('aria-pressed')==='true','unread filter')
  checkPanel()
 })
 await inspect('Ochrona formularza',async()=>{
  allow=false;await press('open')
  check(dialog.open&&marks===2&&!visited,'cancel edit')
  allow=true;gone=true;await press('open');gone=false
  check(dialog.open&&marks===2&&inside('.nt-status').textContent.includes('niedostępna')===false&&inside('.nt-status').textContent.includes('dostępna'),'access lost')
  checkPanel()
 })
 await inspect('Przejście do notatki',async()=>{
  await press('open')
  check(!dialog.open&&visited==='A'&&marks===3&&q('.client-head h1').textContent===clients[0].name,'open client')
  check(q('.cx-tabs .cx-on').textContent.includes('Notatki'),'open tab')
 })
 await inspect('Wszystkie jako przeczytane',async()=>{
  await bell.onclick();await press('unread')
  inbox.unshift({...inbox[0],id:'25',unread:true})
  await press('all')
  check(badge.textContent==='1'&&inbox[0].unread&&dialog.querySelectorAll('.nt-row').length===1,'new event retained')
  await press('all');check(badge.hidden&&inside('.nt-empty'),'empty')
  checkPanel()
 })
 await inspect('Błąd i ponowienie',async()=>{
  down=true;await press('list')
  check(badge.textContent==='!'&&inside('.nt-status').textContent.includes('połączenie'),'offline')
  down=false;await press('refresh')
  check(!inside('.nt-empty')&&badge.hidden,'recovered')
  checkPanel()
 })
 await inspect('Skrót do ustawień',async()=>{
  await press('prefs')
  check(!dialog.open&&q('.st [aria-current=page]').dataset.section==='notifications','settings')
  check(root.querySelectorAll('.nt-choice').length===11&&q('[name=alertAccepted]').checked&&q('[name=alertSteps]').checked,'defaults')
  q('[name=alertSteps]').click();await save()
  check(db.settings.notifications.alertSteps===false,'step mute')
  q('[name=alertSteps]').click();await save()
  check(db.settings.notifications.alertSteps===true,'step unmute')
  q('[name=alertNotes]').click();await save()
  check(db.settings.notifications.alertNotes===false&&db.settings.notifications.alertAccepted===true,'saved off')
  q('[name=alertNotes]').click();await save()
  check(db.settings.notifications.alertNotes===true,'saved on')
 })
 await inspect('Powiadomienia w trybie ciemnym',async()=>{
  document.body.classList.add('pref-dark')
  inbox[0].unread=true;await bell.onclick();checkPanel()
  dialog.dispatchEvent(new Event('cancel',{cancelable:true}))
  check(!dialog.open,'escape')
  document.body.classList.remove('pref-dark')
 })
 const pop=document.querySelector('#nt-pop')
 const arrive=async(id)=>{
  inbox.unshift({...inbox[0],id:String(id),actor:'Jan <img>',client:'A',section:'Notatki',unread:true})
  await center.refresh();await tick()
 }
 await inspect('Nowe powiadomienie',async()=>{
  work.open('A');globalFind.focus()
  await arrive(26)
  check(!pop.hidden&&!pop.querySelector('img')&&pop.textContent.includes('Jan <img>')&&document.activeElement===globalFind,'new event and focus')
  inspectShell('popup','#nt-pop button')
  pop.querySelector('[data-pop-close]').click()
  await new Promise(r=>setTimeout(r,220))
  await center.refresh()
  check(pop.hidden&&inbox[0].unread&&!badge.hidden,'dismissed, no replay')
 })
 await inspect('Przejście do klienta z powiadomienia',async()=>{
  await arrive(27)
  allow=false
  await pop.onclick({target:pop.querySelector('[data-pop-open]')})
  check(inbox[0].unread&&pop.hidden,'editor protected')
  allow=true
  await arrive(28)
  await pop.onclick({target:pop.querySelector('[data-pop-open]')})
  check(!inbox[0].unread&&pop.hidden&&q('.client-head h1').textContent===clients[0].name&&q('.cx-tabs .cx-on').textContent.includes('Notatki'),'popup opens correct client')
 })
 await inspect('Kilka zmian',async()=>{
  inbox.unshift({...inbox[0],id:'29',unread:true})
  await arrive(30)
  const list=pop.querySelector('[data-pop-list]')
  check(list&&list.textContent.includes('(2)'),'grouped')
  inspectShell('grouped','#nt-pop button')
  await pop.onclick({target:list})
  check(dialog.open&&pop.hidden&&inbox[0].unread,'opened list')
  await press('close')
 })
 await inspect('Preferencje okienek',async()=>{
  work.navigate('Ustawienia');tab('notifications')
  const toggle=q('[data-pop-pref] input')
  check(toggle.checked,'default on')
  toggle.click()
  await arrive(31)
  check(!toggle.checked&&pop.hidden&&!badge.hidden,'mute')
  toggle.click();await center.refresh()
  check(toggle.checked&&pop.hidden,'unmute without old alerts')
  await arrive(32)
  check(!pop.hidden,'new popup')
 })
 await inspect('Zamknięcie centrum',async()=>{
  center.destroy();check(!document.querySelector('#nt-pop'),'no lingering popup');check(!document.querySelector('#nt-center')&&badge.hidden,'cleanup')
 })


 {
  let opened=0,staleStep=false
  const fixture={id:'11111111-2222-4333-8444-555555555555',name:'Montaż pompy',status:'scheduled',commitment:'ordered',scheduled:WorkPlan.today(),contact:'',note:''}
  investments[1].work_steps=[fixture]
  const due={id:'40',category:'alertSteps',customer:'Firma <img>',client:'A',investment:'A2',project:'Obiekt A2 <img>',step:fixture.id,section:'Inwestycje',kind:'scheduled',actor:'Dzisiaj',phase:'today',message:'Termin prac · Montaż pompy <img>',stamp:ago,unread:true}
  const notices=[due,{...inbox[0],id:'39',unread:true}]
  const api=async(url,method,p)=>{
   check(url.endsWith('crm_notifications')&&method==='POST','RPC')
   if(p.p_action==='check'&&staleStep){notices.shift();return {status:'gone'}}
   const match=notices.find(n=>n.id===p.p_event)
   if(['read','unread'].includes(p.p_action))match.unread=p.p_action==='unread'
   const tasks=notices.filter(r=>r.step),pending=notices.filter(r=>r.unread)
   const included=(p.p_action==='steps'?tasks:notices).filter(r=>!p.p_unread||r.unread)
   return {status:'ok',workTop:tasks.find(t=>t.unread)?.id,workVersion:tasks.map(t=>t.id+(t.unread?'u':'r')).join(),top:notices[0]?.id,count:pending.length,items:structuredClone(included)}
  }
  const go=r=>{opened++;work.open(r.client,r.investment,r.section);return WorkPlan.highlight(root,r)}
  let c=CrmNotifications.mount(api,go,'qa-deadline')
  const ui=k=>document.querySelector('#nt-center [data-nt="'+k+'"]')
  const act=async k=>{await document.querySelector('#nt-center').onclick({target:ui(k)});await tick()}
  const popup=()=>document.querySelector('#nt-pop')
  await inspect('Etapy przy logowaniu',async()=>{
   await tick()
   check(!popup().hidden&&popup().textContent.includes('Dzisiaj')&&popup().textContent.includes('Obiekt A2')&&!popup().querySelector('img')&&badge.textContent==='2','startup popup')
   c.destroy();c=CrmNotifications.mount(api,go,'qa-deadline');await tick()
   check(popup().hidden,'replayed on new session')
   await bell.onclick();await act('steps')
   const panel=document.querySelector('#nt-center')
   check(panel.querySelectorAll('.nt-row').length===1&&ui('all').hidden&&!panel.querySelector('img'),'steps tab')
   check(panel.scrollWidth<=panel.clientWidth+1&&ui('steps').getBoundingClientRect().right<=innerWidth+1,'steps layout')
   await act('toggle');check(!due.unread&&badge.textContent==='1','step read')
   await act('toggle');check(due.unread&&badge.textContent==='2','step unread')
   await act('open')
   check(!panel.open&&opened===1&&!due.unread&&q('[data-plan-for=A2] .wp-target')&&q('.wp-target').dataset.workId===fixture.id&&!q('[data-plan-for=A1]'),'client + investment + stage')
  })
  await inspect('Przeniesiony termin',async()=>{
   notices[0]={...due,id:'41',phase:'late',actor:'Po terminie',unread:true}
   await c.refresh();await tick()
   check(!popup().hidden&&popup().textContent.includes('Po terminie'),'new phase')
   staleStep=true
   await popup().onclick({target:popup().querySelector('[data-pop-open]')})
   check(opened===1&&document.querySelector('#nt-center[open] .nt-status')?.textContent.includes('aktualne')&&!document.querySelector('#nt-center .nt-row'),'stale step blocked')
   await act('close');staleStep=false
   notices.unshift({...due,id:'42',unread:true})
   await c.refresh()
   check(!popup().hidden,'future due')
   notices.shift();window.dispatchEvent(new Event('crm-work-changed'));await tick()
   check(popup().hidden&&badge.textContent==='1','dismiss after change')
   results.deadlines=true
  })
  c.destroy();delete investments[1].work_steps
 }
 await inspect('Notatka',async()=>{work.open('A');await cmd('activity','Notatka')})
 await inspect('System',async()=>{work.open('A');await cmd('tab','Serwis');await cmd('serviceOpen','sysA2')})
 await inspect('Wizyta',async()=>{work.open('A');await cmd('tab','Serwis');await cmd('serviceVisit','sysA1')})
 await inspect('Nowy system',async()=>{work.open('A');await cmd('tab','Urządzenia');await cmd('serviceNew','A2');check(q('[name="period_months"]')?.value==="6","cycle")})
 db.drafts={list:async()=>[]};db.catalogue=[['Pompa ciepła'],['Split'],['Klimatyzacja kanałowa']];db.readAcRates=()=>({})
 const offer=scope=>openQuote(root,db,clients[0],{...investments[0],scope},null,()=>{},s=>String(s??''))
 await inspect('heat',()=>offer(['Pompa ciepła']))
 await inspect('quote',()=>offer(['Split','Pompa ciepła']))
 await inspect('multi',()=>offer(['Multisplit','Klimatyzacja kanałowa','Rekuperacja','Inne']))
 {
  const cases=structuredClone(investments),people=structuredClone(clients),records=structuredClone(actions)
  const before=JSON.stringify(records)
  let calls=0,stale=false
  const d=caseStore({advisor:'Tester',clients:people,investments:cases,actions:records,plans:[],contractors:[],events:[],calendarOwner:'op',splits:[]},async(t,row,p)=>{
   check(t==='investments'&&row.id==='A1'&&row.client_id==='A'&&Object.keys(p).join()==='work_steps','investment scope')
   calls++
   if(stale)throw Error('investment_conflict')
   return {...row,revision:(row.revision||0)+1,work_steps:p.work_steps.map(s=>({...s,author:'Doradca <img>',changed:ago}))}
  })
  const w=caseWorkspace(root,d),job=cases[0]
  const fields=i=>q('.wp-dialog fieldset:nth-child('+i+')').elements
  const set=(i,k,v)=>{const a=fields(i).namedItem(k);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}))}
  const submit=async()=>{q('.wp-dialog form').requestSubmit();await tick()}
  await inspect('Plan etapów',async()=>{
   w.open('A')
   check(root.querySelectorAll('[data-cmd=workSteps]').length===2,'two investments')
   await cmd('workSteps','A1')
   q('[data-pair]').click()
   set(1,'status','done');set(1,'commitment','ordered')
   set(2,'status','wait');set(2,'commitment','option');set(2,'contact',WorkPlan.today());set(2,'window','Wiosna');set(2,'note','Po tynkach <img>')
   q('[data-more]').click()
   set(3,'name','Regulacja');set(3,'status','quote')
   q('fieldset:last-child [data-up]').click()
   check(fields(2).namedItem('name').value==='Regulacja','reorder')
   q('fieldset:nth-child(2) [data-down]').click()
   check(q('.wp-dialog').scrollWidth<=q('.wp-dialog').clientWidth+1,'phase modal overflows')
   check(fields(1).namedItem('finished').value===WorkPlan.today()&&q('.wp-dialog form').checkValidity(),'form')
  })
  await inspect('Zapis etapów',async()=>{
   await submit()
   check(calls===1&&job.work_steps.length===3&&job.work_steps[1].window==='Wiosna'&&!cases[1].work_steps&&!cases[2].work_steps,'isolated write')
   check(q('[data-plan-for=A1]').textContent.includes('Kontakt dzisiaj')&&!q('[data-plan-for=A2]').textContent.includes('Wiosna'),'summary scope')
   w.open('A','A1','Inwestycje')
   check(!q('[data-plan-for=A2]')&&q('.wp-panel').textContent.includes('1 z 3')&&q('.wp-panel').textContent.includes('Po tynkach <img>')&&q('.wp-stamp').textContent.includes('Doradca <img>')&&!q('.wp-panel img'),'escape')
   check(JSON.stringify(records)===before&&job.stage===investments[0].stage,'sales state must stay intact')
  })
  await inspect('Otwarte realizacje',async()=>{
   w.navigate('Inwestycje')
   const group=(k,n)=>{q('[data-invest-filters] [data-group='+k+']').click();check(root.querySelectorAll('[data-invest-row]').length===n,'count '+k)}
   group('ordered',0)
   for(const k of ['unfinished','waiting','undated','follow'])group(k,1)
   check(q('[data-invest-row]').textContent.includes('Obiekt A1')&&q('[data-invest-row]').textContent.includes('Kontakt dzisiaj'),'due today')
   await cmd('pick','A1');await cmd('workSteps','A1')
   stale=true
   set(2,'status','done');set(3,'status','cancelled')
   await submit()
   check(q('.wp-dialog [role=alert]').textContent.includes('zmienił')&&job.work_steps[1].status==='wait','reject stale update')
   stale=false;await submit()
   check(job.work_steps[1].status==='done'&&!job.work_steps[1].contact&&q('.wp-panel').textContent.includes('Wszystkie etapy wykonane'),'completed')
   people[0].archived_at=ago;w.open('A','A1')
   check(!q('[data-cmd=workSteps]'),'archive')
   delete people[0].archived_at
   w.navigate('Inwestycje')
   group('unfinished',0);group('follow',0);group('all',3)
   results.stages=true
  })
 }
 // Scenariusze pulpitu na odrębnych danych, bez sieci ani zapisów poza pamięcią.
 {
  const changeTime=(delta,mins)=>new Date(Date.now()+delta*86400000+mins*60000).toISOString()
  const make=(key,kind,name,when,project='A1')=>({id:key,client_id:project[0],investment_id:project,kind,title:name,done:false,due_at:when,created_at:ago})
  const call=make('call1','Kontakt','Telefon <img id=unsafe>',changeTime(-1,0))
  const other=make('visit','Wizja','Ustalenie trasy',changeTime(-2,0),'B1')
  const later=make('call2','Kontakt','Następny telefon',changeTime(2,0))
  const quote={...structuredClone(actions.find(a=>a.id==='OfertaA1')),accepted_variant:null,sent_at:changeTime(-4,0)}
  const service={...systems[0],first_due:'2020-06-01'}
  const meeting={id:'event',title:'Szkolenie',location:'Biuro',kind:'Spotkanie',due_at:changeTime(0,-10),ends_at:changeTime(0,20),done:false}
  const orphan=make('orphan','Kontakt','NIEPOWIĄZANE',changeTime(-7,0),'A2')
  orphan.client_id='C'
  const stale=make('older','Oferta','Poprzednia oferta',null)
  Object.assign(stale,{sent_at:changeTime(-9,0),quote:quote.quote,done:true})
  const data={calendarOwner:'op',advisor:'Doradca',clients:structuredClone(clients),investments:investments.map(x=>({...x,stage:'Oferta wysłana'})),
   actions:[call,other,later,stale,quote,orphan],events:[meeting],contractors:[],plans:[],svcSystems:[service],svcVisits:[{...visits[0],status:'planned',scheduled_at:changeTime(4,0)}],
   links:new Map([['B',[{name:'Adrian',mine:true,owner:'Opiekun'}]]]),settings:{notifications:{limit:5},look:{}},splits:[]}
  data.clients[0].phone='+48 111 222 333'
  data.clients[1].owner_id='partner'
  const writes=[]
  const d=caseStore(data,async (t,row,p)=>{writes.push([t,row.id,p]);return {...row,...p}})
  const w=caseWorkspace(root,d)
  const filter=k=>q('.d2-board [data-d2-filter="'+k+'"]').click(),sc=s=>{const sel=q('[data-d2-scope]');sel.value=s;sel.dispatchEvent(new Event('change',{bubbles:true}))}
  const show=key=>{const row=q('[data-d2-row="'+key+'"]');check(row,'not found '+key);if(!q('#d2-preview')||row.getAttribute('aria-pressed')!=='true')row.click()}
  const total=k=>Number(q('.d2-tile[data-d2-filter="'+k+'"] b').textContent)
  const layout=()=>{
   const area=q('#d2'),list=q('.d2-list')
   check(area&&list&&area.scrollWidth<=area.clientWidth+2,'dashboard overflow')
   const panels=[...root.querySelectorAll('#d2 .d2-box, #d2 .d2-tile, #d2 .d2-grid, #d2 .d2-plan-head')]
   for(const p of panels)if(yes(p))check(p.scrollWidth<=p.clientWidth+2,'panel '+p.className)
   const tiles=[...root.querySelectorAll('.d2-tile')].map(rect)
   check(tiles.length===4&&Math.abs(tiles[0].width-tiles[3].width)<2,'metric alignment')
   if(q('#d2-preview')){
    const picked=q('[data-d2-row][aria-pressed=true]').parentElement,a=rect(picked),b=rect(q('#d2-preview'))
    check(a.right<=b.left+1||a.bottom<=b.top+1,'selection overlap')
   }
  }
  await inspect('Pulpit – terminy',async()=>{
   w.navigate('Pulpit')
   check(total('late')===2&&total('today')===1&&total('waiting')===1&&total('missing')===1,'counts, open offers or ongoing meeting')
   check(!q('#d2').textContent.includes('NIEPOWIĄZANE')&&!q('#unsafe'),'foreign or unsafe')
   show('action:call1')
   check(q('.d2-active a[href="tel:+48111222333"]')&&q('.d2-active h2').textContent.includes('<img')&&!q('#unsafe'),'safe contact')
   check(q('.d2-job .d2-price').textContent===Quote.price(quote)&&q('.d2-track .here'),'pricing')
   check(!q('#d2 .d2-art, #d2 img')&&document.querySelector('#crm-menu .ui-unit svg'),'no AC illustration on dashboard, keep sidebar')
   layout()
  })
  await inspect('Pulpit – zakres inwestycji',async()=>{
   const job=d.investments.find(x=>x.id==='A1'),saved=job.scope
   try{
    for(const scope of [['Multisplit'],['Klimatyzacja kanałowa'],[],['Inne'],['Pompa ciepła'],['Rekuperacja'],['Split']]){
     job.scope=scope
     w.navigate('Pulpit')
     show('action:call1')
     const body=q('.d2-job-body'),art=!!q('.d2-job-body .d2-art')
     check(body&&art===['Pompa ciepła','Rekuperacja'].includes(scope[0]),'illustration '+scope)
     if(!art)check(Math.abs(rect(body).width-rect(body.firstElementChild).width)<2,'full width '+scope)
     check(q('.d2-job [data-cmd=deskCard]').dataset.key==='A1'&&!!q('.d2-track .here')&&!!q('.d2-job .d2-price'),'card and price')
     layout()
    }
   }finally{job.scope=saved}
  })
  await inspect('Pulpit – przypisanie i udostępnienie',async()=>{
   sc('mine');check(total('late')===1&&!q('[data-d2-row="action:visit"]')&&total('today')===0,'mine')
   sc('shared');show('action:visit')
   check(total('late')===1&&total('waiting')===0&&q('.d2-owner')&&!q('[data-d2-row="action:call1"]'),'shared')
   layout()
  })
  await inspect('Pulpit – właściwa karta',async()=>{
   await cmd('deskCard','B1')
   check(q('.client-head h1').textContent===d.clients[1].name&&q('[data-filter]').value==='B1','card')
  })
  await inspect('Pulpit – powrót i oferty',async()=>{
   await cmd('deskBack','');check(q('[data-d2-scope]').value==='shared'&&q('.d2-owner'),'return')
   sc('all');filter('waiting');show('job:A1')
   check(q('.d2-active h2').textContent===quote.title&&q('[data-cmd=openQuote]').dataset.key===quote.id,'latest sent')
   check(q('.d2-job')&&!q('.d2-job .d2-art'),'no AC in offer preview')
   layout()
  })
  await inspect('Pulpit – zmiana terminu',async()=>{
   filter('calls');show('action:call2')
   await cmd('deskMove','call2')
   const f=q('dialog[open] .plan-move')
   check(f&&f.querySelector('b').textContent===later.title,'postpone')
   f.querySelector('[data-shift-day="7"]').click()
   f.requestSubmit();await tick()
   check(writes.length===1&&writes[0][1]==='call2'&&writes[0][2].due_at===later.due_at&&Date.parse(later.due_at)>Date.now()+5*86400000,'saved')
   layout()
  })
  await inspect('Pulpit – wykonanie kontaktu',async()=>{
   filter('late');show('action:call1');await cmd('done','call1')
   check(call.done&&call.contacted_at&&writes.length===2&&total('late')===1&&!q('[data-d2-row="action:call1"]'),'done once and synced')
   layout()
  })
  await inspect('Pulpit – współpracownicy',async()=>{
   filter('today');show('event:event')
   check(q('[data-cmd=editEvent]')&&q('[data-cmd=doneEvent]')&&!q('.d2-job'),'event')
   layout()
  })
  await inspect('Pulpit – wizyta',async()=>{
   filter('service');show('visit:'+visits[0].id)
   check(q('.d2-active [data-cmd=serviceOpen]').dataset.key===service.id&&!q('.d2-active [data-cmd=done]')&&!q('[data-cmd=deskMove]'),'service workflow')
   check(q('.d2-maint [data-key=late] b').textContent==='1','maintenance')
   layout()
  })
  await inspect('Pulpit – planowanie kontaktu',async()=>{
   filter('missing');show('job:A2');check(q('[data-cmd=dailyCall]'),'no next step')
   await cmd('dailyCall','A2')
   check(q('dialog[open] [name=investment_id]').value==='A2'&&q('[name=kind]').value==='Kontakt','selected client')
   q('dialog').close()
  })
  await inspect('Pulpit – więcej zadań',async()=>{
   d.actions.push(...Array.from({length:7},(_,i)=>make('next'+i,'Zadanie','Zadanie '+i,changeTime(1,10+i))))
   w.navigate('Pulpit');filter('future')
   check(root.querySelectorAll('[data-d2-row]').length===5,'limit')
   q('[data-d2-more]').click()
   check(root.querySelectorAll('[data-d2-row]').length===9,'all items')
   layout()
  })
  await inspect('Pulpit – długie nazwy i tryb ciemny',async()=>{
   d.clients[0].name='Bardzo długa nazwa przedsiębiorstwa '+('z'.repeat(65))
   d.investments[0].title='Wiele budynków '+('m'.repeat(78))
   document.body.classList.add('pref-dark','pref-big','pref-still')
   w.navigate('Pulpit');filter('future');show('action:next0')
   check(q('.d2-job h3').textContent===d.investments[0].title,'full title')
   layout()
  })
  document.body.classList.remove('pref-dark','pref-big','pref-still')
  await inspect('Pulpit – tydzień i kalendarz',async()=>{
   w.navigate('Pulpit');filter('late')
   check(root.querySelectorAll('.d2-week button').length===7,'seven dates')
   const day=q('.d2-week button:nth-child(2)').dataset.key
   const tm=new Date();tm.setDate(tm.getDate()+1)
   check(day===planDay(tm),'tomorrow')
   await cmd('deskDay',day)
   check(d.calendarDay===day&&q('.plan-board'),'go to date')
  })
  await inspect('Pulpit – bez danych',async()=>{
   for(const k of ['clients','actions','investments','events','svcSystems','svcVisits'])d[k]=[]
   w.navigate('Pulpit')
   check(q('.d2-blank')&&!q('#d2-preview')&&total('today')===0&&total('waiting')===0,'empty')
   check(!q('.d2-blank .d2-art, .d2-blank img')&&q('.d2-blank h3').textContent==='Brak zaległości i zadań na dziś.','empty plan without illustration')
   check(yes(q('.d2-blank [data-cmd="newTask"]'))&&q('.d2-blank [data-cmd="newTask"]').textContent==='Dodaj zadanie','add task retained')
   layout()
  })
  await inspect('Pulpit – nowy klient',async()=>{
   await cmd('newClient','');check(q('dialog[open] [name=client_type]'),'client form')
   q('dialog').close()
  })
 }
 {
  const product=(id,kod,specs={},extra={})=>({id,kod,specs,marka:'Marka',seria:'Żagiel',typ:'nascienny',nazwa:'Sprzęt '+id,moc_kw:'3.5',cena_kat:1000,discount:10,...extra})
  const d=caseStore({advisor:'Tester',clients:[...clients,{...clients[0],id:'X',archived_at:ago}],investments:[...investments,{...investments[0],id:'X1',client_id:'X'}],actions:[],plans:[],contractors:[],events:[],
   splits:[product('s','AB-21.N + AB-21.U',{catalog_number:'AB-21.N + AB-21.U',order_code:'ZPR-99'}),product('old','HIDDEN01',{},{archived:true})],
   multi:[product('m','MM-32',{},{out:true,ports:3}),product('i','IX.N1',{},{out:false,seria:'Ścienna'})],
   pumps:[product('h','HP-KIT',{out:'HEAT-AX',in:'HYD-A',typ:'Split'},{hp:true})],
   components:[product('c','BU-F100',{},{component:true,grupa:'bufor',nazwa:'Bufor wody'})]},async()=>{})
  const unit=(id,investment_id,model,archived=false)=>({id,investment_id,archived,brand:'Marka',label:'System testowy',category:'Split',units:[{role:'Wewnętrzna',room:'Pokój',model,serial:'NUM-'+id}]})
  await ServiceDesk.connect(d,async()=>[],async t=>t.startsWith('crm_service_systems')?[unit('A','A1','W-1'),unit('B','A2','X-75'),unit('C','X1','HIDDEN02'),unit('D','A2','HIDDEN03',true),unit('E','OTHER','HIDDEN04')]:[])
  await d.loadService()
  d.svcSystems[1].units.push({role:'Zewnętrzna',model:'ZX-88',serial:'SER-88/7',room:'Balkon'})
  Catalog.init(d,[{key:'out|m',body:{cena_kat:1200,specs:{catalog_number:'MM-32.U001'}}},{key:'split|s',body:{cena_kat:1250}}])
  const w=caseWorkspace(root,d)
  ClimatUI.bind(d,w.openHit)
  const lookup=term=>{
   if(!finder.open)globalFind.click()
   check(finder.open,'no finder')
   input.value=term;input.oninput()
   return finder.querySelector('[data-hit="0"]')
  }
  await inspect('Karta konkretnej instalacji',async()=>{
   check(!lookup('HIDDEN')&&!lookup('  - . / '),'archived, detached or empty search')
   const a=lookup('balkon ser887')
   check(a?.textContent.includes('ZX-88')&&a.textContent.includes('SER-88/7'),'serial and model')
   a.click()
   check(q('.client-head h1')?.textContent==='Firma A'&&q('.cx-tabs .cx-on')?.textContent.includes('Urządzenia'),'device card')
   check(document.activeElement.dataset.key==='B'&&q('.case-record')?.textContent.includes('ZX-88')&&!q('.case-record')?.textContent.includes('W-1'),'correct system')
  })
  for(const [term,expected,kind] of [['ab21u','AB-21.N + AB-21.U','split'],['zpr 99','ZPR-99','split'],['MM32.U001','MM-32','out'],['scienna Marka','IX.N1','in'],['heat ax','HP-KIT','hp'],['hyd-a','HP-KIT','hp'],['bufor wody','BU-F100','parts']]){
   await inspect('Katalog '+term,async()=>{
    const a=lookup(term)
    check(a?.querySelector('.ui-kind').textContent==='Katalog'&&a.textContent.includes(expected),'product result')
    check(a.scrollWidth<=a.clientWidth+2&&rect(a).right<innerWidth+2,'hit layout')
    if(kind==='out')input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
    else a.click()
    check(!finder.open&&q('.sc-card .cb-code')?.textContent.includes(expected)&&q('.cb-cats [aria-pressed=true]')?.dataset.type===kind,'product card')
    check(q('.sc-card [data-use]')&&!q('.sc-card [data-ca=edit]'),'offer, read-only catalogue')
    if(kind==='split'||kind==='out'){
     const v=kind==='split'?1250:1200
     check(q('.sc-card .cb-money')?.textContent.includes(Catalog.money(v))&&q('.sc-card .cb-money')?.textContent.includes(Catalog.money(v*.9)),'list and discounted prices')
    }
   })
  }
  await inspect('Odświeżanie indeksu',async()=>{
   d.catalogStates.set('in|i',{key:'in|i',body:{kod:'NEW-22',seria:'Test <img>'}})
   Catalog.refresh(d)
   check(!lookup('IX.N1'),'old code')
   const row=lookup('new22')
   check(row&&row.textContent.includes('Test <img>')&&!row.querySelector('img'),'new code and escaped label')
   row.click()
   check(q('.sc-card .cb-code')?.textContent==='NEW-22','new card')
  })
 }
 {
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const d=caseStore({advisor:'Tester',clients:[clients[0]],investments:[investments[0]],actions:[],plans:[],contractors:[],events:[],splits:[],multi:[],pumps:[],components:[],calendarOwner:'op'},async()=>{})
  const pref={role:'owner',edit:true,meRev:1,orgRev:7,me:{},org:{pricing:{split:54321,m2:12345,pump:65000}},history:[],staff:[]}
  const writes=[]
  const request=async(url,method,args)=>{
   check(url.endsWith('/crm_preferences'),'prefs endpoint')
   if(args.p_section){
    check(args.p_section==='pricing'&&args.p_revision===pref.orgRev,'optimistic lock')
    Object.assign(pref.org.pricing,args.p_values);pref.orgRev++
   }
   return structuredClone(pref)
  }
  d.writeCatalog=async batch=>batch.map(b=>{writes.push(b);return {key:b.key,revision:'r'+writes.length}})
  await CrmSettings.connect(d,request,'owner')
  const w=caseWorkspace(root,d)
  const mats=await paperFixture()
  d.materials=mats.svc
  check(!mats.count(),'unexpected load')
  w.navigate('Katalog produktów')
  q('[data-tab=library]').click()
  await new Promise(r=>setTimeout(r,25))
  const docs=q('[data-library]')
  check(mats.count()===1&&docs.querySelectorAll('.mat-item').length===6,'library list')
  check(!/poradni/i.test(docs.textContent+q('[data-tab=library]').textContent)&&!docs.querySelector('[value="guide"],[data-mat^="10"]')&&docs.querySelector('[data-mat="36"]'),'withdrawn guides or missing brochure')
  results.noGuides=true
  check([docs,...docs.querySelectorAll('.mat-item,.mat-actions,button,select')].every(e=>e.scrollWidth<=e.clientWidth+2),'library overflow '+innerWidth)
  const search=docs.querySelector('input')
  search.value='przYpodlogowa'
  search.dispatchEvent(new Event('input'))
  check(docs.querySelectorAll('.mat-item').length===1&&docs.querySelector('[data-mat="11"]'),'diacritics search')
  const by=(mode,seria,kod)=>CrmMaterials.matches({marka:'Daikin',seria,kod},mode).join(',')
  check(by('split','Comfora','FTXP50N9')==='8'&&by('split','Comfora','FTXTP25')==='4'&&by('in','Comfora','FTXP25')==='7'&&by('hp','Altherma 4 H','EPSK08')==='36','wrong series')
  const cases=['Split','Pompa ciepła','Rekuperacja']
  for(let mask=1;mask<8;mask++){
   const samples=[{card:{marka:'Daikin',seria:'Comfora',kod:'FTXP50N9'}},{pump:{marka:'Daikin',seria:'Altherma 4 H'}},{name:'Zehnder ComfoAir Standard VV R'}]
   const sys=cases.map((type,i)=>({type,items:[samples[i]]})).filter((t,i)=>mask&(1<<i))
   const f=CrmMaterials.relevant({variants:[{systems:sys},{systems:sys}]})
   check(mats.rows.filter(f).map(d=>d.id).join(',')===[...(mask&1?[8]:[]),...(mask&2?[36]:[]),...(mask&4?[29]:[])].join(','),'mixed products '+mask)
  }
  mats.break()
  let failed=false
  try{await mats.svc.download(mats.rows[0],()=>true)}catch(e){failed=e.message==='integrity'}
  check(failed,'modified bytes')
  mats.close()
  let denied=false
  try{await mats.svc.index()}catch(e){denied=e.message==='session'}
  check(denied,'logout')
  delete d.materials
  results.library=7
  const rates=()=>{w.navigate('Katalog produktów');q('[data-tab=work]').click()}
  const family=k=>q('[data-work-family="'+k+'"]').click()
  const fee=k=>q('[data-review-price="'+k+'"]')
  const line=k=>q('[data-price-row="work|'+k+'"]')
  const money=(el,n)=>el.textContent.includes(Quote.money(n))
  const edit=async(button,values)=>{
   button.click()
   const form=q('.cb-modal[open] form')
   check(form,'modal')
   for(const [k,v] of Object.entries(values))form.elements.namedItem(k).value=v
   form.requestSubmit();await tick()
   check(!q('.cb-modal[open]'),'save work '+(q('.cb-modal[open] [role=alert]')?.textContent||''))
  }
  await inspect('Cennik AC',async()=>{
   rates()
   const charge=Math.round(Quote.rates[0][1]*100)
   check(money(line('m0').querySelector('[data-tax="23"]'),charge+Math.round(charge*23/100))&&money(line('m0').querySelector('[data-tax="0"]'),charge),'AC gross 23 and net')
   check(!fee('split').querySelector('[data-tax="8"]')&&fee('split').closest('.cb-fees').querySelector('h3').textContent.includes('VAT 23%'),'reviews at 23 only')
   line('m0').querySelector('button').click()
   const field=q('.cb-modal [name=price]')
   field.value='123,45';field.dispatchEvent(new Event('input'))
   check(money(q('.fee-preview [data-tax="8"]'),13333)&&money(q('.fee-preview [data-tax="23"]'),15184),'live rounding')
   field.value='123.45';field.dispatchEvent(new Event('input'))
   check(money(q('.fee-preview [data-tax="23"]'),15184),'live rounding dot')
   check(q('.cb-modal').scrollWidth<=q('.cb-modal').clientWidth+1,'preview overflow')
   q('.cb-modal [data-exit]').click();await tick()
   check(line('m0')&&line('m5')&&!line('hp')&&!line('vent')&&line('e8')&&line('e12'),'install rates')
   check(money(fee('split'),54321)&&money(fee('m2'),12345)&&fee('m5')&&fee('duct')&&!fee('pump')&&!fee('vent'),'AC service')
   check(money(line('m0'),Math.round(Quote.rates[0][1]*108))&&money(fee('split'),Math.round(54321*100/123)),'VAT')
   check(q('.cb-prices').textContent.includes('VAT 23%')&&q('.cb-prices').textContent.includes('VAT 8%'),'rates shown')
  })
  await inspect('Cennik pompy',async()=>{
   family('hp')
   check(line('hp')&&!line('m0')&&!line('e8')&&!line('vent')&&money(fee('pump'),65000)&&!fee('split'),'hp')
   await edit(line('hp').querySelector('button'),{price:'5100.50'})
   check(money(line('hp').querySelector('[data-tax="23"]'),627362),'HP gross 23')
   check(Quote.system('Pompa ciepła').install===5100.5&&writes.at(-1).key==='work|hp','hp installation edited')
   await edit(q('[data-ca=addwork]'),{name:'Hydraulika testowa',unit:'kpl.',price:'178.30'})
   check(writes.at(-1).body.family==='hp'&&q('.cb-prices').textContent.includes('Hydraulika testowa'),'family persisted')
  })
  await inspect('Cennik rekuperacji',async()=>{
   family('vent')
   check(!line('hp')&&!line('e0')&&!line('e8')&&!line('e12')&&!fee('pump')&&!q('.cb-prices').textContent.includes('Hydraulika testowa'),'vent own rates')
   check(line('vent').textContent.includes('indywidualna')&&fee('vent').textContent.includes('indywidualna')&&Quote.system('Rekuperacja').install===0,'no guessed fees')
   await edit(line('vent').querySelector('button'),{price:'1760.75'})
   check(Quote.system('Rekuperacja').install===1760.75&&money(line('vent'),190161),'vent installation')
   await edit(fee('vent').querySelector('button'),{gross:'345,67'})
   check(d.settings.pricing.vent===34567&&money(fee('vent'),34567)&&pref.org.pricing.pump===65000,'prefs sync')
   await edit(fee('vent').querySelector('button'),{gross:''})
   check(d.settings.pricing.vent===null&&fee('vent').textContent.includes('indywidualna'),'individual review')
   await edit(q('[data-ca=addwork]'),{name:'Montaż anemostatu',unit:'szt.',price:'33.20'})
   check(writes.at(-1).body.family==='vent','vent scope')
   check(money(line('vent').querySelector('[data-tax="23"]'),216572)&&money(q('[data-price-row="'+writes.at(-1).key+'"] [data-tax="23"]'),4084),'vent and extras 23')
   results.phaseVAT=true
  })
  await inspect('Cennik dla doradcy',async()=>{
   delete d.writeCatalog;pref.role='advisor';pref.edit=false
   await CrmSettings.connect(d,request,'advisor')
   rates()
   for(const k of ['ac','hp','vent']){
    family(k)
    check(!q('.cb-prices [data-ca],.cb-prices [data-review]')&&q('.cb-prices [data-review-price]'),'read only '+k)
   }
  })
  await inspect('Rekuperacja w wycenie',async()=>{
   const job={...investments[0],scope:['Rekuperacja']}
   d.settings.quotes.vat=23
   openQuote(root,d,clients[0],job,null,()=>{},esc)
   check(+q('[data-vat]').value===8&&+q('[data-field=install]').value===1760.75,'vent preset')
   q('[data-op=services]').click()
   const dlg=q('dialog.work-select[open]'),rows=dlg.querySelector('.work-rows')
   check(rows.textContent.includes('Montaż anemostatu')&&!rows.textContent.includes('Hydraulika testowa')&&!rows.textContent.includes('Demontaż klimatyzacji'),'filtered picker')
   const count=Array.from(rows.querySelectorAll('label')).find(x=>x.textContent.includes('anemostatu')).querySelector('[data-work]')
   count.value='2';dlg.querySelector('form').requestSubmit();await tick()
   check(+q('[data-field=price]').value===33.2&&+q('[data-field=qty]').value===2&&money(q('[data-total]'),197332),'actual summed extras')
  })
  const item=(field,id,extra={})=>({name:'Model '+id,device:true,named:true,brand:'Marka',price:3456.7,qty:1,discount:5,extra:0,unit:'szt.',[field]:{id,marka:'Marka',kod:'Kod-'+id,seria:'Seria',moc_kw:'3.5',typ:'nascienny',specs:{catalog_number:'Kod-'+id},...extra}})
  const split=item('card','split',{opis:null}),pump=item('pump','hp',{hp:true,specs:{typ:'Split',opis:'Stara treść pompy'}})
  const outdoor=item('multi','out',{out:true,ports:2,desc:'Stary opis agregatu'}),indoor=item('multi','in',{out:false,room:'Salon',desc:'Stara jednostka'})
  const rows=[split,pump,outdoor,indoor].map(it=>{
   const p=structuredClone(it.card||it.pump||it.multi)
   p.cena_kat=99999;p.discount=77
   if(it.card)p.opis='Aktualny opis Split <img id=unsafe>\nWi-Fi i wydajne chłodzenie. '+('Praca w trybie nocnym. '.repeat(24))
   if(it.multi)p.desc=it.multi.out?'Aktualny opis agregatu':'Aktualna jednostka wewnętrzna'
   if(it.pump)p.specs.opis='Aktualna pompa ciepła R290. '+('Regulacja temperatury zasilania. '.repeat(18))
   return {key:p.id+'|'+p.id,p}
  })
  const catalog=quoteCatalog(rows),quote={author:'Tester',client:{name:'Przykład',address:'Adres'},title:'Oferta testowa',date:'2026-12-25',validity:14,vat:8,hpTerms:2,version:1,series:'test',discounts:{},variants:[{name:'Próba',systems:[['Split',[split]],['Pompa ciepła',[pump]],['Multisplit',[outdoor,indoor]]].map(([type,items])=>({...Quote.system(type),items,rate:7}))}]}
  const frozen=JSON.stringify(quote),total=Quote.total(quote.variants[0],quote.vat).gross
  await inspect('Opisy aktualne w PDF i edytorze',async()=>{
   const show=withQuoteDescriptions(quote,catalog)
   check(Quote.total(show.variants[0],show.vat).gross===total&&JSON.stringify(quote)===frozen,'immutable terms')
   const test=document.createElement('div')
   test.innerHTML=quotePages(quote,'Test',esc,[],catalog)
   const correct=area=>area.textContent.includes('Aktualny opis Split')&&area.textContent.includes('Aktualna pompa')&&area.textContent.includes('Aktualny opis agregatu')&&area.textContent.includes('Aktualna jednostka')&&!area.textContent.includes('Stara treść')&&!area.querySelector('#unsafe')
   check(correct(test)&&test.querySelectorAll('.ms-detail').length===2&&test.querySelectorAll('.qc-desc').length===2,'current descriptions')
   const warnings=new Set()
   check(mailDescription(mailCatalogItem(split,catalog,warnings)).includes('Aktualny opis Split'),'same mail content')
   const unsafe=structuredClone(quote);unsafe.variants[0].systems[0].items[0].card.kod='inny'
   check(!withQuoteDescriptions(unsafe,catalog).variants[0].systems[0].items[0].card.opis,'wrong SKU')
   const old=structuredClone(split);delete old.card.id
   const other=new Map(catalog);other.set('split|conflict',{...rows[0].p,id:'conflict'})
   check(!catalogOfferItem(old,other,{descriptionOnly:true}).card.opis,'ambiguous model')
   d.splits=[rows[0].p];d.pumps=[rows[1].p];d.multi=[rows[2].p,rows[3].p]
   Catalog.init(d,[...d.catalogStates.values()])
   const saved={title:'Test',quote}
   openQuote(root,d,clients[0],investments[0],saved,()=>{},esc)
   check(correct(q('.qp'))&&JSON.stringify(quote)===frozen,'preview from saved offer')
   if(innerWidth===1280){
    const pdf=await automaticOfferPdf(saved,esc,[],()=>true,()=>{},new Map(),catalog)
    check(pdf.type==='application/pdf'&&pdf.size>150000&&(await pdf.slice(0,5).text())==='%PDF-','valid PDF')
    results.testPdf=pdf.size
   }
   check(JSON.stringify(quote)===frozen,'after rendering')
   openQuote(root,d,clients[0],investments[0],null,()=>{},esc,d.splits[0])
   check(q('.q-description')?.textContent.includes('Aktualny opis Split')&&!q('.q-description #unsafe'),'new editor full text')
   check(q('.q-description')?.querySelector('strong')?.textContent==='Wi-Fi','rich text')
   w.navigate('Katalog produktów')
  })
  // Multi Split fixtures. No network, customer or production data.
  {
   const fixture=(n,opts={})=>{
    const units=Array.from({length:n+1},(_,i)=>{
     const out=!i,room=out?'':['Salon','Sypialnia','Gabinet','Kuchnia','Pokój gościnny'][i-1]
     const desc=opts.empty?'':('Model testowy '+i+' o mocy 2,0 kW do systemu Multi Split.\n'+('Klimatyzacja umożliwia ustawienie temperatury. Dostępny jest także tryb nocny i sterowanie przez Wi-Fi. '.repeat(20))).slice(0,opts.size||[457,469,464][i%3])+' #'+i
     const m=item('multi','id'+i,{out,room,ports:n,kod:'TEST-0'+i,marka:'Daikin',seria:out?'':'Seria '+i,gas:'R32',color:'biały',dim:'798 × 295 × 189',noise:'19–41',moc_kw:out?'5':'3.5',desc,pic:opts.noPhoto&&i===1?'':'testpic'+(i%2)})
     m.url='https://example.com/model-'+i
     if(opts.long&&i===1)Object.assign(m.multi,{room:'Sypialnia i pokój zabaw na piętrze w części północnej',heat:'4.5',soundPower:'45',panel:'Dodatkowe wykończenie'})
     return m
    })
    for(let i=0;i<(opts.works||0);i++)units.push({name:'Praca specjalna numer '+i+' wraz z przygotowaniem montażu',qty:2,unit:'szt.',price:50.99,discount:0,extra:0})
    const system={...Quote.system('Multisplit'),items:units,rate:opts.noMount?7:Quote.multiRate(n),install:2345}
    return {...quote,client:{name:'Klient przykładowy',address:'Wrocław, ul. Przykładowa 1',phone:'000 000 000',email:'test@example.com'},details:!!opts.details,variants:[{name:'Wariant 1',systems:opts.mixed?[system,quote.variants[0].systems[0]]:[system]}]}
   }
   for(let i=0;i<2;i++){
    const c=document.createElement('canvas');c.width=i?620:312;c.height=235
    const ctx=c.getContext('2d')
    ctx.fillStyle=i?'#b9d1da':'#c3d6ce';ctx.fillRect(0,0,c.width,c.height)
    quoteAssets['testpic'+i]=c.toDataURL()
   }
   const frame=document.createElement('iframe')
   frame.style.cssText='position:fixed;left:-6000px;top:0;width:794px;height:1122px;border:0;visibility:hidden'
   document.body.append(frame)
   try{
    const doc=frame.contentDocument,style=doc.createElement('style')
    style.textContent=offerPrintCss()+'\nbody{margin:0}.qp section{width:794px!important;min-height:0!important;margin:0!important;box-sizing:border-box}'
    doc.head.append(style)

    {
     function splitSample(pic,n=5,details=false){
 const name='FTXP50N9 + RXP50N8'
 const card={id:'example-50',marka:'Daikin',seria:'Comfora',kod:'FTXP50N9',moc_kw:'5.0',heat:'5.6',color:'biały',heat_min:'-15',photo_key:pic,link:'https://www.daikin.pl/pl_pl/products/product.html/FTXP-N9.html',warranty:'36 miesięcy, bezpłatne przedłużenie do 60 miesięcy',service:'Jeden płatny przegląd rocznie',specs:{catalog_number:name,kit_code:name,class_cool:'A++',class_heat:'A+',noise_in:'od 27 dB(A)'},opis:[
  name+' to klimatyzator ścienny Daikin Comfora (panel biały) o nominalnej mocy chłodniczej 5,0 kW i grzewczej 5,6 kW.',
  'Sprężarka inwerterowa dostosowuje moc do obciążenia. Układ pracuje na czynniku R32 i osiąga klasę A++ w chłodzeniu oraz A+ w ogrzewaniu.',
  'Nawiew 3D łączy ruch żaluzji w pionie i poziomie. Dzięki temu powietrze dociera także w głąb pokoju. Wieczorem można przełączyć wentylator na cichy bieg, a srebrny filtr wychwytuje część alergenów.',
  'Na najniższym biegu poziom ciśnienia akustycznego jednostki wewnętrznej wynosi 27 dB(A). Przez Wi-Fi w aplikacji Onecta można ustawić temperaturę i tygodniowy harmonogram pracy.'
 ].join('\n')}
 const work=[[3,5],[4,5],[8,1],[11,1]]
 const items=[{name:Quote.productName(card),device:true,named:true,brand:'Daikin',card,photo:pic,url:card.link,unit:'szt.',qty:1,price:6000,discount:0,extra:0}]
 for(let i=1;i<n;i++){
  const [key,qty]=work[i-1]||[5,1], [caption,price,unit]=Quote.extras[key]
  items.push({name:i<=4?caption:'Praca dodatkowa nr '+i,qty,price,unit,named:true,discount:0,extra:0})
 }
 return {author:'Tester',client:{name:'Klient przykładowy',address:'Wrocław, ul. Przykładowa 1',phone:'000 000 000',email:'test@example.com'},title:'Klimatyzacja w salonie',date:'2026-12-25',validity:14,vat:8,hpTerms:2,details,variants:[{name:'Wariant 1 · Wysoka półka',systems:[{...Quote.system('Split'),label:'Salon',rate:1,length:n?8:3,items}]}]}
}
     const normalize=v=>v.replace(/\s+/g,' ').trim()
     const splitCheck=(sample)=>{
      const old=JSON.stringify(sample),source=quotePages(sample,'4C / SPLIT / WZÓR',esc)
      check(JSON.stringify(sample)===old,'card mutated quote')
      doc.body.innerHTML=source
      const pages=Array.from(doc.querySelectorAll('section:has(>.sp-card)'))
      check(pages.length&&pages.every(p=>p.getBoundingClientRect().height<=1119&&p.scrollWidth<=796&&!p.querySelector('.qc-note,#unsafe')),'split page overflow')
      const body=pages.map(p=>p.querySelector('.sp-card').textContent).join(' ')
      check(!body.includes('Zakres dostawy i prac')&&!/Pozycje \d/.test(body),'duplicate split label')
      check([...doc.querySelectorAll('a[href^="#"]')].every(a=>doc.getElementById(a.hash.slice(1))),'wrong page number')
      const rows=Array.from(doc.querySelectorAll('.sp-line'))
      const lines=sample.variants.flatMap(v=>v.systems.flatMap(s=>Quote.rows(s).slice(1)))
      check(lines.length===rows.length,'missing or repeated works')
      lines.forEach((t,i)=>{
       const amount=normalize(rows[i].querySelector('b').textContent)
       check(amount===normalize(String(t.qty).replace('.',',')+' '+t.unit+(sample.details?' × '+Quote.money(Math.round(t.amount/t.qty))+' netto':'')),'quantity or price')
       if(t.sourceIndex!==undefined)check(rows[i].textContent.includes(t.name),'missing line name')
      })
      const price=Quote.money(Quote.total(sample.variants[0],sample.vat).gross)
      check(pages[0].querySelector('.qp-band').textContent.includes(price),'card total')
      return {pages,source,body}
     }
     const combo=splitSample('testpic1')
     const {pages,source}=splitCheck(combo)
     check(pages.length===1&&doc.querySelectorAll('.sp-line').length===6&&doc.querySelectorAll('.sp-description p').length===4&&doc.querySelector('.sp-line').textContent.includes('do 3 m'),'5 works on one card')
     const wrap=document.createElement('div')
     wrap.className='cx';wrap.style.cssText='position:fixed;left:-6000px;visibility:hidden;width:'+(innerWidth-32)+'px'
     document.body.append(wrap);wrap.innerHTML=source
     check([...wrap.querySelectorAll('.sp-card,.sp-line,.sp-hero,.sp-head,.sp-work')].every(e=>e.scrollWidth<=e.clientWidth+2),'split preview overflow '+innerWidth)
     wrap.remove()
     results.splitA4=Math.ceil(pages[0].getBoundingClientRect().height)
     if(innerWidth===1280){
      const withDetails=splitSample('testpic1',5,true)
      Object.assign(withDetails.variants[0].systems[0].items[0].card.specs,{seer:'6,34',scop:'4,20',dim_in:'999 × 290 × 230',dim_out:'777 × 480 × 310',noise_out:'51'})
      const detailed=splitCheck(withDetails)
      check(detailed.pages.length===1&&detailed.body.includes('SEER')&&detailed.body.includes('SCOP')&&detailed.body.includes('777 × 480 × 310')&&detailed.body.includes('999 × 290 × 230'),'complete split parameters')
      const noMount=splitSample('',0),system=noMount.variants[0].systems[0]
      system.rate=7
      system.items[0].qty=2
      system.items[0].card.opis=''
      const bare=splitCheck(noMount)
      check(bare.pages.length===1&&!doc.querySelector('.sp-work,.sp-description,.sp-hero img')&&bare.body.includes('Bez montażu')&&bare.body.includes('2 szt.')&&!doc.querySelector('.qc-guarantee').textContent.includes('Montaż 4Climat'),'supply only')
      const basic=splitCheck(splitSample('testpic0',0))
      check(basic.pages.length===1&&doc.querySelector('.sp-work h3').textContent==='Montaż','standard only')
      const extended=splitSample('testpic1',28,true)
      const long=extended.variants[0].systems[0].items
      long[0].card.opis+=' <img id=unsafe> '+('Dłuższy opis techniczny urządzenia. '.repeat(58))+' Koniec opisu.'
      long[2].name='Bruzda <img id=unsafe> wraz z ułożeniem przewodów i wykonaniem izolacji w pomieszczeniu na piętrze'
      const continued=splitCheck(extended)
      check(continued.pages.length>1&&continued.body.includes('Koniec opisu.')&&doc.querySelectorAll('.sp-line').length===29,'long card continuation')
      const more=splitSample('testpic0',3,true)
      more.variants[0].systems.push(...splitSample('testpic1',1,true).variants[0].systems)
      more.variants.push(...splitSample('testpic1',5,true).variants)
      check(splitCheck(more).pages.length===3,'more systems and variants')
      const pdf=await automaticOfferPdf({title:'4C / SPLIT / WZÓR',quote:combo},esc,[],()=>true,n=>{throw Error('Missing pictures '+n)})
      const bytes=await pdf.text()
      check(pdf.size>150000&&bytes.includes('/Count 5 /Kids')&&bytes.split('/Subtype /Link').length>10,'split A4 PDF')
      results.splitFile=pdf.size
     }
    }

    results.systems=[]
    const cases=innerWidth===1280?[[2,{}],[2,{details:true,noPhoto:true}],[3,{}],[4,{mixed:true,details:true}],[5,{}],[5,{works:16,long:true,details:true}],[2,{size:910,noMount:true}],[2,{size:545,details:true}],[2,{size:420,details:true,works:2,long:true}],[2,{empty:true,noMount:true}],[3,{long:true,noPhoto:true,noMount:true}]]:[[2,{}]]
    for(const [n,opts] of cases){
     const sample=fixture(n,opts),copy=JSON.stringify(sample),sum=Quote.total(sample.variants[0],8)
     const src=quotePages(sample,'TEST-MULTI',esc)
     doc.body.innerHTML=src
     const pages=[...doc.querySelectorAll('section:has(>.mu-page)')],units=[...doc.querySelectorAll('.ms-device')]
     const geometry=pages.map(p=>[p.querySelectorAll('.ms-device').length,p.querySelectorAll('.qp-row').length,Math.ceil(p.getBoundingClientRect().height),p.querySelector('.ms-dense')?1:0])
     results.systems.push(geometry)
     const verify=(condition,reason)=>{if(!condition)results.failures.push('Multi '+n+'+1 '+reason+' '+JSON.stringify(geometry))}
     if(n===2&&(!opts.size||opts.size===545))verify(pages.length===1,'must fit on one page')
     if(n===4||n===5&&!opts.works)verify(pages.length===2,'two balanced cards')
     verify(geometry.every(([d,j,h])=>h<=1118&&(d||j)),'A4')
     verify(pages.every(p=>p.scrollWidth<=795&&p.querySelector('.qp-band').textContent.includes(Quote.money(sum.systems[0].gross))),'totals or width')
     verify(units.length===n+1&&JSON.stringify(sample)===copy,'rows or mutation')
     verify(units.every((u,i)=>opts.empty||u.querySelector('.ms-detail')?.textContent===sample.variants[0].systems[0].items[i].multi.desc),'whole descriptions')
     verify(units.every((u,i)=>u.querySelector('.ms-meta').textContent.includes('TEST-0'+i)&&u.querySelector('a').href==='https://example.com/model-'+i),'links and models')
     const col=(s,center=false)=>{const xx=units.map(u=>u.querySelector(s)).filter(Boolean).map(e=>{const b=e.getBoundingClientRect();return b.x+(center?b.width/2:0)});return Math.max(...xx)-Math.min(...xx)<0.1}
     verify(col('.ms-copy')&&col('.ms-heading>b:nth-child(2)')&&col('.ms-specs span:last-child')&&col('.ms-detail')&&col('.ms-visual img',true),'column alignment')
     verify(!opts.long||doc.querySelector('.ms-output')&&doc.body.textContent.includes('4,5 kW')&&doc.body.textContent.includes('Moc akustyczna'),'heating and sound')
     verify(doc.querySelectorAll('.mu-page .qp-row').length===(opts.works||0)+(opts.noMount?0:1),'all extras')
     verify([...doc.querySelectorAll('a[href^="#"]')].every(a=>doc.getElementById(a.hash.slice(1))),'destinations')
     verify([...doc.querySelectorAll('[data-sheet]')].every(t=>+t.textContent===[...doc.querySelectorAll('section')].findIndex(x=>x.id==='card-'+t.dataset.sheet)+1),'sheet numbers')
     if(!Object.keys(opts).length&&n===2){
      const host=document.createElement('div')
      host.className='cx';host.style.cssText='position:fixed;top:0;left:-5000px;width:'+(innerWidth-32)+'px;visibility:hidden'
      document.body.append(host);host.innerHTML=src
      const sec=host.querySelector('section:has(>.mu-page)')
      verify(sec.scrollWidth<=sec.clientWidth+1&&[...sec.querySelectorAll('.ms-device,.ms-heading,.ms-meta,.ms-specs')].every(el=>el.scrollWidth<=el.clientWidth+1),'preview overflow')
      host.remove()
      if(innerWidth===1280){
       const pdf=await automaticOfferPdf({title:'TEST-MULTI',quote:sample},esc,[],()=>true,n=>{throw Error('Missing pictures '+n)})
       const info=await pdf.text()
       results.multiPdf=pdf.size
       verify(pdf.size>150000&&info.includes('/Count 5 /Kids')&&info.split('/Subtype /Link').length>10,'generated PDF')
      }
     }
    }
    // Powtarzające się urządzenia, własne ceny i kolejność w zestawieniu.
    const repeated=(n,opts={})=>{
     const sample=fixture(n,opts),items=sample.variants[0].systems[0].items
     for(let i=1;i<=n;i++){
      const room=items[i].multi.room
      const next=structuredClone(items[1])
      next.multi.room=room
      next.name='Model TEST-01 · '+room
      next.discount=2*i
      next.price=3150+50*i
      items[i]=next
     }
     return sample
    }
    const grouped=sample=>{
     const before=JSON.stringify(sample),source=quotePages(sample,'TEST-GROUP',esc)
     doc.body.innerHTML=source
     const sections=[...doc.querySelectorAll('section:has(>.mu-page)')]
     check(sections.length&&sections.every(el=>el.getBoundingClientRect().height<=1119&&el.scrollWidth<=795&&el.querySelector('.ms-device,.qp-row')),'grouped A4')
     check(JSON.stringify(sample)===before,'immutable grouping')
     check([...doc.querySelectorAll('a[href^="#"]')].every(a=>doc.getElementById(a.hash.slice(1))),'grouped navigation')
     check([...doc.querySelectorAll('[data-sheet]')].every(t=>+t.textContent===[...doc.querySelectorAll('section')].findIndex(x=>x.id==='card-'+t.dataset.sheet)+1),'grouped contents')
     return {source,sections,devices:[...doc.querySelectorAll('.ms-device')],rows:[...doc.querySelectorAll('.ms-rooms tbody tr')],tables:[...doc.querySelectorAll('.ms-rooms')]}
    }
    results.grouping=[]
    for(const n of (innerWidth===1280?[2,3,4,5]:[3])){
     const sample=repeated(n,{details:n===5}),system=sample.variants[0].systems[0],items=system.items
     const {source,sections,devices,rows,tables}=grouped(sample)
     results.grouping.push([n,sections.length,devices.length,rows.length,Math.ceil(sections[0].getBoundingClientRect().height)])
     check(sections.length===1&&devices.length===2&&tables.length===1&&rows.length===n,'one card / '+n)
     check(devices[1].querySelector('.ms-room').textContent.includes(n+' szt.')&&devices[1].querySelectorAll('img').length===1&&devices[1].querySelectorAll('.ms-detail').length===1,'one picture and description')
     check(doc.querySelectorAll('.qp-list .qp-row').length===n+2&&doc.querySelectorAll('.mu-page .qp-row').length===1,'summary and mount')
     check(sections[0].querySelector('.qp-band').textContent.includes(Quote.money(Quote.total(sample.variants[0],8).gross)),'same totals')
     const billed=Quote.rows(system)
     rows.forEach((tr,i)=>{
      const idx=i+1,cells=[...tr.cells].map(el=>el.textContent)
      check(+cells[0]===idx+1&&cells[1]===items[idx].multi.room&&cells[2]==='TEST-01'&&cells[3]==='3,5 kW','room values')
      check(doc.querySelectorAll('.qp-list .qp-row')[idx].textContent.includes(cells[1]),'room in summary')
      check(sample.details?cells[4]===Quote.money(billed[idx].amount):cells.length===4&&!tr.textContent.includes('zł'),'private or discounted net price')
     })
     if(n===3){
      const host=document.createElement('div')
      host.className='cx';host.style.cssText='position:fixed;top:0;left:-6000px;width:'+(innerWidth-32)+'px;visibility:hidden'
      document.body.append(host);host.innerHTML=source
      const sec=host.querySelector('section:has(>.mu-page)')
      check([sec,...sec.querySelectorAll('.ms-device,.ms-rooms,tbody,tbody tr,td')].every(el=>el.scrollWidth<=el.clientWidth+2),'grouped preview overflow '+innerWidth)
      host.remove()
      if(innerWidth===1280){
       const pdf=await automaticOfferPdf({title:'TEST-GROUP',quote:sample},esc,[],()=>true,n=>{throw Error('Missing pictures '+n)})
       const info=await pdf.text()
       results.groupPdf=pdf.size
       check(pdf.size>150000&&info.includes('/Count 5 /Kids')&&info.split('/Subtype /Link').length>10,'grouped PDF')
      }
     }
    }
    if(innerWidth===1280){
     for(const change of [{color:'czarny'},{moc_kw:0},{panel:'Inna obudowa'},{marka:'Inna marka'},{kod:''},{seria:'Inna seria'},{typ:'kaseta'}]){
      const sample=repeated(3),items=sample.variants[0].systems[0].items
      Object.assign(items[2].multi,change)
      const {devices,tables,rows}=grouped(sample)
      check(devices.length===3&&tables.length===1&&rows.map(t=>t.cells[0].textContent).join()==='2,4','split variations '+JSON.stringify(change))
     }
     const sample=repeated(5,{details:true,works:12}),items=sample.variants[0].systems[0].items
     items[1].multi.pic='';items[1].multi.desc=''
     items[2].multi.room='Biblioteka <img id=unsafe>'
     items[3].multi.room=''
     Object.assign(items[4].multi,{color:' BIAŁY ',moc_kw:'3,50',kod:' test-01 '})
     items[5].multi.room=items[1].multi.room
     const {sections,rows,devices}=grouped(sample)
     check(rows.length===5&&rows[1].textContent.includes('<img')&&!doc.querySelector('#unsafe')&&rows[2].textContent.includes('Pomieszczenie 3'),'escape and fallback')
     check(devices[1].querySelector('img')&&devices[1].querySelector('.ms-detail'),'fallback data')
     check(sections.length>1&&doc.querySelectorAll('.mu-page .qp-row').length===13,'all extras once')
     const compound=repeated(2),pair=compound.variants[0]
     pair.systems.push(structuredClone(pair.systems[0]))
     compound.variants.push({...structuredClone(pair),name:'Wariant 2'})
     const packed=grouped(compound)
     check(packed.tables.length===4&&packed.rows.map(tr=>tr.cells[0].textContent).join()==='2,3,6,7,2,3,6,7','separate systems and variants')
    }
    const families=['Daikin','Gree','Haier','LG','Mitsubishi','Panasonic','Samsung','Toshiba','Viessmann']
    results.families=[]
    const seriesFixture=(brand,details)=>{
     const sample=repeated(3,{details}),items=sample.variants[0].systems[0].items
     items.forEach((item,i)=>{
      item.brand=brand;item.multi.marka=brand
      if(i){
       const kw=['','2','2.5','3.5'][i],kod='MOD-'+i
       Object.assign(item.multi,{id:kod,kod,seria:'Seria testowa',moc_kw:kw,typ:i===1?'scienny':'nascienny',color:i===1?' BIAŁY ':'biały',desc:kod+' ma moc '+kw.replace('.',',')+' kW.\nWspólny opis serii z Wi-Fi.\nFunkcja modelu '+kod+'.'})
       item.name=kod+' · '+item.multi.room
       item.url='https://example.com/series'
      }
     })
     return sample
    }
    for(const brand of (innerWidth===1280?families:families.slice(0,1))){
     const details=brand!=='Daikin'
     const example=seriesFixture(brand,details)
     const system=example.variants[0].systems[0],expected=Quote.rows(system)
     const {source,sections,devices,rows,tables}=grouped(example)
     const copy=devices[1].querySelector('.ms-copy')
     check(sections.length===1&&tables.length===1&&devices.length===2&&rows.length===3&&devices[1].querySelectorAll('img').length===1,'one mixed block '+brand)
     check(copy.textContent.includes('Wspólny opis serii z Wi-Fi.')&&!copy.textContent.includes('MOD-')&&!copy.textContent.includes('kW'),'no misleading common SKU or rating')
     check(devices[1].querySelectorAll('a').length===1&&doc.querySelectorAll('.qp-list .qp-row').length===5,'common link and five original lines')
     rows.forEach((row,i)=>{
      const c=[...row.cells].map(e=>e.textContent)
      check(+c[0]===i+2&&c[1]===system.items[i+1].multi.room&&c[2]==='MOD-'+(i+1)&&c[3]===['2,0 kW','2,5 kW','3,5 kW'][i],'correct room and kW')
      check(details?c[4]===Quote.money(expected[i+1].amount):c.length===4,'series price')
     })
     results.families.push([brand,rows.length,sections.length,Math.ceil(sections[0].getBoundingClientRect().height)])
     if(brand==='Daikin'){
      const host=document.createElement('div')
      host.className='cx';host.style.cssText='position:fixed;top:0;left:-6000px;width:'+(innerWidth-32)+'px;visibility:hidden'
      document.body.append(host);host.innerHTML=source
      const sec=host.querySelector('section:has(>.mu-page)')
      check([sec,...sec.querySelectorAll('.ms-device,.ms-rooms,tbody,tbody tr,td')].every(el=>el.scrollWidth<=el.clientWidth+2),'mixed preview overflow '+innerWidth)
      host.remove()
      if(innerWidth===1280){
       const pdf=await automaticOfferPdf({title:'TEST-SERIES',quote:example},esc,[],()=>true,n=>{throw Error('Missing pictures '+n)})
       results.seriesPdf=pdf.size
       const info=await pdf.text()
       check(pdf.size>150000&&info.includes('/Count 5 /Kids')&&info.split('/Subtype /Link').length>10,'series generated PDF')
       check(info.includes('/DCTDecode'),'working native JPEG')
       const original=HTMLCanvasElement.prototype.toBlob, zip=window.CompressionStream,oldOpen=window.open,oldUrl=URL.createObjectURL
       const dialog=document.createElement('dialog')
       const verify=async f=>{
        const text=await f.text()
        check(f.type==='application/pdf'&&f.size<15*1024*1024&&text.startsWith('%PDF-')&&text.endsWith('%%EOF'),'PDF signature/size')
        check(text.includes('/Count 5 /Kids')&&text.split('/Filter /FlateDecode').length===6&&!text.includes('/DCTDecode')&&text.split('/Subtype /Link').length>10,'fallback images and links')
       }
       try{
        const blank=document.createElement('canvas'),probe=document.createElement('canvas')
        probe.width=96;probe.height=136
        blank.getContext('2d').fillStyle='#fff'
        blank.getContext('2d').fillRect(0,0,blank.width,blank.height)
        check(!offerPageVisible(blank,probe.getContext('2d')),'blank page accepted')
        const raw=[]
        for(let i=0;i<256;i++)raw.push(i)
        for(let i=3;i<275;i++){
         raw.push(0,1,2)
         for(let j=0;j<i;j++)raw.push(j%3)
         raw.push(251,252,253)
        }
        const back=new Uint8Array(await new Response(new Blob([offerRgbDeflate(new Uint8Array(raw))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
        check(back.length===raw.length&&back.every((n,i)=>n===raw[i]),'fallback round trip')
        HTMLCanvasElement.prototype.toBlob=function(cb){cb(null)}
        const fixtureCopy=structuredClone(example)
        fixtureCopy.client.email='test@example.com'
        fixtureCopy.author='Tester CRM'
        document.body.append(dialog)
        const docsMail=await paperFixture()
        composeQuote(dialog,{title:'TEST-AUTO',quote:fixtureCopy},esc,[],undefined,[],'','',[],'desktop',docsMail.svc)
        const status=dialog.querySelector('[data-pdf]')
        for(let n=0;n<750&&status.textContent.startsWith('Przygotowuję');n++)await new Promise(r=>setTimeout(r,20))
        const btn=dialog.querySelector('[data-files] [data-openpdf]')
        check(btn&&status.textContent.includes('Oferta dołączona')&&dialog.querySelectorAll('.mail-file').length===1,'mail attachment '+status.textContent)
        let attached
        window.open=()=>null
        URL.createObjectURL=f=>{attached=f;return 'blob:test-only'}
        btn.click()
        await verify(attached)
        results.attachedPdf=attached.size
        const url=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(attached)})
        const base64=url.split(',')[1]
        const draft=mailFile('test@example.com','Test',{html:'<p>Test</p>',images:[]},[{name:attached.name,data:base64}])
        check(draft.startsWith('X-Unsent: 1')&&draft.includes('Content-Type: application/pdf')&&draft.replace(/\r\n/g,'').includes(base64),'PDF in eml')
        const materials=dialog.querySelector('[data-mail-materials]')
        const noGuide=()=>!materials.querySelector('[data-mat^="10"],[value="guide"]')&&!/poradni/i.test(materials.parentElement.textContent)
        check(noGuide(),'suggested guide')
        materials.querySelector('.mat-toggle').click()
        check(noGuide()&&materials.querySelectorAll('.mat-item').length===6,'all documents')
        const addDoc=dialog.querySelector('[data-purpose=attach][data-mat="8"]')
        check(!!addDoc&&!addDoc.disabled,'optional PDF not ready')
        addDoc.click()
        for(let i=0;i<80&&dialog.querySelectorAll('.mail-file').length<2;i++)await new Promise(r=>setTimeout(r,15))
        check(dialog.querySelectorAll('.mail-file').length===2&&dialog.querySelector('[data-purpose=attach][data-mat="8"]').disabled,'PDF not added')
        const second=dialog.querySelector('[data-openpdf="1"]')
        second.click()
        const sample=attached
        check(sample.name.startsWith('Katalog-')&&await sample.text()===docsMail.body,'attachment bytes')
        const packet=[{name:'Oferta.pdf',data:base64},{name:sample.name,data:btoa(docsMail.body)}]
        const mail={html:'<p>Test</p>',images:[]}
        const eml=mailFile('test@example.com','Test',mail,packet)
        check(eml.includes(sample.name)&&mailDesktop(mail,packet).files.some(f=>f.name===sample.name),'EML/Outlook appendix')
        dialog.querySelector('[data-remove="1"]').click()
        check(!dialog.querySelector('[data-purpose=attach][data-mat="8"]').disabled&&dialog.querySelectorAll('.mail-file').length===1,'remove attachment')
        results.mailDocs=true
        dialog.close();dialog.remove()
        window.CompressionStream=undefined
        HTMLCanvasElement.prototype.toBlob=()=>{throw Error('JPEG unavailable')}
        const legacy=await automaticOfferPdf({title:'TEST-LEGACY',quote:example},esc,[],()=>true,n=>{throw Error('Missing pictures '+n)})
        await verify(legacy)
        results.legacyPdf=legacy.size
        const container=document.createElement('div')
        const action={id:'sample-doc',title:'TEST-DOWNLOAD',quote:structuredClone(example)}
        const data=caseStore({clients:[],investments:[],actions:[action],plans:[],contractors:[],events:[],calendarOwner:'test',advisor:'Tester',splits:[]},async()=>{throw Error('unexpected write')})
        caseWorkspace(container,data)
        const button=document.createElement('button')
        Object.assign(button.dataset,{cmd:'offerPdf',key:action.id})
        button.textContent='Pobierz PDF'
        container.append(button)
        document.body.append(container)
        let download='',downloaded
        const click=HTMLAnchorElement.prototype.click,notify=window.alert,ask=window.confirm
        try{
         URL.createObjectURL=f=>{downloaded=f;return 'blob:test-only'}
         HTMLAnchorElement.prototype.click=function(){download=this.download}
         window.alert=msg=>{throw Error(msg)}
         window.confirm=()=>false
         await container.onclick({target:button})
         check(download.endsWith('.pdf')&&download===downloaded?.name&&!button.disabled&&button.textContent==='Pobierz PDF','automatic download')
         await verify(downloaded)
         results.downloadPdf=downloaded.size
        }finally{
         HTMLAnchorElement.prototype.click=click;window.alert=notify;window.confirm=ask;container.remove()
        }
       }finally{
        HTMLCanvasElement.prototype.toBlob=original;window.CompressionStream=zip
        window.open=oldOpen;URL.createObjectURL=oldUrl
        if(dialog.open)dialog.close()
        dialog.remove()
       }
      }
     }
    }
    if(innerWidth===1280){
     const x=seriesFixture('Marka',true),lines=x.variants[0].systems[0].items
     Object.assign(lines[2].multi,{dim:'820 × 210 × 123',noise:'22–42',heat:'3.4',gas:'',room:'Pokój <img id=unsafe>'})
     lines[2].url='https://example.com/different'
     lines[3].multi.soundPower='50'
     const {rows,devices}=grouped(x)
     const body=devices[1].querySelector('.ms-copy').textContent
     check(!body.includes('dB')&&!body.includes('R32')&&!body.includes('mm')&&!body.includes('3,4'),'keep varying facts out of heading')
     check(rows[1].textContent.includes('820 × 210 × 123')&&rows[1].textContent.includes('22–42')&&rows[1].textContent.includes('Grzanie 3,4 kW')&&!doc.querySelector('#unsafe'),'model facts')
     check(rows[2].textContent.includes('Moc akustyczna 50')&&rows[1].querySelector('a').href==='https://example.com/different','specific links and sound')
     for(const change of [{marka:'Druga'},{seria:'Inna'},{color:'czarny'},{typ:'kaseta'},{panel:'Inna maskownica'},{color:''},{typ:''},{seria:''},{moc_kw:''},{kod:''}]){
      const y=seriesFixture('Marka',false)
      Object.assign(y.variants[0].systems[0].items[2].multi,change)
      const h=grouped(y)
      check(h.devices.length===3&&h.rows.map(r=>r.cells[0].textContent).join()==='2,4','boundaries '+JSON.stringify(change))
     }
     const coolant=seriesFixture('Test',false),members=coolant.variants[0].systems[0].items
     members[2].multi.gas=''
     const singleGas=grouped(coolant)
     check(singleGas.devices[0].textContent.includes('R32')&&!singleGas.devices[1].textContent.includes('R32'),'no partial gas repeats')
     members[2].multi.gas='R410A'
     const differing=grouped(coolant)
     check(differing.rows[1].textContent.includes('R410A')&&differing.rows[0].textContent.includes('R32'),'distinct refrigerants preserved')
     const z=seriesFixture('Test',false),zitems=z.variants[0].systems[0].items
     zitems[2].multi.desc='Tylko ten model.'
     check(grouped(z).devices[1].querySelector('.ms-detail').textContent.includes('w tabeli'),'safe fallback')
    }
   }finally{frame.remove();delete quoteAssets.testpic0;delete quoteAssets.testpic1}
  }
 }
 parent.postMessage(JSON.parse(JSON.stringify(results)),'*')
}
const doc=local+'\n;('+tests.toString()+')().catch(e=>parent.postMessage({error:e.message},"*"))</script></body></html>'
const wrap='<!doctype html><meta charset="utf-8"><body><script>const sizes='+JSON.stringify(widths)+', results=[];function next(){const f=document.createElement("iframe");f.width=sizes.shift();f.height=f.width==1366?720:f.width==1024?640:920;f.style.border="0";f.srcdoc='+JSON.stringify(doc).replace(/</g,'\\u003c')+';document.body.replaceChildren(f)} window.onmessage=e=>{if(e.source!==document.querySelector("iframe")?.contentWindow)return;console.log("CRMTEST="+encodeURIComponent(JSON.stringify(e.data))+";END");results.push(e.data);if(sizes.length)next();else document.body.textContent="MEASUREMENTS="+encodeURIComponent(JSON.stringify(results))+";END"};next()</script>'
fs.writeFileSync('measure.html',wrap)
// Wait for real image decoding and canvas encoding, independent of the virtual clock.
const {spawn}=require('node:child_process')
const profile=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'prices-'))
const chrome=spawn('google-chrome',['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--disable-dev-shm-usage','--enable-logging=stderr','--user-data-dir='+profile,'file://'+process.cwd()+'/measure.html'],{stdio:['ignore','ignore','pipe']})
const rows=[]
const timer=setTimeout(()=>{console.error('Timeout at width',widths[rows.length]);chrome.kill();process.exitCode=1},200000)
let pending=''
chrome.stderr.setEncoding('utf8')
chrome.stderr.on('data',data=>{
  const parts=(pending+data).split('\n');pending=parts.pop()
  for(const s of parts){
   const match=s.match(/CRMTEST=([^;]+);END/)
   if(!match){if(s.includes('CONSOLE')&&s.includes('Uncaught'))console.warn(s.slice(0,200));continue}
   const r=JSON.parse(decodeURIComponent(match[1]))
   console.log(JSON.stringify(r));rows.push(r)
   if(rows.length===widths.length){
    clearTimeout(timer);chrome.kill()
    try{
assert.deepEqual(rows.map(r=>r.width),widths)
assert(rows.find(t=>t.width===1280)?.testPdf>150000)
assert(rows.find(t=>t.width===1280)?.multiPdf>150000)
assert(rows.find(t=>t.width===1280)?.groupPdf>150000)
assert(rows.find(t=>t.width===1280)?.seriesPdf>150000)
assert(rows.find(t=>t.width===1280)?.legacyPdf>0&&rows.find(t=>t.width===1280)?.attachedPdf>0)
assert(rows.find(t=>t.width===1280)?.splitFile>150000&&rows.every(r=>r.splitA4>400&&r.splitA4<1120))
assert(rows.find(t=>t.width===1280)?.mailDocs&&rows.every(r=>r.library===7&&r.noGuides))
assert(rows.every(r=>!r.error&&!r.failures.length&&r.views===115&&r.deadlines&&r.phaseVAT&&r.stages&&!r.review.length&&r.controls>150))
    }catch(e){console.error(e);process.exitCode=1}
   }
  }
 })
chrome.on("close",()=>{clearTimeout(timer);if(rows.length!==widths.length){console.error("Incomplete tests",rows.length);process.exitCode=1}})
