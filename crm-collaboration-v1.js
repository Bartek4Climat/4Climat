const CrmCollaboration=(()=>{
 'use strict'
 const date=value=>new Date(value).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'})
 const actions={grant:'Udostępniono kartę',revoke:'Odebrano dostęp',owner_end:'Koniec współpracy po zmianie opiekuna',account_end:'Koniec współpracy po zmianie konta',archive_end:'Koniec współpracy po archiwizacji',merge_end:'Koniec współpracy po scaleniu'}
 const fields={assignee_id:'osoba odpowiedzialna',assigned_by:'zlecający',work_steps:'etapy realizacji',title:'nazwa',address:'adres',scope:'zakres',stage:'etap',loss_note:'uwagi',loss_reason:'przyczyna',client_id:'karta klienta',due_at:'termin',done:'wykonanie',sent_at:'wysyłka',accepted_variant:'wybrany wariant',contacted_at:'kontakt',contractor:'wykonawca',contractor_id:'wykonawca',scheduled_at:'termin',completed_at:'realizacja',confirmed:'potwierdzenie',finished:'zakończenie',basis:'podstawa',document_ref:'dokument',orders:'zamówienia',paid_cents:'wpłata',paid_on:'data wpłaty',category:'typ',label:'nazwa',brand:'marka',units:'jednostki',installed_on:'montaż',warranty_until:'gwarancja urządzenia',labour_until:'gwarancja montażu',first_due:'termin przeglądu',period_months:'cykl przeglądów',notes:'uwagi',archived:'archiwizacja',kind:'rodzaj',status:'status',unit_label:'jednostka',technician:'serwisant',description:'opis',outcome:'wynik',amount_cents:'kwota',next_due:'następny przegląd',protocol:'protokół'}
 function detail(row,e){
  const items=[...new Set((row.fields||[]).map(k=>fields[k]||k))]
  return (row.caption?'<div class="co-caption">'+e(row.caption)+'</div>':'')+(items.length?'<small>Zmieniono · '+e(items.join(', '))+'</small>':'')
 }
 function index(rows){
  if(!Array.isArray(rows))throw Error('index')
  const map=new Map()
  for(const person of rows){
   if(!map.has(person.client))map.set(person.client,[])
   map.get(person.client).push(person)
  }
  return map
 }
 async function connect(db,request){
  const call=(op,id=null,extra={})=>request('/rest/v1/rpc/crm_collaboration','POST',{p_op:op,p_client:id,...extra})
  db.links=new Map()
  db.share=call
  db.history=(id,p_before)=>call('history',id,{p_before})
  db.checkShares=async()=>{
   const fresh=index(await call('index'))
   if(!db.manageCrews&&db.clients.some(c=>c.owner_id!==db.calendarOwner&&!fresh.get(c.id)?.some(m=>m.mine)))return 'revoked'
   if([...fresh].some(([id,rows])=>rows.some(p=>p.mine)&&!db.clients.some(c=>c.id===id)))return 'new'
   db.links=fresh
   db.shareOffline=false
   return 'ok'
  }
  try{
   db.links=index(await call('index'))
  }catch{db.shareOffline=true}
 }
 function bar(db,c,e,button){
  if(!db.share||c.archived_at||!c.owner_id||pendingOwner(c))return ''
  const people=db.links.get(c.id)||[],manages=db.manageCrews||c.owner_id===db.calendarOwner
  const label=people.some(p=>p.mine)?'Udostępniono Ci tę kartę':people.length?'Współpraca':'Współpraca przy kliencie'
  const note=people.length?people.map(p=>p.name+(p.mine?' (Ty)':'')).join(' · '):db.shareOffline?'Otwórz panel, aby sprawdzić dostęp.':manages?'Dodaj doradcę bez zmiany opiekuna.':'Możesz edytować tę kartę.'
  return '<div class="co-bar"><div><strong>'+label+'</strong><span>'+e(note)+'</span></div>'+button(manages?'Współpraca':'Kto ma dostęp?','collaboration')+'</div>'
 }
 async function credits(root,db,c){
  const labels=[...root.querySelectorAll('[data-credit]')]
  if(!labels.length)return
  try{
   const result=await db.share('credits',c.id)
   for(const node of labels){
    const row=result[node.dataset.credit]
    if(node.isConnected&&row?.actor)node.textContent='Ostatnia zmiana · '+row.actor+' · '+date(row.at)
   }
  }catch{/* Full history remains available on demand. */}
 }
 async function open(dlg,db,c,e,button,render){
  const revision=c.revision??0
  let panel,waiting=false
  dlg.innerHTML='<div class="card-life co-desk"><h2>Współpraca</h2><strong>'+e(c.name)+'</strong><div data-team-card></div><p role="status" aria-live="polite"></p><div class="co-foot">'+button('Zamknij','cancel')+'</div></div>'
  const box=dlg.querySelector('[data-team-card]'),status=dlg.querySelector('[role=status]'),close=dlg.querySelector('[data-cmd=cancel]')
  const valid=()=>dlg.open&&box.isConnected
  const active=()=>{if(dlg.isConnected&&box.isConnected)render()}
  dlg.addEventListener('close',active,{once:true})
  dlg.showModal()
  function draw(){
   const list=panel.members.map((p,i)=>'<div class="co-person"><div><b>'+e(p.name)+(p.mine?' (Ty)':'')+'</b><small>Dostęp od '+date(p.since)+' · '+e(p.by)+'</small></div>'+(panel.edit?'<button type="button" class="co-remove" data-remove-person="'+i+'">Odbierz dostęp</button>':'')+'</div>').join('')
   box.innerHTML='<section><small>Główny opiekun</small><b>'+e(panel.owner)+'</b></section><h3>Współpracownicy ('+panel.members.length+')</h3>'+
    (list||'<p>Nikt jeszcze nie współpracuje przy tej karcie.</p>')+
    (panel.edit?(panel.choices.length?'<div class="co-picker"><label>Dodaj doradcę<select data-person><option value="">Wybierz osobę</option>'+panel.choices.map((p,i)=>'<option value="'+i+'">'+e(p.name)+'</option>').join('')+'</select></label><button class="cx-main" type="button" data-choose disabled>Udostępnij kartę</button></div>':'<p>Brak kolejnych aktywnych doradców do dodania.</p>'):'<p>Opiekun i kierownictwo zarządzają dostępem do karty.</p>')+
    '<p class="co-info">Współpracownik może edytować dane klienta, inwestycje, oferty, zadania i serwis. Widzi również historię oraz płatności klienta. Prywatne szkice, koszty wewnętrzne i ustawienia wysyłki przypomnień pozostają poza tym dostępem.</p>'+
    '<small>Kierownictwo ma dostęp do wszystkich kart. Zmiany zapisujemy w historii pod imieniem i nazwiskiem zalogowanej osoby.</small>'
   const select=box.querySelector('[data-person]'),choose=box.querySelector('[data-choose]')
   if(select){
    select.onchange=()=>{choose.disabled=select.value===''}
    choose.onclick=()=>{if(select.value!=='')confirmChange('grant',panel.choices[Number(select.value)])}
   }
   for(const b of box.querySelectorAll('[data-remove-person]'))b.onclick=()=>confirmChange('revoke',panel.members[Number(b.dataset.removePerson)])
  }
  function confirmChange(op,person){
   if(waiting||!panel.edit||!person?.id)return
   status.textContent=''
   const add=op==='grant'
   box.innerHTML='<section><h3>'+(add?'Udostępnić kartę?':'Odebrać dostęp?')+'</h3><b>'+e(person.name)+'</b><p>'+(add?'Ta osoba uzyska dostęp do danych klienta i historii oraz możliwość edycji wszystkich jego inwestycji. Główny opiekun pozostanie bez zmian.':'Ta osoba utraci dostęp do karty i powiązanych spraw. Wcześniejsze wpisy oraz podpisy pozostaną w historii.')+'</p><div class="co-foot"><button type="button" data-back>Wróć</button><button type="button" data-commit class="'+(add?'cx-main':'co-remove')+'">'+(add?'Potwierdź udostępnienie':'Potwierdź odebranie')+'</button></div></section>'
   box.querySelector('[data-back]').onclick=draw
   box.querySelector('[data-back]').focus()
   box.querySelector('[data-commit]').onclick=()=>run(op,person)
  }
  async function run(op,p){
   if(waiting)return
   waiting=true
   const locked=op!=='panel'
   close.disabled=locked
   for(const b of box.querySelectorAll('button,select'))b.disabled=true
   dlg.oncancel=ev=>{if(locked)ev.preventDefault()}
   status.textContent=locked?'Zapisywanie…':'Pobieranie uprawnień…'
   try{
    const r=await db.share(op,c.id,{p_revision:revision,p_staff:p?.id||null,p_token:p?.token||null})
    if(!valid())return
    if(r?.status!=='ok'||r.client!==c.id||r.revision!==revision||!Array.isArray(r.members)||!Array.isArray(r.choices)){
     box.replaceChildren()
     status.textContent=r?.status==='unavailable'?'Konto nie jest już dostępne. Odśwież dane.':'Dane lub uprawnienia zmieniły się. Zamknij okno i odśwież dane.'
     return
    }
    panel=r
    if(r.members.length)db.links.set(c.id,r.members.map(m=>({name:m.name,mine:m.mine,owner:r.owner,client:c.id})))
    else db.links.delete(c.id)
    draw()
    status.textContent=op==='grant'?'Udostępniono kartę · '+p.name:op==='revoke'?'Odebrano dostęp · '+p.name:''
    if(locked)close.focus()
   }catch{
    if(valid()){
     box.replaceChildren()
     status.textContent='Nie udało się potwierdzić dostępu. Odśwież dane i sprawdź listę przed ponowną próbą.'
    }
   }finally{
    waiting=false
    if(box.isConnected){close.disabled=false;dlg.oncancel=null}
   }
  }
  await run('panel')
 }
 return {connect,bar,open,credits,detail,date,actions}
})()
