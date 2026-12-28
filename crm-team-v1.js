/* Konta pracowników 4Climat. Uprawnienia i zmiany weryfikuje serwer. */
const CrmTeam=(()=>{
 const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const roles={owner:'Właściciel',lead:'Kierownik',advisor:'Doradca'}
 const statuses={active:'Aktywne',pending:'Do aktywacji',blocked:'Zablokowane',locked:'Blokada systemowa'}
 const verbs={invite:'Nowe konto',reissue:'Nowy link',edit:'Zmiana danych',block:'Blokada',restore:'Przywrócenie'}
 const errors={denied:'Brak uprawnień do tej operacji.',team_busy:'Trwa inna zmiana w zespole. Spróbuj ponownie za chwilę.',team_duplicate:'Ten adres jest już zarejestrowany. Sprawdź listę kont.',team_stale:'Dane konta zmieniły się. Odśwież listę i sprawdź je ponownie.',team_name:'Podaj imię i nazwisko pracownika.',team_email:'Podaj adres firmowy w domenie @4climat.pl.',team_missing:'Nie znaleziono aktywnego konta.',team_limit:'Zbyt wiele zmian w krótkim czasie. Spróbuj ponownie za minutę.',uncertain:'Nie potwierdzono całej zmiany. Sprawdź stan konta przed kolejną operacją.',team_invalid:'Sprawdź dane i uprawnienia wybrane w formularzu.'}
 const date=t=>t?new Date(t).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'}):'Brak logowania'
 const button=(a,title,id='',c='')=>'<button type="button" class="'+c+'" data-team-action="'+a+'" data-employee="'+e(id)+'">'+e(title)+'</button>'
 const badge=(s,label)=>'<span class="tm-badge tm-'+s+'">'+e(label)+'</span>'
 const initials=n=>n.trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toLocaleUpperCase('pl')
 const field=(n,label,initial='',args='')=>'<label class="tm-field">'+label+'<input autocomplete="off" name="'+n+'" required value="'+e(initial)+'" '+args+'></label>'
 const box=(n,label,desc,checked)=>'<label class="tm-right"><input type="checkbox" name="'+n+'" '+(checked?'checked':'')+'><span><b>'+label+'</b><small>'+desc+'</small></span></label>'
 const expl={advisor:'Dostęp do własnych kart klientów i ich inwestycji, ofert oraz serwisu. Bez rozliczeń wewnętrznych.',lead:'Dostęp do kart całego zespołu, zmiany opiekuna, podwykonawców i serwisu. Dodatkowe uprawnienia wybierasz poniżej.'}
 function mount(host,db,s,formDirty){
  let model,search='',filter='all',busy=false,round=0,dirty=false,link=''
  const node=x=>host.querySelector(x)
  const cls=m=>m.role==='owner'?'Właściciel':m.role==='lead'?'Kierownik':'Doradca'
  host.innerHTML='<div class="tm-heading"><h3>Konta pracowników</h3>'+button('reload','Odśwież listę')+'</div><div class="tm-message" role="status" aria-live="polite"></div><div class="tm-body"></div><dialog class="tm-box" aria-labelledby="team-action-title"></dialog>'
  const main=node('.tm-body'),dlg=node('dialog'),message=node('.tm-message')
  const note=(t,bad=false)=>{message.textContent=t;message.classList.toggle('tm-error',bad)}
  const owner=()=>model.role==='owner'
  const restrict=()=>!owner()&&!model.canAdd?'Tylko podgląd. Właściciel może przyznać Ci zarządzanie kontami doradców.':!owner()?'Możesz dodawać i obsługiwać doradców. Role i dostęp do kosztów ustala właściciel.':'Role i uprawnienia możesz zmieniać tylko na kontach innych pracowników.'
  const dirtyState=()=>busy||!!link||dirty
  host.changes=dirtyState
  async function askLeave(){
   if(busy)return false
   if(link&&!await CrmDialog.ask('Zamknąć bez ponownego wyświetlenia linku? W razie potrzeby wygenerujesz nowy.'))return false
   if(dirty&&!await CrmDialog.ask('Odrzucić zmiany w koncie pracownika?'))return false
   return true
  }
  host.mayLeave=askLeave
  async function close(){
   if(!await askLeave())return
   dlg.close();dlg.replaceChildren();link='';dirty=false
  }
  dlg.oncancel=ev=>{ev.preventDefault();close()}
  function row(m){
   const bits=[m.role==='advisor'?'Własne karty klientów':'Karty całego zespołu']
   if(m.role!=='advisor'){
    bits.push(m.finance?'Koszty i rozliczenia':'Bez kosztów')
    if(m.delegate||m.role==='owner')bits.push('Zarządzanie kontami')
   }
   const controls=[]
   if(m.cards)controls.push(button('cards','Karty klientów ('+m.cards+')',m.id))
   if(m.canEdit&&m.status==='active')controls.push(button('edit',owner()?'Edytuj uprawnienia':'Edytuj dane',m.id))
   if(m.canEdit&&m.status==='pending'&&m.canInvite)controls.push(button('reissue','Nowy link',m.id))
   if(m.canEdit&&m.status!=='locked')controls.push(m.status==='blocked'?button('restore','Przywróć dostęp',m.id):button('block','Zablokuj',m.id,'tm-stop'))
   return '<div class="tm-person"><div class="tm-head"><div class="tm-avatar" aria-hidden="true">'+e(initials(m.name))+'</div><div class="tm-identity"><b>'+e(m.name)+(m.me?' <span>· Ty</span>':'')+'</b><small>'+e(m.email)+'</small></div>'+badge(m.status,statuses[m.status])+'</div>'+
    '<div class="tm-line"><strong>'+e(cls(m))+'</strong><span>'+e(m.status==='blocked'||m.status==='locked'?'Dostęp wyłączony':bits.join(' · '))+'</span></div>'+
    (owner()||m.me?'<small>Ostatnie logowanie · '+e(date(m.last))+'</small>':'')+
    (controls.length?'<div class="tm-actions">'+controls.join('')+'</div>':'')+'</div>'
  }
  function drawList(){
   const list=model.members.filter(m=>(filter==='all'||filter===m.status||filter==='blocked'&&m.status==='locked')&&[m.name,m.email,roles[m.role]].join(' ').toLocaleLowerCase('pl').includes(search.toLocaleLowerCase('pl').trim()))
   node('.tm-list').innerHTML=list.map(row).join('')||'<p class="st-note">Brak kont pasujących do filtra.</p>'
   node('.tm-count').textContent=list.length+' z '+model.members.length
  }
  function render(){
   const audit=(model.history||[]).map(h=>{
    let info=verbs[h.action]||'Aktualizacja'
    if(h.result!=='done')info+=' · niepotwierdzona'
    else if(h.action==='edit'){
     if(h.from!==h.to)info+=' · '+roles[h.from]+' → '+roles[h.to]
     if(h.to==='lead')info+=' · koszty '+(h.cost?'tak':'nie')+' · konta '+(h.delegate?'tak':'nie')
    }
    return '<div class="tm-log"><b>'+e(h.for)+'</b> · '+e(info)+'<small>'+e(h.by)+' · '+e(date(h.time))+'</small></div>'
   }).join('')
   main.innerHTML='<p class="st-note">'+restrict()+'</p>'+
    '<div class="tm-tools"><input type="search" data-tm-search aria-label="Znajdź pracownika" placeholder="Imię, e-mail lub rola" value="'+e(search)+'"><select data-tm-filter aria-label="Stan konta">'+Object.entries({all:'Wszystkie konta',active:'Aktywne',pending:'Do aktywacji',blocked:'Zablokowane'}).map(([v,l])=>'<option value="'+v+'" '+(filter===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'+
    (model.canAdd?button('invite','+ Dodaj pracownika','','cx-main'):'')+'</div>'+
    '<small class="tm-count" aria-live="polite"></small><div class="tm-list"></div>'+
    '<details class="st-more"><summary>Zakres uprawnień</summary><p><b>Doradca</b> · '+expl.advisor+'</p><p><b>Kierownik</b> · widzi karty całego zespołu i może zmieniać opiekuna. Uprawnienia do kosztów i obsługi kont doradców nadaje właściciel.</p><p><b>Właściciel</b> · zarządza rolami, dostępem do finansów i ustawieniami zespołu. Jego konto jest chronione.</p></details>'+
    '<details class="st-more"><summary>Historia zmian kont</summary>'+(audit||'<p>Brak zmian do wyświetlenia.</p>')+'</details>'
   node('[data-tm-search]').oninput=ev=>{search=ev.target.value;drawList()}
   node('[data-tm-filter]').onchange=ev=>{filter=ev.target.value;drawList()}
   drawList()
  }
  async function load(text=''){
   const n=++round
   note('Pobieranie listy…')
   try{
    const out=await s.request('/rest/v1/rpc/crm_team_directory','POST',{})
    if(n!==round||!host.isConnected)return
    if(!Array.isArray(out?.members)||out.role!==s.state.role||out.actor!==db.calendarOwner)throw Error('denied')
    model=out
    db.clientStaff=model.members.filter(m=>m.status==='active').map(m=>({staff_id:m.id,display_name:m.name}))
    render()
    note(text)
   }catch{
    if(n===round&&host.isConnected){
     model=null;main.replaceChildren()
     note('Nie pobrano aktualnej listy. Sprawdź uprawnienia i odśwież dane.',true)
    }
   }
  }
  function showForm(action,m){
   const add=action==='invite',edit=action==='edit',stop=action==='block',reopen=action==='restore'
   const title=add?'Dodaj pracownika':edit?'Dane i uprawnienia':stop?'Zablokuj konto':reopen?'Przywróć dostęp':'Nowy link aktywacyjny'
   const submit=add?'Utwórz konto i link':edit?'Zapisz zmiany':stop?'Zablokuj dostęp':reopen?'Przywróć dostęp':'Utwórz nowy link'
   const role=m?.role||'advisor'
   let body=m?'<p class="tm-caption"><strong>'+e(m.name)+'</strong><br>'+e(m.email)+'</p>':''
   if(add||edit)body+=field('fullName','Imię i nazwisko',m?.name||'','minlength="2" maxlength="75"')
   if(add)body+=field('workEmail','E-mail służbowy','','type="email" placeholder="imie@4climat.pl" maxlength="100"')+
    '<p class="tm-info">Nowa osoba zaczyna jako doradca. Przekaż jej jednorazowy link przez zaufany kanał. CRM nie wyśle wiadomości. Pracownik ustawi własne hasło.</p>'
   if(edit&&owner())body+='<label class="tm-field">Rola<select name="staffRole"><option value="advisor" '+(role==='advisor'?'selected':'')+'>Doradca</option><option value="lead" '+(role==='lead'?'selected':'')+'>Kierownik</option></select></label>'+
    '<p class="tm-info" data-tm-scope></p><div data-tm-grants>'+
    box('finance','Dostęp do kosztów i rozliczeń','Ceny zakupu, rentowność, rozliczenia i edycja cennika produktów.',m.finance)+
    box('delegate','Zarządzanie kontami doradców','Dodawanie, zmiana nazwy, blokowanie i przywracanie kont doradców. Zmiany ról pozostają u właściciela.',m.delegate)+'</div>'
   if(edit&&!owner())body+='<p class="tm-info">Możesz zmienić imię i nazwisko doradcy. Adres logowania pozostaje bez zmian.</p>'
   if(stop)body+='<p class="tm-info">Pracownik utraci dostęp do CRM. Przypisane karty ('+Number(m.cards)+'), oferty i historia pozostaną na miejscu. Opiekuna możesz zmienić oddzielnie na karcie klienta.'+(role==='lead'?' Uprawnienia do kosztów i zarządzania kontami zostaną odebrane.':'')+'</p>'
   if(reopen)body+='<p class="tm-info">Konto odzyska dostęp z rolą „'+roles[role]+'”. Wymagane będzie nowe logowanie. Dodatkowe uprawnienia trzeba nadać osobno.</p>'
   if(action==='reissue')body+='<p class="tm-info">Poprzedni link przestanie działać. Nowy przekaż wyłącznie temu pracownikowi.</p>'
   dlg.innerHTML='<form class="tm-form"><h2 id="team-action-title">'+title+'</h2>'+body+'<p class="tm-error" role="alert"></p><div class="tm-actions">'+button('close','Anuluj')+'<button type="submit" class="'+(stop?'tm-block':'cx-main')+'">'+submit+'</button></div></form>'
   const f=dlg.querySelector('form')
   if(f.elements.staffRole){
    const sync=()=>{
     const manager=f.elements.staffRole.value==='lead'
     f.querySelector('[data-tm-scope]').textContent=expl[f.elements.staffRole.value]
     f.querySelector('[data-tm-grants]').hidden=!manager
     if(!manager){f.elements.finance.checked=false;f.elements.delegate.checked=false}
    }
    f.elements.staffRole.onchange=sync;sync()
   }
   f.oninput=()=>dirty=true
   f.onsubmit=async ev=>{
    ev.preventDefault();if(busy)return
    const warn=t=>{f.querySelector('[role=alert]').textContent=t}
    const data={action},el=f.elements
    if(m)Object.assign(data,{id:m.id,rev:m.rev})
    if(add||edit){
     data.name=el.fullName.value.trim().replace(/\s+/g,' ')
     if(data.name.length<2||/[<>]/.test(data.name))return warn(errors.team_name)
    }
    if(add){
     data.email=el.workEmail.value.trim().toLowerCase()
     if(!/^[a-z0-9][a-z0-9._+-]*@4climat\.pl$/.test(data.email)||data.email.includes('..'))return warn(errors.team_email)
    }
    if(edit){
     data.role=el.staffRole?.value||'advisor'
     data.finance=data.role==='lead'&&!!el.finance?.checked
     data.delegate=data.role==='lead'&&!!el.delegate?.checked
     if(data.name===m.name&&data.role===m.role&&data.finance===m.finance&&data.delegate===m.delegate)return warn('Nie wprowadzono zmian.')
     if((data.role!==m.role||data.finance!==m.finance||data.delegate!==m.delegate)&&!await CrmDialog.ask('Zmienić uprawnienia użytkownika '+m.name+'? Rola · '+roles[data.role]+'. Koszty · '+(data.finance?'tak':'nie')+'. Zarządzanie doradcami · '+(data.delegate?'tak':'nie')+'.'))return
    }
    busy=true;f.inert=true;warn('Zapisywanie…')
    try{
     const res=await s.request('/functions/v1/crm-team','POST',data)
     if(!res?.ok)throw Error('uncertain')
     dirty=false
     if(res.activation){
      if(!/^https:\/\/bartek4climat\.github\.io\/4Climat\/#crm-activate=[A-Za-z0-9._~-]{20,256}$/.test(res.activation))throw Error('uncertain')
      giveLink(res.activation,data.email||m.email)
     }else{dlg.close();dlg.replaceChildren()}
     search='';filter='all'
     await load(stop?'Zablokowano dostęp do CRM.':reopen?'Przywrócono dostęp.':edit?'Zaktualizowano konto. Pracownik powinien zalogować się ponownie.':'Utworzono link do aktywacji.')
    }catch(error){
     warn(errors[error.message]||'Brak potwierdzenia. Odśwież listę przed kolejną próbą.')
     if(['team_stale','uncertain','denied'].includes(error.message))f.querySelector('[type=submit]').disabled=true
    }finally{busy=false;f.inert=false}
   }
   dlg.showModal()
  }

  function giveLink(url,email){
   link=url
   dlg.innerHTML='<h2 id="team-action-title">Link do aktywacji</h2><p>Przekaż link wyłącznie osobie korzystającej z adresu <b>'+e(email)+'</b>. Jest jednorazowy i ma ograniczony czas ważności. Po zamknięciu okna możesz utworzyć kolejny.</p><div class="tm-copy" role="status"></div><div class="tm-actions">'+button('close','Zamknij')+button('copy','Kopiuj link','','cx-main')+'</div>'
   dlg.querySelector('[data-team-action="copy"]').focus()
  }
  host.onclick=async ev=>{
   const b=ev.target.closest('button[data-team-action]')
   if(!b||busy)return
   const cmd=b.dataset.teamAction
   if(cmd==='copy'&&link){
    const target=dlg.querySelector('.tm-copy')
    try{await navigator.clipboard.writeText(link);target.textContent='Skopiowano link. Po przekazaniu pracownikowi zamknij to okno.'}
    catch{
     const t=document.createElement('textarea');t.readOnly=true;t.value=link;t.setAttribute('aria-label','Jednorazowy link aktywacyjny')
     target.replaceChildren(t);t.focus();t.select()
    }
    return
   }
   if(cmd==='close')return close()
   if(cmd==='reload')return load()
   if(!model)return
   if(formDirty())return note('Najpierw zapisz lub cofnij zmiany ustawień firmy.',true)
   const m=model.members.find(item=>item.id===b.dataset.employee)
   if(cmd==='cards'&&m){
    db.staffFilter={id:m.id,name:m.name}
    const nav=Array.from(document.querySelectorAll('body>nav button')).find(el=>el.textContent==='Klienci')
    if(nav)nav.click()
    return
   }
   if(cmd==='invite'&&model.canAdd)return showForm(cmd)
   if(m?.canEdit&&['edit','block','restore','reissue'].includes(cmd))showForm(cmd,m)
  }
  load()
 }
 function activate(form,auth,update){
  const token=location.hash.match(/^#crm-activate=([A-Za-z0-9._~-]{20,256})$/)?.[1]
  if(!token)return
  history.replaceState(null,'',location.pathname+location.search)
  let session=null,waiting=false
  form.innerHTML='<small>4CLIMAT　 /　 ZESPÓŁ</small><h1>Aktywacja konta</h1><p>Ustaw własne hasło do CRM. Po aktywacji zaloguj się adresem firmowym.</p><label>Nowe hasło<input type="password" name="first" autocomplete="new-password" minlength="12" maxlength="128" required></label><label>Powtórz hasło<input type="password" name="again" autocomplete="new-password" minlength="12" maxlength="128" required></label><button type="submit">Aktywuj konto</button><p role="status" id="auth-status"></p><p><a href="./">Wróć do logowania</a></p>'
  const status=form.querySelector('[role=status]'),button=form.querySelector('button')
  form.onsubmit=async ev=>{
   ev.preventDefault();if(waiting)return
   if(form.elements.first.value!==form.elements.again.value){status.textContent='Wpisz dwukrotnie takie samo hasło.';return}
   waiting=true;button.disabled=true;status.textContent='Aktywowanie konta…'
   try{
    if(!session)session=await auth('verify',{type:'invite',token_hash:token})
    if(!session?.access_token||session.user?.app_metadata?.crm_join!=='team'||session.user?.app_metadata?.crm_role!=='advisor')throw Error('disabled')
    await update(session.access_token,form.elements.first.value)
    form.reset()
    await auth('logout?scope=local',{},session.access_token).catch(()=>{})
    session=null;form.innerHTML='<h1>Konto jest aktywne</h1><p>Hasło zostało zapisane. Możesz teraz zalogować się do CRM.</p><a href="./">Przejdź do logowania</a>'
   }catch(error){
    status.textContent=error.message==='disabled'?'Konto niedostępne. Skontaktuj się z administratorem.':!session?'Link wygasł lub został już użyty. Poproś o nowy link.':'Nie zapisano hasła. Spróbuj ponownie bez zamykania karty.'
   }finally{button.disabled=false;waiting=false}
  }
 }
 return {mount,activate}
})()
