// 4Climat · podwykonawcy
const CrewDesk=(()=>{
function validNip(nip){
 return /^\d{10}$/.test(nip)&&nip!=='0000000000'&&[6,5,7,2,3,4,5,6,7].reduce((n,w,i)=>n+w*Number(nip[i]),0)%11===Number(nip[9])
}
 const digits=v=>String(v||'').trim().replace(/^PL\s*/i,'').replace(/[\s-]/g,'')
 const date=v=>v?String(v).split('-').reverse().join('.'):'—'
 const day=ms=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date(ms))
 const money=n=>(n/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})
 const days=(until,today)=>Math.round((Date.parse(until)-Date.parse(today))/86400000)
 const amount=raw=>{
  const str=String(raw).trim().replace(',','.')
  return /^\d{1,9}(\.\d{1,2})?$/.test(str)?Math.round(Number(str)*100):0
 }
 const actions=(records,today)=>records.filter(p=>!p.archived&&p.expires&&days(p.expires,today)<=30)
 function balances(bills,today){
  const summary={open:0,late:0,paid:0}
  for(const b of bills){
   if(b.voided)continue
   if(b.paid)summary.paid+=b.total
   else{summary.open+=b.total;if(b.due_on&&b.due_on<today)summary.late+=b.total}
  }
  return summary
 }
 function history(list,c){
  const key=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ')
  return list.filter(p=>p.contractor_id?p.contractor_id===c.id:key(p.contractor)===key(c.name))
    .sort((a,b)=>String(b.scheduled_at||'').localeCompare(String(a.scheduled_at||'')))
 }
 function lookup(form,db,esc){
  const n=form.elements.nip,go=form.querySelector('[data-find-nip]'),out=form.querySelector('[data-find-preview]')
  let pending=0
  n.oninput=()=>{pending++;out.replaceChildren();go.disabled=false}
  go.onclick=async()=>{
   const nip=digits(n.value),ticket=++pending
   if(!validNip(nip)){out.textContent='Wpisz poprawny, dziesięciocyfrowy NIP.';n.focus();return}
   go.disabled=true;out.textContent='Szukam firmy…'
   try{
    const reply=await db.crewLookup(nip)
    if(ticket!==pending||!form.isConnected||digits(n.value)!==nip)return
    const r=reply.company
    if(!r||reply.nip!==nip){out.textContent='Brak jednoznacznego wyniku. Możesz wpisać dane ręcznie.';return}
    const regon=/^\d{9}(\d{5})?$/.test(r.regon||'')?r.regon:''
    out.innerHTML='<div class="cd-preview"><small>'+esc(r.source)+'</small><strong>'+esc(r.name)+'</strong><div>'+esc(r.address||'Brak adresu')+'</div>'+(regon?'<div>REGON '+esc(regon)+'</div>':'')+'<small>Sprawdź, czy podany adres jest adresem siedziby. Wstawienie danych zastąpi uzupełnione pola nazwy, adresu i REGON, o ile rejestr je zwrócił.</small><button type="button" data-apply>Wstaw dane do formularza</button></div>'
    out.querySelector('[data-apply]').onclick=()=>{
     if(ticket!==pending||digits(n.value)!==nip)return
     if(r.name.length>150||r.address?.length>500){out.textContent='Nazwa lub adres jest zbyt długi. Uzupełnij pola ręcznie.';return}
     if(r.name)form.elements.namedItem('name').value=r.name
     if(r.address)form.elements.registered_address.value=r.address
     if(regon)form.elements.regon.value=regon
     out.textContent='Wstawiono dane. Sprawdź je przed zapisaniem firmy.'
    }
   }catch{if(ticket===pending)out.textContent='Rejestr jest chwilowo niedostępny. Spróbuj później lub uzupełnij dane ręcznie.'}
   finally{if(ticket===pending)go.disabled=false}
  }
 }
 async function fileOf(file){
  if(!file?.name)return {}
  if(file.size<8||file.size>5242880||file.name.length>220)throw Error('file')
  const bytes=new Uint8Array(await file.arrayBuffer())
  const starts=seq=>seq.every((v,i)=>bytes[i]===v)
  if(!(/\.pdf$/i.test(file.name)&&starts([37,80,68,70,45])||/\.png$/i.test(file.name)&&starts([137,80,78,71,13,10,26,10])||/\.jpe?g$/i.test(file.name)&&starts([255,216,255])))throw Error('file')
  let raw=''
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return {filename:file.name,data:btoa(raw)}
 }
 function saveFile(bytes,name){
  const data=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}))
  a.download=name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function paperStatus(p,today){
  if(p.archived)return ['W archiwum','']
  if(p.expires&&p.expires<today)return ['Termin minął','late']
  if(p.starts&&p.starts>today)return ['Od '+date(p.starts),'']
  if(!p.expires)return ['Bez daty końcowej','']
  const d=days(p.expires,today)
  return d<=30?[d?'Do końca '+d+' dni':'Wygasa dziś','soon']:['Do '+date(p.expires),'ok']
 }

 function details(ctx,c,start,onReturn){
  const {root,db,esc}=ctx
  const dlg=document.createElement('dialog')
  dlg.className='cd-dialog'
  root.querySelector('.cx').append(dlg)
  const q=sel=>dlg.querySelector(sel),today=day(Date.now())
  const btn=(id,label,cls='')=>'<button type="button" class="'+cls+'" data-do="'+esc(id)+'">'+esc(label)+'</button>'
  const badge=(s,cls='')=>'<span class="cd-badge '+cls+'">'+esc(s)+'</span>'
  const empty=t=>'<p class="cd-empty">'+esc(t)+'</p>'
  const val=(t,v,cls='')=>'<div class="'+cls+'"><small>'+esc(t)+'</small><b>'+esc(v)+'</b></div>'
  const card=(title,tag,body,controls='')=>'<section class="cd-line"><div class="cd-row"><strong>'+esc(title)+'</strong>'+tag+'</div>'+body+(controls?'<div class="cd-row cd-end">'+controls+'</div>':'')+'</section>'
  const options=(list,v)=>list.map(t=>'<option '+(t===v?'selected':'')+'>'+esc(t)+'</option>').join('')
  const dateLine=v=>v?new Date(v).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'}):'Bez terminu'
  const job=id=>db.investments?.find(i=>i.id===id)
  const jobName=id=>{const x=job(id);return x?[x.title,x.address].filter(Boolean).join(' · ')||'Inwestycja':'Inwestycja poza listą'}
  let tab=start||'jobs',model={rates:[],papers:[],bills:[],finance:false},plans=[],archive=false,filter='',busy=false,dirty=false,editing=null,failed=false
  const manager=db.manageCrews&&db.crewDesk
  dlg.innerHTML='<div class="cd-head"><div><small>PODWYKONAWCA</small><h2>'+esc(c.name)+'</h2></div>'+btn('close','Zamknij')+'</div><div class="cd-tabs"></div><div class="cd-content"></div><div class="cd-notice" role="status"></div>'
  const body=q('.cd-content'),tabs=q('.cd-tabs')
  const note=(msg='',bad=false)=>{const box=q('.cd-notice');box.textContent=msg;box.classList.toggle('cd-error',bad)}
  const close=async()=>{if(!busy&&(!dirty||await CrmDialog.ask('Zamknąć bez zapisywania zmian?')))dlg.close()}
  dlg.onclose=()=>{dlg.remove();onReturn?.()}
  dlg.oncancel=e=>{e.preventDefault();close()}
  dlg.showModal()
  function jobs(){
   const done=plans.filter(p=>p.finished).length
   const list=plans.filter(p=>!filter||filter===(p.finished?'done':'open'))
   return '<div class="cd-stats">'+val('Wszystkie montaże',plans.length)+val('Zakończone',done)+val('Pozostałe',plans.length-done)+'</div>'+
    '<div class="cd-row cd-filter">'+btn('filter:','Wszystkie',!filter?'cd-selected':'')+btn('filter:open','Do wykonania',filter==='open'?'cd-selected':'')+btn('filter:done','Wykonane',filter==='done'?'cd-selected':'')+'</div>'+
    (list.map(p=>card(jobName(p.id),badge(p.finished?'Wykonano':p.confirmed?'Potwierdzono':'Do potwierdzenia',p.finished?'ok':''),'<div>'+esc(dateLine(p.scheduled_at))+'</div>'+(p.contractor_id?'':'<small>Powiązanie po nazwie z wcześniejszego planu</small>'),model.finance&&job(p.id)?btn('job:'+p.id,'Otwórz rozliczenie'):'')).join('')||empty(plans.length?'Brak montaży dla wybranego filtra.':'Brak powiązanych montaży. Wybierz tę firmę w planie montażu inwestycji.'))
  }
  function register(kind){
   const rate=kind==='rates',rows=model[kind],count=rows.filter(v=>v.archived).length
   const opening='<div class="cd-row">'+btn('add',rate?'+ Dodaj stawkę':'+ Dodaj dokument','cx-main')+(count?btn('archive',archive?'Pokaż aktualne':'Archiwum ('+count+')'):'')+'</div>'
   const changed=actions(rows,today).length
   const intro=rate?'<p>Stawki netto w złotych. Zmiana cennika nie zmienia zapisanych rozliczeń.</p>':(changed&&!archive?'<p class="cd-warn">Dokumenty po terminie lub wygasające w ciągu 30 dni · '+changed+'</p>':'<p>Daty i numery według wprowadzonych dokumentów. Możesz dodać wpis bez pliku.</p>')
   const list=rows.map((r,i)=>{
    if(r.archived!==archive)return ''
    const extra=rate?'<div>'+esc(money(r.cents))+' / '+esc(r.unit)+'</div>':'<div>'+esc(r.kind)+' · '+esc(r.starts?date(r.starts):'brak daty początkowej')+' – '+esc(r.expires?date(r.expires):'brak daty końcowej')+'</div>'
    const tag=rate?badge(archive?'Archiwalna':'Netto'):badge(...paperStatus(r,today))
    return card(r.label,tag,extra+(r.note?'<p>'+esc(r.note)+'</p>':'')+(r.filename?'<small>'+esc(r.filename)+'</small>':''),(r.filename?btn('file:'+i,'Pobierz plik'):'')+(archive?'':btn('edit:'+i,'Edytuj'))+btn('state:'+i,archive?'Przywróć':'Archiwizuj'))
   }).join('')
   return opening+intro+(list||empty(rate?'Nie dodano jeszcze stawek.':'Brak dokumentów.'))
  }
  function billing(){
   const bills=model.bills,t=balances(bills,today)
   const status=b=>b.paid?'paid':b.due_on&&b.due_on<today?'late':'open'
   const stats='<div class="cd-stats">'+val('Do zapłaty netto',money(t.open))+val('W tym po terminie',money(t.late),t.late?'cd-over':'')+val('Opłacono netto',money(t.paid))+'</div>'
   const bar='<div class="cd-row cd-filter">'+[['','Wszystkie'],['open','Do zapłaty'],['late','Po terminie'],['paid','Opłacone']].map(([k,v])=>btn('filter:'+k,v,k===filter?'cd-selected':'')).join('')+'</div>'
   const list=bills.map((b,i)=>{
    const state=status(b)
    if(filter&&!(filter==='open'?!b.paid:filter===state))return ''
    const shares=Object.entries(b.shares)
    return card(b.number+' · '+money(b.total)+' netto',badge(b.paid?'Opłacona':state==='late'?'Po terminie':'Do zapłaty',b.paid?'ok':state==='late'?'late':''),'<div>Wystawiono '+date(b.issued)+' · '+(b.due_on?'Termin płatności '+date(b.due_on):'Brak terminu płatności')+'</div>'+
     shares.map(([id,n])=>'<small>'+esc(jobName(id))+' · '+esc(money(n))+'</small>').join(''),
     (b.has_pdf?btn('invoice:'+i,'Pobierz PDF'):'')+btn('payment:'+i,'Termin i status')+(job(shares[0][0])?btn('job:'+shares[0][0],'Rozliczenie inwestycji'):''))
   }).join('')
   const items=db.investments||[]
   const add=items.length?'<div class="cd-choose"><label>Rozliczenie inwestycji<select data-target><option value="">Wybierz inwestycję…</option>'+items.map(x=>'<option value="'+esc(x.id)+'">'+esc(jobName(x.id))+'</option>').join('')+'</select></label>'+btn('settle','Otwórz rozliczenie')+'</div>':''
   return stats+'<p>Fakturę zbiorczą liczymy raz. Kwoty netto nie uwzględniają VAT. Faktury bez terminu nie są oznaczane jako zaległe.</p>'+bar+(list||empty('Brak faktur dla wybranego zakresu.'))+add
  }
  function render(){
   const menu=[['jobs','Realizacje',plans.length]]
   if(model.finance)menu.push(['rates','Stawki',model.rates.filter(r=>!r.archived).length],['bills','Rozliczenia',model.bills.length])
   if(manager&&!failed)menu.push(['papers','Dokumenty',model.papers.filter(p=>!p.archived).length])
   if(!menu.some(x=>x[0]===tab))tab='jobs'
   tabs.innerHTML=menu.map(([k,label,n])=>'<button type="button" data-do="tab:'+k+'" aria-pressed="'+(k===tab)+'">'+label+' <span>'+n+'</span></button>').join('')+btn('reload','Odśwież')
   body.innerHTML=(failed?'<p class="cd-warn">Nie udało się pobrać wszystkich danych. Wybierz „Odśwież”.</p>':'')+(tab==='jobs'?jobs():tab==='bills'?billing():register(tab))
   dirty=false;editing=null
  }
  async function reload(){
   if(busy)return
   busy=true;failed=false;note('Pobieranie danych…')
   tabs.inert=body.inert=true
   model={rates:[],papers:[],bills:[],finance:false};plans=[]
   try{
    const [a,b]=await Promise.allSettled([db.crewPlans?db.crewPlans():db.plans||[],manager?db.crewDesk(c.id,'read'):null])
    if(!dlg.open)return
    if(a.status==='fulfilled')plans=history(a.value,c)
    if(b.status==='fulfilled'&&b.value)model=b.value
    failed=a.status==='rejected'||b.status==='rejected'
    render();note()
   }finally{busy=false;tabs.inert=body.inert=false}
  }
  function editor(row){
   editing=row||{}
   const r=editing,rate=tab==='rates',payment=tab==='bills'
   const input=(key,title,max,required=false)=>'<label>'+title+'<input type="text" name="'+key+'" maxlength="'+max+'" value="'+esc(r[key])+'" '+(required?'required':'')+'></label>'
   const calendar=(k,title)=>'<label>'+title+'<input name="'+k+'" type="date" value="'+esc(r[k])+'"></label>'
   const kinds=['F-gaz firmy','F-gaz personelu','Umowa','Polisa OC','Inny dokument']
   const top=rate?input('label','Usługa',120,true)+'<div class="cd-pair"><label>Stawka netto (zł)<input inputmode="decimal" name="price" placeholder="0,00" value="'+(r.cents?(r.cents/100).toFixed(2).replace('.',','):'')+'" required></label><label>Jednostka<select name="unit">'+options(['szt.','kpl.','mb','godz.','dzień','pkt'],r.unit)+'</select></label></div>':
    payment?'<h3>'+esc(r.number)+' · '+esc(money(r.total))+' netto</h3><div>Wystawiono '+date(r.issued)+'</div>'+calendar('due_on','Termin płatności')+'<label><input type="checkbox" name="paid" '+(r.paid?'checked':'')+'> Faktura opłacona</label><p>Zmiana statusu obejmie wszystkie inwestycje na fakturze. Zapis nie zleca przelewu.</p>':
    '<label>Rodzaj dokumentu<select name="kind">'+options(kinds,r.kind)+'</select></label>'+input('label','Nazwa lub numer dokumentu',150,true)+'<div class="cd-pair">'+calendar('starts','Obowiązuje od')+calendar('expires','Obowiązuje do')+'</div>'+
    (r.id?'<small>'+esc(r.filename||'Wpis bez pliku')+'. Nową wersję pliku dodaj jako kolejny dokument.</small>':'<label>Plik opcjonalny · PDF, JPG lub PNG do 5 MB<input type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png"></label>')
   body.innerHTML='<form class="cd-edit" autocomplete="off">'+top+(payment?'':'<label>Uwagi<textarea name="note" rows="2" maxlength="350">'+esc(r.note)+'</textarea></label>')+'<div class="cd-row cd-end">'+btn('cancel','Wróć')+'<button type="submit" class="cx-main">Zapisz</button></div></form>'
   dirty=false;note();q('form input,form select')?.focus()
  }
  async function send(action,record,extra={}){
   if(busy)return
   const ref={id:record.id,revision:record.revision}
   const file=action==='download'||action==='pdf'
   busy=true;tabs.inert=body.inert=true;note(file?'Pobieranie…':'Zapisywanie…')
   let refresh=false
   try{
    if(action==='payment'||action==='pdf'){
     const key=Object.keys(record.shares)[0]
     const result=await db.settle(key,action==='pdf'?'pdf':'bill',action==='pdf'?ref:{...ref,contractor:c.id,number:record.number,issued:record.issued,shares:record.shares,total:record.total,...extra})
     if(file)saveFile(result.base64,'Faktura-'+record.number+'.pdf')
     else{dirty=false;refresh=true}
    }else{
     if(action==='paper'&&!record.id)Object.assign(extra,await fileOf(q('[name=attachment]').files[0]))
     const response=await db.crewDesk(c.id,action,{...ref,...extra})
     if(file)saveFile(response.data,response.name)
     else{model=response;archive=false;render()}
    }
    note(file?'Pobrano plik.':'Zapisano zmiany.')
   }catch(err){
    const msg={file:'Wybierz prawidłowy PDF, JPG lub PNG do 5 MB.',duplicate:'Stawka o tej nazwie i jednostce już istnieje.',stale:'Dane zmieniły się w innej sesji. Zachowaj swoje wpisy i wybierz „Odśwież”.',access:'Brak dostępu. Sprawdź konto CRM.'}
    note(msg[err.message]||'Nie potwierdzono operacji. Sprawdź dane i odśwież kartę przed ponowną próbą.',true)
   }finally{busy=false;tabs.inert=body.inert=false}
   if(refresh){await reload();if(!failed)note('Zapisano termin i status faktury.')}
  }
  dlg.onsubmit=e=>{
   e.preventDefault();e.stopPropagation()
   if(busy||!editing)return
   const f=e.target.elements
   if(tab==='bills'){
    const due=f.due_on.value||null
    if(due&&due<editing.issued)return note('Termin płatności nie może poprzedzać wystawienia faktury.',true)
    return send('payment',editing,{paid:f.paid.checked,due_on:due})
   }
   const data={label:f.label.value.trim(),note:f.note.value.trim()}
   if(!data.label)return note('Wpisz nazwę lub numer.',true)
   if(tab==='rates'){
    const cents=amount(f.price.value)
    if(!cents)return note('Wpisz dodatnią kwotę z dokładnością do grosza.',true)
    return send('rate',editing,{...data,cents,unit:f.unit.value})
   }
   const starts=f.starts.value||null,expires=f.expires.value||null
   if(starts&&expires&&expires<starts)return note('Sprawdź kolejność dat dokumentu.',true)
   return send('paper',editing,{...data,kind:f.kind.value,starts,expires})
  }
  dlg.oninput=e=>{e.stopPropagation();if(e.target.form){dirty=true;note()}}
  dlg.onchange=e=>e.stopPropagation()
  dlg.onclick=async e=>{
   e.stopPropagation()
   const b=e.target.closest('[data-do]')
   if(!b||busy)return
   const [key,id]=b.dataset.do.split(':')
   if(key==='close')return close()
   if(dirty&&!await CrmDialog.ask('Odrzucić niezapisane zmiany?'))return
   note()
   const row=model[tab]?.[id]
   if(key==='reload')return reload()
   if(key==='tab'){tab=id;filter='';archive=false}
   if(key==='archive')archive=!archive
   if(key==='filter')filter=id
   if(key==='edit'||key==='add')return editor(row)
   if(key==='file')return send('download',row)
   if(key==='invoice')return send('pdf',row)
   if(key==='payment')return editor(row)
   if(key==='state'){
    if(await CrmDialog.ask((row.archived?'Przywrócić':'Przenieść do archiwum')+' „'+row.label+'”?'))return send(tab==='rates'?'rate_state':'paper_state',row,{archived:!row.archived})
    return
   }
   if(key==='job'||key==='settle'){
    const x=job(id||q('[data-target]')?.value)
    if(!x)return note('Wybierz inwestycję.',true)
    const opening=JobResult.open(db,x,root,esc,c.id)
    const nested=root.querySelector('dialog.result-dialog[open]')
    nested?.addEventListener('close',()=>{if(dlg.open)reload()},{once:true})
    return opening
   }
   render()
  }
  reload()
 }
 function mount(page,ctx,base,select,search,empty){
  const {root,db,esc,button}=ctx
  const can=!db.team||db.manageCrews
  const view=base(page,'<input type="search" aria-label="Szukaj podwykonawcy" placeholder="Firma, NIP, kontakt, adres lub usługi…">'+select('Wszystkie firmy',['Aktywne','Nieaktywne'])+(can?'<button class="cx-main" data-create>+ Dodaj firmę</button>':''))
  const query=root.querySelector('input'),active=root.querySelector('select')
  const saved=root.crmTrail?.saved
  if(saved){query.value=saved.query;active.value=saved.active}
  root.crmTrail?.part(()=>({query:query.value,active:active.value}))
  let alerts={},unavailable=false,latestRead=0
  function alertsFor(c){
   const flags=alerts[c.id]
   if(!flags)return ''
   const link=(to,n,label,kind)=>n?'<button type="button" class="'+kind+'" data-flag="'+to+'" data-company="'+esc(c.id)+'">'+esc(label)+' · '+Number(n)+'</button>':''
   return '<div class="cd-flags">'+link('bills',flags.overdue,'Faktury po terminie','late')+link('papers',flags.expired,'Dokumenty po terminie','late')+link('papers',flags.soon,'Dokumenty do 30 dni','soon')+'</div>'
  }
  async function checkAlerts(){
   if(!db.crewAttention||!can)return
   const call=++latestRead
   let data=null
   try{data=await db.crewAttention()}catch{}
   if(call!==latestRead||!root.contains(view)||fetching||view.querySelector('[data-retry]'))return
   alerts=data||{};unavailable=!data
   show(view.querySelector('.crew-notice')?.textContent||'')
  }
  function show(message=''){
   const list=(db.contractors||[]).filter(c=>(!active.value||c.active===(active.value==='Aktywne'))&&search([c.name,c.nip,c.regon,c.contact,c.phone,c.email,crewEmailText(c.email),c.registered_address?.replace(/\s+/g,' '),c.services,c.area],/^(PL)?[0-9 -]{9,}$/i.test(query.value)&&validNip(digits(query.value))?digits(query.value):query.value)).sort((a,b)=>a.name.localeCompare(b.name,'pl'))
   view.innerHTML='<div class="crew-notice" role="status">'+esc(typeof message==='string'?message:'')+'</div>'+(unavailable?'<small>Nie pobrano ostrzeżeń o terminach. Sprawdź kartę firmy.</small>':'')+'<div class="crew-grid">'+list.map(c=>
    '<article><div class="cx-row"><h2>'+esc(c.name)+'</h2><em>'+(c.active?'Aktywna':'Nieaktywna')+'</em></div><p>'+esc(c.services||'Brak zakresu usług')+'</p>'+
    alertsFor(c)+'<dl class="crew-details">'+(c.nip||c.regon?'<dt>Dane rejestrowe</dt><dd>'+esc([c.nip&&'NIP '+c.nip,c.regon&&'REGON '+c.regon].filter(Boolean).join(' · '))+'</dd>':'')+'<dt>Adres siedziby</dt><dd>'+esc(c.registered_address||'—')+'</dd>'+
    '<dt>Obszar działania</dt><dd>'+esc(c.area||'—')+'</dd>'+
    '<dt>Kontakt</dt><dd>'+esc([c.contact,c.phone].filter(Boolean).join(' · ')||'—')+'</dd>'+
    '<dt>E-mail</dt><dd>'+crewEmailHtml(c.email,esc)+'</dd>'+
    '<dt>Stawki orientacyjne</dt><dd>'+esc(c.rates||'Nie ustalono')+'</dd></dl>'+
    '<div class="cd-open"><button type="button" class="cx-main" data-desk="'+esc(c.id)+'">Karta firmy</button>'+
    (can?'<button data-edit="'+esc(c.id)+'">Edytuj dane</button>':'')+'</div></article>').join('')+'</div>'+(list.length?'':db.contractors?.length?empty:'<article>Dodaj pierwszą firmę, aby wybrać ją przy planowaniu montażu.</article>')
   view.querySelectorAll('[data-desk]').forEach(b=>b.onclick=()=>details(ctx,list.find(c=>c.id===b.dataset.desk),'jobs',checkAlerts))
   view.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>details(ctx,list.find(c=>c.id===b.dataset.company),b.dataset.flag,checkAlerts))
   view.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editor(list.find(c=>c.id===b.dataset.edit)))
  }
  function editor(c){
   const dlg=root.querySelector('dialog')
   const input=(key,label,extra='',wide=false)=>'<label'+(wide?' class="crew-wide"':'')+'>'+label+'<input type="'+(key==='phone'?'tel':'text')+'" name="'+key+'" maxlength="150" value="'+esc(c?.[key])+'" '+extra+'></label>'
   const area=(key,label,max,extra='',hint='')=>'<label class="crew-wide">'+label+'<textarea name="'+key+'" maxlength="'+max+'" rows="2" '+extra+'>'+esc(c?.[key])+'</textarea>'+(hint?'<small>'+hint+'</small>':'')+'</label>'
   dlg.innerHTML='<form class="crew-form" autocomplete="off"><h2>'+(c?'Edytuj podwykonawcę':'Nowy podwykonawca')+'</h2><div class="crew-fields">'+
    '<div class="crew-wide"><label for="crew-tax-id">NIP</label><div class="cd-nip"><input type="text" inputmode="numeric" id="crew-tax-id" name="nip" maxlength="20" placeholder="10 cyfr" value="'+esc(c?.nip)+'">'+(db.crewLookup?'<button type="button" data-find-nip>Pobierz dane po NIP</button>':'')+'</div><div role="status" data-find-preview></div></div>'+
    '<label class="crew-wide">REGON<input type="text" inputmode="numeric" name="regon" value="'+esc(c?.regon)+'" maxlength="16" placeholder="9 lub 14 cyfr"></label>'+
    input('name','Nazwa firmy','required',true)+input('contact','Osoba kontaktowa')+input('phone','Telefon')+
    area('email','E-mail',1500,'inputmode="email" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="biuro@firma.pl"','Kolejne adresy oddziel przecinkiem, średnikiem lub nową linią.')+
    '<div class="crew-wide crew-domains" data-domains aria-live="polite" hidden></div>'+
    area('registered_address','Adres siedziby',500,'placeholder="Ulica, numer, kod pocztowy i miejscowość"')+
    input('area','Obszar działania','placeholder="np. Wrocław i okolice"')+
    '<label>Wybór przy nowych montażach<select name="active"><option value="yes">Aktywna</option><option value="no" '+(c?.active===false?'selected':'')+'>Nieaktywna</option></select></label>'+
    area('services','Zakres usług',1500)+area('rates','Stawki orientacyjne · podaj netto lub brutto',1500)+'</div>'+
    '<div class="crew-actions"><p role="alert"></p><div class="cx-buttons">'+button('Anuluj','cancel')+' <button type="submit" class="cx-main">Zapisz firmę</button></div></div></form>'
   const form=dlg.querySelector('form'),alert=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]')
   const tell=(message,key)=>{alert.textContent=message;if(key){const field=form.elements.namedItem(key);field.setAttribute('aria-invalid','true');field.focus()}}
   if(db.crewLookup)lookup(form,db,esc)
   let saving=false
   const mail=form.elements.namedItem('email'),review=form.querySelector('[data-domains]')
   mail.value=crewEmailText(c?.email)
   const previous=mail.value.split(', ')
   let reviewed=''
   function checkDomains(){
    let list=[]
    try{list=crewEmails(mail.value)}catch{}
    const changes=crewMailReview(list,previous)
    reviewed=list.join(', ')
    review.replaceChildren()
    review.hidden=!changes.length
    if(!changes.length)return
    review.textContent='Sprawdź pisownię domeny. Adresy z polskimi znakami i bez nich mogą prowadzić do różnych skrzynek.'
    for(const {email,index,alternative} of changes){
     const line=document.createElement('div')
     line.textContent=email
     if(alternative){
      const use=document.createElement('button')
      use.type='button'
      use.textContent='Użyj '+alternative
      use.onclick=()=>{
       list[index]=alternative
       mail.value=list.join(', ')
       mail.dispatchEvent(new Event('input',{bubbles:true}))
       mail.focus()
      }
      line.append(use)
     }
     review.append(line)
    }
    const label=document.createElement('label')
    label.innerHTML='<input type="checkbox" required> Potwierdzam pisownię domeny w polu e-mail'
    review.append(label)
   }
   mail.oninput=checkDomains
   checkDomains()
   dlg.onclose=null
   dlg.oncancel=e=>{if(saving)e.preventDefault()}
   form.oninput=e=>{alert.textContent='';e.target.removeAttribute('aria-invalid')}
   form.onsubmit=async e=>{
    e.preventDefault()
    if(saving)return
    const row=Object.fromEntries(new FormData(form))
    for(const k of Object.keys(row))row[k]=row[k].trim()
    row.active=row.active==='yes'
    row.nip=digits(row.nip)||null
    row.regon=row.regon.replace(/[\s-]/g,'')||null
    if(row.nip&&!validNip(row.nip))return tell('Sprawdź NIP. Liczba cyfr lub suma kontrolna jest nieprawidłowa.','nip')
    if(row.regon&&!/^\d{9}(\d{5})?$/.test(row.regon))return tell('REGON powinien mieć 9 lub 14 cyfr.','regon')
    if(row.nip&&db.contractors.some(t=>t.id!==c?.id&&t.nip===row.nip))return tell('Firma z tym NIP-em już jest w CRM. Otwórz jej kartę.','nip')
    if(!row.name)return tell('Wpisz nazwę firmy.','name')
    if(db.contractors?.some(t=>t.id!==c?.id&&t.name.trim().toLowerCase()===row.name.toLowerCase()))return tell('Taka firma już istnieje. Otwórz jej kartę i wybierz „Edytuj dane”.','name')
    try{row.email=crewEmails(row.email).join(', ')}catch{return tell('Sprawdź adres e-mail. Każdy adres wpisz w formacie biuro@firma.pl.','email')}
    if(row.email!==reviewed)checkDomains()
    if(!review.hidden&&!review.querySelector('input').checked)return tell('Sprawdź domenę i potwierdź jej pisownię.','email')
    row.revision=crypto.randomUUID()
    if(!c)row.id=crypto.randomUUID()
    saving=true;form.inert=true;submit.textContent='Zapisywanie…';alert.textContent=''
    try{
     if(db.saveCrew)await db.saveCrew(c,row)
     else if(c)await db.update('contractors',c,row)
     else await db.create('contractors',row)
     dlg.close();query.value=active.value='';show('Zapisano dane firmy '+row.name+'.')
    }catch(error){
     if(error.message==='crew-conflict'&&db.readCrews)dlg.onclose=refreshCrews
     const errors={
      'crew-duplicate':'Ten NIP lub nazwa firmy jest już w CRM. Otwórz istniejącą kartę, aby uzupełnić dane.',
      'crew-access':'Brak uprawnień do zapisu. Sprawdź konto i sesję CRM.',
      'crew-schema':'CRM nie wczytał jeszcze nowych pól karty. Spróbuj zapisać ponownie za chwilę.',
      'crew-conflict':'Ktoś zmienił tę kartę. Skopiuj swoje zmiany i kliknij „Anuluj”. CRM pobierze aktualne dane firmy.',
      'crew-mismatch':'Dane odczytane z CRM różnią się od formularza. Skopiuj wpisane dane i odśwież kartę.'
     }
     tell(errors[error.message]||'Nie udało się potwierdzić zapisu. Sprawdź połączenie i kartę firmy przed ponowną próbą. Wpisane dane są nadal w formularzu.')
    }finally{form.inert=false;saving=false;submit.textContent='Zapisz firmę'}
   }
   dlg.showModal()
  }
  let fetching=false
  async function refreshCrews(){
   if(!db.readCrews){show();return}
   if(fetching)return
   fetching=true
   const create=root.querySelector('[data-create]')
   if(create)create.disabled=true
   view.innerHTML='<div class="crew-notice" role="status">Pobieranie danych podwykonawców…</div>'
   try{
    const current=await db.readCrews()
    if(!root.contains(view))return
    db.contractors=current
    show();checkAlerts()
   }catch{
    if(!root.contains(view))return
    view.innerHTML='<p role="alert">Nie udało się pobrać aktualnych danych firm.</p><button type="button" data-retry>Pobierz ponownie</button>'
    view.querySelector('[data-retry]').onclick=refreshCrews
   }finally{
    fetching=false
    if(create)create.disabled=!!view.querySelector('[data-retry]')
   }
  }
  if(can)root.querySelector('[data-create]').onclick=()=>editor()
  query.oninput=active.onchange=()=>{if(!fetching&&!view.querySelector('[data-retry]'))show()}
  refreshCrews();return
 }
 return {mount,validNip,digits,amount,balances,history,paperStatus,actions,fileOf}
})()
