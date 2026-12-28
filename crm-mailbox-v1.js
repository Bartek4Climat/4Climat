/* Poczta 4Climat. Żadna wiadomość, załącznik ani szkic nie trafia do pamięci trwałej przeglądarki. */
const CrmMailbox=(()=>{
 'use strict'
 const paths={
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  inbox:'M3 13 6 4h12l3 9v7H3zM3 13h5l2 3h4l2-3h5',
  sent:'m3 10 18-7-7 18-3-8-8-3zM11 13 21 3',
  refresh:'M20 5v6h-6M4 19v-6h6M5 9a8 8 0 0 1 15 2M4 13a8 8 0 0 0 15 2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  reply:'M10 5 3 12l7 7v-4c5 0 8 1 11 5 0-8-4-11-11-11z',
  check:'m4 12 5 5L20 6',
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21v-2a7 7 0 0 1 14 0v2',
  team:'M2 20v-1a6 6 0 0 1 12 0v1M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a3.5 3.5 0 0 1 0 7m1 3a6 6 0 0 1 5 6',
  file:'M9 13l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 1 1-7-7l9-9'
 }
 const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
 const explanations={
  auth:'Sesja nie jest aktywna. Zaloguj się ponownie.',access:'Nie masz dostępu do tej skrzynki.',
  password:'Skrzynka czeka na podłączenie. Brakuje hasła w ustawieniach serwera.',
  imap:'Nie udało się połączyć z serwerem poczty przychodzącej.',login:'Serwer pocztowy odrzucił logowanie. Sprawdź ustawienia skrzynki.',
  sent:'Nie znaleziono jednoznacznego folderu Wysłane. Administrator może wskazać go w ustawieniach serwera.',
  file:'Sprawdź pliki. Możesz dołączyć do 5 plików PDF, JPG lub PNG o łącznym rozmiarze do 6 MB.',
  search:'Nie udało się pobrać wyników. Spróbuj ponownie.',stale:'Wiadomość zmieniła się lub została przeniesiona. Odśwież listę.',
  flag:'Nie udało się zmienić stanu wiadomości.',duplicate:'Ta odpowiedź jest już w trakcie wysyłania. Sprawdź Wysłane.',
  rejected:'Serwer odrzucił wiadomość. Sprawdź konto i odbiorcę.',input:'Sprawdź treść odpowiedzi i dane wiadomości.',
  uncertain:'Nie potwierdzono wysyłki. Przed kolejną próbą sprawdź folder Wysłane w CRM lub Outlooku.',
  unavailable:'Nie udało się wczytać poczty. Sprawdź połączenie i spróbuj ponownie.'
 }
 const explain=e=>Object.hasOwn(explanations,e?.message)?explanations[e.message]:explanations.unavailable
 const bytes=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.ceil(n/1024)+' KB'
 const stamp=(date,full=false)=>{
  const d=new Date(date)
  if(!date||!Number.isFinite(+d))return ''
  const same=d.toDateString()===new Date().toDateString()
  const day=d.toLocaleDateString('pl-PL',{day:'numeric',month:'short',...(full||d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})
  const time=d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
  return full?day+' · '+time:same?time:day
 }
 const addresses=rows=>(rows||[]).map(r=>r.name&&r.address?r.name+' <'+r.address+'>':r.address||r.name).join(', ')
 function pack(files){
  if(files.length>5||files.reduce((sum,f)=>sum+f.size,0)>6291456||files.some(f=>!f.size||!/\.(jpe?g|png|pdf)$/i.test(f.name)))throw Error('file')
  return Promise.all(files.map(f=>new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve({name:f.name,data:String(reader.result).split(',')[1]})
   reader.onerror=()=>reject(Error('file'))
   reader.readAsDataURL(f)
  })))
 }
 function show(root,db,esc,openClient,initial=''){
  root.innerHTML='<div class="cx mbx"><div class="cx-row mb-heading"><h1>Poczta</h1><div class="mb-actions">'+
   '<button type="button" data-mb="check">'+icon('check')+'Sprawdź połączenie</button><button type="button" data-mb="refresh">'+icon('refresh')+'Odśwież</button></div></div>'+
   '<div class="mb-accounts" role="group" aria-label="Wybór skrzynki"></div><div class="mb-feedback" aria-live="polite"></div>'+
   '<div class="mb-main" hidden><div class="mb-list"><div class="mb-folders" role="group" aria-label="Folder">'+
   '<button type="button" data-mb="inbox">'+icon('inbox')+'Odebrane</button><button type="button" data-mb="sent">'+icon('sent')+'Wysłane</button></div>'+
   '<form class="mb-search" role="search"><input type="search" name="query" aria-label="Szukaj w folderze" placeholder="Temat, nazwisko lub adres…" autocomplete="off" maxlength="150">'+
   '<button type="submit" aria-label="Szukaj" title="Szukaj">'+icon('search')+'</button></form>'+
   '<div class="mb-count"><span role="status"></span><button type="button" data-mb="unread">Nieprzeczytane</button></div>'+
   '<div class="mb-items"></div><div class="mb-pages"></div></div><div class="mb-reader"></div></div></div>'
  const el=root.querySelector('.mbx'),get=s=>el.querySelector(s),all=s=>el.querySelectorAll(s)
  const board=get('.mb-main'),reader=get('.mb-reader'),items=get('.mb-items'),pages=get('.mb-pages')
  const search=get('.mb-search'),query=search.elements.query,feedback=get('.mb-feedback')
  let accounts=[],box='shared',folder='inbox',q=initial,unread=false,page=0,listing=null,mail=null,selection=null
  let seq=0,working=false,replyId='',draftKey='',sending=false
  const account=()=>accounts.find(x=>x.box===box)
  const call=(op,params={})=>db.mailbox({op,box,folder,...params})
  const live=n=>n===seq&&el.isConnected
  const tell=(text,bad=false)=>{feedback.textContent=text;feedback.classList.toggle('bad',bad)}
  const busy=(value)=>{working=value;el.setAttribute('aria-busy',String(value));get('[data-mb=check]').disabled=value||!account();get('[data-mb=refresh]').disabled=value}
  const editor=()=>reader.querySelector('.mb-reply')
  const changed=()=>!!editor()&&!!(editor().elements.body.value.trim()||editor().elements.files.files.length)
  el.unsaved=()=>sending||changed()
  el.prepareLeave=()=>!sending&&(!changed()||confirm('Porzucić niewysłaną odpowiedź?'))
  const card=()=>db.clients.find(c=>c.id===selection?.client&&!c.archived_at&&!c.merged_into)
  function placeholder(text,kind='mail'){
   return '<div class="mb-empty">'+icon(kind)+'<p>'+esc(text)+'</p></div>'
  }
  function drawAccounts(){
   get('.mb-accounts').innerHTML=accounts.map(a=>'<button type="button" data-mb="account" data-box="'+esc(a.box)+'" aria-pressed="'+(a.box===box)+'">'+
    icon(a.box==='personal'?'person':'team')+'<span><b>'+esc(a.user)+'</b><small>'+(a.box==='personal'?'Tylko dla Ciebie':'Cały zespół')+'</small></span></button>').join('')
   for(const k of ['inbox','sent'])get('[data-mb='+k+']').setAttribute('aria-pressed',String(folder===k))
   get('[data-mb=unread]').setAttribute('aria-pressed',String(unread))
   get('[data-mb=unread]').hidden=folder==='sent'
   query.value=q
  }
  function clearReader(){
   mail=null;selection=null;replyId='';draftKey=''
   board.classList.remove('reading')
   reader.innerHTML=placeholder('Wybierz wiadomość, aby przeczytać jej treść.')
  }
  function config(state){
   board.hidden=true
   tell(explanations[state]||explanations.unavailable,true)
   if(db.manageCrews&&state==='password'){
    const name=box==='personal'?'CRM_MAIL_PERSONAL_PASSWORD':'CRM_MAIL_SHARED_PASSWORD'
    feedback.insertAdjacentHTML('beforeend',' <span>W Supabase zapisz hasło wybranej skrzynki jako <b>'+name+'</b>. Następnie kliknij „Odśwież”.</span>')
   }
  }
  function drawList(){
   get('.mb-count span').textContent='Wiadomości · '+listing.total
   items.innerHTML=listing.rows.map(m=>{
    const author=(folder==='sent'?m.to:m.from)?.[0]
    return '<button type="button" class="mb-line'+(!m.read?' mb-new':'')+'" data-mb="read" data-id="'+m.uid+'" aria-pressed="'+(m.uid===mail?.uid)+'">'+
     '<span><b>'+esc(author?.name||author?.address||'Nieznany adres')+'</b><time>'+esc(stamp(m.date))+'</time></span>'+
     '<span class="mb-subject">'+(!m.read?'<i aria-label="Nieprzeczytana"></i>':'')+esc(m.subject||'(bez tematu)')+'</span></button>'
   }).join('')||placeholder(q||unread?'Brak wiadomości spełniających te warunki.':'Folder jest pusty.','inbox')
   pages.innerHTML=listing.pages>1?'<button type="button" data-mb="prev" '+(!page?'disabled':'')+'>‹ Nowsze</button><small>'+(page+1)+' / '+listing.pages+'</small>'+
    '<button type="button" data-mb="next" '+(page+1>=listing.pages?'disabled':'')+'>Starsze ›</button>':''
  }
  async function load(refresh=false){
   const n=++seq
   clearReader();busy(true);tell('');listing=null
   items.innerHTML=placeholder('Pobieram wiadomości…');pages.innerHTML='';get('.mb-count span').textContent=''
   try{
    if(refresh||!accounts.length){
     const result=await call('accounts')
     if(!live(n))return
     accounts=result.accounts
     if(!account()){box='shared';q='';folder='inbox';page=0;unread=false}
    }
    drawAccounts()
    if(account().state!=='ready')return config(account().state)
    board.hidden=false
    const result=await call('list',{q,page,unread})
    if(!live(n))return
    listing=result;page=listing.page;drawList();items.scrollTop=0
   }catch(e){if(live(n)){tell(explain(e),true);items.innerHTML=placeholder('Użyj przycisku „Odśwież”, aby spróbować ponownie.')}}
   finally{if(live(n))busy(false)}
  }
  function drawReader(){
   const m=mail
   const other=(folder==='sent'?m.to:m.from)?.[0]?.address?.toLowerCase()
   const matches=other?db.clients.filter(c=>!c.archived_at&&!c.merged_into&&c.email?.trim().toLowerCase()===other):[]
   selection.client=matches.length===1?matches[0].id:null
   const field=(k,v)=>v?'<div><span>'+k+'</span><b>'+esc(v)+'</b></div>':''
   const file=f=>'<button type="button" data-mb="file" data-file="'+f.file+'">'+icon('file')+'<span>'+esc(f.name)+'</span><small>'+bytes(f.bytes)+'</small></button>'
   const files=m.attachments||[],inline=files.filter(f=>f.inline)
   const target=m.reply&&folder==='inbox'&&m.reply.toLowerCase()!==other
   reader.innerHTML='<div class="mb-read-top"><button type="button" class="mb-back" data-mb="back">‹ Lista</button><time>'+esc(stamp(m.date,true))+'</time>'+
    '<button type="button" data-mb="flag">'+(m.read?'Oznacz jako nieprzeczytaną':'Oznacz jako przeczytaną')+'</button></div>'+
    '<h2>'+esc(m.subject||'(bez tematu)')+'</h2><div class="mb-addresses">'+field('Od',addresses(m.from))+field('Do',addresses(m.to))+field('DW',addresses(m.cc))+
    (target?field('Odpowiedź do',m.reply):'')+'</div><div class="mb-actions">'+
    (m.reply?'<button class="cx-main" type="button" data-mb="reply">'+icon('reply')+'Odpowiedz</button>':'<small>Brak jednoznacznego adresu do odpowiedzi.</small>')+
    (card()?'<button type="button" data-mb="client">'+icon('person')+'Karta klienta</button>':'')+'</div><div class="mb-compose"></div>'+
    (m.oversized?'<p class="mb-info">Wiadomość przekracza 16 MB. Pełną treść i pliki otwórz w Outlooku.</p>':'')+
    (files.length?'<div class="mb-files">'+files.filter(f=>!f.inline).map(file).join('')+(inline.length?'<details><summary>Pliki osadzone w treści ('+inline.length+')</summary>'+inline.map(file).join('')+'</details>':'')+'</div>':'')+
    '<div class="mb-text">'+esc(m.text||(!m.oversized?'Wiadomość nie zawiera tekstu.':''))+'</div>'+(m.truncated?'<small>Wyświetlono skróconą treść. Całość znajdziesz w Outlooku.</small>':'')
  }
  async function read(uid){
   const n=++seq
   clearReader();busy(true);tell('')
   const ref={uid,validity:listing.validity}
   reader.innerHTML=placeholder('Otwieram wiadomość…')
   board.classList.add('reading')
   try{
    const msg=await call('read',ref)
    if(!live(n))return
    mail=msg;selection={ref};drawReader()
    for(const b of all('[data-mb=read]'))b.setAttribute('aria-pressed',String(Number(b.dataset.id)===uid))
    reader.scrollTop=0
   }catch(e){if(live(n)){clearReader();tell(explain(e),true)}}
   finally{if(live(n))busy(false)}
  }
  function compose(){
   if(!mail?.reply)return
   if(editor()){editor().elements.body.focus();return}
   const different=folder==='inbox'&&mail.reply.toLowerCase()!==mail.from?.[0]?.address?.toLowerCase()
   get('.mb-compose').innerHTML='<form class="mb-reply" autocomplete="off"><small>Wysyłasz z konta <b>'+esc(account().user)+'</b></small>'+
    '<div>Odbiorca <strong>'+esc(mail.reply)+'</strong></div>'+
    (different?'<p class="mb-info">Adres odpowiedzi jest inny niż adres nadawcy. Sprawdź, do kogo wysyłasz.</p>':'')+
    '<textarea name="body" aria-label="Treść odpowiedzi" maxlength="40000" rows="7" placeholder="Napisz odpowiedź…" required></textarea>'+
    '<label>Załączniki <small>Do 5 plików PDF, JPG lub PNG, łącznie 6 MB</small><input type="file" name="files" multiple accept=".pdf,.jpg,.jpeg,.png"></label>'+
    '<p role="alert"></p><div class="mb-actions"><button type="button" data-mb="cancel">Anuluj</button>'+
    '<button type="submit" class="cx-main">'+icon('sent')+'Wyślij odpowiedź</button></div></form>'
   const form=editor()
   form.onsubmit=e=>{e.preventDefault();send(form)}
   form.elements.body.focus()
  }
  async function send(form){
   if(sending||working||!mail?.reply||!selection)return
   const text=form.elements.body.value.trim(),files=Array.from(form.elements.files.files)
   const err=form.querySelector('[role=alert]')
   if(!text){err.textContent='Wpisz treść odpowiedzi.';return}
   if(!confirm('Wysłać odpowiedź z '+account().user+' do '+mail.reply+'?'+(files.length?'\nLiczba załączników · '+files.length:'')))return
   const n=seq
   sending=true;busy(true);form.inert=true;err.textContent=''
   let submitted=false
   try{
    const data=await pack(files)
    if(!live(n))return
    const key=JSON.stringify([text,files.map(f=>[f.name,f.lastModified,f.size])])
    if(!replyId||draftKey!==key){replyId=crypto.randomUUID();draftKey=key}
    submitted=true
    const r=await call('reply',{...selection.ref,recipient:mail.reply,subject:mail.subject,messageId:mail.messageId||'',text,files:data,id:replyId})
    if(!live(n))return
    if(!r.sent)throw Error('uncertain')
    get('.mb-compose').replaceChildren();replyId='';draftKey=''
    tell(r.existing?'Odpowiedź jest już w Wysłanych. Nie wysłano jej ponownie.':r.copy?'Odpowiedź wysłana. Kopia jest w Wysłanych.':'Odpowiedź została wysłana. Nie udało się potwierdzić zapisu kopii w Wysłanych. Nie wysyłaj ponownie.',!r.copy)
   }catch(e){
    if(live(n))err.textContent=submitted&&(!Object.hasOwn(explanations,e.message)||e.message==='unavailable')?explanations.uncertain:explain(e)
   }finally{sending=false;form.inert=false;if(live(n))busy(false)}
  }
  async function action(b){
   const cmd=b.dataset.mb
   if(sending)return
   if(cmd==='cancel'){if(el.prepareLeave())get('.mb-compose').replaceChildren();return}
   if(cmd==='reply')return compose()
   if(['read','back','prev','next','inbox','sent','account','refresh','unread','client'].includes(cmd)&&!el.prepareLeave())return
   if(cmd==='back'){clearReader();return}
   if(cmd==='client'&&card())return openClient(card().id)
   if(cmd==='account'){box=b.dataset.box;folder='inbox';page=0;unread=false;return load()}
   if(cmd==='refresh')return load(true)
   if(cmd==='inbox'||cmd==='sent'){folder=cmd;page=0;unread=false;return load()}
   if(cmd==='prev'||cmd==='next'){page=Math.max(0,page+(cmd==='prev'?-1:1));return load()}
   if(cmd==='unread'){unread=!unread;page=0;return load()}
   if(cmd==='read'&&listing)return read(Number(b.dataset.id))
   if(working)return
   const n=seq
   busy(true);tell('')
   try{
    if(cmd==='check'){
     const r=await call('check')
     if(live(n))tell('Odbiór działa · '+(r.sent?'folder Wysłane dostępny':'folder Wysłane niedostępny')+' · '+(r.smtp?'logowanie do wysyłki działa':'błąd logowania do wysyłki')+'. Test nie wysyła wiadomości.'+(board.hidden?' Kliknij „Odśwież”, aby pobrać wiadomości.':''),!r.sent||!r.smtp)
    }else if(cmd==='flag'&&selection){
     const result=await call('flag',{...selection.ref,read:!mail.read})
     if(!live(n))return
     mail.read=result.read
     b.textContent=mail.read?'Oznacz jako nieprzeczytaną':'Oznacz jako przeczytaną'
     const row=listing.rows.find(r=>r.uid===mail.uid)
     if(row)row.read=mail.read
     const scroll=items.scrollTop
     drawList();items.scrollTop=scroll
     tell(box==='shared'?'Zmieniono stan wiadomości dla całego zespołu.':'Zmieniono stan wiadomości.')
    }else if(cmd==='file'&&selection){
     const file=Number(b.dataset.file)
     const blob=await call('attachment',{...selection.ref,file})
     if(!live(n))return
     const link=document.createElement('a'),url=URL.createObjectURL(blob)
     link.download=mail.attachments[file].name;link.href=url;link.click()
     setTimeout(()=>URL.revokeObjectURL(url),60000)
    }
   }catch(e){if(live(n))tell(explain(e),true)}
   finally{if(live(n))busy(false)}
  }
  el.onclick=e=>{
   const b=e.target.closest('button[data-mb]')
   if(!b)return
   e.stopPropagation()
   action(b).catch(()=>tell(explanations.unavailable,true))
  }
  search.onsubmit=e=>{
   e.preventDefault()
   if(!el.prepareLeave())return
   page=0;q=query.value.trim();load()
  }
  query.onsearch=()=>{if(!query.value&&q&&el.prepareLeave()){q='';page=0;load()}}
  load(true)
 }
 return {show}
})()
