// Wspólny rejestr umów, rozrachunków i realizacji. Kwoty w groszach brutto.
const CrmWorkflow=(()=>{
 const names={3:'Umowa montażowa',4:'Umowa serwisowa'}
 const categories={deposit:'Zaliczka',part:'Rata',final:'Dopłata',skip:'Pominięty duplikat'}
 const tabs={docs:'Umowy',payments:'Płatności',jobs:'Montaże'}
 const filters={
  docs:{all:'Wszystkie',draft:'Przygotowane',sent:'Czekają na zgodę',soon:'Termin do 2 dni',late:'Po terminie',signed:'Zawarte'},
  payments:{all:'Wszystkie',open:'Do zapłaty',late:'Po terminie',check:'Do sprawdzenia',paid:'Rozliczone',credit:'Nadpłata'},
  jobs:{all:'Wszystkie',prep:'W przygotowaniu',ready:'Gotowe',scheduled:'Z terminem',finish:'Po montażu',missing:'Brak protokołu',service:'Do serwisu'}
 }
 const errors={flow_access:'Sprawdź dostęp do inwestycji i akceptację oferty.',flow_duplicate:'Ten numer wpłaty lub wpis jest już w rejestrze. Sprawdź historię.',flow_similar:'Taka kwota i data są już w rejestrze. Sprawdź historię.',flow_reason:'Podaj przyczynę korekty.',flow_source:'Zmienił się wpis źródłowy. Odśwież dane.',flow_data:'Sprawdź dane wpłaty i datę.',flow_dates:'Termin zaliczki nie może wypadać po terminie płatności końcowej.',flow_stale:'Ktoś zmienił rozliczenie lub umowę. Zamknij okno i odśwież dane przed kolejnym zapisem.'}
 const date=s=>s?s.slice(0,10).split('-').reverse().join('.'):'—'
 const local=d=>new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(d))
 const cash=n=>Number.isSafeInteger(n)?Quote.money(n):'—'
 const norm=x=>String(x||'').toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
 const refKey=x=>norm(x).replace(/\s/g,'')
 const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
 const number=t=>{const s=String(t).trim().replace(/[   ]/g,'').replace(',','.');return /^\d{1,9}([.]\d{1,2})?$/.test(s)?Math.round(+s*100):0}
 function model(db,res){
  if(!Array.isArray(res?.jobs)||!res.today)throw Error('flow_data')
  const jobs=new Map(db.investments.map(x=>[x.id,x])),clients=new Map(db.clients.map(c=>[c.id,c]))
  const rows=[],docs=[],today=res.today
  for(const z of res.jobs){
   const x=jobs.get(z.id),c=clients.get(z.client)
   if(!x||!c||x.client_id!==c.id||c.merged_into)continue
   const data=installationData(db,x),a=data?.a,p=data?.plan,owner=clientOwner(c,db)||'Bez opiekuna'
   const matches=z.docs.filter(d=>d.kind===3&&a&&d.offer===a.id&&d.variant===a.accepted_variant)
   const doc=matches[0],gross=doc?.gross??data?.gross
   const deposit=doc?.deposit??(data?Math.round(gross/2):null)
   const entries=z.entries.filter(t=>!t.voided&&t.category!=='skip')
   const paid=z.legacy+entries.reduce((s,t)=>s+t.cents,0),left=gross-paid
   const missing=Math.max(0,deposit-paid)
   const check=!!(z.manual.length||matches.length>1||(doc&&data.gross!==doc.gross)||entries.some(e=>e.offer!==a?.id||e.variant!==a?.accepted_variant))
   const overdue=left>0?(z.final_due&&z.final_due<today?left:missing&&z.advance_due&&z.advance_due<today?missing:0):0
   const service=(db.svcSystems||[]).filter(s=>!s.archived&&s.investment_id===x.id)
   const hasProtocol=z.docs.some(d=>d.kind===2&&(doc?d.parent===doc.id||!d.parent&&d.offer===a.id:d.offer===a?.id||(!d.offer&&!d.parent)))
   const expected=data?.v.systems.filter(s=>s.items.some(t=>t.device||t.component)).length||1
   const hasSerial=service.length>=expected&&service.every(s=>s.units?.length&&s.units.every(u=>u.serial?.trim()))
   const hasReview=service.length>=expected&&service.every(s=>s.first_due||s.period_months&&s.installed_on)
   const needsService=!hasSerial||!hasReview
   const delivered=!data?.units.length||data.units.every(u=>p?.orders?.[u.key]==='Dostarczono')
   const supply=data?.v.systems.every(s=>s.rate===7)
   const crew=db.contractors?.find(t=>t.id===p?.contractor_id)?.name||p?.contractor
   const basis=!!doc?.method||!!(p?.document_ref&&p.basis&&!doc)
   const checks=[
    [basis,doc?(doc.method?'Zawarta umowa':'Brak potwierdzenia umowy'):p?.basis&&p.document_ref?'Wpisano podstawę · '+p.basis:'Podstawa sprzedaży','documents'],
    [missing===0&&!check,check?'Sprawdź wpłaty':missing?'Brakuje '+cash(missing):deposit?'Zaliczka pokryta':'Bez zaliczki','payments'],
    [delivered,delivered?'Dostawa kompletna':'Dostawa urządzeń','install'],
    [!!crew,crew||'Wybór ekipy','install'],
    [!!p?.confirmed&&!!p.scheduled_at,p?.scheduled_at?(p.confirmed?'':'Wstępnie · ')+local(p.scheduled_at):'Termin montażu','install'],
    [!!p?.finished,'Zakończenie prac','install'],[hasProtocol,'Protokół zakończenia','documents'],
    [left<=0&&!check,'Rozliczenie','payments'],[hasSerial,'Numery seryjne','service'],[hasReview,'Plan przeglądów','service']
   ]
   const ready=!overdue&&checks.slice(0,5).every(t=>t[0]),finished=!!p?.finished
   const index=norm([c.name,c.email,c.phone,x.address,x.title,owner,crew,a?.title,...z.docs.map(d=>d.number),...z.entries.map(e=>e.reference)].filter(Boolean).join(' '))
   const row={x,c,owner,z,data,a,p,doc,gross,deposit,paid,left,missing,overdue,check,checks,ready,finished,hasProtocol,needsService,index,supply,today}
   rows.push(row)
   for(const d of z.docs.filter(d=>names[d.kind])){
    const due=d.sent&&!d.method?plus(d.sent,d.kind===3?14:3):null
    const late=!!due&&due<today,soon=!!due&&!late&&due<=plus(today,2)
    const status=d.method?'signed':d.sent?'sent':'draft'
    const docIndex=norm([c.name,c.email,c.phone,x.address,x.title,owner,d.number,names[d.kind],a?.title].filter(Boolean).join(' '))
    docs.push({...row,d,due,late,soon,status,index:docIndex})
   }
  }
  const live=r=>!r.c.archived_at
  const payments=rows.filter(r=>live(r)&&r.data)
  const installs=payments.filter(r=>!r.supply)
  return {today,rows,docs:docs.filter(live),payments,jobs:installs}
 }
 const initial=()=>({mode:'docs',filter:'all',owner:'',query:'',limit:25})
 function filter(r,k){
  if(k==='all')return true
  if(r.d)return k===r.status||k==='soon'&&r.soon||k==='late'&&r.late
  return !!({open:r.left>0,late:r.overdue>0,check:r.check,paid:!r.left&&!r.check,credit:r.left<0,
   prep:!r.finished&&!r.ready,ready:r.ready&&!r.finished,scheduled:!r.finished&&r.p?.scheduled_at,finish:r.finished,
   missing:r.finished&&!r.hasProtocol,service:r.finished&&r.needsService})[k]
 }
 function mount(slot,ctx,state,where,xid,client){
  const {db,esc:e,go}=ctx
  const q=s=>slot.querySelector(s),onCard=where==='card'
  let all,shown=[],token=0,working=false
  const btn=(cmd,t,id='',cls='')=>'<button type="button" class="'+cls+'" data-wf="'+cmd+'" data-value="'+e(id)+'">'+e(t)+'</button>'
  const tag=(text,tone='')=>'<span class="wf-tag '+tone+'">'+e(text)+'</span>'
  const stat=(l,v)=>'<div><small>'+e(l)+'</small><b>'+e(v)+'</b></div>'
  const sub=t=>'<small>'+e(t)+'</small>'
  const action=(r,k,label,col='')=>btn(k,label,r.x.id,col)
  const group=(r,body,act,chip)=>'<article class="wf-record"><div class="wf-title"><div>'+action(r,'card',r.c.name,'wf-link')+sub([r.x.title,r.x.address,r.owner].filter(Boolean).join(' · '))+'</div>'+chip+'</div>'+body+'<div class="wf-foot">'+act+'</div></article>'
  const docStatus=r=>r.late?tag('Po terminie','bad'):r.soon?tag(r.due===all.today?'Termin dziś':'Termin do 2 dni','warn'):r.d.method?tag('Zawarta','good'):r.d.sent?tag('Wysłana','info'):tag('Przygotowana')
  function agreement(r){
   const d=r.d
   const fields=stat(names[d.kind]+' · wersja '+d.revision,d.number||'—')+stat('Data wystawienia',date(d.issued))+stat('Wysłano z CRM',date(d.sent))+
    (d.method?stat('Potwierdzenie · '+({email:'e-mail',scan:'skan',paper:'papier'}[d.method]||d.method),date(d.received)):stat('Odpowiedź do',date(r.due)))
   const act=btn('read','Otwórz umowę',d.id,'wf-primary')+(!d.method?btn('proof','Dodaj potwierdzenie',d.id):'')+
    (d.kind===3&&r.data?action(r,'payments','Rozliczenia'):'')+action(r,'documents','Dokumenty')
   return group(r,'<div class="wf-facts">'+fields+'</div>',act,docStatus(r))
  }
  const payTag=r=>r.check?tag('Do sprawdzenia','warn'):r.overdue?tag('Po terminie · '+cash(r.overdue),'bad'):r.left<0?tag('Nadpłata','info'):r.left===0?tag('Rozliczono','good'):tag(r.paid?'Częściowa wpłata':'Do zapłaty')
  const figures=r=>'<div class="wf-facts">'+stat('Wartość brutto',cash(r.gross))+stat(r.doc?'Zaliczka wg umowy':'Domyślnie 50%',cash(r.deposit))+stat('Wpłacono',cash(r.paid))+stat(r.left<0?'Nadpłata':'Pozostało',cash(Math.abs(r.left)))+'</div>'
  const basis=r=>[r.doc?'Umowa '+r.doc.number+(!r.doc.method?' · brak potwierdzenia':''):'Wg oferty '+r.a.title,
    r.missing?'Do zaliczki brakuje '+cash(r.missing):'',r.z.advance_due?'Zaliczka do '+date(r.z.advance_due):'',r.z.final_due?'Całość do '+date(r.z.final_due):''].filter(Boolean).join(' · ')
  function history(r){
   const old=r.z.legacy?'<div class="wf-line">'+sub('Zaliczka z realizacji · '+date(r.z.legacy_day))+'<b>'+cash(r.z.legacy)+'</b></div>':''
   const manual=r.z.manual.map(t=>'<div class="wf-line"><div><b>'+e(t.label)+'</b>'+sub('Do uzgodnienia · '+date(t.day)+' · '+cash(t.cents))+'</div>'+(r.c.archived_at?'':btn('link','Uzgodnij',t.id))+'</div>').join('')
   const entries=r.z.entries.map(t=>'<div class="wf-line"><div><b>'+e(categories[t.category]+' · '+t.reference)+'</b>'+sub([date(t.paid),t.number,t.voided?'Cofnięto · '+t.reason:''].filter(Boolean).join(' · '))+'</div><b>'+(t.voided||t.category==='skip'?'<del>'+cash(t.cents)+'</del>':cash(t.cents))+'</b>'+(!t.voided&&!r.c.archived_at?btn('void','Cofnij',t.id):'')+'</div>').join('')
   return (manual?'<p class="wf-warn">Wpisy ręczne czekają na uzgodnienie. Do tego czasu saldo ich nie uwzględnia.</p>'+manual:'')+
    (old||entries?'<details '+(onCard?'open':'')+'><summary>Historia wpłat ('+(r.z.entries.length+(r.z.legacy?1:0))+')</summary>'+old+entries+'</details>':'')
  }
  function payment(r){
   const editable=!r.c.archived_at
   return group(r,figures(r)+sub(basis(r))+
    (r.check&&!r.z.manual.length?'<p class="wf-warn">Sprawdź powiązanie z umową i ofertą przed rozliczeniem.</p>':'')+history(r),
    (editable?action(r,'add','+ Wpłata','wf-primary')+action(r,'terms','Terminy płatności'):'')+
    (r.doc?btn('read','Umowa',r.doc.id):action(r,'documents','Dokumenty'))+(!onCard?action(r,'payments','Karta rozliczeń'):''),payTag(r))
  }
  function install(r){
   const status=r.finished?tag('Po montażu','good'):r.ready?tag('Gotowe do montażu','good'):tag('Do przygotowania','warn')
   const body='<div class="wf-checks">'+r.checks.map(([ok,label,key],i)=>action(r,key,(ok?'✓  ':'○  ')+label,'wf-check '+(ok?'good':i<5||r.finished?'warn':''))).join('')+'</div>'
   return group(r,body,action(r,'install','Edytuj realizację','wf-primary')+action(r,'documents','Dokumenty')+action(r,'payments','Rozliczenia')+action(r,'service','Serwis'),status)
  }
  function draw(){
   const mode=state.mode,base=all[mode],words=norm(state.query).split(/\s+/)
   const pool=base.filter(r=>(!state.owner||r.owner===state.owner)&&words.every(w=>r.index.includes(w)))
   shown=pool.filter(r=>filter(r,state.filter))
   const order=r=>mode==='docs'?(r.due||'9999'):(mode==='jobs'?r.p?.scheduled_at:r.overdue?'0000':r.missing&&r.z.advance_due||r.z.final_due)||'9999'
   shown.sort((a,b)=>order(a).localeCompare(order(b))||(mode==='docs'?b.d.issued.localeCompare(a.d.issued):a.c.name.localeCompare(b.c.name,'pl')))
   q('.wf-filters').innerHTML=Object.entries(filters[mode]).map(([k,t])=>btn('filter',t+' · '+pool.filter(r=>filter(r,k)).length,k,k===state.filter?'wf-current':'')).join('')
   q('.wf-summary').textContent=mode==='payments'?('Do zapłaty '+cash(shown.reduce((n,r)=>n+Math.max(0,r.left),0))+'  ·  Po terminie '+cash(shown.reduce((n,r)=>n+r.overdue,0))+'  ·  Nadpłaty '+cash(shown.reduce((n,r)=>n+Math.max(0,-r.left),0))):mode==='docs'?'Termin odpowiedzi liczymy od ostatniej wysyłki z CRM. Umowy montażowe mają 14 dni, serwisowe 3 dni.':'Sprawdź każdy etap. Kliknij pozycję, aby otworzyć odpowiednią część karty.'
   q('.wf-list').innerHTML=(shown.slice(0,state.limit).map({docs:agreement,payments:payment,jobs:install}[mode]).join('')||
    '<p class="wf-empty">'+(pool.length||state.query||state.owner?'Brak wyników dla tych filtrów.':mode==='docs'?'Umowy pojawią się tutaj po zapisaniu na karcie klienta.':'Brak zaakceptowanych ofert w tym widoku.')+'</p>')+
    (shown.length>state.limit?btn('more','Pokaż więcej'):'')
  }
  function page(){
   if(!Object.hasOwn(tabs,state.mode))state.mode='docs'
   if(!Object.hasOwn(filters[state.mode],state.filter))state.filter='all'
   const owners=[...new Set(all.rows.filter(r=>!r.c.archived_at).map(r=>r.owner))].sort((a,b)=>a.localeCompare(b,'pl'))
   if(!owners.includes(state.owner))state.owner=''
   slot.innerHTML='<div class="wf-title"><h1>Umowy i realizacje</h1>'+btn('reload','Odśwież')+'</div><div class="wf-tabs">'+Object.entries(tabs).map(([k,label])=>btn('tab',label+'  ·  '+all[k].length,k,state.mode===k?'wf-selected':'')).join('')+
    '</div><div class="wf-tools"><input aria-label="Szukaj w rejestrze" type="search" placeholder="Klient, adres, nr umowy, oferta lub wpłata" value="'+e(state.query)+'"><select aria-label="Opiekun" data-wf-owner><option value="">Wszyscy opiekunowie</option>'+owners.map(o=>'<option '+(o===state.owner?'selected':'')+'>'+e(o)+'</option>').join('')+'</select></div><div class="wf-filters"></div><p class="wf-summary" role="status"></p><div class="wf-list"></div>'
   q('input').oninput=ev=>{state.query=ev.target.value;state.limit=25;draw()}
   q('[data-wf-owner]').onchange=ev=>{state.owner=ev.target.value;state.limit=25;draw()}
   draw()
  }
  function show(){
   if(where==='page')return page()
   if(where==='home'){
    const due=all.docs.filter(r=>r.soon).length,late=all.docs.filter(r=>r.late).length,debt=all.payments.filter(r=>r.overdue).length
    slot.innerHTML=(late||due||debt)?'<div class="wf-remind"><b>Wymagają uwagi</b>'+(late?btn('urgent','Umowy po terminie · '+late,'late'): '')+(due?btn('urgent','Odpowiedź do 2 dni · '+due,'soon'):'')+(debt?btn('urgent','Zaległe płatności · '+debt,'debt'):'')+'</div>':''
    return
   }
   const rows=all.rows.filter(r=>r.data&&(!xid||r.x.id===xid)&&r.c.id===client)
   if(where==='summary'){
    const r=rows[0]
    slot.innerHTML=r?figures(r)+sub(basis(r))+'<div class="wf-foot">'+payTag(r)+action(r,'payments','Przejdź do rozliczeń')+'</div>':'Brak aktualnych danych rozliczenia.'
    return
   }
   slot.innerHTML='<div class="wf-title"><h2>Saldo inwestycji</h2>'+btn('reload','Odśwież')+'</div>'+(rows.map(payment).join('')||'<p class="wf-empty">Saldo pojawi się po zaakceptowaniu wariantu oferty.</p>')
  }
  async function load(saved=false){
   const t=++token
   if(where!=='home')slot.innerHTML='<small role="status">Pobieram aktualne dane…</small>'
   try{
    const data=await db.workflow('list',{...(xid?{job:xid}:{}),...(client?{client}:{})})
    if(!slot.isConnected||t!==token)return
    all=model(db,data)
    show()
    if(saved)slot.insertAdjacentHTML('afterbegin','<p class="wf-success" role="status">Zapisano zmiany w rozliczeniu.</p>')
   }catch{
    if(slot.isConnected&&t===token)slot.innerHTML='<div role="alert">'+(saved?'Zapisano. ':'')+'Nie udało się odświeżyć rejestru. '+btn('reload','Ponów')+'</div>'
   }
  }
  function edit(r,op,item){
   if(!r?.data||r.c.archived_at||slot.querySelector('dialog'))return
   const dlg=document.createElement('dialog'),z=r.z,old=op==='link',cancel=op==='void',dates=op==='terms'
   dlg.className='wf-dialog'
   const input=(key,label,type,value,extra='')=>'<label>'+label+'<input name="'+key+'" type="'+type+'" value="'+e(value??'')+'" '+extra+'></label>'
   const title=cancel?'Cofnij wpis':dates?'Terminy płatności':old?'Uzgodnij ręczny wpis':'Zarejestruj wpłatę'
   const base={job:r.x.id,client:r.c.id,offer:r.a.id,variant:r.a.accepted_variant,contract:r.doc?.id||null,version:z.version,id:cancel?item.id:crypto.randomUUID()}
   const options=Object.entries(categories).filter(([k])=>k!=='skip'||old).map(([k,t])=>'<option value="'+k+'" '+(k===(r.missing?'deposit':'final')?'selected':'')+'>'+e(t)+'</option>').join('')
   const content=cancel?'<p>'+e(item.reference)+' · '+cash(item.cents)+'</p><p>Wpis pozostanie w historii. Jego kwota nie będzie wliczana do salda.</p>'+input('reason','Przyczyna korekty','text','','minlength="3" maxlength="200" required'):
    dates?input('advance','Termin zaliczki','date',z.advance_due,'min="2000-01-01" max="9999-12-31"')+input('final','Termin zapłaty całości','date',z.final_due,'min="2000-01-01" max="9999-12-31"')+
     sub('Wpisz uzgodnione terminy. Puste pole wyłącza przypomnienie dla danej płatności.'):
    (old?'<p>'+e(item.label)+'</p>'+sub('Jeżeli ta kwota jest już w saldzie, wybierz „Pominięty duplikat”.'):'')+
    '<label>Rodzaj wpłaty<select name="category">'+options+'</select></label>'+
    input('amount','Kwota brutto (zł)','text',old?(item.cents/100).toFixed(2).replace('.',','):'','required inputmode="decimal" maxlength="18" '+(old?'readonly':''))+
    input('paid','Data wpłaty','date',old?item.day:r.today,'required min="2000-01-01" max="'+e(r.today)+'"')+
    input('reference','Numer przelewu lub pokwitowania','text','','required maxlength="100" autocomplete="off"')+
    sub('Podaj unikalny numer operacji dla tej inwestycji. Nie wpisuj numeru konta.')
   dlg.innerHTML='<form><h2>'+title+'</h2><b>'+e(r.c.name)+'</b>'+sub(r.x.title+' · '+(r.doc?.number||r.a.title))+
    '<p class="wf-total">'+(r.left<0?'Nadpłata ':'Do zapłaty ')+cash(Math.abs(r.left))+'</p>'+content+'<p data-preview></p><label data-ack hidden><input type="checkbox" name="ack"><span></span></label><p role="alert"></p><div class="wf-foot">'+btn('close','Anuluj')+'<button type="submit" class="wf-primary">'+(cancel?'Cofnij wpis':'Zapisz')+'</button></div></form>'
   slot.append(dlg)
   const f=dlg.querySelector('form'),fields=f.elements,err=dlg.querySelector('[role=alert]'),save=f.querySelector('[type=submit]')
   const box=f.querySelector('[data-ack]')
   function warning(message){
    if(box.querySelector('span').textContent!==message)fields.ack.checked=false
    box.querySelector('span').textContent=message
    box.hidden=!message
    fields.ack.required=!!message
    return !message||fields.ack.checked
   }
   if(cancel)warning('Potwierdzam cofnięcie tego wpisu.')
   const dirty=()=>dlg.dataset.trDirty='1'
   const close=async()=>{if(!working&&(!dlg.dataset.trDirty||await CrmDialog.ask('Odrzucić niezapisane zmiany?')))dlg.close()}
   dlg.onclose=()=>dlg.remove()
   dlg.oncancel=ev=>{ev.preventDefault();close()}
   dlg.onclick=ev=>{ev.stopPropagation();if(ev.target.closest('[data-wf=close]'))close()}
   f.oninput=f.onchange=ev=>{
    ev.stopPropagation();dirty();err.textContent=''
    if(dates||cancel||ev.target===fields.ack)return
    warning('')
    const skip=fields.category.value==='skip'
    fields.reference.required=!skip;fields.reference.closest('label').hidden=skip
    const cashLeft=r.left-(skip?0:number(fields.amount.value))
    f.querySelector('[data-preview]').textContent=(cashLeft<0?'Nadpłata po zapisie · ':'Pozostanie · ')+cash(Math.abs(cashLeft))
   }
   f.onsubmit=async ev=>{
    ev.preventDefault();ev.stopPropagation()
    if(working)return
    const value=k=>fields.namedItem(k).value.trim()
    const args={...base}
    err.textContent=''
    working=true;save.disabled=true
    try{
     if(dates){
      args.advance_due=value('advance')||null;args.final_due=value('final')||null
      if(args.advance_due&&args.final_due&&args.advance_due>args.final_due)throw Error('flow_dates')
     }else if(cancel){
      args.reason=value('reason')
      if(args.reason.length<3)throw Error('flow_reason')
      if(!fields.ack.checked)return
     }else{
      const k=value('category'),cents=number(value('amount')),paid=value('paid'),reference=k==='skip'?'Wpis ręczny · '+item.id:value('reference')
      if(!reference||!cents||!paid||paid>r.today)throw Error('flow_data')
      Object.assign(args,{category:k,cents,paid,reference,source:old?item.id:null})
      if(k!=='skip'){
       const used=z.entries.filter(t=>!t.voided&&t.category!=='skip')
       if(used.some(t=>refKey(t.reference)===refKey(reference)))throw Error('flow_duplicate')
       const same=used.some(t=>t.paid===paid&&t.cents===cents)||z.legacy===cents&&z.legacy_day===paid
       const notes=[]
       if(same)notes.push('Taka sama kwota z tą datą jest już w saldzie. Potwierdzam, że to odrębna wpłata.')
       if(cents>r.left)notes.push('Potwierdzam nadpłatę '+cash(cents-r.left)+'.')
       if(!warning(notes.join(' '))){fields.ack.focus();return}
       args.same=same
      }
     }
     if(!slot.isConnected||!dlg.open)return
     f.inert=true
     const ok=await db.workflow(cancel?'void':dates?'terms':'add',args)
     if(!ok?.ok)throw Error('flow_network')
     if(dlg.isConnected){delete dlg.dataset.trDirty;dlg.close();await load(true)}
    }catch(error){err.textContent=errors[error.message]||'Nie potwierdzono zapisu. Sprawdź historię przed ponowną próbą.'}
    finally{working=false;save.disabled=false;f.inert=false}
   }
   dlg.showModal()
  }
  slot.onclick=ev=>{
   const b=ev.target.closest('[data-wf]')
   if(!b||working)return
   ev.stopPropagation()
   const k=b.dataset.wf,id=b.dataset.value
   if(k==='reload')return load()
   if(k==='tab'){Object.assign(state,{mode:id,limit:25,filter:'all'});return page()}
   if(k==='filter'){Object.assign(state,{filter:id,limit:25});return draw()}
   if(k==='more'){state.limit+=25;return draw()}
   if(k==='urgent')return go('urgent',id)
   if(k==='read'||k==='proof'){
    const r=all.rows.find(t=>t.z.docs.some(d=>d.id===id))
    if(r)go(k,r,id)
    return
   }
   if(k==='link'||k==='void'){
    const list=k==='link'?'manual':'entries',r=all.rows.find(t=>t.z[list].some(p=>p.id===id))
    if(r)edit(r,k,r.z[list].find(p=>p.id===id))
    return
   }
   const r=all.rows.find(t=>t.x.id===id)
   if(k==='add'||k==='terms')return edit(r,k)
   if(r)go(k,r)
  }
  slot.classList.add('wf')
  load()
 }
 return {initial,mount,model,filter,number}
})()
