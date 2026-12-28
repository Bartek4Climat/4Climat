// Serwis 4Climat. Rejestr jest powiązany z inwestycją, a nie z kopią danych klienta.
const ServiceDesk=(()=>{
 const categories=['Split','Multisplit','Klimatyzacja kanałowa','Pompa ciepła','Rekuperacja','Inne']
 const roles=['Wewnętrzna','Zewnętrzna','Centrala','Moduł','Zestaw','Inne']
 const kinds=['Przegląd','Naprawa','Reklamacja','Diagnostyka','Uruchomienie','Inne']
 const iso=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'})
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const day=(at=Date.now())=>iso.format(new Date(at))
 const local=at=>day(at)+'T'+clock.format(new Date(at))
 const date=s=>s?s.split('-').reverse().join('.'):'—'
 const when=at=>date(day(at))+' · '+clock.format(new Date(at))
 const money=n=>(n/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})
 const norm=v=>String(v??'').toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
 const txt=v=>String(v??'').trim()
 const unitName=u=>[u.role,u.model,u.serial&&'SN '+u.serial,u.room].filter(Boolean).join(' · ')
 const delta=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
 function fromLocal(s){
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s))return null
  for(const z of ['+02:00','+01:00']){
   const at=Date.parse(s+z)
   if(Number.isFinite(at)&&local(at)===s)return new Date(at).toISOString()
  }
  return null
 }
 function shift(d,n){
  if(!d||!Number.isInteger(n)||n<1||n>120||!/^\d{4}-\d\d-\d\d$/.test(d))return null
  const [y,m,k]=d.split('-').map(Number)
  const last=new Date(Date.UTC(y,m-1+n+1,0)).getUTCDate()
  return new Date(Date.UTC(y,m-1+n,Math.min(last,k))).toISOString().slice(0,10)
 }
 function cadence(s,events,today=day()){
  const done=events.filter(e=>e.kind==='Przegląd'&&e.status==='done').sort((a,b)=>Date.parse(b.completed_at)-Date.parse(a.completed_at))[0]
  const booked=events.find(e=>e.kind==='Przegląd'&&e.status==='planned')
  const due=done?done.next_due||shift(day(done.completed_at),s.period_months):s.first_due||shift(s.installed_on,s.period_months)
  const remaining=due?delta(due,today):null
  return {done,booked,due,remaining,phase:!due?'none':remaining<0?'late':remaining<=30?'soon':'later'}
 }
 function warranty(s,today){
  return [s.warranty_until,s.labour_until].some(d=>d&&d>=today&&delta(d,today)<=30)
 }
 function serialKey(u){return u.serial?JSON.stringify([u.model,u.serial].map(x=>txt(x).toLowerCase().replace(/\s+/g,''))):null}
 function duplicate(list,brand,units,id){
  const used=new Set()
  for(const s of list)if(s.id!==id&&!s.archived&&txt(s.brand).toLowerCase()===txt(brand).toLowerCase())for(const u of s.units)used.add(serialKey(u))
  for(const u of units){const key=serialKey(u);if(key&&used.has(key))return u;if(key)used.add(key)}
 }
 function importUnit(t,room,type){
  const p=t.card||t.multi||t.pump||{},spec=p.specs||{}
  const pair=(inside,outside)=>[make('Wewnętrzna',inside,room),make('Zewnętrzna',outside,'')]
  function make(role,model,place){return {role,model:txt(model),serial:'',room:txt(place).slice(0,100)}}
  const code=txt(p.kod||t.code||spec.catalog_number||t.name)
  if(t.multi)return [make(p.out?'Zewnętrzna':'Wewnętrzna',code,p.out?'':p.room||room)]
  if(t.pump){
   const parts=[]
   if(spec.out)parts.push(make('Zewnętrzna',spec.out,''))
   if(spec.in)parts.push(make('Wewnętrzna',spec.in,room))
   if(parts.length)return parts
  }
  if(t.card){
   if(spec.iu_code&&spec.ou_code)return pair(spec.iu_code,spec.ou_code)
   const tokens=code.split(/\s+\+\s+/)
   if(tokens.length===2&&tokens.every(Boolean))return pair(...tokens)
   const gree=code.match(/^([^/]+)\/([^/]+\/O)$/i)
   if(gree&&/^gree$/i.test(t.brand||p.marka||''))return pair(gree[1],gree[2])
  }
  return [make(type==='Rekuperacja'?'Centrala':t.component?'Moduł':'Zestaw',code,room)]
 }
 function offers(db,scope){
  const found=[],used=new Set((db.svcSystems||[]).map(s=>s.source_key))
  const jobs=new Map(db.investments.map(x=>[x.id,x]))
  const installed=new Map((db.plans||[]).map(p=>[p.id,p]))
  for(const a of db.actions){
   const x=jobs.get(a.investment_id),v=a.quote?.variants?.[a.accepted_variant]
   if(!x||scope&&!scope.has(x.id)||x.client_id!==a.client_id||a.accepted_variant==null||!Array.isArray(v?.systems))continue
   const plan=installed.get(x.id),confirmed=plan?.finished&&plan.offer_id===a.id&&plan.variant===a.accepted_variant
   v.systems.forEach((s,i)=>{
    const source_key=[a.id,a.accepted_variant,i].join(':')
    if(used.has(source_key))return
    const items=(s.items||[]).filter(t=>t.device||t.component)
    if(!items.length)return
    const units=[],category=categories.includes(s.type)?s.type:'Inne'
    let overflow=false
    for(const t of items){
     const rows=importUnit(t,s.label,category),qty=Number(t.qty??1)
     if(!Number.isInteger(qty)||qty<1||qty*rows.length+units.length>60){overflow=true;break}
     for(let j=0;j<qty;j++)for(const r of rows)units.push({...r})
    }
    const p=items.find(t=>t.device)||items[0],primary=p.card||p.multi||p.pump||{}
    found.push({investment_id:x.id,source_key,category,brand:txt(p.brand||primary.marka),units,overflow,
     label:[s.label,primary.seria].filter(Boolean).join(' · ').slice(0,150)||category+' '+(i+1),
     offer:a.title||v.name||'Oferta',finished:!!confirmed,
     installed_on:confirmed&&plan.scheduled_at&&day(plan.scheduled_at)<=day()?day(plan.scheduled_at):null})
   })
  }
  return found.sort((a,b)=>Number(b.finished)-Number(a.finished))
 }
 function agenda(db){
  const systems=new Map((db.svcSystems||[]).map(s=>[s.id,s]))
  const projects=new Map(db.investments.map(x=>[x.id,x]))
  return (db.svcVisits||[]).flatMap(v=>{
   const s=systems.get(v.system_id),x=projects.get(s?.investment_id)
   if(!s||!x||v.status==='cancelled')return []
   const firm=db.contractors?.find(c=>c.id===v.contractor_id)?.name||''
   return [{serviceSystem:s.id,id:v.id,client_id:x.client_id,investment_id:x.id,kind:'Serwis',firm,
    due_at:v.completed_at||v.scheduled_at,done:v.status==='done',title:[v.kind,s.brand,s.label,v.technician||firm].filter(Boolean).join(' · ')}]
  })
 }
 function rows(db,today=day(),scope){
  const projects=new Map(db.investments.map(x=>[x.id,x])),clients=new Map(db.clients.map(c=>[c.id,c]))
  const visits=new Map()
  for(const v of db.svcVisits||[]){if(!visits.has(v.system_id))visits.set(v.system_id,[]);visits.get(v.system_id).push(v)}
  return (db.svcSystems||[]).flatMap(s=>{
   const x=projects.get(s.investment_id),c=clients.get(x?.client_id)
   if(!x||!c||scope&&!scope.has(x.id))return []
   const list=visits.get(s.id)||[],cycle=cadence(s,list,today)
   const index=norm([s.label,s.category,s.brand,x.title,x.address,c.name,c.phone,c.email,...s.units.map(unitName)].join(' '))
   return [{s,x,c,index,list,cycle,expires:warranty(s,today)}]
  })
 }
 function counts(db,data=rows(db).filter(r=>!r.s.archived)){
  return {all:data.length,units:data.reduce((a,r)=>a+r.s.units.length,0),late:data.filter(r=>r.cycle.phase==='late').length,
   soon:data.filter(r=>r.cycle.phase==='soon').length,expires:data.filter(r=>r.expires).length}
 }
 async function connect(db,request,pages){
  db.reviewDesk=(p_action='list',p_system=null,p_data={})=>request('/rest/v1/rpc/crm_review_desk','POST',{p_action,p_system,p_data})
  let epoch=0
  db.loadService=async()=>{
   const ver=++epoch
   try{
    const [systems,visits]=await Promise.all(['crm_service_systems','crm_service_visits'].map(t=>pages(t+'?select=*&order=id')))
    if(ver!==epoch)return
    db.svcSystems=systems;db.svcVisits=visits;db.svcError=false
   }catch{if(ver===epoch)db.svcError=true}
  }
  db.verifyProtocol=async({v,snap})=>{
   const read=(table,id,fields)=>request('/rest/v1/'+table+'?select='+fields+'&id=eq.'+encodeURIComponent(id))
   const [[visit],[job]]=await Promise.all([read('crm_service_visits',v.id,'id,system_id,revision,status'),read('investments',snap.job_id,'id,address,client_id')])
   if(!visit||visit.id!==v.id||visit.status!=='done'||visit.system_id!==v.system_id||visit.revision!==v.revision||!job||job.id!==snap.job_id)throw Error('stale')
   if(job.client_id!==snap.client_id||job.address!==snap.address)return null
   const [card]=await read('crm_clients',job.client_id,'id,name,email')
   return card
  }
  db.writeService=async(kind,prev,changes)=>{
   const system=kind==='system',name=system?'crm_service_systems':'crm_service_visits'
   const id=prev?.id||crypto.randomUUID(),revision=prev?prev.revision+1:0
   const path='/rest/v1/'+name+ (prev?'?id=eq.'+encodeURIComponent(id)+'&revision=eq.'+prev.revision:'')
   const saved=await request(path,prev?'PATCH_STRICT':'POST',{...changes,id,revision})
   const result=saved?.[0]
   if(saved?.length!==1||!result||result.id!==id||result.revision!==revision)throw Error('service_stale')
   epoch++
   const list=system?db.svcSystems:db.svcVisits
   const pos=list.findIndex(t=>t.id===id)
   if(pos<0)list.push(result);else list[pos]=result
   return result
  }
  await db.loadService()
 }


 function protocolLink(v,button){
  return v.status==='done'&&v.protocol?.snapshot?button('Protokół PDF','protocol',v.id,'cx-main'):''
 }
 function mount({root,db,esc:e,button}){
  style()
  const target=root.crmTrail?.saved||db.svcTarget||{}
  let intent=target.intent||'',slot=target.slot||''
  db.svcTarget=null
  let system=target.system||'',scope=target.job||'',group=target.group||'all',query=target.query||'',filter=target.filter||'',limit=target.limit||35,busy=false,dirty=false,loading=false
  const projects=new Map(db.investments.map(x=>[x.id,x])),clients=new Map(db.clients.map(x=>[x.id,x]))
  const jobName=x=>[clients.get(x?.client_id)?.name,x?.title,x?.address].filter(Boolean).join(' · ')
  const jobs=db.investments.filter(x=>{const c=clients.get(x.client_id);return c&&!c.archived_at&&!c.merged_into}).sort((a,b)=>jobName(a).localeCompare(jobName(b),'pl'))
  root.innerHTML='<div class="cx ops sv"><div class="sv-page"></div><dialog class="sv-modal"></dialog></div>'
  const host=root.querySelector('.sv'),view=host.querySelector('.sv-page'),dlg=host.querySelector('dialog'),q=s=>view.querySelector(s)
  const btn=(act,text,cls='')=>'<button type="button" class="'+cls+'" data-sv="'+e(act)+'">'+e(text)+'</button>'
  const badge=(text,cls='')=>'<span class="sv-tag '+cls+'">'+e(text)+'</span>'
  const val=(name,v)=>'<div><small>'+e(name)+'</small><b>'+e(v||'—')+'</b></div>'
  const empty=(text,extra='')=>'<div class="sv-empty"><p>'+e(text)+'</p>'+extra+'</div>'
  function options(list,v){
   return list.map(x=>Array.isArray(x)?x:[x,x]).map(([a,b])=>'<option value="'+e(a)+'" '+(a===v?'selected':'')+'>'+e(b)+'</option>').join('')
  }
  const dueInfo=r=>{
   const {due,phase,booked}=r.cycle
   const label=phase==='late'?'Po terminie':phase==='soon'?'Do 30 dni':phase==='later'?'Kolejny przegląd':'Brak terminu'
   return '<div class="sv-due">'+(r.s.archived?badge('Archiwum'):badge(label+(due?' · '+date(due):''),phase))+(booked?'<small>Umówiono na '+e(when(booked.scheduled_at))+'</small>':'')+'</div>'
  }
  function contact(r){
   const tel=txt(r.c.phone).replace(/[ ().-]/g,'')
   return '<div><strong>'+e(r.c.name)+'</strong><small>'+e([r.x.title,r.x.address].filter(Boolean).join(' · '))+'</small>'+
    (/^\+?\d{6,15}$/.test(tel)?'<a href="tel:'+tel+'">'+e(r.c.phone)+'</a>':'')+'</div>'
  }
  function unitSummary(s){return s.units.map(u=>u.model+(u.room?' ('+u.room+')':'')+(u.serial?' · SN '+u.serial:'')).join(' / ')}
  const systemName=s=>[s.brand,s.label].filter(Boolean).join(' · ')
  root.crmTrail?.part(()=>{
   const row=system&&db.svcSystems?.find(s=>s.id===system)
   const parent={job:scope,group,query,filter,limit}
   return {...parent,system,caption:row?systemName(row):'',parent}
  })
  function record(r){
   const {s}=r
   return '<article class="sv-record"><div><small>'+e(s.category)+' · '+s.units.length+' jedn.</small><h3>'+e(systemName(s))+'</h3><div class="sv-codes">'+e(unitSummary(s))+'</div>'+
    (r.expires&&!s.archived?badge('Koniec gwarancji do 30 dni','soon'):'')+'</div>'+contact(r)+dueInfo(r)+
    '<div class="sv-actions">'+btn('open:'+s.id,'Karta systemu','sv-accent')+(!s.archived?btn('visit:'+s.id,'+ Wizyta'):'')+'</div></article>'
  }
  function visitCard(r,v,detail=false){
   const own=db.contractors?.find(c=>c.id===v.contractor_id)
   const past=v.status==='planned'&&Date.parse(v.scheduled_at)<Date.now()
   const name=v.status==='done'?'Wykonano':v.status==='cancelled'?'Odwołano':past?'Termin minął':'Zaplanowano'
   const cap=[v.unit_label||'Cały system',own?.name,v.technician].filter(Boolean).join(' · ')
   return '<article class="sv-event"><div class="sv-flex"><h3>'+e(v.kind)+' · '+e(when(v.completed_at||v.scheduled_at))+'</h3>'+badge(name,v.status==='done'?'ok':past?'late':'')+'</div>'+
    (detail?'':'<p><b>'+e(systemName(r.s))+'</b> · '+e(jobName(r.x))+'</p>')+
    '<small>'+e(cap)+'</small><p>'+e(v.description)+'</p>'+(v.outcome?'<p><b>'+(v.status==='cancelled'?'Powód odwołania':'Wykonane prace')+'</b><br>'+e(v.outcome)+'</p>':'')+
    (v.amount_cents!=null?'<small>Kwota brutto · '+e(money(v.amount_cents))+'</small>':'')+
    (v.next_due?'<small>Następny przegląd · '+e(date(v.next_due))+'</small>':'')+
    '<div class="sv-actions">'+protocolLink(v,button)+(!detail?btn('open:'+r.s.id,'Karta systemu'):'')+(r.s.archived?'':v.status==='planned'?btn('finish:'+v.id,'Zakończ wizytę','cx-main')+btn('editVisit:'+v.id,'Edytuj / przełóż')+btn('cancelVisit:'+v.id,'Odwołaj'):v.status==='done'?btn('editVisit:'+v.id,'Edytuj wpis'):'')+'</div></article>'
  }
  function importCard(item,i){
   return '<article class="sv-event"><div class="sv-flex"><h3>'+e(systemName(item))+'</h3>'+badge(item.finished?'Zakończony montaż':'Zaakceptowana oferta',item.finished?'ok':'')+'</div><p>'+e(jobName(projects.get(item.investment_id)))+'</p><small>'+e(item.offer)+' · '+e(item.category)+'</small><p>'+e(unitSummary(item))+'</p>'+
    (item.overflow?'<p>Sprawdź ilości i podziel instalację ręcznie na karty.</p>':btn('copy:'+i,'Sprawdź i dodaj','cx-main'))+'</article>'
  }
  let candidates=[]
  function list(){
   const filterJobs=scope?new Set([scope]):null
   const data=rows(db,day(),filterJobs),active=data.filter(r=>!r.s.archived),total=counts(db,active)
   candidates=offers(db,filterJobs)
   const tabs=[['all','Urządzenia'],['reviews','Przeglądy'],['visits','Wizyty'],['import','Z ofert ('+candidates.length+')'],['archive','Archiwum']]
   const metrics=[['all','Aktywne systemy',total.all,total.units+' jedn. w bazie'],['late','Przegląd po terminie',total.late,'Wymagają uwagi'],['soon','Przegląd do 30 dni',total.soon,'Od dzisiaj'],['expires','Koniec gwarancji',total.expires,'Sprzęt lub montaż do 30 dni']]
   const label=['late','soon','none','booked'].includes(group)?'reviews':group==='expires'?'all':group
   const add=scope&&!jobs.some(j=>j.id===scope)?'':jobs.length?btn('new','+ Dodaj system','cx-main'):button('Przejdź do inwestycji','page','Inwestycje','cx-main')
   const filterValues=group==='visits'?[['','Wszystkie wizyty'],['planned','Zaplanowane'],['done','Wykonane'],['cancelled','Odwołane']]:[['','Wszystkie rodzaje'],...categories]
   view.innerHTML='<div class="sv-flex sv-heading"><div><h1>Serwis</h1><p>Urządzenia, przeglądy i historia wizyt</p></div><div class="sv-actions">'+button('Przypomnienia e-mail','reminders',scope?'job:'+scope:'')+btn('refresh','Odśwież')+add+'</div></div>'+
    '<div class="sv-summary">'+metrics.map(([k,t,n,desc])=>'<button data-sv="group:'+k+'" aria-pressed="'+(k===group)+'" class="'+k+'"><span>'+e(t)+'</span><b>'+n+'</b><small>'+e(desc)+'</small></button>').join('')+'</div>'+
    '<div class="sv-tabs">'+tabs.map(([k,t])=>'<button data-sv="group:'+k+'" aria-pressed="'+(label===k)+'">'+e(t)+'</button>').join('')+'</div>'+
    (scope&&projects.has(scope)?'<div class="sv-flex sv-scope"><b>'+e(jobName(projects.get(scope)))+'</b>'+button('Karta klienta','client',projects.get(scope).client_id)+btn('clearScope','Wszystkie inwestycje')+'</div>':'')+
    '<div class="sv-tools"><input type="search" aria-label="Szukaj w serwisie" placeholder="Klient, adres, telefon, model lub numer seryjny…" value="'+e(query)+'"><select aria-label="Filtr listy">'+options(filterValues,filter)+'</select>'+btn('clear','Wyczyść')+'</div>'+
    (label==='reviews'?'<div class="sv-actions sv-review">'+[['reviews','Wszystkie'],['late','Zaległe'],['soon','Do 30 dni'],['booked','Umówione'],['none','Bez terminu']].map(([k,t])=>btn('group:'+k,t,group===k?'sv-accent':'')).join('')+'</div>':'')+
    (group==='expires'?'<p>Systemy, dla których w ciągu 30 dni kończy się gwarancja na sprzęt lub montaż.</p>':'')+
    '<div class="sv-results" aria-live="polite"></div>'
   function show(){
    const tokens=query.split(/\s+/).map(norm).filter(Boolean)
    const matches=s=>tokens.every(t=>s.includes(t))
    let selected=data.filter(r=>(!scope||r.x.id===scope)&&(group==='visits'||r.s.archived===(group==='archive')))
    let result=[],fallback='Brak wyników. Zmień filtry lub wyszukiwane hasło.',extra=''
    if(group==='import'){
     result=candidates.map((s,i)=>({s,i})).filter(({s})=>(!scope||scope===s.investment_id)&&(!filter||s.category===filter)&&matches(norm([s.offer,systemName(s),jobName(projects.get(s.investment_id)),unitSummary(s)].join(' ')))).map(({s,i})=>()=>importCard(s,i))
     if(!candidates.length)fallback='Brak kolejnych systemów z zaakceptowanych ofert. Możesz zarejestrować urządzenie ręcznie.'
    }else if(group==='visits'){
     const list=selected.flatMap(r=>r.list.map(v=>({r,v}))).filter(({v,r})=>(!filter||v.status===filter)&&matches(r.index+norm([v.description,v.outcome,v.technician,v.kind,db.contractors?.find(c=>c.id===v.contractor_id)?.name].join(' '))))
     const stamp=v=>Date.parse(v.completed_at||v.scheduled_at)
     list.sort(({v:a},{v:b})=>(a.status==='planned'?0:1)-(b.status==='planned'?0:1)||(a.status==='planned'?1:-1)*(stamp(a)-stamp(b)))
     result=list.map(({r,v})=>()=>visitCard(r,v))
     if(!query&&!filter)fallback='Nie ma jeszcze wizyt w tym zakresie. Otwórz kartę systemu, aby umówić serwis lub wpisać wykonane prace.'
    }else{
     selected=selected.filter(r=>(!filter||r.s.category===filter)&&matches(r.index)&&
      (group==='expires'?r.expires:group==='booked'?r.cycle.booked:['late','soon','none'].includes(group)?r.cycle.phase===group:true))
     selected.sort((a,b)=>(a.cycle.due||'9999').localeCompare(b.cycle.due||'9999')||a.c.name.localeCompare(b.c.name,'pl'))
     result=selected.map(r=>()=>record(r))
     if(!query&&!filter&&group==='all'&&!selected.length){
      fallback=jobs.length?'Zarejestruj pierwszy system w tej lokalizacji lub wybierz go z zaakceptowanej oferty.':'Utwórz inwestycję z adresem montażu, aby zarejestrować system.'
      extra='<div class="sv-actions">'+add+(candidates.length?btn('group:import','Wybierz z oferty'):'')+'</div>'
     }else if(!query&&!filter)fallback=group==='archive'?'Archiwum jest puste.':'Brak systemów w tym zakresie.'
    }
    q('.sv-results').innerHTML=result.length?'<small class="sv-count">Wyniki · '+Math.min(limit,result.length)+' / '+result.length+'</small>'+result.slice(0,limit).map(f=>f()).join('')+(result.length>limit?btn('more','Pokaż więcej'):''):empty(fallback,extra)
   }
   q('input').oninput=ev=>{query=ev.target.value;limit=35;show()}
   q('select').onchange=ev=>{filter=ev.target.value;limit=35;show()}
   show()
  }


  function detail(r){
   const {s,c,x,cycle,list}=r,today=day()
   const covered=v=>v?date(v)+(v<today?' · po terminie':v===today?' · do dziś':delta(v,today)<=30?' · do 30 dni':''):'Nie podano'
   const visits=[...list].sort((a,b)=>(a.status==='planned'?0:1)-(b.status==='planned'?0:1)||(a.status==='planned'?1:-1)*(Date.parse(a.completed_at||a.scheduled_at)-Date.parse(b.completed_at||b.scheduled_at)))
   const add=!s.archived?btn('visit:'+s.id,'+ Umów wizytę','cx-main')+btn('log:'+s.id,'Wpisz wykonaną usługę'):''
   const disc=cycle.booked&&cycle.due&&day(cycle.booked.scheduled_at)>cycle.due
   view.innerHTML='<div class="sv-flex sv-heading"><div class="sv-actions">'+btn('back','← Lista systemów')+button('Karta klienta','client',c.id)+button('Inwestycja','pick',x.id)+button('Przypomnienia e-mail','reminders','system:'+s.id)+'</div>'+btn('refresh','Odśwież')+'</div>'+
    '<article class="sv-hero"><div class="sv-flex"><div>'+badge(s.archived?'Archiwum':s.category)+'<h2>'+e(systemName(s))+'</h2></div>'+dueInfo(r)+'</div>'+
    '<div class="sv-flex sv-client">'+contact(r)+'<div class="sv-actions">'+add+'</div></div></article>'+
    '<div class="sv-detail"><div><article><div class="sv-flex"><h2>Urządzenia · '+s.units.length+'</h2>'+(!s.archived?btn('edit','Edytuj system'):'')+'</div>'+
    s.units.map(u=>'<div class="sv-unit"><small>'+e([u.role,u.room].filter(Boolean).join(' · '))+'</small><b>'+e(u.model)+'</b><span>'+e(u.serial?'SN '+u.serial:'Brak numeru seryjnego')+'</span></div>').join('')+
    (s.notes?'<p>'+e(s.notes)+'</p>':'')+'</article><article><h2>Terminy i gwarancja</h2><div class="sv-dates">'+
    val('Montaż',date(s.installed_on))+val('Cykl przeglądów',s.period_months?'Co '+s.period_months+' mies.':'Indywidualny')+
    val('Gwarancja na sprzęt',covered(s.warranty_until))+val('Gwarancja na montaż',covered(s.labour_until))+
    val('Ostatni przegląd',cycle.done?date(day(cycle.done.completed_at)):'Brak wpisu')+val('Termin przeglądu',date(cycle.due))+'</div>'+
    (disc?'<p class="sv-warning">Umówiona wizyta wypada po terminie przeglądu.</p>':'')+
    (s.archived?'':cycle.booked?btn('editVisit:'+cycle.booked.id,'Przełóż przegląd'):btn('review:'+s.id,'Umów przegląd','sv-accent'))+'</article>'+
    '<div class="sv-actions">'+btn('archive',s.archived?'Przywróć system':'Przenieś do archiwum')+'</div></div>'+
    '<div><h2>Wizyty serwisowe · '+visits.length+'</h2>'+(visits.map(v=>visitCard(r,v,true)).join('')||empty('Brak wizyt. Tutaj pojawią się umówione terminy, naprawy i przeglądy.'))+'</div></div>'
  }
  function draw(message='',bad=false){
   if(!root.contains(host))return
   if(db.svcError||!db.writeService){
    view.innerHTML=empty('Nie udało się odczytać danych serwisowych. Spróbuj ponownie.',btn('refresh','Pobierz ponownie'));return
   }
   const r=system&&rows(db).find(r=>r.s.id===system&&(!scope||r.x.id===scope))
   if(r)detail(r);else{system='';list()}
   root.crmTrail?.paint()
   if(message)view.insertAdjacentHTML('afterbegin','<div role="status" class="sv-info '+(bad?'sv-warning':'')+'">'+e(message)+'</div>')
  }
  async function refresh(){
   if(loading||busy)return
   loading=true;view.innerHTML='<p role="status">Pobieranie bazy urządzeń…</p>'
   try{await db.loadService?.()}catch{db.svcError=true}finally{loading=false;draw()}
   if(!root.contains(host)||db.svcError||!db.writeService||!intent)return
   const action=intent
   intent=''
   if(!scope||!projects.has(scope))return draw('Nie znaleziono wybranej inwestycji.',true)
   if(action==='new')return equipment(null)
   const matching=rows(db).filter(r=>r.x.id===scope&&!r.s.archived&&(!target.system||r.s.id===target.system))
   if(matching.length===1)return visit(matching[0],'visit')
   if(target.system)return draw('System jest w archiwum lub nie jest już dostępny.',true)
   draw(matching.length?'Wybierz „+ Wizyta” przy właściwym systemie.':'Dodaj system w tej lokalizacji, a następnie wybierz „+ Umów wizytę”.')
  }
  function fail(err){
   return ({service_stale:'Karta zmieniła się od otwarcia. Zachowaj swoje wpisy i odśwież dane.',
    service_serial:'Urządzenie z tą marką, modelem i numerem seryjnym jest już w bazie.',
    service_dates:'Sprawdź datę montażu, wizyt i terminy gwarancji. Wykonanie usługi nie może być w przyszłości.',
    service_pending:'Przed archiwizacją zakończ albo odwołaj zaplanowane wizyty.',
    service_units:'Sprawdź modele i pozostałe pola jednostek.',
    service_closed:'Ta wizyta jest już zamknięta. Odśwież kartę systemu.',
    service_archived:'System jest niedostępny lub w archiwum. Odśwież dane.',
    service_offer:'Oferta uległa zmianie. Odśwież CRM i sprawdź wybrany wariant.',
    service_unique:'Istnieje już taki wpis. Sprawdź zarejestrowane systemy, otwarty przegląd lub termin wizyty.',
    service_access:'Brak dostępu do tej inwestycji. Sprawdź konto i odśwież CRM.',
    service_protocol:'Sprawdź listę czynności i długość opisów protokołu.',
    service_bad:'Sprawdź formularz i kolejność dat.'
   })[err.message]||'Nie potwierdzono zapisu. Sprawdź połączenie i odśwież kartę przed ponowną próbą.'
  }
  const input=(key,label,v='',max=150,attr='',type='text')=>'<label>'+e(label)+'<input type="'+type+'" name="'+key+'" value="'+e(v??'')+'" '+(type==='text'?'maxlength="'+max+'" ':'')+attr+'></label>'
  const sel=(k,label,list,v,attr='')=>'<label>'+e(label)+'<select name="'+k+'" '+attr+'>'+options(list,v)+'</select></label>'
  const area=(k,label,v,n,attr='')=>'<label>'+e(label)+'<textarea rows="3" name="'+k+'" maxlength="'+n+'" '+attr+'>'+e(v||'')+'</textarea></label>'
  const calendar=(k,label,v,extra='')=>input(k,label,v,0,extra,'date')
  async function cancel(){
   if(!busy&&(!dirty||await CrmDialog.ask('Zamknąć formularz bez zapisania zmian?')))dlg.close()
  }
  function editor(title,body,save,submit){
   dirty=false
   dlg.innerHTML='<form autocomplete="off"><div class="sv-flex sv-head"><h2>'+e(title)+'</h2>'+btn('close','Zamknij')+'</div><div class="sv-body">'+body+'</div><div class="sv-foot"><p role="alert"></p><div class="sv-actions">'+btn('close','Anuluj')+'<button type="submit" class="cx-main">'+e(save)+'</button></div></div></form>'
   const f=dlg.querySelector('form'),msg=f.querySelector('[role=alert]')
   function tell(s,el){msg.textContent=s;el?.focus()}
   dlg.oncancel=ev=>{ev.preventDefault();cancel()}
   f.oninput=ev=>{ev.stopPropagation();dirty=true;msg.textContent=''}
   f.onsubmit=async ev=>{
    ev.preventDefault();ev.stopPropagation()
    if(busy)return
    let write
    try{write=await submit(f,tell)}catch{tell('Sprawdź wprowadzone dane.');return}
    if(!write)return
    busy=true;f.inert=true;tell('Zapisywanie…')
    try{
     const [kind,prev,payload]=write
     const saved=await db.writeService(kind,prev,payload)
     system=kind==='system'?saved.id:saved.system_id
     if(kind==='visit'&&saved.status==='planned')slot=''
     dirty=false;dlg.close()
     draw(kind==='system'?'Zapisano kartę systemu.':saved.status==='cancelled'?'Odwołano wizytę.':saved.status==='done'?(saved.protocol?.snapshot?'Zapisano wizytę. Protokół PDF jest dostępny przy wpisie.':'Zapisano wizytę bez protokołu. Odśwież CRM i sprawdź wpis.'):'Wizyta jest w kalendarzu.')
     window.scrollTo(0,0)
    }catch(error){tell(fail(error))}
    finally{busy=false;f.inert=false}
   }
   dlg.showModal();dlg.scrollTop=0
   return f
  }
  function unitFields(u={}){
   return '<div class="sv-unit-row">'+sel('role','Jednostka',roles,u.role)+input('model','Model *',u.model,160,'required')+input('serial','Numer seryjny',u.serial,100,'spellcheck="false" autocorrect="off"')+input('room','Lokalizacja',u.room,100)+btn('drop','Usuń')+'</div>'
  }
  function equipment(old,seed={}){
   const s=old||seed,x=projects.get(s.investment_id||scope),inherited=!!seed.source_key
   const locked=!!old||inherited||!!scope
   if(!old&&locked&&!jobs.some(t=>t.id===x?.id))return draw('Wybierz aktywną inwestycję.',true)
   const reviewed=old&&(db.svcVisits||[]).some(a=>a.system_id===s.id&&a.kind==='Przegląd'&&a.status==='done')
   const rows=s.units||[{role:'Wewnętrzna'}]
   const top=locked?'<p>'+e(jobName(x))+'</p>':sel('job','Klient i inwestycja *',[['','Wybierz inwestycję…'],...jobs.map(i=>[i.id,jobName(i)])],x?.id,'required')
   const text=top+(inherited?'<p class="sv-info">Dane z oferty. Sprawdź modele na tabliczkach znamionowych i potwierdź datę montażu. Zmiany dotyczą tylko karty serwisowej.</p>':'')+
    '<div class="sv-pair">'+sel('category','Rodzaj systemu',categories,s.category)+input('brand','Producent *',s.brand,80,'required placeholder="np. Daikin"')+'</div>'+
    input('label','Nazwa systemu *',s.label,150,'required placeholder="np. Perfera · salon"')+
    '<div class="sv-flex"><h3>Jednostki i numery seryjne</h3>'+btn('addUnit','+ Dodaj jednostkę','sv-accent')+'</div><div data-units>'+rows.map(unitFields).join('')+'</div><small>Dodaj każdą jednostkę osobno. Numer seryjny możesz uzupełnić później.</small>'+
    '<h3>Terminy</h3><div class="sv-pair">'+calendar('installed_on','Data montażu',s.installed_on,'max="'+day()+'"')+
    input('period_months','Cykl przeglądów (mies.)',s.period_months,0,'min="1" max="120" step="1" placeholder="np. 6 lub 12"','number')+
    calendar('warranty_until','Gwarancja na sprzęt do',s.warranty_until)+calendar('labour_until','Gwarancja na montaż do',s.labour_until)+'</div>'+
    calendar('first_due',reviewed?'Pierwszy przegląd (dane historyczne)':'Pierwszy lub najbliższy przegląd',s.first_due,reviewed?'readonly':'')+
    '<small data-cycle></small><small>Po wykonaniu przeglądu termin wynika z wpisu serwisowego lub z cyklu. Daty gwarancji wpisz według dokumentacji.</small>'+
    area('notes','Uwagi techniczne',s.notes,3000)
   const f=editor(old?'Edytuj system':inherited?'Rejestracja z oferty':'Nowy system',text,'Zapisz system',(f,tell)=>{
    const a=f.elements,fields={},units=[]
    for(const k of ['brand','label']){
     fields[k]=a[k].value.trim()
     if(!fields[k])return tell('Podaj producenta i nazwę systemu.',a[k])
    }
    for(const row of f.querySelectorAll('.sv-unit-row')){
     const u={}
     for(const k of ['role','model','room','serial'])u[k]=row.querySelector('[name='+k+']').value.trim()
     if(!u.model)return tell('Uzupełnij model każdej jednostki.',row.querySelector('[name=model]'))
     units.push(u)
    }
    if(!units.length||units.length>60)return tell('Wpisz od 1 do 60 jednostek na kartę.')
    const dupe=duplicate(db.svcSystems,fields.brand,units,s.id)
    if(dupe)return tell('W bazie jest już ten model z numerem seryjnym '+dupe.serial+'.')
    for(const k of ['installed_on','warranty_until','labour_until','first_due'])fields[k]=a[k].value||null
    if(fields.installed_on&&[fields.warranty_until,fields.labour_until,fields.first_due].some(v=>v&&v<fields.installed_on))return tell('Termin gwarancji lub przeglądu nie może poprzedzać montażu.')
    const job=locked?x?.id:a.job.value
    if(!projects.has(job))return tell('Wybierz inwestycję.')
    return ['system',old,{...fields,investment_id:job,source_key:s.source_key||null,category:a.category.value,units,period_months:Number(a.period_months.value)||null,notes:a.notes.value.trim()}]
   })
   const a=f.elements
   const vitoclima=()=>['Split','Multisplit','Klimatyzacja kanałowa'].includes(a.category.value)&&/^viessmann(?:\s|$)/i.test(a.brand.value.trim())
   const cycle=()=>{
    const v=a.first_due.value||shift(a.installed_on.value,Number(a.period_months.value))
    f.querySelector('[data-cycle]').textContent=reviewed?'Aby podać inny termin, edytuj ostatni wykonany przegląd.':v?'Pierwszy termin · '+date(v):'Podaj termin lub datę montażu i cykl przeglądów.'
    if(vitoclima())f.querySelector('[data-cycle]').textContent+=' Vitoclima wymaga przeglądu nie rzadziej niż co 6 miesięcy.'
   }
   const prefs=db.settings?.service||{}
   let manual=!!old||!!s.period_months
   const suggest=()=>{
    if(!manual){
     const c=a.category.value
     a.period_months.value=(vitoclima()?6:c==='Pompa ciepła'?prefs.hpCycle:c==='Rekuperacja'?prefs.ventCycle:c==='Inne'?0:prefs.acCycle)||''
    }
    cycle()
   }
   a.period_months.addEventListener('input',()=>{manual=true})
   a.category.addEventListener('change',suggest)
   a.brand.addEventListener('input',suggest)
   for(const k of ['installed_on','period_months','first_due'])a[k].oninput=cycle
   suggest()
   f.querySelector('[data-sv=addUnit]').onclick=ev=>{
    ev.stopPropagation()
    if(f.querySelectorAll('.sv-unit-row').length>=60)return
    dirty=true
    const n=f.querySelectorAll('.sv-unit-row').length
    f.querySelector('[data-units]').insertAdjacentHTML('beforeend',unitFields({role:n===1?'Zewnętrzna':'Wewnętrzna'}))
    f.querySelectorAll('[name=model]')[n].focus()
   }
  }


  function visit(r,mode,old){
   const {s,cycle}=r,v=old||{},done=mode==='log'||mode==='finish'||v.status==='done',off=mode==='cancelVisit'
   if(done&&typeof ServiceProtocol==='undefined')return draw('Nie wczytano protokołów. Odśwież stronę przed zamknięciem wizyty.',true)
   const kind=v.kind||(mode==='review'||!cycle.booked?'Przegląd':'Naprawa')
   const dateValue=old?local(v.completed_at||v.scheduled_at):done?local(Date.now()):slot|| (kind==='Przegląd'&&cycle.due&&cycle.due>day()?cycle.due+'T09:00':'')
   const firms=(db.contractors||[]).filter(c=>c.active||c.id===v.contractor_id).map(c=>[c.id,c.name])
   if(v.contractor_id&&!firms.some(t=>t[0]===v.contractor_id))firms.push([v.contractor_id,'Wcześniejszy podwykonawca'])
   const unitOptions=[...new Set([...s.units.map(unitName),v.unit_label].filter(Boolean))]
   const header='<p><b>'+e(systemName(s))+'</b><br>'+e(jobName(r.x))+'</p>'
   const text=off?header+'<p>'+e(v.kind)+' · '+e(when(v.scheduled_at))+'</p><p>Termin zniknie z kalendarza. Wpis pozostanie w historii systemu.</p>'+area('reason','Powód odwołania',null,1000):
    header+'<div class="sv-pair">'+sel('kind','Rodzaj wizyty',kinds,kind)+input('stamp',done?'Wykonano *':'Termin wizyty *',mode==='finish'?local(Date.now()):dateValue,0,'required '+(done?'max="'+local(Date.now())+'"':''),'datetime-local')+'</div>'+
    '<small>Czas polski · Europe/Warsaw</small>'+
    sel('unit_label','Zakres',[['','Cały system'],...unitOptions],v.unit_label)+
    area('description','Zakres prac lub zgłoszenie *',v.description||(kind==='Przegląd'?'Przegląd okresowy':''),1500,'required')+
    '<div class="sv-pair">'+sel('contractor_id','Podwykonawca',[['','Bez podwykonawcy'],...firms],v.contractor_id)+
    input('technician','Serwisant',v.technician,120)+'</div>'+
    (done?area('outcome','Wykonane prace *',v.outcome,3000,'required')+ServiceProtocol.fields(v,s.category)+
    input('amount','Kwota usługi brutto (zł)',v.amount_cents==null?'':(v.amount_cents/100).toFixed(2).replace('.',','),14,'inputmode="decimal" placeholder="Opcjonalnie"')+
    '<div data-next>'+calendar('next_due','Następny przegląd',v.next_due)+'<small data-suggest></small></div>':'<small>Po zapisaniu termin pojawi się w kalendarzu i na liście zadań.</small>')
   const f=editor(off?'Odwołaj wizytę':mode==='finish'?'Zakończ wizytę':old?'Edytuj wizytę':done?'Wykonana usługa':'Umów wizytę',text,off?'Odwołaj wizytę':done?'Zapisz wykonanie':'Zapisz termin',async (f,tell)=>{
    const a=f.elements
    if(off)return ['visit',old,{status:'cancelled',outcome:a.reason.value.trim()}]
    const dateTime=fromLocal(a.stamp.value)
    if(!dateTime)return tell('Wprowadź pełną datę i godzinę obowiązującą w Polsce.',a.stamp)
    const actualDay=day(dateTime)
    if(done&&Date.parse(dateTime)>Date.now())return tell('Wizyta nie może być wykonana w przyszłości.',a.stamp)
    if(s.installed_on&&actualDay<s.installed_on)return tell('Data wizyty poprzedza montaż.',a.stamp)
    const k=a.kind.value
    if(!done&&k==='Przegląd'&&cycle.booked&&cycle.booked.id!==v.id)return tell('Ten system ma już umówiony przegląd. Zmień jego termin.')
    const next=done&&k==='Przegląd'?a.next_due.value||null:null
    if(next&&next<=actualDay)return tell('Kolejny termin musi być późniejszy od przeglądu.',a.next_due)
    const raw=done?a.amount.value.trim().replace(',','.'):''
    if(raw&&!/^\d{1,9}(\.\d{1,2})?$/.test(raw))return tell('Wpisz nieujemną kwotę z dokładnością do grosza.',a.amount)
    if(!a.description.value.trim())return tell('Podaj zakres prac lub zgłoszenie.',a.description)
    if(done&&!a.outcome.value.trim())return tell('Opisz wykonane prace.',a.outcome)
    if(done&&k==='Przegląd'&&cycle.booked&&cycle.booked.id!==v.id&&Date.parse(dateTime)>=Date.parse(cycle.booked.scheduled_at)&&!await CrmDialog.ask('Na karcie jest już zaplanowany przegląd. Ten wpis pozostawi go w kalendarzu. Dodać osobną wizytę?'))return
    return ['visit',old,{system_id:s.id,kind:k,status:done?'done':'planned',scheduled_at:done&&old?v.scheduled_at:dateTime,completed_at:done?dateTime:null,description:a.description.value.trim(),outcome:done?a.outcome.value.trim():'',amount_cents:raw?Math.round(Number(raw)*100):null,unit_label:a.unit_label.value,contractor_id:a.contractor_id.value||null,technician:a.technician.value.trim(),next_due:next,...(done?{protocol:ServiceProtocol.read(a)}:{})}]
   })
   if(off)return
   const update=()=>{
    if(!done)return
    const a=f.elements,review=a.kind.value==='Przegląd'
    f.querySelector('[data-next]').hidden=!review;a.next_due.disabled=!review
    const suggested=shift(a.stamp.value.slice(0,10),s.period_months)
    f.querySelector('[data-suggest]').textContent=suggested?'Pozostaw puste, aby zastosować cykl z karty. Wyliczony termin · '+date(suggested):'Brak cyklu na karcie. Wpisz datę, aby wyznaczyć kolejny przegląd.'
   }
   f.elements.kind.onchange=()=>{
    if(!old&&['','Przegląd okresowy'].includes(f.elements.description.value))f.elements.description.value=f.elements.kind.value==='Przegląd'?'Przegląd okresowy':''
    update()
   }
   f.elements.stamp.onchange=update;update()
  }
  host.onclick=async ev=>{
   const el=ev.target.closest('[data-sv]')
   if(!el||busy||loading)return
   ev.stopPropagation()
   const [key,id]=el.dataset.sv.split(':')
   if(key==='close')return cancel()
   if(key==='drop'){
    if(dlg.querySelectorAll('.sv-unit-row').length<2){dlg.querySelector('[role=alert]').textContent='System musi zawierać co najmniej jedną jednostkę.';return}
    const line=el.closest('.sv-unit-row')
    if(line.querySelector('[name=model]').value&&!await CrmDialog.ask('Usunąć jednostkę z edytowanej listy? Zmiana nastąpi po zapisaniu.'))return
    line.remove();dirty=true;return
   }
   if(key==='refresh')return refresh()
   if(key==='new')return equipment(null)
   if(key==='copy')return equipment(null,candidates[id])
   if(key==='more'){limit+=35;return list()}
   const all=rows(db),current=all.find(r=>r.s.id===system)
   if(key==='edit')return equipment(current.s)
   if(['visit','review','log'].includes(key))return visit(all.find(r=>r.s.id===id),key)
   if(['editVisit','finish','cancelVisit'].includes(key)){
    const row=all.find(r=>r.list.some(v=>v.id===id))
    return visit(row,key,row.list.find(v=>v.id===id))
   }
   if(key==='archive'){
    if(!current.s.archived&&current.list.some(v=>v.status==='planned'))return draw(fail(Error('service_pending')),true)
    if(!await CrmDialog.ask(current.s.archived?'Przywrócić system do aktywnej bazy?':'Przenieść system do archiwum? Historia wizyt pozostanie dostępna.'))return
    busy=true;el.disabled=true
    try{
     await db.writeService('system',current.s,{archived:!current.s.archived})
     draw(current.s.archived?'Przywrócono system.':'Przeniesiono do archiwum.')
    }catch(error){draw(fail(error),true)}finally{busy=false;el.disabled=false}
    return
   }
   if(key==='open'||key==='back')root.crmTrail?.step()
   if(key==='open')system=id
   if(key==='back')system=''
   if(key==='clearScope'){scope='';slot='';intent=''}
   if(key==='clear'){query='';filter='';group='all'}
   if(key==='group'){group=id;filter=''}
   if(!['open','back'].includes(key))limit=35
   draw()
   if(key==='open'||key==='back')window.scrollTo(0,0)
  }
  refresh()
 }
 function summary(db,button){
  if(db.svcError)return '<div class="fin-action">'+button('Serwis','servicePage','all')+'<small>Nie pobrano terminów serwisu. Otwórz moduł, aby spróbować ponownie.</small></div>'
  const t=counts(db)
  if(!t.late&&!t.soon&&!t.expires)return ''
  return '<div class="fin-action"><b>Serwis</b>'+(t.late?button('Zaległe przeglądy · '+t.late,'servicePage','late'):'')+(t.soon?button('Przeglądy do 30 dni · '+t.soon,'servicePage','soon'):'')+(t.expires?button('Koniec gwarancji · '+t.expires,'servicePage','expires'):'')+'</div>'
 }
 // Widoki karty są wyliczane z rejestru. Nie tworzą kopii w investment_actions.
 function clientView(db,client,cards,button,e){
  const cases=cards.filter(x=>x.client_id===client.id),scope=new Set(cases.map(x=>x.id))
  const place=x=>[x.title,x.address].filter(Boolean).join(' · ')
  const heading=(name,tools='')=>'<div class="cx-row client-section"><h2>'+e(name)+'</h2><div class="cx-buttons">'+tools+'</div></div>'
  const row=(caption,title,note,tools)=>'<div class="cx-line case-record"><div><small>'+e(caption)+'</small><b>'+e(title)+'</b>'+note+'</div>'+tools+'</div>'
  const note=text=>text?'<span>'+e(text)+'</span>':''
  const controls=s=>button('Karta systemu','serviceOpen',s.id)
  const name=s=>[s.brand,s.label].filter(Boolean).join(' · ')
  const group=(list,key)=>{
   const map=new Map()
   for(const item of list){const k=key(item);if(!map.has(k))map.set(k,[]);map.get(k).push(item)}
   return map
  }
  if(db.svcError||!db.writeService){
   const msg='<p role="alert">Nie udało się pobrać danych serwisowych. Otwórz serwis i ponów pobieranie.</p>'+button('Otwórz serwis',cases.length===1?'serviceJob':'servicePage',cases.length===1?cases[0].id:'all')
   return {page:()=>msg,activity:[],charges:()=>'',warning:msg}
  }
  const data=rows(db,day(),scope).filter(r=>r.c.id===client.id)
  const byJob=group(data,r=>r.x.id)
  const pending=group(offers(db,scope),o=>o.investment_id)
  const firms=new Map((db.contractors||[]).map(t=>[t.id,t.name]))
  const history=data.flatMap(r=>r.list.map(v=>{
   const at=v.completed_at||v.scheduled_at
   const status=v.status==='planned'?'Zaplanowano':v.status==='done'?'Wykonano':'Odwołano'
   const cap=[status,when(at),place(r.x)].join(' · ')
   const title=v.kind+' · '+name(r.s)
   const by=[v.unit_label,firms.get(v.contractor_id),v.technician].filter(Boolean).join(' · ')
   const body=()=>note(by)+note(v.description)+note(v.outcome&&(v.status==='cancelled'?'Powód odwołania · ':'Wykonane prace · ')+v.outcome)+
    (v.next_due?note('Następny przegląd · '+date(v.next_due)):'')+(v.amount_cents!=null?note('Wartość brutto · '+money(v.amount_cents)):'')
   const links=()=>protocolLink(v,button)+controls(r.s)
   const render=()=>row(cap,title,body(),links())
   return {kind:'Serwis',client_id:r.c.id,investment_id:r.x.id,serviceSystem:r.s.id,created_at:at,done:v.status!=='planned',v,render,
    brief:()=>row(cap,title,note(by),links())}
  })).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
  const chargeRows=history.filter(a=>a.v.status==='done'&&a.v.amount_cents!=null)
  function charges(){
   if(!chargeRows.length)return ''
   return heading('Wartość wykonanych usług')+'<p>Kwoty brutto z wizyt serwisowych. Nie potwierdzają otrzymania wpłaty.</p>'+
    chargeRows.map(a=>a.render()).join('')
  }
  function system(r,full){
   const {s,cycle}=r
   const next=cycle.booked?'Umówiono przegląd · '+when(cycle.booked.scheduled_at):cycle.due?'Termin przeglądu · '+date(cycle.due):'Bez terminu przeglądu'
   const units=full?s.units.map(u=>note(unitName(u))).join(''):''
   const warranty=full&&s.warranty_until?note('Gwarancja na sprzęt do '+date(s.warranty_until)):''
   const info=units+warranty+(s.archived?'':note(next))
   return row(s.archived?'Archiwum · '+s.category:s.category,name(s),info,
    controls(s)+button('Przypomnienia','reminders','system:'+s.id)+(s.archived?'':button('+ Wizyta','serviceVisit',s.id,'cx-main')))
  }
  function page(tab){
   const full=tab==='Urządzenia'
   const sections=cases.map(x=>{
    const systems=byJob.get(x.id)||[],active=systems.filter(r=>!r.s.archived),old=systems.filter(r=>r.s.archived)
    const n=pending.get(x.id)?.length||0
    const tools=button('Baza urządzeń','serviceJob',x.id)+
     (client.archived_at||client.merged_into?'':(n?button('Z oferty · '+n,'serviceImport',x.id):'')+button('+ System','serviceNew',x.id))
    const archive=old.length?'<details><summary>Archiwum systemów ('+old.length+')</summary>'+old.map(r=>system(r,true)).join('')+'</details>':''
    return '<section class="case-site">'+heading(place(x),tools)+
     (active.map(r=>system(r,full||active.length>1)).join('')||'<p>Brak aktywnych systemów w tej lokalizacji.</p>')+archive+'</section>'
   }).join('')
   if(full)return sections
   const planned=history.filter(a=>!a.done).reverse(),past=history.filter(a=>a.done)
   return heading('Zaplanowane wizyty ('+planned.length+')')+(planned.map(a=>a.render()).join('')||'<p>Brak zaplanowanych wizyt.</p>')+
    heading('Wybierz system, aby umówić wizytę')+sections+
    heading('Historia wizyt ('+past.length+')')+(past.map(a=>a.render()).join('')||'<p>Brak zakończonych lub odwołanych wizyt.</p>')
  }
  function documents(){
   const reports=history.filter(a=>a.v.status==='done'&&a.v.protocol?.snapshot)
   return reports.length?heading('Protokoły serwisowe ('+reports.length+')')+reports.map(a=>a.brief()).join(''):''
  }
  return {page,activity:history,charges,documents,warning:''}
 }
 function panel(db,x,button,e){
  const scope=new Set([x.id])
  const found=rows(db,day(),scope).filter(r=>!r.s.archived)
  const pending=offers(db,scope)
  return '<div class="ip"><div class="cx-row"><h2>Urządzenia i serwis · '+found.length+'</h2><div class="cx-buttons">'+button('Baza urządzeń','serviceJob',x.id)+(pending.length?button('Z oferty · '+pending.length,'serviceImport',x.id,'cx-main'):'')+'</div></div>'+
   (db.svcError?'<p>Nie pobrano danych serwisowych.</p>':found.map(r=>'<div class="cx-line"><div><b>'+e([r.s.brand,r.s.label].join(' · '))+'</b><small>'+e(r.cycle.booked?'Umówiony przegląd · '+when(r.cycle.booked.scheduled_at):r.cycle.due?'Termin przeglądu · '+date(r.cycle.due):'Bez terminu przeglądu')+'</small></div>'+button('Karta systemu','serviceOpen',r.s.id)+'</div>').join('')||'<p>Brak zarejestrowanych systemów.</p>')+'</div>'
 }

 function style(){
  if(document.getElementById('service-theme'))return
  const el=document.createElement('style');el.id='service-theme';el.textContent="\n.sv{font-size:14px;color:#14364d;line-height:1.45}\n.sv .sv-flex,.sv .sv-actions,.sv .sv-tabs,.sv .sv-tools{display:flex;align-items:center;gap:9px;flex-wrap:wrap}\n.sv .sv-flex{justify-content:space-between}\n.sv .sv-flex>div{min-width:0}\n.sv .sv-heading{margin-bottom:20px}\n.sv .sv-heading h1,.sv .sv-heading p,.sv h3,.sv .sv-flex h2{margin:0}\n.sv small,.sv .sv-heading p,.sv .sv-codes{color:#516c80;font-size:13px;display:block;line-height:1.5}\n.sv .sv-heading p{margin-top:5px;font-size:14px}\n.sv .sv-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n.sv .sv-summary button{display:flex;flex-direction:column;justify-content:space-between;text-align:left;background:#fff;border:1px solid #dae5eb;padding:15px 18px;border-radius:14px;min-width:0;color:#18405d;font-size:14px;gap:4px}\n.sv .sv-summary button[aria-pressed=true]{border-color:#00847c;box-shadow:0 0 0 1px #00847c}\n.sv .sv-summary button:hover{border-color:#129a93}\n.sv .sv-summary button b{font-size:29px;font-weight:720;line-height:1.2;font-variant-numeric:tabular-nums}\n.sv .sv-summary button small{font-weight:400;font-size:12px}\n.sv .sv-summary .all{background:linear-gradient(115deg,#11324f,#145263);color:white}\n.sv .sv-summary .all small{color:#c3efea}\n.sv .sv-summary .late b{color:#a53621}.sv .sv-summary .soon b{color:#935908}\n.sv .sv-tabs{margin-top:18px;border-bottom:1px solid #cbdde6;column-gap:4px}\n.sv .sv-tabs button{border:0;border-bottom:3px solid transparent;background:transparent;border-radius:0;color:#546b7d;padding:11px 15px}\n.sv .sv-tabs button[aria-pressed=true]{border-color:#00847c;color:#006962}\n.sv .sv-tools{margin:16px 0 8px}\n.sv .sv-tools input{flex:1;min-width:min(275px,100%);height:43px}\n.sv .sv-tools select,.sv .sv-tools button{height:43px}\n.sv .sv-review{margin:12px 0}\n.sv .sv-count{margin:13px 0 8px}\n.sv .sv-accent{color:#006860;border-color:#a1d6d1;background:#e8f7f5}\n.sv .sv-accent:hover{color:#004944;border-color:#00847c}\n.sv .sv-empty{margin:18px 0;padding:24px;border:1px dashed #bbd0dc;border-radius:14px;background:#fff;text-align:center;color:#45627a}\n.sv .sv-empty .sv-actions{justify-content:center}\n.sv article,.sv .sv-empty{overflow-wrap:anywhere;min-width:0}\n.sv article{padding:18px;border:1px solid #dbe7ed;border-radius:14px;background:#fff;margin:0 0 11px}\n.sv .sv-record{display:grid;grid-template-columns:1.25fr 1fr minmax(155px,.8fr) auto;gap:18px;align-items:center}\n.sv .sv-record>div{min-width:0}.sv .sv-record h3{margin:3px 0;font-size:17px}\n.sv .sv-record .sv-actions{display:grid;gap:6px}\n.sv .sv-tag{display:inline-block;font-size:12px;line-height:1.5;font-weight:650;color:#385976;background:#edf4fa;border-radius:7px;padding:4px 8px;margin:3px 0}\n.sv .sv-tag.ok,.sv .sv-tag.later,.sv .sv-info,.sv .sv-scope{color:#00645e;background:#e2f6f2}\n.sv .sv-tag.late,.sv .sv-warning{color:#9e3327;background:#fbe8e4}\n.sv .sv-tag.soon{color:#835202;background:#fff1cf}\n.sv .sv-info,.sv .sv-warning,.sv .sv-scope{margin:12px 0;padding:11px 14px;border-radius:9px;overflow-wrap:anywhere}\n.sv a{color:#006962;text-underline-offset:2px;font-weight:600}\n.sv .sv-hero{border-left:4px solid #00847c}\n.sv .sv-client{padding-top:12px;margin-top:12px;border-top:1px solid #e0eaf0}\n.sv .sv-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px;margin-top:18px}\n.sv .sv-detail h2,.sv .sv-event h3{font-size:17px}\n.sv .sv-detail>div{min-width:0}\n.sv .sv-unit{padding:12px 0;border-top:1px solid #e1eaef;margin-top:6px}\n.sv .sv-unit b,.sv .sv-unit span{display:block}\n.sv .sv-unit span{color:#46677e;font-size:13px}\n.sv .sv-unit b{font-size:16px}\n.sv .sv-dates,.sv .sv-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 15px;margin-bottom:12px}\n.sv .sv-event .sv-actions{margin-top:14px}\n.sv article p{white-space:pre-line}\n.cx.ops.sv dialog.sv-modal{width:min(830px,96vw);max-width:96vw;max-height:92dvh;padding:0;overscroll-behavior:contain}\n.sv .sv-head,.sv .sv-foot{position:sticky;z-index:2;background:#fff;padding:14px 22px}\n.sv .sv-head{top:0;border-bottom:1px solid #d8e6ed}\n.sv .sv-foot{bottom:0;border-top:1px solid #d8e6ed}\n.sv .sv-foot .sv-actions{justify-content:flex-end}\n.sv .sv-foot p{color:#9e3327;margin:0 0 10px}.sv .sv-foot p:empty{display:none}\n.sv .sv-body{padding:10px 22px 18px;overflow-wrap:anywhere}\n.sv .sv-body h3{font-size:16px;margin:12px 0 7px}\n.sv .sv-body .sv-pair{margin:0}\n.sv .sv-body label{min-width:0}\n.sv .sv-body input,.sv .sv-body select{min-width:0;height:41px}\n.sv .sv-unit-row{display:grid;grid-template-columns:1fr 1.5fr 1.25fr 1fr auto;gap:7px;align-items:end;background:#f0f7fa;border-radius:11px;padding:9px 10px;margin:7px 0}\n.sv .sv-unit-row label{margin:0}\n.sv .sv-unit-row button{margin:0 0 4px;color:#984028;height:41px}\n@media(max-width:1110px){.sv .sv-record{grid-template-columns:1fr 1fr;gap:12px}.sv .sv-record .sv-actions{display:flex}.sv .sv-summary button{padding:12px}}\n@media(max-width:760px){.sv .sv-summary,.sv .sv-unit-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sv .sv-unit-row button{height:34px}.sv .sv-detail,.sv .sv-record{grid-template-columns:minmax(0,1fr)}.sv .sv-tabs{flex-wrap:nowrap;overflow-x:auto}.sv .sv-tabs button{flex:none;padding:10px 9px}.sv .sv-tools select{flex:1}.sv .sv-body,.sv .sv-foot,.sv .sv-head{padding:12px}.sv .sv-heading{margin-bottom:12px}.sv .sv-summary button{font-size:13px}.sv .sv-summary button b{font-size:23px}.sv .sv-pair{grid-template-columns:1fr;gap:0}.sv .sv-detail{gap:14px}.sv .sv-hero h2{font-size:19px}}\n";document.head.append(el)
 }
 return {mount,agenda,connect,panel,summary,clientView,counts}
})()
