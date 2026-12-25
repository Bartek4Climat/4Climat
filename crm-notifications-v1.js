const CrmNotifications=(()=>{
 'use strict'
 const paths={
  bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',
  alertAccess:'M3 20v-1a6 6 0 0 1 12 0v1M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 8v6m-3-3h6',
  alertClient:'M5 4h14v16H5zM8 9h8m-8 4h8m-8 4h4',
  alertNotes:'M4 4h16v12l-4 4H4zM8 9h8m-8 4h5m2 7v-5h5',
  alertTasks:'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
  alertOffers:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h5',
  alertAccepted:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
  alertJobs:'M3 10l9-7 9 7M5 9v12h14V9M10 21v-7h4v7',
  alertInstall:'M3 17h18V6H3zM7 17v3m10-3v3M7 13h10M7 10h2',
  alertService:'M20 5l-4 4-2-2 4-4a6 6 0 0 0-8 7l-7 7 4 4 7-7a6 6 0 0 0 6-9z',
  alertPayments:'M3 5h18v14H3zM3 10h18M7 15h4',
  close:'M6 6l12 12M18 6 6 18', refresh:'M20 5v6h-6M4 19v-6h6M5 9a8 8 0 0 1 15 2M4 13a8 8 0 0 0 15 2',
  check:'M5 12l4 4L19 6',dot:'M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0'
 }
 const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.bell)+'"/></svg>'
 const escape=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const stamp=new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 const popKey=id=>'4climat.popup.'+id
 function enabled(id){
  try{return localStorage.getItem(popKey(id))!=='off'}catch{return true}
 }
 function preference(box,id){
  const input=box.querySelector('input'),note=box.querySelector('small')
  input.checked=enabled(id)
  input.onchange=()=>{
   try{
    localStorage.setItem(popKey(id),input.checked?'on':'off')
    if(!input.checked)document.querySelector('#nt-pop [data-pop-close]')?.click()
    note.textContent='Zapisano na tym urządzeniu. Wszystkie wpisy nadal znajdziesz pod dzwonkiem.'
   }catch{
    input.checked=enabled(id);note.textContent='Przeglądarka nie pozwala zapisać ustawienia.'
   }
  }
 }
 function mount(request,go,userId){
  const bell=document.querySelector('#nt-bell'),badge=bell.querySelector('span')
  const dlg=document.createElement('dialog')
  dlg.id='nt-center'
  dlg.setAttribute('aria-labelledby','nt-title')
  dlg.innerHTML='<div class="nt-top"><h2 id="nt-title">Powiadomienia</h2><button type="button" data-nt="refresh" aria-label="Odśwież powiadomienia" title="Odśwież">'+icon('refresh')+'</button><button type="button" data-nt="close" aria-label="Zamknij" autofocus>'+icon('close')+'</button></div>'+
   '<div class="nt-filters"><button type="button" data-nt="list" aria-pressed="true">Wszystkie</button><button type="button" data-nt="unread" aria-pressed="false">Nieprzeczytane <b></b></button></div>'+
   '<div class="nt-status" role="status" aria-live="polite"></div><div class="nt-scroll"><div class="nt-items"></div><button type="button" data-nt="older" hidden>Pokaż starsze</button></div>'+
   '<div class="nt-bottom"><button type="button" data-nt="prefs">Ustawienia powiadomień</button><button type="button" data-nt="all">Oznacz wszystkie jako przeczytane</button></div>'
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s),key=k=>q('[data-nt="'+k+'"]'),area=q('.nt-items'),status=q('.nt-status'),scroll=q('.nt-scroll')
  let rows=[],only=false,watermark=null,unread=0,dead=false,busy=false,polling=false,generation=0,opening=false
  let last=null,popTimer,removeTimer,shown=null
  const pop=document.createElement('aside')
  pop.id='nt-pop';pop.hidden=true;pop.setAttribute('aria-label','Nowe powiadomienie')
  pop.setAttribute('aria-live','polite');pop.setAttribute('aria-atomic','true')
  document.body.append(pop)
  function hidePop(immediate=false){
   clearTimeout(popTimer);clearTimeout(removeTimer);shown=null
   const purge=()=>{pop.hidden=true;pop.replaceChildren();pop.classList.remove('nt-away')}
   if(immediate||pop.hidden||document.body.classList.contains('pref-still')||matchMedia('(prefers-reduced-motion: reduce)').matches)purge()
   else {pop.classList.add('nt-away');removeTimer=setTimeout(purge,170)}
  }
  function resume(){
   clearTimeout(popTimer)
   if(!shown||pop.matches(':hover')||pop.contains(document.activeElement))return
   popTimer=setTimeout(()=>hidePop(),8500)
  }
  pop.onpointerenter=pop.onfocusin=()=>clearTimeout(popTimer)
  pop.onpointerleave=resume
  pop.onfocusout=()=>setTimeout(resume,0)
  pop.onkeydown=e=>{if(e.key==='Escape'){hidePop(true);bell.focus()}}
  function showPop(newRows,more){
   const r=newRows[0]
   if(!r||!enabled(userId)||dlg.open||document.hidden||dead)return
   if(shown&&pop.contains(document.activeElement))return
   hidePop(true)
   shown=r
   pop.innerHTML='<button data-pop-open type="button"><span class="nt-pop-icon">'+icon(r.category)+'</span><span class="nt-pop-lines"><small>'+escape(r.actor)+' · '+stamp.format(new Date(r.stamp))+'</small><b>'+escape(r.message)+'</b><span>'+escape(r.customer)+'</span></span></button>'+
    '<button data-pop-close type="button" aria-label="Zamknij bez oznaczania jako przeczytane" title="Zamknij">'+icon('close')+'</button>'+
    (newRows.length>1?'<button data-pop-list type="button">Pokaż nowe powiadomienia ('+newRows.length+(more?'+':'')+')</button>':'')
   pop.hidden=false
   resume()
  }
  pop.onclick=async ev=>{
   const b=ev.target.closest('button')
   if(!b||!shown||dead||busy)return
   const target=shown
   hidePop(true)
   if(b.hasAttribute('data-pop-close'))return
   if(b.hasAttribute('data-pop-list'))return bell.onclick()
   return execute('open',null,target)
  }
  function remember(top){
   if(last===null||BigInt(top||0)>last)last=BigInt(top||0)
  }
  async function rpc(action,event=null,before=null,unreadOnly=only){
   const data=await request('/rest/v1/rpc/crm_notifications','POST',{p_action:action,p_event:event,p_before:before,p_unread:unreadOnly})
   if(data?.status==='gone')return data
   if(data?.status!=='ok'||!Number.isInteger(data.count)||data.count<0)throw Error('response')
   return data
  }
  function count(n){
   unread=n
   badge.hidden=n===0;badge.textContent=n>99?'99+':String(n)
   bell.setAttribute('aria-label','Powiadomienia · nieprzeczytane '+n)
   bell.title=n?'Nieprzeczytane powiadomienia · '+n:'Powiadomienia'
   delete bell.dataset.offline
   q('.nt-filters b').textContent=String(n)
   key('all').disabled=!n||!watermark
  }
  function offline(){
   bell.dataset.offline='1';badge.hidden=false;badge.textContent='!'
   bell.title='Nie udało się odświeżyć powiadomień'
   bell.setAttribute('aria-label',bell.title)
  }
  function line(r,i){
   const action=r.unread?'Oznacz jako przeczytane':'Oznacz jako nieprzeczytane'
   return '<div class="nt-row'+(r.unread?' nt-new':'')+'"><button type="button" data-nt="open" data-n="'+i+'">'+
    '<span class="nt-icon">'+icon(r.category)+'</span><span class="nt-info"><span class="nt-who">'+(r.unread?'<i aria-label="Nieprzeczytane"></i>':'')+escape(r.actor)+'</span>'+
    '<strong>'+escape(r.message)+'</strong><span class="nt-client">'+escape(r.customer)+'</span><time>'+stamp.format(new Date(r.stamp))+'</time></span></button>'+
    '<button type="button" data-nt="toggle" data-n="'+i+'" title="'+action+'" aria-label="'+action+' · '+escape(r.customer)+'">'+icon(r.unread?'check':'dot')+'</button></div>'
  }
  function draw(more,offset=0){
   key('list').setAttribute('aria-pressed',String(!only))
   key('unread').setAttribute('aria-pressed',String(only))
   area.innerHTML=rows.length?rows.map(line).join(''):'<div class="nt-empty">'+icon(only?'alertAccepted':'bell')+'<strong>'+(only?'Wszystko przeczytane':'Nie masz jeszcze powiadomień')+'</strong><p>'+(only?'Wszystkie wpisy znajdziesz w zakładce „Wszystkie”.':'Tutaj zobaczysz, kto zmienił coś na Twoich kartach klientów lub udostępnił Ci kartę.')+'</p></div>'
   key('older').hidden=!more
   scroll.scrollTop=offset
  }
  async function list(append=false,note='',offset=0){
   const before=append?rows.at(-1)?.id:null
   const response=await rpc('list',null,before)
   if(dead||!dlg.open)return
   if(!Array.isArray(response.items))throw Error('list')
   if(!append){watermark=response.top;remember(response.top)}
   rows=append?rows.concat(response.items):response.items
   count(response.count)
   draw(response.more,offset)
   status.textContent=note
  }
  async function refresh(){
   if(document.hidden){hidePop(true);return}
   if(dead||busy||polling)return
   const id=generation
   polling=true
   try{
    const data=await rpc(last===null?'list':'count')
    if(dead||id!==generation)return
    if(last===null){remember(data.top);count(data.count);return}
    const newer=BigInt(data.top||0)>last
    if(dlg.open){
     if(data.count!==unread||newer)await execute('refresh')
     return
    }
    count(data.count)
    if(!data.count)hidePop(true)
    if(!newer)return
    if(!enabled(userId)){remember(data.top);return}
    if(document.querySelector('dialog[open]'))return
    const response=await rpc('list',null,null,true)
    if(dead||id!==generation||document.hidden||document.querySelector('dialog[open]'))return
    const arrivals=response.items.filter(r=>r.unread&&BigInt(r.id)>last)
    remember(response.top);count(response.count)
    showPop(arrivals,response.more&&arrivals.length===response.items.length)
   }catch{if(!dead&&id===generation)offline()}
   finally{polling=false}
  }
  function clear(){
   hidePop(true)
   generation++
   rows=[];watermark=null
   area.replaceChildren();status.textContent='';key('older').hidden=true
   bell.setAttribute('aria-expanded','false')
   if(dlg.open)dlg.close()
  }
  async function execute(action,i,fromPop=null){
   if(busy||dead)return
   busy=true;generation++
   dlg.setAttribute('aria-busy','true')
   status.textContent=action==='open'?'Pobieranie aktualnej karty…':''
   const r=fromPop||rows[i],offset=scroll.scrollTop
   try{
    if(action==='prefs'||action==='open'){
     if(action==='open'&&!r)return
     opening=true
     const ok=await go(action==='open'?r:null)
     if(dead)return
     if(!ok){status.textContent='Pozostawiono otwarty formularz.';return}
     if(ok==='gone'){
      if(fromPop&&!dlg.open){only=false;dlg.showModal();bell.setAttribute('aria-expanded','true')}
      await list(false,'Karta nie jest już dostępna.');return
     }
     if(r?.unread){
      const data=await rpc('read',r.id)
      if(!dead&&data.status==='ok')count(data.count)
     }
     clear()
    }else if(action==='all'||action==='toggle'){
     if(action==='all'&&!watermark||action==='toggle'&&!r)return
     const result=await rpc(action==='all'?'all':r.unread?'read':'unread',action==='all'?watermark:r.id)
     if(dead)return
     await list(false,result.status==='gone'?'Powiadomienie nie jest już dostępne.':action==='all'?'Oznaczono jako przeczytane.':'',action==='all'?0:offset)
     if(action==='toggle'&&dlg.open)(area.querySelector('[data-nt=toggle][data-n="'+i+'"]')||key(only?'unread':'list')).focus({preventScroll:true})
    }else{
     if(action==='list'||action==='unread')only=action==='unread'
     if(!rows.length)status.textContent='Pobieranie…'
     await list(action==='older','',action==='older'?offset:0)
    }
   }catch{
    if(!dead&&fromPop&&!dlg.open){only=false;dlg.showModal();bell.setAttribute('aria-expanded','true')}
    if(!dead&&dlg.open){
     offline();rows=[];watermark=null;key('all').disabled=true;key('older').hidden=true
     area.innerHTML='<div class="nt-empty"><button type="button" data-nt="refresh">Spróbuj ponownie</button></div>'
     status.textContent='Nie udało się odświeżyć danych. Sprawdź połączenie i spróbuj ponownie.'
    }
   }finally{
    opening=false;busy=false;dlg.removeAttribute('aria-busy')
   }
  }
  bell.onclick=()=>{
   if(busy||dead)return
   hidePop(true);only=false
   dlg.showModal();bell.setAttribute('aria-expanded','true')
   return execute('list')
  }
  dlg.onclick=ev=>{
   const b=ev.target.closest('button[data-nt]')
   if(!b){if(ev.target===dlg&&!opening)clear();return}
   if(b.dataset.nt==='close'){if(!opening)clear();return}
   return execute(b.dataset.nt,Number(b.dataset.n))
  }
  dlg.oncancel=ev=>{ev.preventDefault();if(!opening)clear()}
  const timer=setInterval(refresh,30000)
  window.addEventListener('focus',refresh)
  document.addEventListener('visibilitychange',refresh)
  refresh()
  return {refresh,clear,destroy(){
   dead=true;clearInterval(timer);window.removeEventListener('focus',refresh)
   document.removeEventListener('visibilitychange',refresh)
   clear();dlg.remove();pop.remove();bell.onclick=null;badge.textContent='';badge.hidden=true
  }}
 }
 return {mount,preference}
})()
