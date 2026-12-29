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
  file:'Sprawdź pliki. Limit to 15 MB łącznie. Sprawdź format i rozmiar pliku.',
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

 Object.assign(paths,{
  pen:'M4 20l5-1 12-12-4-4L5 15zM14 6l4 4',close:'M5 5l14 14M19 5L5 19',
  star:'m12 3 2.8 5.9 6.7.9-4.8 4.7 1.1 6.5-5.8-3.1L6.2 21l1.1-6.5-4.8-4.7 6.7-.9z',
  down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',next:'m14 5 7 7-7 7v-4c-6 0-9 2-11 5 0-8 4-11 11-11z',
  expand:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',more:'M4 12h1m6.5 0h1m6.5 0h1',
  bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  pdf:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5',folder:'M3 6h7l2 2h9v12H3z'
 })
 Object.assign(explanations,{client:'Nie potwierdzono powiązania. Sprawdź klienta, adres i dostęp do karty.',offer:'Sprawdź przypisanie plików PDF do oferty.',address:'Sprawdź adresy w polach Do, DW i UDW. Rozdziel je przecinkiem lub średnikiem.',
  draft:'Nie potwierdzono zapisu. Sprawdź folder Szkice.',folder:'Ten folder lub operacja są niedostępne na serwerze.',
  move:'Nie udało się przenieść wiadomości. Odśwież listę.',input:'Sprawdź temat, treść i odbiorców.',
  preview:'Nie udało się wyświetlić pliku. Możesz go pobrać.',large:'Wiadomość jest za duża do edycji w CRM.'})
 const names={inbox:'Odebrane',sent:'Wysłane',drafts:'Szkice',other:'Inne',archive:'Archiwum',junk:'Spam',trash:'Kosz'}
 const rawBytes=data=>Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const dataOf=f=>new Promise((resolve,reject)=>{
  const r=new FileReader()
  r.onload=()=>resolve(String(r.result).split(',')[1])
  r.onerror=()=>reject(Error('file'));r.readAsDataURL(f)
 })
 const typeOf=f=>/\.pdf$/i.test(f.name)||f.type==='application/pdf'?'pdf':/\.(jpe?g|png|gif|webp)$/i.test(f.name)||/^image\/(jpeg|png|gif|webp)$/.test(f.type||'')?'image':''
 function saveAs(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),120000)
 }
 // Only sanitized email markup is ever placed inside the isolated message frame.
 function safeBody(html,files=[],remote=false,edit=false){
  if(!window.DOMPurify?.isSupported)return null
  const allowed='div span p hr br a img section article header footer main center table caption colgroup col thead tbody tfoot tr th td address pre code h1 h2 h3 h4 h5 h6 ul ol li dl dt dd blockquote strong b em i u ins strike s del sup sub small big font mark abbr'.split(' ')
  if(!edit)allowed.push('style')
  const frag=DOMPurify.sanitize(html,{FORCE_BODY:true,RETURN_DOM_FRAGMENT:true,ALLOWED_TAGS:allowed,
   ALLOWED_ATTR:'style class href title alt src width height role align valign border bgcolor cellpadding cellspacing rowspan colspan dir lang color face size start'.split(' '),
   ALLOW_DATA_ATTR:false,ALLOW_ARIA_ATTR:false,ALLOW_UNKNOWN_PROTOCOLS:false})
  const container=document.createElement('template')
  container.content.append(frag)
  let blocked=0,missing=0
  const embedded=new Set()
  const cidKey=raw=>{
   let s=String(raw||'')
   try{s=decodeURIComponent(s)}catch{}
   return s.trim().replace(/^<|>$/g,'').toLowerCase()
  }
  for(const a of container.content.querySelectorAll('a')){
   const url=a.getAttribute('href')||''
   if(!/^(https?:\/\/|mailto:|tel:)/i.test(url))a.removeAttribute('href')
   a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer'
  }
  for(const img of container.content.querySelectorAll('img')){
   const src=img.getAttribute('src')||''
   img.removeAttribute('src');img.referrerPolicy='no-referrer'
   if(/^cid:/i.test(src)){
    const cid=cidKey(src.slice(4))
    const f=cid&&files.find(t=>cidKey(t.cid)===cid&&t.data)
    if(f&&/^image\/(png|jpeg|gif|webp)$/i.test(f.type)){
     img.setAttribute('src','data:'+f.type+';base64,'+f.data)
     embedded.add(f.file)
    }else missing++
   }else if(/^data:image\/(jpeg|png|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(src))img.setAttribute('src',src)
   else if(/^https:\/\//i.test(src)){
    if(remote&&!edit)img.setAttribute('src',src)
    else blocked++
   }
  }
  return {html:container.innerHTML,blocked,missing,embedded}
 }
 function frameCode(html,remote=false,edit=false){
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data: ${remote?'https:':''}; base-uri 'none'; form-action 'none'; object-src 'none'">
  <style>html{background:white;color:#16354c}body{margin:0;padding:${edit?'16px':'4px'};font:15px/1.55 Arial,sans-serif;overflow-wrap:anywhere;box-sizing:border-box;min-height:98vh;outline:none}
  img{max-width:100%;height:auto}table{max-width:100%}blockquote{margin:12px 0;padding-left:14px;border-left:3px solid #b1ced5;color:#456074}
  a{color:#00786f}pre{white-space:pre-wrap}p:first-child{margin-top:0}td{word-break:normal}li{margin:3px 0}
  @media(max-width:639px){.mc-features{display:block!important;width:100%!important;box-sizing:border-box!important}}
  @media(max-width:560px){.mc-foot{display:none!important}.mc-unit,.mc-info,.mc-sig{display:block!important;width:100%!important;box-sizing:border-box!important}}
  </style></head><body>${html}</body></html>`
 }
 const previewTypes=async blob=>{
  const head=new Uint8Array(await blob.slice(0,12).arrayBuffer())
  const str=String.fromCharCode(...head)
  return str.startsWith('%PDF-')?'application/pdf':str.startsWith('\x89PNG\r\n\x1a\n')?'image/png':
   str.startsWith('\xff\xd8\xff')?'image/jpeg':str.startsWith('GIF8')?'image/gif':
   str.startsWith('RIFF')&&str.slice(8)==='WEBP'?'image/webp':''
 }
 // Session-local, bounded cache. Never persist MIME data on disk.
 function connect(db,send){
  const cache=new Map(),pending=new Map(),dirs=new Map()
  let cost=0,epoch=0
  function discard(key){const old=cache.get(key);if(old){cost-=old.size;cache.delete(key)}}
  const clear=()=>{epoch++;cache.clear();pending.clear();dirs.clear();cost=0}
  db.clearMail=clear
  db.mailbox=async data=>{
   const op=data.op
   if(op==='accounts')data={op}
   const ttl={accounts:120000,list:12000,read:45000,attachment:120000}[op]
   if(!ttl){
    if(['flag','move','draft','deliver','reply'].includes(op)){
     clear();try{return await send(data)}finally{clear()}
    }
    return send(data)
   }
   const key=JSON.stringify(data),start=epoch,hit=cache.get(key)
   if(hit&&hit.until>Date.now()){
    cache.delete(key);cache.set(key,hit);return hit.data
   }
   discard(key)
   if(pending.has(key))return pending.get(key)
   const known=op==='list'&&dirs.get(data.box)
   const skip=known&&known.until>Date.now()
   const task=send(skip?{...data,withFolders:false}:data).then(result=>{
    if(op==='list'&&start===epoch){
     if(result.available)dirs.set(data.box,{until:Date.now()+120000,values:result.available})
     else if(skip)result={...result,available:known.values}
    }
    if(start===epoch){
     const size=op==='attachment'?result.size:op==='read'?2*((result.html?.length||0)+(result.text?.length||0)+(result.attachments||[]).reduce((sum,f)=>sum+(f.preview||f.data||'').length,0))+4096:48000
     if(size<=16*1024*1024){
      while(cache.size>=42||cost+size>24*1024*1024)discard(cache.keys().next().value)
      cache.set(key,{data:result,size,until:Date.now()+ttl});cost+=size
     }
    }
    return result
   }).finally(()=>{if(start===epoch)pending.delete(key)})
   pending.set(key,task);return task
  }
  db.refreshMailList=async data=>{
   const key=JSON.stringify(data)
   discard(key)
   return db.mailbox(data)
  }
 }
 function sign(db,esc,closing=true,role=''){
  const p=CrmSettings.contact(db),c=db.settings?.company||{},t=db.settings?.letters||{}
  const name=db.advisor||db.staffEmail,brand=c.name||'4Climat'
  const logo=typeof quoteAssets!=='undefined'&&quoteAssets['logo.jpg']
  const img=logo&&t.mark!=='text'?'<img alt="'+esc(brand)+'" width="114" style="width:114px;max-width:100%;height:auto;display:block" src="'+logo+'">':'<strong>'+esc(brand)+'</strong>'
  return '<div class="mc-signature" style="text-align:left;color:#103450;font:14px Arial,sans-serif">'+
   (closing?'<div style="padding:12px 0">'+esc(t.closing||'Z pozdrowieniami')+'</div>':'')+
   '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;max-width:100%"><tr><td class="mc-foot" width="124" style="padding-right:14px;vertical-align:middle">'+img+
   '</td><td class="mc-sig" style="border-left:3px solid #009b98;padding-left:14px;font:14px Arial,sans-serif;line-height:21px;color:#103450;text-align:left"><b>'+esc(name)+' · '+esc(brand)+'</b><br>'+esc(role||p.role)+'<br>'+
   '<a style="color:#006e69" href="tel:'+p.phone.replace(/[^+\d]/g,'')+'">'+esc(p.phone)+'</a> · <a style="color:#006e69" href="mailto:'+esc(p.email)+'">'+esc(p.email)+'</a>'+
   (c.address?'<br><span style="font-size:12px;color:#50697c">'+esc(c.address)+'</span>':'')+'</td></tr></table></div>'
 }
 function resultNote(db,r,crm){
  for(const s of r.steps||[]){
   const a=db.actions.find(t=>t.id===s.offer.id),x=db.investments.find(t=>t.id===s.investment.id)
   if(a)Object.assign(a,s.offer)
   if(x)Object.assign(x,s.investment)
  }
  const total=crm?.targets?.length||0
  if(!total)return ''
  let text=r.recorded===total?' · Zapisano w aktywności klienta.':' · Nie potwierdzono wszystkich wpisów. Sprawdź kartę klienta i powiąż wiadomość w Wysłanych. Nie wysyłaj ponownie.'
  if(r.stepError)text+=' Sprawdź status oferty i w razie potrzeby oznacz ją ręcznie.'
  return text
 }
 function prepareHtml(raw){
  const result=safeBody(raw,[],false,true)
  if(!result)throw Error('input')
  const template=document.createElement('template');template.innerHTML=result.html
  const outgoing=[],seen=new Map()
  for(const img of template.content.querySelectorAll('img')){
   const data=img.getAttribute('src')||'',parts=data.match(/^data:image\/(jpeg|gif|png|webp);base64,(.+)$/i)
   if(!parts){img.remove();continue}
   if(!seen.has(data)){
    const cid='image'+seen.size+'@4climat.pl'
    seen.set(data,cid);outgoing.push({name:'image'+seen.size+'.'+parts[1],data:parts[2],cid})
   }
   img.setAttribute('src','cid:'+seen.get(data))
  }
  return {outgoing,html:template.innerHTML,text:template.content.textContent.trim()}
 }
 function offerLinks(files){
  return files.flatMap((f,file)=>f.offer?[{file,id:f.offer}]:[])
 }
 async function sendOffer(db,packet,account,id){
  const {html,outgoing,text}=prepareHtml(packet.html)
  const {to,subject,clientId,files}=packet
  const attached=files.filter(f=>CrmDocuments.terms.matches(f.name))
  if(attached.length!==1||!attached[0].ows||!attached[0].file?.size)throw Error('file')
  const crm={targets:[{id:clientId,recipient:to,manual:true}],offers:offerLinks(files)}
  const data=await Promise.all(files.map(async f=>({name:f.name,data:await dataOf(f.file)})))
  const r=await db.mailbox({op:'deliver',mode:'new',box:account.box,folder:'inbox',to:[to],subject,text:packet.text?.trim()||text,html,files:[...data,...outgoing],id,crm})
  if(!r.sent)throw Error('uncertain')
  return (r.existing?'Wiadomość już była w Wysłanych.':r.copy?'Wysłano ofertę z '+account.user:'Wysłano ofertę. Brak potwierdzenia kopii w Wysłanych. Nie wysyłaj ponownie.')+resultNote(db,r,crm)
 }
 function show(root,db,esc,openClient,initial='',createClient=null){
  const filter=typeof initial==='string'?initial:initial?.q||''
  const clients=db.clients.filter(c=>!c.archived_at&&!c.merged_into)
  const norm=s=>String(s||'').trim().toLowerCase()
  const byEmail=new Map()
  for(const c of clients)if(c.email){
   const k=norm(c.email)
   if(!byEmail.has(k))byEmail.set(k,[])
   byEmail.get(k).push(c)
  }
  const clientOptions=(id,term='')=>clients.filter(c=>c.id===id||!term||norm([c.name,c.email,c.phone,c.address].join(' ')).includes(norm(term))).map(c=>'<option value="'+esc(c.id)+'" '+(id===c.id?'selected':'')+'>'+esc([c.name,c.email||c.phone||c.address].filter(Boolean).join(' · '))+'</option>').join('')
  const crmLine=(c,id)=>'<div class="mb-association"><span>Klient CRM</span><input type="search" autocomplete="off" placeholder="Znajdź klienta…" aria-label="Znajdź klienta CRM"><select aria-label="Powiąż z klientem" name="clientId">'+c+clientOptions(id)+'</select></div>'
  function wireClient(area,update){
   const select=area.querySelector('select'),input=area.querySelector('input')
   const defaults=Array.from(select.options).filter(o=>!o.value||o.value==='!').map(o=>o.outerHTML).join('')
   input.oninput=()=>{
    const old=select.value
    select.innerHTML=defaults+clientOptions(old,input.value)
    select.value=old
   }
   select.onchange=()=>update(select.value)
   return select
  }
  const btn=(cmd,label,key='',cls='',attrs='')=>`<button type="button" class="${cls}" data-mb="${cmd}" ${attrs}>${key?icon(key):''}${label}</button>`
  const tool=(cmd,title,key,attrs='')=>btn(cmd,'',key,'mb-icon',`aria-label="${title}" title="${title}" ${attrs}`)
  root.innerHTML=`<div class="cx mbx">
   <div class="mb-head"><div class="mb-title"><h1>Poczta</h1><span class="mb-live" role="status">Łączenie…</span></div>
    <div class="mb-actions">${tool('check','Sprawdź połączenie','check')}${tool('refresh','Odśwież','refresh')}${btn('new','Nowa wiadomość','pen','cx-main','disabled')}</div></div>
   <div class="mb-accounts" role="group" aria-label="Wybór skrzynki"></div>
   <div class="mb-feedback" aria-live="polite"></div>
   <div class="mb-main" hidden><div class="mb-list">
    <div class="mb-folders">${btn('inbox','Odebrane','inbox')}${btn('sent','Wysłane','sent')}<details class="mb-menu mb-other"><summary title="Pozostałe foldery">${icon('folder')}<span>Więcej</span> ▾</summary><div></div></details></div>
    <form class="mb-search" role="search"><input type="search" name="query" aria-label="Szukaj w folderze" placeholder="Temat, nazwisko lub adres…" autocomplete="off" maxlength="150" value="${esc(filter)}">${btn('scope','+ Treść','','mb-scope','aria-label="Szukaj również w treści" title="Szukaj również w treści" aria-pressed="false"')}<button type="submit" title="Szukaj" aria-label="Szukaj">${icon('search')}</button></form>
    <div class="mb-count"><span role="status"></span>${btn('unread','Nieprzeczytane')}${tool('starred','Tylko oznaczone gwiazdką','star')}</div>
    <div class="mb-items"></div><div class="mb-pages"></div></div>
    <div class="mb-reader"></div></div>
   <dialog class="mb-compose" aria-label="Edycja wiadomości"></dialog>
   <dialog class="mb-preview" aria-label="Podgląd załącznika"></dialog>
   <dialog class="mb-create" aria-label="Nowy klient z wiadomości"></dialog></div>`
  const el=root.querySelector('.mbx'),get=s=>el.querySelector(s),all=s=>el.querySelectorAll(s)
  const board=get('.mb-main'),reader=get('.mb-reader'),items=get('.mb-items'),pages=get('.mb-pages')
  const search=get('.mb-search'),query=search.elements.query,feedback=get('.mb-feedback')
  const creation=get('.mb-create')
  creation.onclose=()=>{creation.replaceChildren();if(refreshDue)silentRefresh()}
  const composer=get('.mb-compose'),preview=get('.mb-preview'),button=k=>get('[data-mb='+k+']')
  let accounts=[],box=initial?.box==='personal'?'personal':'shared',folder=initial?.trail?.folder||'inbox',q=filter,unread=false,starred=false,page=0
  let listing=null,mail=null,selection=null,seq=0,working=false,sending=false,dirty=false,remote=false,plain=false
  let folders=['inbox','sent'],activeUrl='',polling=false,first=initial,lastPulse={},refreshDue=false,folderSerial=0,previewSerial=0,full=false
  const saved=initial?.restore?initial:null
  if(saved){
   folder=Object.hasOwn(names,saved.folder)?saved.folder:'inbox'
   page=saved.page||0;unread=!!saved.unread;starred=!!saved.starred;full=!!saved.full
   button('scope').setAttribute('aria-pressed',String(full))
   if(full)query.placeholder='Szukaj także w treści…'
  }
  const route=root.crmTrail
  let listOffset=saved?.listOffset||0,pendingRef=null
  const getOffset=()=>items.getClientRects().length?items.scrollTop:listOffset
  const restoreOffset=()=>{if(items.getClientRects().length)items.scrollTop=listOffset}
  const trailPaint=()=>{if(el.isConnected)route?.paint()}
  route?.part(()=>({box,folder,folderLabel:names[folder],q,input:query.value,listOffset:getOffset(),page,unread,starred,full,
   uid:selection?.ref.uid??pendingRef?.uid,validity:selection?.ref.validity??pendingRef?.validity,
   subject:mail?.subject||pendingRef?.subject,bound:selection?.bound,wide:board.classList.contains('wide'),plain}))
  const live=n=>n===seq&&el.isConnected
  const account=()=>accounts.find(x=>x.box===box)
  const call=(op,params={})=>db.mailbox({op,box,folder,...params})
  const tell=(text,bad=false)=>{feedback.textContent=text;feedback.classList.toggle('bad',bad)}
  const busy=value=>{
   working=value;el.setAttribute('aria-busy',String(value))
   for(const k of ['check','refresh'])button(k).disabled=value||k==='check'&&!account()
   button('new').disabled=!account()||account()?.state!=='ready'||sending
  }
  el.unsaved=()=>sending||creation.open||composer.open&&dirty
  el.prepareLeave=async()=>!sending&&(!el.unsaved()||await CrmDialog.ask(creation.open?'Porzucić dane nowego klienta?':'Porzucić niezapisane zmiany w wiadomości?'))
  const card=()=>db.clients.find(c=>c.id===selection?.client&&!c.archived_at&&!c.merged_into)
  const blank=(txt,key='mail')=>`<div class="mb-empty">${icon(key)}<p>${esc(txt)}</p></div>`
  const syncStatus=bad=>{const s=get('.mb-live');s.classList.toggle('bad',!!bad);s.textContent=bad?'Brak synchronizacji':'Aktualizacja · '+stamp(new Date())}
  const menus=()=>{for(const menu of all('details.mb-menu'))menu.open=false}
  function setFolders(list){
   if(list?.length){folders=Object.keys(names).filter(k=>list.includes(k));drawFolders()}
  }
  function drawFolders(){
   for(const k of ['inbox','sent'])button(k).setAttribute('aria-pressed',String(folder===k))
   const more=get('.mb-other'),extra=folders.filter(k=>!['inbox','sent'].includes(k))
   more.hidden=!extra.length
   more.classList.toggle('chosen',extra.includes(folder))
   more.querySelector('span').textContent=extra.includes(folder)?names[folder]:'Więcej'
   more.querySelector('div').innerHTML=extra.map(k=>btn('folder',names[k],k==='drafts'?'pen':k==='trash'?'bin':'folder','',`data-folder="${k}"`)).join('')
   for(const k of ['unread','starred'])button(k).setAttribute('aria-pressed',String(k==='starred'?starred:unread))
   button('unread').hidden=folder==='sent'||folder==='drafts'
  }
  function drawAccounts(){
   get('.mb-accounts').innerHTML=accounts.map(a=>`<button type="button" data-mb="account" data-box="${esc(a.box)}" aria-pressed="${a.box===box}">
    ${icon(a.box==='personal'?'person':'team')}<span><b>${esc(a.user)}</b><small>${a.box==='personal'?'Tylko dla Ciebie':'Cały zespół'}</small></span><i hidden></i></button>`).join('')
   drawFolders();query.value=q
   for(const a of accounts)unseen(a.box,lastPulse[a.box])
  }
  function unseen(key,pulse){
   const b=get('[data-box="'+key+'"] i')
   if(b){b.hidden=!pulse?.unseen;b.textContent=pulse?.unseen||'';b.title='Nieprzeczytane w skrzynce odbiorczej'}
  }
  async function getFolders(){
   const id=++folderSerial
   folders=['inbox','sent'];drawFolders()
   try{
    const r=await call('folders')
    if(id!==folderSerial||!el.isConnected)return
    folders=Object.keys(names).filter(k=>r.available.includes(k));drawFolders()
   }catch{}
  }
  function clearReader(){
   mail=null;selection=null;pendingRef=null;remote=false;plain=false
   board.classList.remove('reading','wide')
   restoreOffset()
   reader.innerHTML=blank('Wybierz wiadomość, aby przeczytać jej treść.')
  }
  function drawList(){
   const y=items.scrollTop
   get('.mb-count span').textContent=names[folder]+' · '+listing.total
   items.innerHTML=listing.rows.map(m=>{
    const author=(folder==='sent'||folder==='drafts'?m.to:m.from)?.[0]
    const authorText=author?.name||author?.address||'(bez adresata)'
    const initials=authorText.replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean).slice(0,2).map(t=>t[0]).join('').toUpperCase()
    const active=m.uid===mail?.uid&&selection?.ref.validity===listing.validity
    return `<button type="button" class="mb-line${m.read?'':' mb-new'}" data-mb="read" aria-haspopup="menu" data-id="${m.uid}" aria-pressed="${active}">
     <span><span class="mb-monogram" aria-hidden="true">${esc(initials)}</span><b>${esc(authorText)}</b>${m.starred?'<em title="Oznaczona">★</em>':''}${(byEmail.get(counterpart(m))||[]).length===1?'<span class="mb-crm-tag" title="Adres w CRM">CRM</span>':''}<time>${esc(stamp(m.date))}</time></span>
     <span class="mb-subject">${!m.read?'<i aria-label="Nieprzeczytana"></i>':''}${m.answered?'↩ ':''}${esc(m.subject||'(bez tematu)')}</span></button>`
   }).join('')||blank(q||unread||starred?'Brak wiadomości spełniających te warunki.':'Folder jest pusty.','inbox')
   pages.innerHTML=listing.pages>1?btn('prev','‹ Nowsze','','',!page?'disabled':'')+`<small>${page+1} / ${listing.pages}</small>`+btn('next','Starsze ›','','',page+1>=listing.pages?'disabled':''):''
   items.scrollTop=y
  }
  const filters=()=>({q,page,unread,starred,full,withFolders:true})
  async function load(refresh=false){
   const n=++seq
   context?.close();clearReader();busy(true);tell('');listing=null
   if(first?.restore&&first.uid)pendingRef={uid:first.uid,validity:first.validity}
   trailPaint()
   items.innerHTML=blank('Pobieram wiadomości…');pages.innerHTML='';get('.mb-count span').textContent=''
   try{
    const early=!accounts.length&&!first?.packet&&!first?.trail&&!first?.mail?
     call('list',filters()).then(value=>({value}),error=>({error})):null
    const originalBox=box
    if(refresh||!accounts.length){
     const result=await call('accounts')
     if(!live(n))return
     accounts=result.accounts
     if(!account()){box='shared';q='';folder='inbox';page=0;unread=false;starred=false;first=null;pendingRef=null;listOffset=0;trailPaint()}
    }
    drawAccounts()
    if(account()?.state!=='ready'){
     board.hidden=true;syncStatus(true);tell(explanations[account()?.state]||explanations.unavailable,true);return
    }
    board.hidden=false
    const start=first;first=null
    if(start?.restore&&start.box===box&&typeof start.input==='string')query.value=start.input
    if(start?.packet)compose('new',start.packet)
    const trail=start?.trail
    const fast=trail||start?.mail&&start.uid
    const ref=fast?(trail?.message_id?{findId:trail.message_id}:{uid:trail?.imap_uid||start.uid,validity:trail?.validity||start.validity}):null
    const fastRead=ref?call('read',ref).then(value=>({value}),error=>({error})):null
    const prefetched=originalBox===box&&early?await early:null
    if(prefetched?.error)throw prefetched.error
    const result=prefetched?.value||await call('list',filters())
    setFolders(live(n)&&result.available)
    if(!live(n))return
    listing=result;page=listing.page;drawList();listOffset=start?.listOffset||0;restoreOffset();syncStatus(false)
    if(!result.available&&folders.length===2)getFolders()
    if(fastRead){
     const result=await fastRead
     if(!live(n))return
     if(result.error){pendingRef=null;trailPaint();tell(explain(result.error),true);return}
     const msg=result.value
     if(trail&&msg.actualFolder&&Object.hasOwn(names,msg.actualFolder)&&msg.actualFolder!==folder){
      folder=msg.actualFolder;page=0
      const moved=await call('list',filters())
      if(!live(n))return
      listing=moved;setFolders(moved.available);drawFolders();drawList()
     }
     return read(msg.uid,msg.refValidity||ref.validity,msg,trail?.client_id||start?.bound,start?.restore?start:null)
    }
   }catch(e){if(live(n)){syncStatus(true);tell(explain(e),true);items.innerHTML=blank('Użyj przycisku „Odśwież”, aby spróbować ponownie.')}}
   finally{if(live(n))busy(false)}
  }
  async function silentRefresh(){
   if(polling||working||sending||composer.open||preview.open||creation.open||context||!listing||document.hidden){refreshDue=true;return}
   refreshDue=false
   polling=true;const n=seq
   try{
    const result=await (db.refreshMailList?db.refreshMailList({op:'list',box,folder,...filters()}):call('list',filters()))
    if(!live(n))return
    if(working||composer.open||preview.open||creation.open||context){refreshDue=true;return}
    listing=result;page=result.page;drawList();syncStatus(false)
   }catch{if(live(n))syncStatus(true)}
   finally{polling=false}
  }
  el.pulse=(key,pulse)=>{
   const prev=lastPulse[key];lastPulse[key]=pulse;unseen(key,pulse)
   if(key!==box)return
   if(!pulse){syncStatus(true);return}
   if(refreshDue||folder!=='inbox'||!prev||prev.next!==pulse.next||prev.total!==pulse.total||prev.unseen!==pulse.unseen||prev.validity!==pulse.validity)silentRefresh()
   else syncStatus(false)
  }


  function siteAddress(m){
   if(m?.from?.length!==1||m.replyTo?.length!==1||!/\bformularz(?:a|u)?\s+kontaktow(?:ego|ym|y)\b/i.test(m.subject||''))return ''
   const from=norm(m.from[0].address)
   if(from!=='kontakt@4climat.pl'&&!accounts.some(a=>norm(a.user)===from&&from.endsWith('@4climat.pl')))return ''
   const email=norm(m.replyTo[0].address)
   return external(email)?email:''
  }
  function external(email){
   return email.length<=254&&/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)&&!/@4climat(?:\.pl|\.onmicrosoft\.com)$/.test(email)
  }
  function counterpart(m){
   return ['sent','drafts'].includes(folder)?norm(m.to?.[0]?.address):siteAddress(m)||norm(m.from?.[0]?.address)
  }
  function candidate(m){
   return createClient&&db.addFromMail&&['inbox','archive','other'].includes(folder)&&m?.from?.length===1&&external(counterpart(m))&&!byEmail.has(counterpart(m))
  }
  function newSender(){
   if(!selection||selection.links.length||!candidate(mail))return
   const from=mail.from[0],email=counterpart(mail),web=!!siteAddress(mail)
   let label=from.name,phone=''
   if(web){
    const text=String(mail.text||'').slice(0,2000).split(/(?:Twoja wiadomość|Treść wiadomości|Polityka prywatności)\s*:/i)[0]
    const address=text.match(/(?:^|\n)\s*e-?mail\s*:\s*([^\s<>]+)/i)?.[1]
    if(!address||norm(address)===email){
     label=text.match(/(?:^|\n)\s*imię i nazwisko\s*:[ \t]*([^\r\n]{1,160})(?=\r?\n|$)/i)?.[1]||label
     const tel=text.match(/(?:^|\n)\s*(?:numer telefonu|telefon|tel\.?)\s*:[ \t]*(\+?[\d ()-]{6,30})[ \t]*(?=\r?\n|$)/i)?.[1]?.trim()
     if(tel&&/^\+?\d{6,15}$/.test(tel.replace(/[ ()-]/g,'')))phone=tel
    }
   }
   label=String(label||'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
   return {email,name:norm(label)===email||label.length>160?'':label,phone,channel:web?'Formularz WWW':'E-mail'}
  }
  function fromMessage(){
   const sender=newSender()
   if(!sender)return
   const ref={box,folder,...selection.ref},id=crypto.randomUUID(),n=seq
   const personal=accounts.some(a=>a.box==='personal')
   const notice=(sender.channel==='Formularz WWW'?'Sprawdź dane z formularza. Adres pochodzi z pola „Odpowiedz do”.':'Sprawdź dane nadawcy.')+' CRM powiąże tę wiadomość i wyszuka starszą korespondencję.'+(personal?' Poczta imienna pozostanie widoczna tylko dla Ciebie.':'')
   createClient({...sender,id,dlg:creation,notice,async save(row){
    if(!live(n)||selection.links.length||sending)throw Error('changed')
    sending=true
    const submit=creation.querySelector('[type=submit]'),label=submit.textContent
    submit.textContent='Zapisywanie…'
    let saved
    try{
     saved=await db.addFromMail(id,{...row,email:sender.email})
     if(saved?.id!==id||norm(saved.email)!==sender.email)throw Error('save')
    }catch(e){sending=false;submit.textContent=label;throw e}
    if(!db.clients.some(c=>c.id===id))db.clients.unshift(saved)
    clients.unshift(saved)
    byEmail.set(sender.email,[saved])
    let linked=false
    try{
     await call('link',{...ref,crm:{targets:[{id,manual:true}]}})
     linked=true
    }catch{}finally{sending=false}
    creation.close()
    if(!live(n))return
    if(linked){
     selection.bound=id
     selection.links=[...new Set([...selection.links,id])]
    }
    drawList();drawReader()
    tell(linked?'Utworzono kartę i powiązano wiadomość. CRM wyszukuje wcześniejszą korespondencję.':'Karta zapisana. Nie potwierdzono powiązania wiadomości. Sprawdź korespondencję po zakończeniu importu.',!linked)
   }})
  }
  function drawReader(){
   const m=mail
   const other=(['sent','drafts'].includes(folder)?m.to:m.from)?.[0]?.address?.toLowerCase()
   const matches=byEmail.get(counterpart(m))||[]
   selection.client=selection.bound||(matches.length===1?matches[0].id:null)
   const field=(k,v)=>v?`<div><span>${k}</span><b>${esc(v)}</b></div>`:''
   const file=f=>{
    const kind=typeOf(f),desc=esc(f.name)+' · '+bytes(f.bytes)
    return `<div class="mb-chip">${btn(kind?'view':'file','<span>'+esc(f.name)+'</span><small>'+bytes(f.bytes)+'</small>',kind==='pdf'?'pdf':'file',kind==='pdf'?'mb-is-pdf':'',`data-file="${f.file}" title="${kind?'Otwórz':'Pobierz'} ${desc}"`)}
    ${kind?tool('file','Pobierz '+esc(f.name),'down',`data-file="${f.file}"`):''}</div>`
   }
   const files=m.attachments||[],inline=files.filter(f=>f.inline&&f.data)
   const draft=folder==='drafts',mayReply=!draft&&m.reply&&!m.oversized
   const move=moveTargets()
   const safe=!plain&&m.html&&safeBody(m.html,files,remote)
   reader.innerHTML=`<div class="mb-read-top">${btn('back','‹ Lista','','mb-back')}
     <time>${esc(stamp(m.date,true))}</time>
     ${tool('star',m.starred?'Usuń gwiazdkę':'Dodaj gwiazdkę','star','aria-pressed="'+m.starred+'"')}
     ${tool('flag',m.read?'Oznacz jako nieprzeczytaną':'Oznacz jako przeczytaną',m.read?'mail':'check')}
     ${tool('expand',board.classList.contains('wide')?'Przywróć listę':'Poszerz podgląd','expand')}
     <details class="mb-menu"><summary title="Więcej działań" aria-label="Więcej działań">${icon('more')}</summary><div>
      ${m.oversized?'':btn('copy','Edytuj jako nową','pen')+btn('eml','Pobierz .eml','down')}
      ${m.html?btn('plain',plain?'Pokaż oryginalny układ':'Pokaż sam tekst'):''}
      ${move.map(k=>btn('move',moveTitles[k],k==='trash'?'bin':'folder','',`data-dest="${k}"`)).join('')}
     </div></details></div>
    <h2>${esc(m.subject||'(bez tematu)')}</h2><div class="mb-addresses">
    ${field('Od',addresses(m.from))+field('Do',addresses(m.to))+field('DW',addresses(m.cc))+field('UDW',addresses(m.bcc))}
    ${mayReply&&folder!=='sent'&&m.reply.toLowerCase()!==other?field('Odpowiedz do',m.reply):''}</div>
    <div class="mb-actions">
    ${draft&&!m.oversized?btn('resume','Edytuj szkic','pen','cx-main'):mayReply?btn('reply','Odpowiedz','reply','cx-main'):''}
    ${mayReply&&(m.to.length+m.cc.length>1)?btn('all','Odpowiedz wszystkim'):''}
    ${!m.oversized&&!draft?btn('forward','Przekaż','next'):''}${card()?btn('client','Karta klienta','person','', 'title="'+esc(card().name)+'"'):''}
     ${newSender()?btn('createClient','Nowy klient','person','mb-add-client'):''}
     ${!draft?btn('bind',selection.bound?'Powiąż z innym klientem':'Powiąż z klientem','folder'):''}</div>
    <div class="mb-bound" hidden></div><div class="mb-binding" hidden></div>
    ${m.oversized?'<p class="mb-info">Wiadomość przekracza 24 MB. Otwórz ją w poczcie internetowej.</p>':''}
    ${files.length?'<div class="mb-files">'+files.filter(f=>!f.inline||!f.data).map(file).join('')+(inline.length?'<details><summary>Obrazy w treści ('+inline.length+')</summary>'+inline.map(file).join('')+'</details>':'')+'</div>':''}
    ${safe?.missing?'<div class="mb-warn">Nie udało się osadzić wszystkich obrazów. Sprawdź załączniki.</div>':''}
    ${safe?.blocked&&!remote?'<div class="mb-remote">Obrazy z internetu są zablokowane. '+btn('remote','Pokaż obrazy')+'</div>':''}
    ${safe?'<iframe title="Treść wiadomości" class="mb-letter" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe>':
     '<div class="mb-text">'+esc(m.text||(!m.oversized?'Wiadomość nie zawiera tekstu.':''))+'</div>'}
    ${m.truncated?'<small>Treść skrócona. Pełną wiadomość możesz pobrać w formacie .eml.</small>':''}`
   if(safe)get('.mb-letter').srcdoc=frameCode(safe.html,remote)
   drawLinked()
  }
  function drawLinked(){
   const area=get('.mb-bound')
   if(!area)return
   const rows=(selection.links||[]).map(id=>clients.find(c=>c.id===id)).filter(Boolean)
   if(selection.links.length)reader.querySelector('[data-mb=createClient]')?.remove()
   area.hidden=!rows.length
   area.innerHTML='Zapisano w aktywności '+rows.map(c=>btn('linked',esc(c.name),'person','','data-card="'+esc(c.id)+'"')).join('')
   for(const link of selection.activities||[]){
    const owner=rows.find(c=>c.id===link.client_id&&!c.archived_at)
    if(!db.team||!owner||link.direction!=='received'||!link.id)continue
    area.insertAdjacentHTML('beforeend',btn('confirmAgreement','Przypisz do umowy'+(rows.length>1?' · '+esc(owner.name):''),'pen','','data-activity="'+esc(link.id)+'"'))
   }
   const auto=reader.querySelector('[data-mb=client]')
   if(auto&&rows.length)auto.hidden=!rows.some(c=>c.id===selection.client)||rows.length>1
   const binder=reader.querySelector('[data-mb=bind]')
   if(binder&&rows.length)binder.lastChild.textContent='Powiąż z innym klientem'
   if(rows.length===1)selection.bound=rows[0].id
  }
  async function read(uid,validity=listing.validity,cached,bound,restore=null){
   listOffset=getOffset()
   if(!cached&&selection?.ref.uid!==uid)route?.step()
   const n=++seq
   clearReader();busy(true);tell('')
   const ref={uid,validity}
   pendingRef={...ref,subject:listing?.rows.find(m=>m.uid===uid)?.subject}
   trailPaint()
   reader.innerHTML=blank('Otwieram wiadomość…');board.classList.add('reading')
   try{
    const msg=cached||await call('read',ref)
    if(!live(n))return
    pendingRef=null
    mail={...msg};selection={ref,bound,links:bound?[bound]:[]}
    plain=!!restore?.plain;board.classList.toggle('wide',!!restore?.wide)
    drawReader();drawList();reader.scrollTop=0;trailPaint()
    if(db.mailLinks&&folder!=='drafts'){
     db.mailLinks(box,folder,ref,msg.messageId).then(rows=>{
      if(!live(n)||!selection)return
      selection.activities=rows
      selection.links=[...new Set([...selection.links,...rows.map(row=>row.client_id)])]
      drawLinked()
     }).catch(()=>{})
    }
    return true
   }catch(e){if(live(n)){clearReader();trailPaint();tell(explain(e),true)}}
   finally{if(live(n))busy(false)}
  }
  function closePreview(){
   previewSerial++
   preview.close();preview.replaceChildren()
   if(activeUrl){URL.revokeObjectURL(activeUrl);activeUrl=''}
   if(refreshDue&&!composer.open)silentRefresh()
  }
  preview.oncancel=e=>{e.preventDefault();closePreview()}
  async function openFile(f,blob){
   const n=seq,request=++previewSerial
   preview.innerHTML=`<div class="mb-preview-head"><b>${esc(f.name)}</b>${tool('endView','Zamknij podgląd','close')}</div>${blank('Wczytuję podgląd…','file')}`
   preview.showModal()
   try{
    const raw=await blob
    const type=await previewTypes(raw)
    if(request!==previewSerial||!live(n)||!preview.open)return
    if(!type)throw Error('preview')
    const data=new Blob([raw],{type})
    activeUrl=URL.createObjectURL(data)
    preview.innerHTML=`<div class="mb-preview-head"><b>${esc(f.name)}</b><small>${bytes(data.size)}</small>
     <a target="_blank" rel="noopener noreferrer" href="${activeUrl}">Nowa karta</a>
     <a href="${activeUrl}" download="${esc(f.name)}">${icon('down')} Pobierz</a>${tool('endView','Zamknij podgląd','close')}</div>
     ${type==='application/pdf'?'<iframe title="Podgląd PDF" src="'+activeUrl+'#view=FitH"></iframe>':'<img alt="Podgląd załącznika" src="'+activeUrl+'">'}`
   }catch(e){if(request===previewSerial&&live(n)&&preview.open)preview.querySelector('p').textContent=explain(e)}
  }
  const split=v=>v.split(/[;,\s]+/).map(x=>x.trim()).filter(Boolean)
  const addrList=rows=>(rows||[]).map(t=>t.address).filter(Boolean)
  const distinct=a=>[...new Set(a.map(t=>t.toLowerCase()))]
  function compose(mode,packet=null){
   if(composer.open||sending||!account()||account().state!=='ready')return
   const m=mode==='new'?null:mail,src=selection?.ref,baseBox=box,baseFolder=folder
   if(m?.oversized||m?.truncated&&['resume','copy','forward'].includes(mode))return tell(explanations.large,true)
   const resume=mode==='resume',copy=mode==='copy',forward=mode==='forward',respond=['reply','all'].includes(mode)
   const original=resume||copy||forward
   const title=({new:'Nowa wiadomość',resume:'Edytuj szkic',copy:'Edytuj jako nową',forward:'Przekaż wiadomość',reply:'Odpowiedz',all:'Odpowiedz wszystkim'})[mode]
   const subject=packet?.subject||(respond?(/^re\s*:/i.test(m.subject)?'':'Re: '):forward?'FW: ':'')+(m?.subject||'')
   const to=packet?.to?[packet.to]:resume||copy&&folder==='sent'?addrList(m.to):respond?[m.reply]:[]
   const cc=resume||copy&&folder==='sent'?addrList(m.cc):mode==='all'?distinct([...addrList(m.to),...addrList(m.cc)]).filter(a=>!to.map(x=>x.toLowerCase()).includes(a)&&a!==account().user):[]
   const bcc=resume?addrList(m.bcc):[]
   const addressField=(k,key,values)=>`<label><span>${k}</span><input name="${key}" type="text" data-crm-suggest="mb-people" autocomplete="off" placeholder="Adres e-mail" value="${esc(values.join('; '))}"></label>`
   const fmt=(cmd,desc,html)=>`<button type="button" data-fmt="${cmd}" title="${desc}" aria-label="${desc}">${html}</button>`
   const signature=sign(db,esc)
   const incoming=packet?.html||m?.html
   const sanitized=incoming?safeBody(incoming,m?.attachments||[],false,true):null
   const text=esc(m?.text||'').replaceAll('\n','<br>')
   const blankBody='<div><br></div>'
   const quoted=respond||forward?`${blankBody}${signature}<div><br></div><blockquote><b>${esc(stamp(m.date,true))} · ${esc(addresses(m.from))}</b><br>${esc(m.subject)}<br><br>${sanitized?.html||text}</blockquote>`:mode==='new'&&!packet?.html?blankBody+signature:sanitized?.html||text||blankBody
   const files=packet?.files?.map(x=>({name:x.name,size:x.file.size,blob:x.file,offer:x.offer,ows:x.ows}))||
    (original?m.attachments.filter(f=>!f.inline||!sanitized?.embedded.has(f.file)).map(f=>({...f,size:f.bytes})):[])
   composer.innerHTML=`<form class="mb-compose-form" autocomplete="off">
    <div class="mb-preview-head"><b>${title}</b>${tool('max','Zmień rozmiar','expand')}${tool('cancel','Zamknij edytor','close')}</div>
    <div class="mb-fields"><div class="mb-from"><label><span>Od</span><select name="sender" ${m?'disabled':''}>${accounts.filter(a=>a.state==='ready').map(a=>`<option value="${a.box}" ${a.box===box?'selected':''}>${esc(a.user)}</option>`).join('')}</select></label>
    ${btn('cc','DW / UDW')}</div>
    ${addressField('Do','to',to)}<div class="mb-cc" ${cc.length||bcc.length?'':'hidden'}>${addressField('DW','cc',cc)+addressField('UDW','bcc',bcc)}</div>
    ${crmLine('<option value="">Automatycznie po adresie</option><option value="!">Bez powiązania</option>',packet?.clientId||respond&&selection?.bound||null)}
    <div class="mb-link-note" role="status"></div>
    <datalist id="mb-people">${db.clients.filter(c=>c.email&&!c.archived_at&&!c.merged_into).map(c=>`<option value="${esc(c.email)}">${esc(c.name||'')}</option>`).join('')}</datalist>
    <label><span>Temat</span><input type="text" name="subject" maxlength="600" placeholder="Temat wiadomości" value="${esc(subject)}"></label></div>
    ${respond&&folder!=='sent'&&m.reply.toLowerCase()!==m.from[0]?.address?.toLowerCase()?'<div class="mb-warn">Adres odpowiedzi różni się od nadawcy. Sprawdź odbiorcę.</div>':''}
    ${incoming&&(!sanitized||sanitized.missing||sanitized.blocked)?'<div class="mb-warn">Nie wszystkie elementy można dołączyć. Sprawdź obrazy i załączniki przed zapisaniem lub wysłaniem.</div>':''}
    <div class="mb-format">${fmt('bold','Pogrubienie','<b>B</b>')+fmt('italic','Kursywa','<i>I</i>')+fmt('underline','Podkreślenie','<u>U</u>')+fmt('strikeThrough','Przekreślenie','<s>S</s>')+fmt('insertUnorderedList','Lista punktowana','• ≡')+fmt('insertOrderedList','Lista numerowana','1. ≡')+fmt('createLink','Dodaj link','Link')+fmt('removeFormat','Wyczyść formatowanie','T×')+fmt('undo','Cofnij','↶')+fmt('redo','Ponów','↷')+fmt('signature','Wstaw podpis pracownika','Podpis')}
    ${btn('styles','Więcej opcji ▾','','mb-styles-toggle','aria-expanded="false"')}${btn('addFile','Załącz','file')}<input type="file" name="attachments" hidden multiple accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.docx,.xlsx,.pptx,.odt,.ods,.zip,.txt,.csv,.ics"></div>
    <div class="mb-format mb-more" hidden>
     <select aria-label="Krój pisma" data-style="fontName"><option value="">Czcionka</option><option>Arial</option><option>Calibri</option><option>Georgia</option><option>Verdana</option><option>Tahoma</option></select>
     <select aria-label="Wielkość tekstu" data-style="fontSize"><option value="">Rozmiar</option><option value="2">Mały</option><option value="3">Normalny</option><option value="4">Duży</option><option value="5">Nagłówek</option></select>
     <label>Tekst <input aria-label="Kolor tekstu" data-style="foreColor" type="color" value="#103450"></label>
     <label>Tło <input aria-label="Kolor wyróżnienia" data-style="hiliteColor" type="color" value="#fff4b8"></label>
     ${fmt('justifyLeft','Wyrównaj do lewej','L')+fmt('justifyCenter','Wyśrodkuj','Ś')+fmt('justifyRight','Wyrównaj do prawej','P')+fmt('indent','Zwiększ wcięcie','→')+fmt('outdent','Zmniejsz wcięcie','←')+fmt('insertHorizontalRule','Wstaw separator','―')}
     ${btn('photo','Wstaw zdjęcie')}<input type="file" name="picture" hidden accept="image/png,image/jpeg,image/webp,image/gif">
    </div>
    <iframe title="Edytor wiadomości" sandbox="allow-same-origin" referrerpolicy="no-referrer"></iframe>
    <div class="mb-added"></div>
    <div class="mb-compose-foot"><div class="mb-alert" role="alert"></div><div class="mb-actions">
     <small></small>${btn('cancel','Anuluj')}${btn('draft','Zapisz szkic','pen')}${btn('send','Wyślij','sent','cx-main')}</div></div></form>`
   const form=composer.querySelector('form'),fields=form.elements,frame=form.querySelector('iframe')
   const err=form.querySelector('[role=alert]'),note=form.querySelector('.mb-actions small')
   const sender=()=>accounts.find(a=>a.box===fields.sender.value)
   const matchNote=form.querySelector('.mb-link-note')
   const fixed=!!packet?.contract||!!packet?.files?.some(f=>f.offer)
   const association=form.querySelector('.mb-association')
   const select=wireClient(association,id=>{
    const c=clients.find(c=>c.id===id)
    if(c?.email&&!fields.to.value.trim())fields.to.value=c.email.trim()
    changed();displayMatch()
   })
   if(fixed){
    select.disabled=true;association.querySelector('input').hidden=true
   }
   function match(){
    const to=distinct(split(fields.to.value))
    const targets=[],names=[],ambiguous=[]
    if(select.value==='!')return {targets,names,ambiguous}
    for(const recipient of to){
     const rows=select.value?clients.filter(c=>c.id===select.value):byEmail.get(recipient)||[]
     if(rows.length>1){ambiguous.push(recipient);continue}
     const c=rows[0]
     if(!c)continue
     targets.push({id:c.id,recipient,manual:!!select.value,...(packet?.investment&&packet.clientId===c.id?{investment:packet.investment}:{})})
     names.push(c.name)
     if(select.value)break
    }
    return {targets,names,ambiguous}
   }
   function displayMatch(){
    const {targets,names,ambiguous}=match()
    const warning=targets.some(t=>t.manual&&norm(clients.find(c=>c.id===t.id)?.email)!==t.recipient)
    matchNote.classList.toggle('warn',warning||!!ambiguous.length)
    matchNote.textContent=(names.length?'Aktywność · '+names.join(', ')+(sender()?.box==='personal'?' · tylko Ty':' · osoby z dostępem do karty'):'Bez wpisu w aktywności')+
     (ambiguous.length?' · Adres na kilku kartach. Wybierz klienta.':'')+(warning?' · Inny adres niż na karcie. Sprawdź odbiorcę.':'')
   }
   fields.to.oninput=displayMatch;displayMatch()
   let ready=false,id=crypto.randomUUID(),draftId=crypto.randomUUID(),revision=0
   const changed=()=>{dirty=true;revision++;id=crypto.randomUUID();draftId=crypto.randomUUID()}
   const terms=CrmDocuments.terms
   const needsTerms=()=>files.some(f=>f.offer||terms.offer(f.name))
   const lockedTerms=f=>needsTerms()&&f?.name===terms.name&&files.filter(row=>row.name===terms.name).length===1
   const renderFiles=()=>{
    form.querySelector('.mb-added').innerHTML=files.map((f,i)=>`<div class="mb-chip">${btn('attached',esc(f.name),typeOf(f)==='pdf'?'pdf':'file','','data-i="'+i+'"')}${lockedTerms(f)?'':tool('remove','Usuń załącznik','close','data-i="'+i+'"')}</div>`).join('')
    note.textContent=(sender()?.box==='shared'?'Szkic widoczny dla zespołu':'Szkic prywatny')+' · '+bytes(files.reduce((n,f)=>n+f.size,0))+' / 15 MB'+
     (needsTerms()?(files.some(lockedTerms)?' · OWS z '+terms.stamp:' · OWS zostaną dołączone automatycznie'):'')
   }
   const sourceFile=async f=>f.blob||(f.preview?new Blob([rawBytes(f.preview)],{type:'application/pdf'}):null)||db.mailbox({op:'attachment',box:baseBox,folder:baseFolder,...src,file:f.file})
   const addFiles=list=>{
    const added=Array.from(list).map(f=>({name:f.name,size:f.size,blob:f}))
    if((needsTerms()||added.some(f=>terms.offer(f.name)))&&added.some(f=>terms.matches(f.name))){
     err.textContent='Do oferty CRM dołącza OWS automatycznie. Pomiń ten plik.';return
    }
    if(added.some(f=>!f.size||!/\.(pdf|jpg|jpeg|png|gif|webp|docx|xlsx|pptx|odt|ods|zip|txt|csv|ics)$/i.test(f.name))||
     [...files,...added].reduce((n,f)=>n+f.size,0)>15728640){err.textContent=explanations.file;return}
    files.push(...added);changed();renderFiles();err.textContent=''
   }
   fields.attachments.onchange=()=>{addFiles(fields.attachments.files);fields.attachments.value=''}
   fields.sender.onchange=()=>{changed();renderFiles();displayMatch()}
   form.oninput=changed
   form.onsubmit=e=>e.preventDefault()
   frame.onload=()=>{
    if(!composer.open||!frame.isConnected)return
    const doc=frame.contentDocument,body=doc.body
    if(!body)return
    body.contentEditable='true';body.spellcheck=true
    body.setAttribute('role','textbox');body.setAttribute('aria-label','Treść wiadomości')
    route?.bindKeys(body.ownerDocument)
    body.oninput=changed
    body.onclick=e=>{if(e.target.closest('a'))e.preventDefault()}
    body.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();submit(true)}}
    body.onpaste=e=>{
     e.preventDefault()
     if(e.clipboardData.files.length)addFiles(e.clipboardData.files)
     else doc.execCommand('insertText',false,e.clipboardData.getData('text/plain'))
    }
    body.ondragover=e=>e.preventDefault()
    body.ondrop=e=>{e.preventDefault();if(e.dataTransfer.files.length)addFiles(e.dataTransfer.files)}
    ready=true
    if(copy||resume){
     const old=Array.from(body.querySelectorAll('.mc-signature')).find(x=>!x.closest('blockquote'))
     if(old)old.outerHTML=signature
     else if(copy)body.insertAdjacentHTML('beforeend',signature)
    }
    if(!to.length)fields.to.focus()
    else{body.focus();const range=doc.createRange();range.selectNodeContents(body);range.collapse(true);doc.getSelection().removeAllRanges();doc.getSelection().addRange(range)}
   }
   form.onmousedown=e=>{if(e.target.closest('[data-fmt]'))e.preventDefault()}
   async function format(cmd,val=null){
    if(!ready)return
    const doc=frame.contentDocument
    doc.body.focus()
    if(cmd==='createLink'){
     const selection=doc.getSelection(), range=selection.rangeCount?selection.getRangeAt(0).cloneRange():null
     val=await CrmDialog.link()
     if(!frame.isConnected||frame.contentDocument!==doc)return
     doc.body.focus()
     if(range?.commonAncestorContainer.isConnected){selection.removeAllRanges();selection.addRange(range)}
     if(!val||!/^https?:\/\/\S+$/i.test(val))return
     if(doc.getSelection().isCollapsed){doc.execCommand('insertHTML',false,`<a href="${esc(val)}">${esc(val)}</a>`);changed();return}
    }
    if(cmd==='signature'){
     const old=Array.from(doc.body.querySelectorAll('.mc-signature')).find(t=>!t.closest('blockquote'))
     if(old){old.outerHTML=signature;changed();return}
     cmd='insertHTML';val=signature
    }
    if(['hiliteColor','foreColor'].includes(cmd))doc.execCommand('styleWithCSS',false,true)
    doc.execCommand(cmd,false,val)
    if(['hiliteColor','foreColor'].includes(cmd))doc.execCommand('styleWithCSS',false,false)
    changed()
   }


   for(const input of form.querySelectorAll('[data-style]'))input.onchange=()=>{
    if(input.value)format(input.dataset.style,input.value)
    if(input.tagName==='SELECT')input.selectedIndex=0
   }
   fields.picture.onchange=async()=>{
    const f=fields.picture.files[0];fields.picture.value=''
    if(!f)return
    try{
     if(f.size>7*1048576||!/^image\/(png|jpeg|webp|gif)$/.test(f.type)||await previewTypes(f)!==f.type)throw Error('file')
     const data=await dataOf(f)
     if(form.isConnected&&!sending)format('insertHTML','<img alt="Zdjęcie" style="max-width:100%;height:auto" src="data:'+f.type+';base64,'+data+'"><br>')
    }catch{err.textContent='Wybierz zdjęcie PNG, JPG, WebP lub GIF do 7 MB.'}
   }
   const close=()=>{composer.close();dirty=false;composer.textContent='';if(refreshDue)silentRefresh()}
   async function cancel(){if(await el.prepareLeave())close()}
   composer.oncancel=e=>{e.preventDefault();cancel()}
   async function submit(draft){
    if(!ready||sending)return
    const from=sender(),to=split(fields.to.value),cc=split(fields.cc.value),bcc=split(fields.bcc.value)
    const subject=fields.subject.value.trim(),body=frame.contentDocument.body
    const text=body.innerText.trim()
    if((!draft&&!to.length)||[...to,...cc,...bcc].some(v=>!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(v))){err.textContent=explanations.address;return}
    const check=body.cloneNode(true)
    check.querySelectorAll('.mc-signature,blockquote').forEach(t=>t.remove())
    if(!draft&&(!subject||(!check.textContent.trim()&&!check.querySelector('img')&&!files.length&&!forward))){err.textContent='Wpisz temat i treść wiadomości.';return}
    const {targets}=match(),offers=offerLinks(files)
    if(!draft&&packet?.contract){
     if(!files.some(f=>f.name===packet.contract.name&&f.blob===packet.files[0].file)){err.textContent='Brak oryginalnego PDF umowy. Otwórz ponownie dokument na karcie klienta.';return}
     if(targets[0]?.id!==packet.clientId||to[0]?.toLowerCase()!==packet.to.toLowerCase()){err.textContent='Pierwszym odbiorcą umowy musi być klient z karty.';return}
    }
    if(!draft&&fixed&&(offers.length!==packet.files.filter(f=>f.offer).length||targets[0]?.id!==packet.clientId)){
     err.textContent='Brakuje PDF oferty lub jej karty. Otwórz ponownie ofertę przed wysyłką.';return
    }
    if(needsTerms()){
     const existing=files.filter(f=>terms.matches(f.name))
     if(existing.length>1||existing.some(f=>f.name!==terms.name)){
      err.textContent='Usuń dodatkowy plik OWS. CRM dołączy właściwą wersję do oferty.';return
     }
     if(!existing[0]?.ows){
      const clientId=packet?.clientId||targets[0]?.id
      if(!clientId){err.textContent='Wybierz kartę klienta, aby dołączyć OWS do oferty.';return}
      sending=true;form.inert=true;err.textContent='Dołączam OWS do oferty…'
      try{
       const file=await terms.load(clientId)
       if(!el.isConnected||!composer.open)return
       const item={name:file.name,size:file.size,blob:file,ows:true}
       if(existing.length)files[files.indexOf(existing[0])]=item
       else files.push(item)
       changed();renderFiles();err.textContent=''
      }catch{err.textContent='Nie udało się dołączyć OWS. Sprawdź połączenie i spróbuj ponownie.';return}
      finally{sending=false;form.inert=false}
     }
    }
    const crm={targets,offers}
    const summary=['Od: '+from.user,'Do: '+to.join(', '),cc.length?'DW: '+cc.join(', '):'',bcc.length?'UDW: '+bcc.join(', '):'','Temat: '+subject,'Załączniki: '+files.length+(needsTerms()?' (w tym OWS z '+terms.stamp+')':''),packet?.contract?'Umowa '+packet.contract.number+' · wersja '+packet.contract.revision:'',matchNote.textContent,offers.length?'Oznacz oferty jako wysłane: '+offers.length:''].filter(Boolean).join('\n')
    if(!draft&&!await CrmDialog.ask('Wysłać wiadomość?\n\n'+summary))return
    if(draft&&from.box==='shared'&&!await CrmDialog.ask('Zapisać w Szkicach konta kontakt@4climat.pl? Treść, załączniki oraz adresaci będą dostępni dla całego zespołu.'))return
    let submitted=false
    sending=true;form.inert=true;err.textContent=draft?'Zapisuję szkic…':'Przygotowuję wiadomość…'
    try{
     const {outgoing,html}=prepareHtml(body.innerHTML)
     if(files.reduce((sum,f)=>sum+f.size,0)+outgoing.reduce((sum,f)=>sum+Math.floor(f.data.length*.75),0)>15728640)throw Error('file')
     const attachments=[]
     for(const f of files)attachments.push({name:f.name,data:f.preview||await dataOf(await sourceFile(f))})
     if(!el.isConnected||!composer.open)return
     if(needsTerms()){
      const required=attachments.find(f=>f.name===terms.name)
      if(!required||attachments.some(f=>f!==required&&f.data===required.data)){
       err.textContent='Do oferty wymagany jest jeden plik OWS. Usuń dodatkową kopię.';return
      }
     }
     let agreement=null
     if(!draft&&db.team&&typeof CrmDocuments!=='undefined'&&(packet?.contract||mode!=='forward'&&targets.length&&files.some(f=>CrmDocuments.agreementFile(f.name)))){
      err.textContent='Sprawdzam wersję umowy…'
      try{
       agreement=await CrmDocuments.prepareDelivery(db,packet,attachments.map((f,i)=>({...f,blob:files[i].blob})),targets,to,from.box,id)
      }catch(e){err.textContent=CrmDocuments.deliveryError(e);return}
      if(!el.isConnected||!composer.open)return
     }
     if(!draft)err.textContent='Wysyłam…'
     const payload={op:draft?'draft':'deliver',box:from.box,folder:m?baseFolder:'inbox',mode,subject,text,to,cc,bcc,
      html,files:[...attachments,...outgoing],crm,id:draft?draftId:id,...(m?{...src,messageId:m.messageId||'',thread:m.thread||''}:{})}
     submitted=true
     const r=agreement?.existing?{sent:true,existing:true,copy:true,recorded:1}:await db.mailbox(payload)
     if(!el.isConnected)return
     if(draft?!r.saved:!r.sent)throw Error(draft?'draft':'uncertain')
     close()
     let status=draft?'Zapisano w Szkicach · '+from.user:agreement?.existing?'Wysyłka jest już zarejestrowana. Nie wysłano ponownie.':r.existing?'Wiadomość jest już w Wysłanych. Nie wysłano ponownie.':
      r.copy?'Wysłano z '+from.user+'. Kopia jest w Wysłanych.':'Wysłano, ale nie potwierdzono zapisu kopii. Nie wysyłaj ponownie.'
     if(!draft)status+=resultNote(db,r,crm)
     let unconfirmed=false
     if(agreement){
      if(r.rejected?.some(addr=>String(addr).toLowerCase()===agreement.recipient)){
       status+=' Adres klienta odrzucony. Status umowy bez zmian.'
      }else if(await agreement.check().catch(()=>false)){
       status+=' Zarejestrowano wysyłkę umowy '+agreement.number+'.'
      }else{
       unconfirmed=true
       status+=' Nie potwierdzono aktualizacji statusu umowy. Sprawdź kartę klienta i Wysłane. Nie wysyłaj ponownie.'
      }
     }
     if(r.rejected?.length)status+=' Serwer odrzucił adresy: '+r.rejected.join(', ')
     if(r.retired===false)status+=' Poprzedni szkic pozostał w folderze.'
     if(folder==='drafts'||folder==='sent'||resume){await load()}
     tell(status,unconfirmed||!!r.recordError||!!r.stepError||!!r.rejected?.length||r.retired===false||!draft&&!r.copy)
    }catch(e){
     err.textContent=submitted&&(!Object.hasOwn(explanations,e.message)||e.message==='unavailable')?(draft?explanations.draft:explanations.uncertain):explain(e)
    }finally{sending=false;form.inert=false;if(el.isConnected)busy(false)}
   }
   form.onclick=async e=>{
    e.stopPropagation()
    const b=e.target.closest('button')
    if(!b||sending)return
    const {mb,fmt,i}=b.dataset
    if(fmt)return format(fmt)
    if(mb==='cancel')return cancel()
    if(mb==='photo')return fields.picture.click()
    if(mb==='max'){composer.classList.toggle('mb-max');return}
    if(mb==='styles'){
     const more=form.querySelector('.mb-more')
     more.hidden=!more.hidden;b.setAttribute('aria-expanded',String(!more.hidden));b.textContent=more.hidden?'Więcej opcji ▾':'Mniej opcji ▴';return
    }
    if(mb==='cc'){const node=get('.mb-cc');node.hidden=!node.hidden;return}
    if(mb==='addFile')return fields.attachments.click()
    if(mb==='remove'&&packet?.contract&&files[+i]?.blob===packet.files[0].file){err.textContent='PDF należy do umowy. Zmień go na karcie klienta.';return}
    if(mb==='remove'&&lockedTerms(files[+i])){err.textContent='OWS są wymagane przy wysyłaniu oferty.';return}
    if(mb==='remove'&&files[+i]?.offer){err.textContent='PDF należy do oferty. Zmień go w kreatorze ofert.';return}
    if(mb==='remove'){files.splice(Number(i),1);changed();renderFiles();return}
    if(mb==='attached'){
     const f=files[+i]
     if(typeOf(f))return openFile(f,sourceFile(f))
     try{saveAs(await sourceFile(f),f.name)}catch(e){err.textContent=explain(e)}
     return
    }
    if(mb==='send'||mb==='draft')await submit(mb==='draft')
   }
   dirty=!!packet||original&&!resume;renderFiles()
   composer.showModal()
   frame.srcdoc=frameCode(quoted,false,true)
  }
  const moveTitles={inbox:'Przenieś do odebranych',other:'Przenieś do „Inne”',archive:'Archiwizuj',junk:'Przenieś do spamu',trash:'Usuń do kosza'}
  const moveTargets=()=>Object.keys(moveTitles).filter(k=>k!==folder&&(folders.includes(k)||k==='other'||k==='trash'))
  const isCurrent=ref=>selection?.ref.uid===ref.uid&&selection.ref.validity===ref.validity
  const flagTitle=(cmd,m)=>cmd==='flag'?(m.read?'Oznacz jako nieprzeczytaną':'Oznacz jako przeczytaną'):(m.starred?'Usuń gwiazdkę':'Dodaj gwiazdkę')
  function targetFor(row){
   if(row&&listing){
    const uid=Number(row.dataset.id),m=listing.rows.find(r=>r.uid===uid)
    if(m)return {m,ref:{uid,validity:listing.validity,folder,box}}
   }else if(selection&&mail)return {m:mail,ref:{...selection.ref,folder,box}}
  }
  async function changeMessage(cmd,target,dest){
   if(!target||working||sending)return
   const {ref,m}=target,n=seq
   if(ref.box!==box||ref.folder!==folder)return
   if(cmd==='move'){
    if(!moveTargets().includes(dest))return
    const prompt='Przenieść wiadomość „'+(m.subject||'Bez tematu').slice(0,100)+'” do folderu „'+names[dest]+'”?'+
     (box==='shared'?'\nZmiana będzie widoczna dla całego zespołu.':'')
    if(!await CrmDialog.ask(prompt))return
   }
   busy(true);tell('')
   try{
    if(cmd==='move'){
     const result=await call('move',{...ref,dest})
     if(!live(n))return
     if(!result?.moved)throw Error('move')
     if(!folders.includes(dest)){folders.push(dest);drawFolders()}
     if(isCurrent(ref)||listing.rows.length<=1&&!selection)await load()
     else{
      listing={...listing,rows:listing.rows.filter(r=>r.uid!==ref.uid),total:Math.max(0,listing.total-1)}
      drawList();refreshDue=true
     }
     if(el.isConnected&&ref.box===box&&ref.folder===folder)tell('Przeniesiono do folderu „'+names[dest]+'”.'+(result.history===false?' Sprawdź powiązanie z kartą klienta. Serwer nie potwierdził nowego identyfikatora.':''),result.history===false)
    }else{
     const key=cmd==='flag'?'read':'starred'
     const result=await call('flag',{...ref,[key]:!m[key]})
     if(!live(n))return
     const row=listing.validity===ref.validity&&listing.rows.find(r=>r.uid===ref.uid)
     if(row)row[key]=result[key]
     if(isCurrent(ref)){
      mail[key]=result[key]
      const b=reader.querySelector('[data-mb='+cmd+']')
      if(b){
       b.setAttribute('aria-pressed',String(result[key]))
       b.title=flagTitle(cmd,mail);b.setAttribute('aria-label',b.title)
       if(cmd==='flag')b.innerHTML=icon(mail.read?'mail':'check')
      }
     }
     drawList()
     if(unread||starred)refreshDue=true
     if(box==='shared')tell('Zmieniono oznaczenie dla całego zespołu.')
    }
   }catch(e){if(live(n))tell(explain(e),true)}
   finally{if(live(n)){busy(false);if(refreshDue)silentRefresh()}}
  }
  let context=null
  function messageMenu(e,keyboard=false){
   const row=e.target.closest('.mb-line[data-mb=read]')
   if(!row&&(!reader.contains(e.target)||e.target.closest('input,textarea,select,a,[contenteditable]')||!selection||!keyboard&&window.getSelection()?.toString()))return
   if(sending||composer.open||preview.open||creation.open)return
   e.preventDefault();e.stopPropagation()
   context?.close();menus()
   const target=targetFor(row)
   if(!target||working)return
   const {m,ref}=target,n=seq,draft=folder==='drafts'
   const host=row||reader.querySelector('.mb-read-top')
   const group=(actions)=>'<div role="group">'+actions.filter(Boolean).join('')+'</div>'
   const item=(cmd,title,key,dest='')=>'<button type="button" role="menuitem" tabindex="-1" data-act="'+cmd+'" data-dest="'+dest+'">'+icon(key)+esc(title)+'</button>'
   const panel=document.createElement('div')
   panel.className='mb-context-menu';panel.setAttribute('role','menu');panel.setAttribute('aria-label','Działania na wiadomości')
   const address=counterpart(m),known=byEmail.get(address)||[]
   const active=isCurrent(ref)
   const linked=active&&selection.links.length
   panel.innerHTML='<div class="mb-context-title">'+esc(m.subject||'Bez tematu')+'</div>'+
    group([item('show','Otwórz wiadomość','mail'),
     draft?item('resume','Edytuj szkic','pen'):m.reply&&item('reply','Odpowiedz','reply'),
     !draft&&m.reply&&((m.to?.length||0)+(m.cc?.length||0)>1)&&item('all','Odpowiedz wszystkim','reply'),
     !draft&&item('forward','Przekaż','next'),!draft&&item('copy','Edytuj jako nową','pen'),item('eml','Pobierz .eml','down')])+
    group([item('flag',flagTitle('flag',m),m.read?'mail':'check'),item('star',flagTitle('star',m),'star')])+
    (draft?'':group([!linked&&candidate(m)&&item('createClient','Nowy klient','person'),
     (known.length===1||active&&card())&&item('client','Karta klienta','person'),
     item('bind','Powiąż z klientem','team')]))+
    group(moveTargets().map(k=>item('move',moveTitles[k],k==='trash'?'bin':k==='inbox'?'inbox':'folder',k)))
   const controller=new AbortController()
   const listen=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{capture,signal:controller.signal})
   const observer=new MutationObserver(()=>{if(!host?.isConnected||!live(n))close()})
   function close(focus=false){
    if(context?.panel!==panel)return
    context=null;controller.abort();observer.disconnect();panel.remove()
    host?.classList.remove('mb-context-on')
    if(focus&&host?.isConnected)host.focus({preventScroll:true})
   }
   context={panel,close}
   host?.classList.add('mb-context-on')
   if(panel.showPopover)panel.popover='manual'
   el.append(panel);panel.showPopover?.()
   const a=host.getBoundingClientRect()
   const x=keyboard?a.left+12:e.clientX,y=keyboard?a.top+20:e.clientY
   panel.style.left=Math.max(8,Math.min(x,document.documentElement.clientWidth-panel.offsetWidth-8))+'px'
   panel.style.top=Math.max(8,Math.min(y,innerHeight-panel.offsetHeight-8))+'px'
   const entries=[...panel.querySelectorAll('button')]
   const focus=i=>entries[(i+entries.length)%entries.length].focus({preventScroll:true})
   function outside(ev){if(!panel.contains(ev.target))close()}
   listen(document,'pointerdown',outside,true);listen(document,'focusin',outside,true)
   listen(window,'blur',()=>close());listen(window,'resize',()=>close())
   listen(document,'scroll',outside,true)
   observer.observe(document.body,{childList:true,subtree:true})
   panel.onkeydown=ev=>{
    const i=entries.indexOf(document.activeElement)
    if(ev.key==='Tab'){close(true);return}
    const pos={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:entries.length-1}
    if(ev.key==='Escape'||Object.hasOwn(pos,ev.key)){
     ev.preventDefault();ev.stopPropagation()
     if(ev.key==='Escape')close(true)
     else{focus(pos[ev.key]);document.activeElement.scrollIntoView({block:'nearest'})}
    }
   }
   panel.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation()}
   panel.onclick=async ev=>{
    ev.stopPropagation()
    const b=ev.target.closest('button[data-act]')
    if(!b)return
    close()
    if(!live(n)||working||sending||ref.box!==box||ref.folder!==folder)return
    const cmd=b.dataset.act
    try{
     if(['star','flag','move'].includes(cmd))return await changeMessage(cmd,target,b.dataset.dest)
     if(!isCurrent(ref)&&!await read(ref.uid,ref.validity))return
     if(!isCurrent(ref)||cmd==='show')return
     if(mail.oversized&&['reply','all','copy','resume','forward','eml'].includes(cmd))return tell(explanations.large,true)
     if(cmd==='createClient'&&!newSender())return tell('Sprawdź istniejące powiązanie z klientem.')
     await action({dataset:{mb:cmd}})
    }catch(error){if(el.isConnected)tell(explain(error),true)}
   }
   focus(0)
  }
  el.oncontextmenu=e=>messageMenu(e)
  async function action(b){
   const cmd=b.dataset.mb
   if(cmd==='endView')return closePreview()
   if(sending||composer.open||preview.open||creation.open)return
   if(cmd==='new')return compose('new')
   if(cmd==='account'){
    if(b.dataset.box!==box||folder!=='inbox'||selection)route?.step()
    box=b.dataset.box;folder='inbox';page=0;unread=starred=false;folders=['inbox','sent']
    return load(true)
   }
   if(cmd==='scope'){
    full=!full
    b.setAttribute('aria-pressed',String(full))
    query.placeholder=full?'Szukaj także w treści…':'Temat, nazwisko lub adres…'
    query.focus()
    if(q||query.value.trim()){page=0;q=query.value.trim();return load()}
    return
   }
   if(cmd==='refresh'){db.clearMail?.();return load(true)}
   if(['inbox','sent','folder'].includes(cmd)){
    if(folder!==(b.dataset.folder||cmd)||selection)route?.step()
    folder=b.dataset.folder||cmd;page=0;unread=starred=false;return load()
   }
   if(cmd==='prev'||cmd==='next'){if(selection)route?.step();page=Math.max(0,page+(cmd==='prev'?-1:1));return load()}
   if(cmd==='unread'||cmd==='starred'){
    if(selection)route?.step()
    if(cmd==='unread')unread=!unread;else starred=!starred
    page=0;return load()
   }
   if(cmd==='read'&&listing)return read(Number(b.dataset.id))
   if(cmd==='back'){if(selection)route?.step();clearReader();drawList();trailPaint();return}
   if(working)return
   if(cmd==='view'&&selection){
    const file=Number(b.dataset.file)
    tell('')
    const f=mail.attachments[file]
    return openFile(f,f.preview?new Blob([rawBytes(f.preview)],{type:'application/pdf'}):call('attachment',{...selection.ref,file}))
   }
   if(cmd==='createClient')return fromMessage()
   if(cmd==='linked'&&selection?.links?.includes(b.dataset.card))return openClient(b.dataset.card,'Korespondencja')
   if(cmd==='confirmAgreement'&&selection){
    const row=selection.activities?.find(r=>r.id===b.dataset.activity&&r.direction==='received')
    if(row)return openClient(row.client_id,'Dokumenty',{...row,thread:mail.thread||''})
    return
   }
   if(cmd==='bind'&&selection){
    const area=get('.mb-binding')
    if(!area.hidden){area.hidden=true;return}
    area.innerHTML=crmLine('<option value="">Wybierz kartę…</option>',selection.client)+btn('bindSave','Zapisz w aktywności','check','cx-main')
    area.hidden=false
    wireClient(area,()=>{})
    area.querySelector('input').focus();return
   }
   if(cmd==='bindSave'&&selection){
    const id=get('.mb-binding select').value,c=clients.find(c=>c.id===id)
    if(!c)return tell('Wybierz klienta.',true)
    if(!await CrmDialog.ask('Powiązać wiadomość z kartą „'+c.name+'”?\n'+(box==='personal'?'Wpis widoczny tylko dla Ciebie.':'Temat będzie widoczny dla osób z dostępem do karty.')))return
    const n=seq
    busy(true)
    try{
     await call('link',{...selection.ref,crm:{targets:[{id,manual:true}]}})
     if(live(n)){
      selection.bound=id;selection.links=[...new Set([...selection.links,id])]
      get('.mb-binding').hidden=true;drawLinked();tell('Zapisano powiązanie · '+c.name)
      if(db.mailLinks)db.mailLinks(box,folder,selection.ref,mail.messageId).then(rows=>{
       if(live(n)&&selection){selection.activities=rows;drawLinked()}
      }).catch(()=>{})
     }
    }catch(e){if(live(n))tell(explain(e),true)}finally{if(live(n))busy(false)}
    return
   }
   if(cmd==='client'&&card())return openClient(card().id)
   if(['reply','all','copy','resume','forward'].includes(cmd)&&mail)return compose(cmd)
   if(cmd==='expand'){
    listOffset=getOffset();board.classList.toggle('wide');drawReader();restoreOffset();return
   }
   if(cmd==='remote'||cmd==='plain'){
    if(cmd==='remote')remote=true;else plain=!plain
    drawReader();return
   }
   if(['flag','star','move'].includes(cmd)&&selection)return changeMessage(cmd,targetFor(null),b.dataset.dest)
   const n=seq
   busy(true);tell('')
   try{
    if(cmd==='check'){
     const r=await call('check')
     if(live(n))tell('Odbiór działa · '+(r.sent?'folder Wysłane dostępny':'folder Wysłane niedostępny')+' · '+(r.smtp?'logowanie do wysyłki działa':'błąd logowania do wysyłki')+'. Test nie wysyła wiadomości.',!r.sent||!r.smtp)
    }else if(cmd==='eml'&&selection){
     const raw=await call('eml',selection.ref)
     if(live(n))saveAs(raw,'Wiadomosc-'+mail.uid+'.eml')
    }else if(cmd==='file'&&selection){
     const file=Number(b.dataset.file),att=mail.attachments[file]
     const blob=att.preview?new Blob([rawBytes(att.preview)],{type:'application/pdf'}):await call('attachment',{...selection.ref,file})
     if(live(n))saveAs(blob,att.name)
    }
   }catch(e){if(live(n))tell(explain(e),true)}
   finally{if(live(n)){busy(false);if(refreshDue&&!preview.open)silentRefresh()}}
  }
  el.onclick=e=>{
   const b=e.target.closest('button[data-mb]')
   if(!e.target.closest('summary'))menus()
   if(!b)return
   e.stopPropagation();action(b).catch(()=>{busy(false);tell(explanations.unavailable,true)})
  }
  el.onkeydown=e=>{
   if(e.key==='Escape')menus()
   if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10')messageMenu(e,true)
  }
  search.onsubmit=e=>{e.preventDefault();if(!sending&&!composer.open){if(selection)route?.step();page=0;q=query.value.trim();load()}}
  query.onsearch=()=>{if(!query.value&&q&&!composer.open){q='';page=0;load()}}
  load(true)
 }
 return {show,connect,sign,sendOffer,explain}
})()

