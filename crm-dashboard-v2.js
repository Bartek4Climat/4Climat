/* Pulpit opiera się wyłącznie na danych bieżącego obszaru pracy. */
const CrmDashboard=(()=>{
 'use strict'
 const paths={
  date:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18',
  late:'M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z',
  waiting:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
  missing:'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM12 8v3m0 3h.01',
  check:'m4 12 5 5L20 6',
  plus:'M12 5v14M5 12h14',
  add:'M14 20v-1a6 6 0 0 0-12 0v1M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 8v6m-3-3h6',
  task:'M9 4H5v17h14V4h-4M9 3h6v4H9zm0 10 2 2 4-4',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  next:'m9 6 6 6-6 6',
  open:'M6 18 18 6M7 6h11v11',
  phone:'M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-3-3 2a16 16 0 0 1-5-5l2-3Z',
  visit:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  service:'M21 7a6 6 0 0 1-7.7 6L6 20.3a2 2 0 0 1-3-3L10.5 10A6 6 0 0 1 18 3l-4 4 3 3z',
  install:'M3 5h18v11H3zM6 12h12M6 18v2m6-2v3m6-3v2',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  team:'M15 20a7 7 0 0 0-13 0M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7m1 3a6 6 0 0 1 5 6',
  shield:'M12 3 4 6v5q0 7 8 10 8-3 8-10V6zM9 11l2 2 4-4',
  note:'M4 4h16v12l-4 4H4zM8 9h8m-8 4h5m2 7v-5h5',
  close:'M6 6l12 12M18 6 6 18'
 }
 paths.today=paths.date+'m-12 5 2 2 4-4'
 const icon=(k,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.task)+'"/></svg>'
 const kind=k=>({Kontakt:'phone',Oferta:'waiting',Montaż:'install',Wizja:'visit',Serwis:'service',Spotkanie:'team',Notatka:'note',Dokument:'note',Zadanie:'task'}[k]||'date')
 const titles={day:'Plan dnia',today:'Na dziś',late:'Po terminie',calls:'Kontakty',future:'Od jutra',service:'Serwis',waiting:'Oferty bez decyzji',missing:'Bez kolejnego kroku'}
 const empty={late:'Nie ma zaległości.',today:'Na dziś nie ma już zaplanowanych działań.',day:'Brak zaległości i zadań na dziś.',future:'Nie ma zaplanowanych działań od jutra.',calls:'Nie ma zaplanowanych kontaktów.',service:'Nie ma otwartych wizyt serwisowych.',waiting:'Nie ma wysłanych ofert oczekujących na decyzję.',missing:'Wszystkie otwarte inwestycje mają zaplanowane działanie.'}
 const hints={late:'Niewykonane działania, których termin minął',today:'Trwające i nadchodzące działania na dziś',waiting:'Ostatnie wysłane oferty w otwartych inwestycjach',missing:'Otwarte inwestycje bez działania z terminem'}
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 // Rysunki wektorowe są dekoracją. Cena i etap pochodzą z inwestycji.
 function drawing(scope){
  const pump=scope?.includes('Pompa ciepła'),air=scope?.includes('Rekuperacja')
  const pic=pump?
   '<path d="M37 24h99v67H37zM37 24l21-10h99l-21 10m21-10v67l-21 10M37 29h99l21-10M111 29v62M46 91v5h13v-5m57 0v5h13v-5M117 36h13v8h-13z"/><g transform="translate(74 60)">'+
   repeat(6,i=>'<circle r="'+(5+4*i)+'"/>')+'<circle r="27"/>'+repeat(3,i=>'<path transform="rotate('+(i*120)+')" d="M4 0Q28 0 16-14Q4-22 0-5Z"/>')+
   '</g>'+repeat(6,i=>'<path d="M116 '+(54+5*i)+'h15M'+(139+3*i)+' '+(34-1.5*i)+'v49"/>'):
   air?'<path d="M36 32h105v56H36zM36 32l18-9h105l-18 9m18-9v56l-18 9M36 40h105l18-9M88 40v48M43 47h38v34H43zM95 47h38v34H95zM47 24V10h16v13m9 0V10h16v13m21 0V10h16v13m9 0V10h16v13"/><circle cx="62" cy="64" r="13"/><circle cx="114" cy="64" r="13"/>':
   '<g transform="matrix(1 -.22 0 1 13 52)"><path d="M2 5Q2 0 8 0H142Q151 0 151 10V42Q151 49 143 49H9Q2 49 2 42Z" fill="#eefaff"/>'+
   '<path d="M4 1l17-6q3-1 8-1h130q10 0 10 10v32q0 6-6 8l-17 5m0-47 18-6M4 7q2-4 7-4h128q8 0 8 8v25l-3 9H8l-4-9Z"/>'+
   '<path d="M5 30h141M5 34h141M14 35h124l-5 10H19zM7 46h136M125 9h14m-12 3h7M2 23h2m143 0h4m-12 15 9 4m4-8 17-6" />'+
   '<path d="M17 38h118l-2 4H19z" fill="#70afbb" fill-opacity=".4"/>'+repeat(12,i=>'<path d="M'+(23+9.5*i)+' 38l2 4"/>')+
   '<path d="M15 35 9 43m129-8 6 8M23 45l3 5h96l7-5M156 3v39M160 4v36"/></g>'
  return '<svg class="d2-art" viewBox="0 0 194 114" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">'+
   '<g opacity=".54" stroke-width=".7"><path stroke-dasharray="3 4" d="M10 10h174v94H10z"/><path d="M10 4v12M4 10h12m162 0h12m-6-6v12M4 104h12m-6-6v12m168-6h12m-6-6v12"/></g>'+pic+'</svg>'
 }
 function mount(ctx){
  const {root,db,all,stages,now,esc:e,state}=ctx
  const el=root.querySelector('#d2')
  const btn=(label,cmd,key='',ic='',cls='')=>'<button type="button" aria-label="'+e(label)+'" class="d2-btn '+cls+(ic==='arrow'?' d2-reverse':'')+'" data-cmd="'+cmd+'" data-key="'+e(key)+'">'+(ic?icon(ic):'')+'<span>'+e(label)+'</span></button>'
  const link=(text,id,cls='')=>'<button type="button" class="d2-link '+cls+'" data-cmd="deskCard" data-key="'+e(id)+'">'+e(text)+icon('open',15)+'</button>'
  const date=t=>new Date(t).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',...(new Date(t).getFullYear()!==now.getFullYear()?{year:'numeric'}:{})})
  const time=t=>new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
  const when=t=>date(t)===date(now)?'Dziś':date(t)
  const shared=c=>db.links?.get(c.id)||[]
  const eligible=c=>!c.archived_at&&!c.merged_into
  const scopeFilter=c=>state.scope==='all'||(state.scope==='mine'?c.owner_id===db.calendarOwner:shared(c).length>0)
  const projectMap=new Map(db.investments.map(x=>[x.id,x]))
  const clientMap=new Map(db.clients.map(c=>[c.id,c]))
  const belongs=a=>clientMap.has(a.client_id)&&projectMap.get(a.investment_id)?.client_id===a.client_id
  const phone=c=>{
   const raw=String(c?.phone||'').trim(),n=raw.replace(/[ ().-]/g,'')
   return /^\+?\d{6,15}$/.test(n)?'<a href="tel:'+n+'">'+icon('phone',15)+e(raw)+'</a>':''
  }
  const who=c=>{
   const raw=String(c?.email||'').trim()
   const mail=/^[^\s?&#%]+@[^\s?&#%]+$/.test(raw)?'<a href="mailto:'+e(raw)+'">'+icon('mail',15)+'E-mail</a>':''
   return phone(c)+mail
  }
  const limit=Number(db.settings?.notifications?.limit)||5
  const keyOf=r=>r.a?(r.team?'event':r.a.serviceSystem?'visit':r.a.installation?'install':'action')+':'+r.a.id:'job:'+r.x.id
  function selectRows(){
   const base=dailyModel(db,all,stages,now)
   for(const k of Object.keys(base))base[k]=base[k].filter(r=>r.team?state.scope==='all':(r.a?!r.c.merged_into:eligible(r.c))&&scopeFilter(r.c))
   base.service=[...base.day,...base.future].filter(r=>r.a.kind==='Serwis')
   return base
  }
  function stageBar(x){
   const order=stages.indexOf(x.stage)
   if(order<0||x.stage==='Utracona')return ''
   const last=order===7
   const index=[0,0,1,2,2,3,4,4][order]
   return '<div class="d2-track" aria-hidden="true">'+['Zapytanie','Wycena','Oferta','Akceptacja','Montaż'].map((name,i)=>
    '<span class="'+(i<index||last?'past':i===index?'here':'')+'"><i>'+(i<index||last?icon('check',13):'')+'</i>'+name+'</span>').join('')+'</div>'
  }
  function project(r){
   const {x,c}=r
   if(!x)return ''
   const a=r.offer||investmentOffer(db.actions.filter(t=>t.client_id===c.id&&t.investment_id===x.id))
   const amount=a&&(a.quote?.variants?.length||a.amount_cents!=null)?Quote.price(a):''
   const people=shared(c)
   const owner=clientOwner(c,db)
   const desc=[c.archived_at&&'Karta archiwalna',owner&&'Opiekun · '+owner,people.length&&'Współpraca · '+people.map(p=>p.mine?'Ty':p.name).filter(Boolean).join(', ')].filter(Boolean).join('   /   ')
   const cost=a?.accepted_variant!=null?'Zaakceptowana oferta brutto':a?.sent_at?'Wysłana oferta brutto':'Ostatnia wycena brutto'
   const scope=x.scope||[]
   const expiry=r.offer&&offerExpiry(r.offer.quote,now)
   return '<section class="d2-box d2-job"><div class="d2-flex"><span class="d2-stage" data-stage-index="'+stages.indexOf(x.stage)+'">'+e(x.stage||'Bez etapu')+'</span>'+
    link('Karta klienta',x.id)+'</div><div class="d2-job-body"><div><h3>'+e(x.title)+'</h3>'+
    (x.address?'<div class="d2-place">'+icon('visit',15)+e(x.address)+'</div>':'')+
    (amount?'<small>'+cost+'</small><strong class="d2-price">'+e(amount)+'</strong>':'<small>'+e(scope.join(' · ')||'Bez wyceny')+'</small>')+
    (expiry?'<small class="'+(expiry.left<=0?'d2-red':'')+'">'+e(expiry.description)+(expiry.left<0||expiry.left>1?' '+e(expiry.date):'')+'</small>':'')+
    '</div>'+drawing(scope)+'</div>'+stageBar(x)+(desc?'<small class="d2-owner">'+e(desc)+'</small>':'')+'</section>'
  }
  function detail(r){
   if(!r)return ''
   const {a,c,x,team,group,at,running,offer,contact,next}=r
   const label=a?(running?'W toku':group==='late'?'Po terminie':state.picked?'Wybrane działanie':'Najbliższe działanie'):offer?'Oferta bez decyzji':'Bez kolejnego kroku'
   let actions='',sub=''
   if(a){
    if(team)actions=btn('Wykonano','doneEvent',a.id,'check','d2-main')+btn('Edytuj','editEvent',a.id,'date')
    else if(a.serviceSystem)actions=btn('Otwórz serwis','serviceOpen',a.serviceSystem,'service','d2-main')+btn('Kalendarz','page','Kalendarz','date')
    else if(a.installation)actions=btn('Realizacja','installation',x.id,'install','d2-main')+btn('Kalendarz','page','Kalendarz','date')
    else actions=btn('Wykonano','done',a.id,'check','d2-main')+(planCanMove(a)?btn('Przełóż','deskMove',a.id,'date'):btn('Karta klienta','deskCard',x.id,'open'))
    sub=when(at)+', '+time(at)+(a.ends_at?' – '+(date(a.ends_at)===date(at)?'':date(a.ends_at)+' ')+time(a.ends_at):'')
   }else{
    const planned=contact||next
    sub=planned?planned.a.kind+' · '+when(planned.at)+', '+time(planned.at):offer?'Wysłano '+date(offer.sent_at):'Brak ustalonego terminu'
    actions=contact?btn('Przełóż kontakt','deskMove',contact.a.id,'date','d2-main'):btn('Zaplanuj kontakt',offer?'follow':'dailyCall',offer?.id||x.id,'date','d2-main')
    if(offer)actions+=btn('Oferta','openQuote',offer.id,'waiting')
   }
   const headline=a?.title||offer?.title||'Zaplanuj kontakt'
   return '<section class="d2-box d2-active"><div class="d2-label">'+icon(a?kind(a.kind):offer?'waiting':'phone',20)+e(label)+'</div>'+
    '<h2>'+e(headline)+'</h2><div class="d2-meta"><span>'+e(sub)+'</span>'+(team?'<span>'+e(a.location||'Zespół')+'</span>':link(c.name,x.id,'d2-customer'))+'</div>'+
    (c&&who(c)?'<div class="d2-contact">'+who(c)+'</div>':'')+
    '<div class="d2-actions">'+actions+'</div></section>'+project(r)
  }
  function item(r,id,on,after){
   const {a,c,x,team,at,group,running,offer,contact}=r
   const primary=a?time(at):offer?date(offer.sent_at):x.created_at?date(x.created_at):'—'
   const secondary=a?(running?'W toku':when(at)):offer?'Wysłano':'Utworzono'
   const title=a?a.title:c.name
   const subtitle=a?team?['Zespół',a.location]:[c.name,x.title]:[x.title,offer?.title||x.stage]
   const label=a?.kind||(offer?'Oferta':'Kontakt')
   const note=group==='late'?'Po terminie':contact?'Kontakt '+when(contact.at).toLowerCase():''
   return '<div class="d2-row'+(after?' d2-after':'')+(on?' d2-current':'')+'" data-status="'+(group||'sale')+'">'+
    '<button type="button" data-d2-row="'+e(id)+'" aria-pressed="'+!!on+'"'+(on?' aria-controls="d2-preview"':'')+' title="'+e([title,...subtitle].filter(Boolean).join(' · '))+'">'+
     '<span class="d2-time"><strong>'+e(primary)+'</strong><span>'+e(secondary)+'</span></span>'+
     '<span class="d2-kind" data-icon="'+kind(label)+'" title="'+e(label)+'">'+icon(kind(label),18)+'</span>'+
     '<span class="d2-text"><b>'+e(title||label)+'</b><span>'+e(subtitle.filter(Boolean).join(' · '))+'</span></span>'+
     (note?'<span class="d2-flag">'+e(note)+'</span>':'')+
     '<span class="d2-chevron">'+icon('next',16)+'</span></button>'+
     (x?'<button type="button" class="d2-jump" data-cmd="deskCard" data-key="'+e(x.id)+'" title="Karta klienta" aria-label="Karta klienta · '+e(c.name)+'">'+icon('open',17)+'</button>':'')+'</div>'
  }
  function heading(){
   const stamp=now.toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
   return '<div class="d2-top"><div><h1>Pulpit</h1><span>'+icon('date',16)+e(stamp)+'</span></div><div class="d2-tools">'+btn('Nowy klient','newClient','','add')+btn('Zadanie','newTask','','task')+btn('Nowa oferta','start','','plus','d2-main')+'</div></div>'
  }
  let lists=selectRows()
  function week(){
   const days=new Map()
   for(let i=0;i<7;i++){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12)
    days.set(planDay(d),{d,n:0})
   }
   for(const r of [...lists.today,...lists.future]){
    const cell=days.get(planDay(r.running?now:new Date(r.at)))
    if(cell)cell.n++
   }
   const strip=Array.from(days,([key,{d,n}])=>{
    const title=d.toLocaleDateString('pl-PL',{weekday:'long',month:'long',day:'numeric'})
    return '<button type="button" class="'+(n?'d2-booked':'')+'" data-cmd="deskDay" data-key="'+key+'" title="Otwórz kalendarz · '+title+'" aria-label="'+title+' · nadchodzące działania w planie '+n+'">'+
     '<span>'+(key===planDay(now)?'Dziś':d.toLocaleDateString('pl-PL',{weekday:'short'}))+'</span><b>'+d.getDate()+'</b><small>'+n+'</small></button>'
   }).join('')
   return '<div class="d2-week d2-after"><div class="d2-flex"><b>Najbliższe 7 dni</b><small>Działania w planie</small></div><div>'+strip+'</div></div>'
  }
  function board(){
   const filter=state.filter,short=['late','today','waiting','missing'],pin=short.includes(filter)
   const fallback=filter==='day'&&!lists.day.length&&lists.future.length
   const rows=fallback?lists.future:lists[filter]
   const visible=rows.slice(0,state.limit)
   let index=visible.findIndex(r=>keyOf(r)===state.picked)
   if(index===-1){index=0;state.picked=''}
   const current=visible[index],compact=area.clientWidth<=810
   const expanded=current&&(!compact||!!state.picked)
   const tiles=short.map(k=>'<button type="button" class="d2-tile" data-d2-filter="'+k+'" title="'+e(hints[k])+'" aria-pressed="'+(k===filter)+'"><span class="d2-badge">'+icon(k,22)+'</span><span class="d2-caption">'+titles[k]+'</span><b>'+lists[k].length+'</b>'+icon(k===filter?'close':'next',16)+'</button>').join('')
   const tabs=['day','calls','future','service'].map(k=>'<button type="button" data-d2-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+titles[k]+'</button>').join('')
   const scope=db.calendarOwner?'<select data-d2-scope aria-label="Zakres planu i liczników">'+[['all','Wszystkie sprawy'],['mine','Moi klienci'],['shared','Wspólne karty']].map(([key,title])=>'<option value="'+key+'"'+(key===state.scope?' selected':'')+'>'+title+'</option>').join('')+'</select>':''
   const head='<div class="d2-plan-head"><div class="d2-flex"><h2 aria-live="polite">'+(fallback?'Najbliższe terminy':({day:'Do zrobienia',calls:'Zaplanowane kontakty',service:'Wizyty serwisowe',future:'Nadchodzące terminy'}[filter]||titles[filter]))+' <em>'+rows.length+'</em></h2>'+scope+'</div>'+
    '<div class="d2-nav"><div>'+tabs+'</div>'+btn('Kalendarz','page','Kalendarz','date','d2-plain')+'</div>'+
    (pin?'<div class="d2-hint">'+e(hints[filter])+ '<button type="button" data-d2-filter="day" aria-label="Wróć do planu dnia">'+icon('close',16)+'</button></div>':fallback?'<div class="d2-hint">'+empty.day+'</div>':'')+'</div>'
   const info=(state.scope==='shared'&&db.shareOffline?'Nie udało się sprawdzić współpracy. Odśwież dane.':filter==='service'&&db.svcError?'Brak połączenia z serwisem.':empty[filter])
   const blank='<div class="d2-blank">'+drawing([])+'<h3>'+e(info)+'</h3>'+
    (state.scope!=='all'?'<button type="button" data-d2-all>Wszystkie sprawy</button>':filter==='day'?(lists.waiting.length?'<button type="button" data-d2-filter="waiting">Oferty bez decyzji ('+lists.waiting.length+')</button>':btn('Dodaj zadanie','newTask','','plus')):'<button type="button" data-d2-filter="day">Wróć do planu dnia</button>')+'</div>'
   const tail=rows.length>visible.length?'<button type="button" class="d2-more d2-after" data-d2-more>Pokaż więcej ('+(rows.length-visible.length)+')</button>':''
   const focus=expanded?'<div id="d2-preview" role="region" aria-label="Szczegóły sprawy">'+detail(current)+'</div>':''
   return '<div class="d2-metrics">'+tiles+'</div><div class="d2-grid'+(current?'':' d2-empty')+'"><div class="d2-plan d2-box">'+head+
    '<div class="d2-list">'+(visible.map((r,i)=>item(r,keyOf(r),expanded&&i===index,expanded&&i>index)).join('')||blank)+tail+'</div>'+
    (visible.length>0&&visible.length<=3&&current?.x?week():'')+'<div class="d2-foot d2-after">'+btn('Wszystkie zadania','page','Zadania','arrow','d2-plain')+'</div></div>'+focus+'</div>'
  }
  function recent(){
   const history=[]
   for(const a of db.actions){
    if(!belongs(a))continue
    const c=clientMap.get(a.client_id)
    if(!eligible(c))continue
    const stamp=a.kind==='Kontakt'&&a.done&&a.contacted_at||a.kind==='Oferta'&&a.sent_at||a.created_at
    if(!Number.isFinite(Date.parse(stamp)))continue
    const text=a.kind==='Kontakt'&&a.done&&a.contacted_at?'Wykonano kontakt':a.kind==='Oferta'&&a.sent_at?'Wysłano ofertę':a.kind
    history.push({a,c,text,stamp})
   }
   const rows=history.sort((a,b)=>Date.parse(b.stamp)-Date.parse(a.stamp)).slice(0,4)
   return '<section class="d2-box d2-recent"><div class="d2-flex"><h2>Ostatnia aktywność</h2>'+btn('Klienci','page','Klienci','arrow','d2-plain')+'</div>'+
    (rows.map(({a,c,text,stamp})=>'<button type="button" data-cmd="deskHistory" data-key="'+e(a.investment_id)+'" class="d2-history">'+icon(kind(a.kind))+
     '<span><b>'+e(text)+' · '+e(c.name)+'</b><small>'+e(a.title)+'</small></span><time>'+when(stamp)+', '+time(stamp)+'</time>'+icon('next',15)+'</button>').join('')||
     '<p class="d2-note">Tutaj pojawią się ostatnie wpisy z kart klientów.</p>')+'</section>'
  }
  function maintenance(){
   const source=typeof ServiceDesk!=='undefined'&&typeof ServiceDesk.counts==='function'
   const stats=source&&!db.svcError?ServiceDesk.counts(db):null
   const blocks=stats?[['late','Zaległe przeglądy','late'],['soon','Przeglądy do 30 dni','date'],['expires','Koniec gwarancji do 30 dni','shield']].map(([key,title,ic])=>
    '<button type="button" class="d2-service" data-cmd="servicePage" data-key="'+key+'">'+icon(ic)+
    '<span>'+title+'</span><b>'+stats[key]+'</b>'+icon('next',16)+'</button>'):[]
   const result=!stats?'<p role="alert">Nie pobrano terminów. Otwórz moduł Serwis i spróbuj ponownie.</p>':blocks.join('')
   return '<section class="d2-box d2-maint"><div class="d2-flex"><h2>Serwis</h2>'+btn('Baza urządzeń','servicePage','all','arrow','d2-plain')+'</div>'+result+
    '<div class="d2-bottom">'+btn('Przypomnienia e-mail','reminders','','mail')+'</div></section>'
  }
  function reports(){
   return '<div class="d2-secondary">'+recent()+maintenance()+'</div><div class="d2-flex d2-sales"><h2>Sprzedaż</h2>'+btn('Lejek sprzedaży','page','Lejek sprzedaży','arrow','d2-plain')+'</div>'+caseDashboard(db,now)+activityCharts(db,now,e)
  }
  el.innerHTML=heading()+'<div class="d2-board"></div>'+reports()
  const area=el.querySelector('.d2-board')
  function draw(){
   area.innerHTML=board()
   const list=area.querySelector('.d2-list')
   list.scrollTop=state.scroll
   list.onscroll=()=>{if(list.isConnected)state.scroll=list.scrollTop}
  }
  function reset(){
   state.picked='';state.scroll=0;state.limit=limit
  }
  function pick(id,keyboard=false){
   const before=[...area.querySelectorAll('[data-d2-row]')].find(n=>n.dataset.d2Row===id)
   if(!before)return
   const top=before.getBoundingClientRect().top
   const small=area.clientWidth<=810
   state.picked=small&&state.picked===id?'':id;draw()
   const active=[...area.querySelectorAll('[data-d2-row]')].find(n=>n.dataset.d2Row===id)
   if(!active)return
   if(keyboard)active.focus({preventScroll:true})
   if(small){
    const y=active.getBoundingClientRect().top
    window.scrollBy(0,y-(state.picked?Math.max(12,Math.min(top,innerHeight*.28)):top))
   }else if(keyboard)active.scrollIntoView({block:'nearest'})
  }
  area.onclick=event=>{
   const t=event.target.closest('button')
   if(!t||t.hasAttribute('data-cmd'))return
   if(t.hasAttribute('data-d2-row'))return pick(t.dataset.d2Row,event.detail===0)
   const k=t.dataset.d2Filter
   if(k){
    state.filter=state.filter===k?'day':k;reset()
   }else if(t.hasAttribute('data-d2-more'))state.limit+=10
   else if(t.hasAttribute('data-d2-all')){state.scope='all';reset()}
   else return
   if(t.hasAttribute('data-d2-all'))lists=selectRows()
   const prior=area.querySelectorAll('[data-d2-row]').length
   draw()
   if(t.hasAttribute('data-d2-more')){
    const next=area.querySelectorAll('[data-d2-row]')[prior]
    next?.scrollIntoView({block:'nearest'});if(!event.detail)next?.focus({preventScroll:true})
   }else if(!event.detail)area.querySelector('[data-d2-filter][aria-pressed=true]')?.focus({preventScroll:true})
  }
  area.onkeydown=ev=>{
   if(!['ArrowDown','ArrowUp'].includes(ev.key)||!ev.target.matches('[data-d2-row]'))return
   ev.preventDefault()
   const buttons=[...area.querySelectorAll('[data-d2-row]')]
   const next=buttons[buttons.indexOf(ev.target)+(ev.key==='ArrowDown'?1:-1)]
   if(next)pick(next.dataset.d2Row,true)
  }
  area.onchange=ev=>{
   if(!ev.target.hasAttribute('data-d2-scope'))return
   state.scope=ev.target.value;lists=selectRows();reset();draw()
   area.querySelector('[data-d2-scope]')?.focus({preventScroll:true})
  }
  draw()
  let narrow=area.clientWidth<=810
  if(typeof ResizeObserver!=='undefined'){
   const observer=new ResizeObserver(()=>{
    if(!area.isConnected){observer.disconnect();return}
    const small=area.clientWidth<=810
    if(small!==narrow){narrow=small;draw()}
   })
   observer.observe(area)
  }
 }
 function initial(db){return {scope:'all',filter:'day',picked:'',limit:Number(db.settings?.notifications?.limit)||5,scroll:0}}
 return {mount,initial}
})()
