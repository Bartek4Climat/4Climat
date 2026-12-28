const CrmNotifications=(()=>{
 'use strict'
 const paths={
  alertMail:'M3 5h18v14H3z M3 6l9 7 9-7',
  bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0',
  alertAccess:'M3 20v-1a6 6 0 0 1 12 0v1M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 8v6m-3-3h6',
  alertClient:'M5 4h14v16H5zM8 9h8m-8 4h8m-8 4h4',
  alertNotes:'M4 4h16v12l-4 4H4zM8 9h8m-8 4h5m2 7v-5h5',
  alertTasks:'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
  alertOffers:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h5',
  alertAccepted:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
  alertSteps:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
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
   '<div class="nt-filters"><button type="button" data-nt="list" aria-pressed="true">Wszystkie</button><button type="button" data-nt="unread" aria-pressed="false">Nieprzeczytane <b></b></button><button type="button" data-nt="tasks" aria-pressed="false">Zadania</button><button type="button" data-nt="steps" aria-pressed="false">Etapy</button></div>'+
   '<div class="nt-status" role="status" aria-live="polite"></div><div class="nt-scroll"><div class="nt-items"></div><button type="button" data-nt="older" hidden>Pokaż starsze</button></div>'+
   '<div class="nt-bottom"><button type="button" data-nt="prefs">Ustawienia powiadomień</button><button type="button" data-nt="all">Oznacz wszystkie jako przeczytane</button></div>'
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s),key=k=>q('[data-nt="'+k+'"]'),area=q('.nt-items'),status=q('.nt-status'),scroll=q('.nt-scroll')
  let rows=[],only=false,watermark=null,unread=0,dead=false,busy=false,polling=false,generation=0,opening=false
  const mailItems=new Map(),mailStates=new Map()
  let tasks=[],tasksOnly=false,taskVersion='',taskOffline=false
  const titles={assigned:'Przypisano Ci zadanie',eve:'Zadanie na jutro',morning:'Zadanie na dziś',advance:'Zbliża się termin zadania',late:'Zadanie po terminie',snoozed:'Odłożone przypomnienie'}
  const taskKey='4climat.task-popup.'+userId
  const presented=new Set()
  function seenTasks(){
   try{
    const stored=JSON.parse(localStorage.getItem(taskKey))
    if(Array.isArray(stored))for(const id of stored)presented.add(id)
   }catch{}
   return presented
  }
  function rememberTasks(items){
   if(!items.length)return
   seenTasks()
   for(const r of items)presented.add(r.id)
   const keep=new Set(tasks.map(r=>r.id))
   for(const id of presented)if(!keep.has(id))presented.delete(id)
   try{localStorage.setItem(taskKey,JSON.stringify([...presented]))}catch{}
  }
  async function taskRequest(action='list',ids=[],delay=null){
   const data=await request('/rest/v1/rpc/crm_task_alerts','POST',{p_action:action,p_ids:ids,p_delay:delay})
   if(action==='check'?typeof data?.valid!=='boolean':!Array.isArray(data?.items))throw Error('tasks')
   return data
  }
  function setTasks(data){
   taskOffline=!data
   if(!data){tasks=[];taskVersion='';return}
   tasks=data.items.map(r=>({...r,category:'alertTasks',actor:titles[r.phase]||'Zadanie',message:r.title,customer:'Termin · '+stamp.format(new Date(r.due))}))
   taskVersion=JSON.stringify(tasks)
  }
  function delays(r,i){
   if(!r.task||!r.snooze)return ''
   return '<div class="nt-delay" role="group" aria-label="Odłóż przypomnienie"><span>Odłóż</span>'+
    [['15','15 min'],['60','1 godz.'],['tomorrow','Do jutra']].map(([v,label])=>'<button type="button" data-nt="snooze" data-delay="'+v+'" data-n="'+i+'">'+label+'</button>').join('')+'</div>'
  }
  let mailBusy=false,mailAccounts=[],mailTime=0,mailDirty=false
  const mailKey=box=>'4climat.inbox.2.'+userId+'.'+box
  function mailState(box){
   try{return JSON.parse(localStorage.getItem(mailKey(box)))||mailStates.get(box)||{}}catch{return mailStates.get(box)||{}}
  }
  function storeMail(box,state){
   mailStates.set(box,state)
   try{localStorage.setItem(mailKey(box),JSON.stringify(state))}catch{}
  }
  function syncMailRow(account,state){
   const box=account.box
   if(!state.latest||!Number.isFinite(state.time)){mailItems.delete(box);return}
   mailItems.set(box,{mail:true,box,uid:state.latest,validity:state.validity,category:'alertMail',
    actor:box==='personal'?'Poczta imienna':'Poczta zespołu',customer:account.user,
    message:state.amount>1?'Nowe wiadomości · '+state.amount:'Nowa wiadomość',
    stamp:new Date(state.time).toISOString(),unread:!state.read})
  }
  function markMail(row,read){
   const state=mailState(row.box)
   if(state.latest!==row.uid||state.validity!==row.validity)return
   storeMail(row.box,{...state,read})
   row.unread=!read
   if(mailItems.get(row.box)?.uid===row.uid)mailItems.get(row.box).unread=!read
   count(unread)
  }
  async function checkMail(force=false){
   if(dead||mailBusy||document.hidden||!force&&Date.now()-mailTime<25000)return
   mailBusy=true;mailTime=Date.now()
   const api=data=>request('/functions/v1/crm-mailbox','POST',data)
   try{
    if(!mailAccounts.length)mailAccounts=(await api({op:'accounts'})).accounts.filter(a=>a.state==='ready')
    if(dead)return
    const arrivals=[]
    await Promise.allSettled(mailAccounts.map(async account=>{
     const box=account.box,before=mailState(box)
     try{
      const pulse=await api({op:'pulse',box,folder:'inbox',next:before.next,validity:before.validity})
      if(dead||!pulse.next)return
      const last=mailState(box)
      if(last.validity===pulse.validity&&last.next>pulse.next)return
      const same=last.validity===pulse.validity&&last.next<=pulse.next
      const state={...(same?last:{}),next:pulse.next,validity:pulse.validity,unseen:pulse.unseen,total:pulse.total}
      const fresh=same&&pulse.amount>0&&pulse.latest>=last.next
      if(fresh)Object.assign(state,{latest:pulse.latest,amount:pulse.amount+(last.read?0:last.amount||0),time:Date.now(),read:false})
      const previous=mailItems.get(box)
      storeMail(box,state);syncMailRow(account,state)
      const row=mailItems.get(box)
      if(fresh&&row)arrivals.push(row)
      if(row?.uid!==previous?.uid||row?.unread!==previous?.unread)mailDirty=true
      document.querySelector('main .mbx')?.pulse?.(box,pulse)
     }catch(e){
      if(dead)return
      if(e.message==='auth'||e.message==='access'){mailAccounts=[];mailItems.delete(box);mailDirty=true}
      document.querySelector('main .mbx')?.pulse?.(box,null)
     }
    }))
    if(dead)return
    count(unread)
    if(mailDirty&&dlg.open&&!busy&&!polling){mailDirty=false;await execute('refresh')}
    if(arrivals.length&&!document.querySelector('dialog[open]'))showPop(arrivals,false)
   }catch{}finally{mailBusy=false}
  }
  const onMailFocus=()=>checkMail()
  let stepsOnly=false,workVersion='',rerun=false,seen=0n
  const workKey='4climat.step-popup.'+userId
  function seenThrough(){
   try{const id=BigInt(localStorage.getItem(workKey)||0);if(id>seen)seen=id}catch{}
   return seen
  }
  function rememberWork(top){
   const id=BigInt(top||0)
   if(id<=seenThrough())return
   seen=id
   try{localStorage.setItem(workKey,String(id))}catch{}
  }
  const who=r=>r.step?'Etap · '+r.actor:r.actor
  const details=r=>r.step?escape(r.project):stamp.format(new Date(r.stamp))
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
   pop.innerHTML='<button data-pop-open type="button"><span class="nt-pop-icon">'+icon(r.category)+'</span><span class="nt-pop-lines"><small>'+escape(who(r))+(r.step||r.task?'':' · '+details(r))+'</small><b>'+escape(r.message)+'</b><span>'+escape(r.customer)+(r.step?' · '+details(r):'')+'</span></span></button>'+
    '<button data-pop-close type="button" aria-label="Zamknij bez oznaczania jako przeczytane" title="Zamknij">'+icon('close')+'</button>'+
    delays(r,0)+(newRows.length>1?'<button data-pop-list type="button">Pokaż nowe powiadomienia ('+newRows.length+(more?'+':'')+')</button>':'')
   pop.hidden=false
   resume()
  }
  pop.onclick=async ev=>{
   const b=ev.target.closest('button')
   if(!b||!shown||dead||busy)return
   const target=shown
   hidePop(true)
   if(b.dataset.delay)return execute('snooze',null,target,b.dataset.delay)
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
   n+=[...mailItems.values()].filter(r=>r.unread).length
   n+=tasks.filter(r=>r.unread).length
   badge.hidden=n===0;badge.textContent=n>99?'99+':String(n)
   bell.setAttribute('aria-label','Powiadomienia · nieprzeczytane '+n)
   bell.title=n?'Nieprzeczytane powiadomienia · '+n:'Powiadomienia'
   if(taskOffline){bell.dataset.offline='1';bell.title+=' · Nie odświeżono przypomnień o zadaniach'}
   else delete bell.dataset.offline
   q('.nt-filters b').textContent=String(n)
   key('all').disabled=!n||!watermark&&![...tasks,...mailItems.values()].some(r=>r.unread)
  }
  function offline(){
   bell.dataset.offline='1';badge.hidden=false;badge.textContent='!'
   bell.title='Nie udało się odświeżyć powiadomień'
   bell.setAttribute('aria-label',bell.title)
  }
  function line(r,i){
   const action=r.unread?'Oznacz jako przeczytane':'Oznacz jako nieprzeczytane'
   return '<div class="nt-row'+(r.unread?' nt-new':'')+'"'+(r.step||r.task?' data-deadline="'+escape(r.phase)+'"':'')+'><button type="button" data-nt="open" data-n="'+i+'">'+
    '<span class="nt-icon">'+icon(r.category)+'</span><span class="nt-info"><span class="nt-who">'+(r.unread?'<i aria-label="Nieprzeczytane"></i>':'')+escape(who(r))+'</span>'+
    '<strong>'+escape(r.message)+'</strong><span class="nt-client">'+escape(r.customer)+'</span>'+(r.task?'':'<span class="nt-detail">'+details(r)+'</span>')+'</span></button>'+
    '<button type="button" data-nt="toggle" data-n="'+i+'" title="'+action+'" aria-label="'+action+' · '+escape(r.customer)+'">'+icon(r.unread?'check':'dot')+'</button>'+delays(r,i)+'</div>'
  }
  function draw(more,offset=0){
   key('list').setAttribute('aria-pressed',String(!only&&!stepsOnly&&!tasksOnly))
   key('tasks').setAttribute('aria-pressed',String(tasksOnly))
   key('steps').setAttribute('aria-pressed',String(stepsOnly))
   key('all').hidden=stepsOnly||tasksOnly
   key('unread').setAttribute('aria-pressed',String(only))
   area.innerHTML=rows.length?rows.map(line).join(''):'<div class="nt-empty">'+icon(only?'alertAccepted':'bell')+'<strong>'+(tasksOnly?'Brak przypomnień o zadaniach':stepsOnly?'Brak przypomnień o etapach':only?'Wszystko przeczytane':'Nie masz jeszcze powiadomień')+'</strong><p>'+(tasksOnly?'Tutaj zobaczysz aktualne przypomnienia zgodnie ze swoimi ustawieniami.':stepsOnly?'Zobaczysz tu terminy prac i kontaktu od dnia poprzedzającego termin. Sprawdź też ustawienia powiadomień.':only?'Wszystkie wpisy znajdziesz w zakładce „Wszystkie”.':'Tutaj zobaczysz, kto zmienił coś na Twoich kartach klientów lub udostępnił Ci kartę.')+'</p></div>'
   key('older').hidden=!more
   scroll.scrollTop=offset
  }
  async function list(append=false,note='',offset=0){
   const before=append?rows.filter(r=>!r.mail&&!r.task).at(-1)?.id:null
   const [response,alerts]=await Promise.all([rpc(stepsOnly?'steps':'list',null,before),append?null:taskRequest().catch(()=>null)])
   if(dead||!dlg.open)return
   if(!Array.isArray(response.items))throw Error('list')
   if(!append){
    setTasks(alerts)
    watermark=response.top;remember(response.top);workVersion=response.workVersion||''
    if(!tasksOnly)rememberWork(response.items.find(r=>r.step)?.id)
   }
   const messages=stepsOnly||tasksOnly?[]:[...mailItems.values()].filter(r=>!only||r.unread).sort((a,b)=>Date.parse(b.stamp)-Date.parse(a.stamp))
   const current=stepsOnly?[]:tasks.filter(r=>!only||r.unread)
   rows=append?rows.concat(response.items):tasksOnly?current:current.concat(messages,response.items).sort((a,b)=>Date.parse(b.stamp)-Date.parse(a.stamp))
   if(!append)rememberTasks(current)
   count(response.count)
   draw(!tasksOnly&&response.more,offset)
   status.textContent=taskOffline?'Nie udało się odświeżyć przypomnień o zadaniach. Spróbuj ponownie.':note
  }
  async function refresh(){
   if(document.hidden){hidePop(true);return}
   if(dead||busy||polling)return
   const id=generation
   polling=true
   try{
    const [data,alerts]=await Promise.all([rpc(last===null?'list':'count'),taskRequest().catch(()=>null)])
    if(dead||id!==generation||document.hidden)return
    if(last===null)remember(data.top)
    const newer=BigInt(data.top||0)>last
    const previous=taskVersion,offlineBefore=taskOffline
    setTasks(alerts)
    if(shown?.task&&!tasks.some(t=>t.id===shown.id&&t.unread))hidePop(true)
    const dirty=workVersion!==(data.workVersion||'')||previous!==taskVersion||offlineBefore!==taskOffline
    if(dlg.open){
     if(data.count!==unread||newer||dirty||mailDirty){mailDirty=false;await execute('refresh')}
     return
    }
    workVersion=data.workVersion||''
    count(data.count)
    if(!data.count&&!shown?.mail&&!shown?.task||dirty&&shown?.step)hidePop(true)
    const waiting=BigInt(data.workTop||0)>seenThrough()
    if(!taskOffline&&!shown&&!document.querySelector('dialog[open]')){
     const seenIds=seenTasks(),pending=tasks.filter(r=>r.unread&&!seenIds.has(r.id))
     if(pending.length){
      showPop(pending,false)
      if(shown===pending[0]){rememberTasks(pending);return}
     }
    }
    if(!newer&&!waiting||shown?.task)return
    if(!enabled(userId)){remember(data.top);rememberWork(data.workTop);return}
    if(document.querySelector('dialog[open]'))return
    const response=await rpc(newer?'list':'steps',null,null,true)
    if(dead||id!==generation||document.hidden||document.querySelector('dialog[open]'))return
    const arrivals=response.items.filter(r=>r.unread&&(r.step?BigInt(r.id)>seenThrough():BigInt(r.id)>last))
    remember(response.top);count(response.count)
    showPop(arrivals,response.more&&arrivals.length===response.items.length)
    if(shown&&arrivals.includes(shown))rememberWork(arrivals.find(r=>r.step)?.id)
   }catch{if(!dead&&id===generation)offline()}
   finally{polling=false;flush()}
  }
  function flush(){
   if(rerun&&!dead&&!busy&&!polling){rerun=false;refresh()}
  }
  function workChanged(){
   if(shown?.step||shown?.task)hidePop(true)
   rerun=true
   flush()
  }
  function clear(){
   hidePop(true)
   generation++
   rows=[];watermark=null
   area.replaceChildren();status.textContent='';key('older').hidden=true
   bell.setAttribute('aria-expanded','false')
   if(dlg.open)dlg.close()
  }
  async function execute(action,i,fromPop=null,delay=null){
   if(busy||dead)return
   busy=true;generation++
   dlg.setAttribute('aria-busy','true')
   status.textContent=action==='open'?fromPop?.task||rows[i]?.task?'Pobieranie zadania…':'Pobieranie aktualnej karty…':''
   const r=fromPop||rows[i],offset=scroll.scrollTop
   try{
    if(action==='snooze'||action==='toggle'&&r?.task){
     if(!r?.task)return
     const data=await taskRequest(action==='snooze'?'snooze':r.unread?'read':'unread',[r.id],delay)
     if(dead)return
     setTasks(data);count(unread)
     const note=!data.affected?'To przypomnienie nie jest już aktualne.':data.wake?'Odłożono do '+stamp.format(new Date(data.wake))+'.':''
     if(dlg.open)await list(false,note,offset)
     else if(fromPop&&note){
      pop.innerHTML='<div class="nt-delay nt-feedback"></div>'
      pop.firstChild.textContent=note;pop.hidden=false;popTimer=setTimeout(()=>hidePop(),3500)
     }
     return
    }
    if(action==='prefs'||action==='open'){
     if(action==='open'&&!r)return
     opening=true
     if(action==='open'&&r.task){
      const valid=await taskRequest('check',[r.id])
      if(dead)return
      if(!valid.valid){
       if(!dlg.open){only=stepsOnly=false;tasksOnly=true;dlg.showModal();bell.setAttribute('aria-expanded','true')}
       await list(false,'To przypomnienie nie jest już aktualne.');return
      }
     }
     if(action==='open'&&r.step){
      const valid=await rpc('check',r.id)
      if(dead)return
      if(valid.status==='gone'){
       if(!dlg.open){only=false;stepsOnly=true;dlg.showModal();bell.setAttribute('aria-expanded','true')}
       await list(false,'To przypomnienie nie jest już aktualne.');return
      }
     }
     const ok=await go(action==='open'?r:null)
     if(dead)return
     if(!ok){status.textContent='Pozostawiono otwarty formularz.';return}
     if(ok==='gone'){
      if(fromPop&&!dlg.open){only=false;dlg.showModal();bell.setAttribute('aria-expanded','true')}
      await list(false,r?.task?'Zadanie nie jest już dostępne.':'Karta nie jest już dostępna.');return
     }
     if(r?.mail)markMail(r,true)
     else if(r?.task){
      if(r.unread){
       const data=await taskRequest('read',[r.id])
       if(dead)return
       setTasks(data);count(unread)
      }
     }
     else if(r?.unread){
      const data=await rpc('read',r.id)
      if(!dead&&data.status==='ok')count(data.count)
     }
     clear()
    }else if(action==='all'||action==='toggle'){
     if(action==='all'){
      const ids=rows.filter(x=>x.task&&x.unread).map(x=>x.id)
      if(ids.length){
       const data=await taskRequest('read',ids)
       if(dead)return
       setTasks(data);count(unread)
      }
      for(const row of rows.filter(x=>x.mail))markMail(row,true)
     }
     if(action==='toggle'&&r?.mail||action==='all'&&!watermark){
      if(action==='toggle')markMail(r,r.unread)
      await list(false,'',offset);return
     }
     if(action==='toggle'&&!r)return
     const result=await rpc(action==='all'?'all':r.unread?'read':'unread',action==='all'?watermark:r.id)
     if(dead)return
     await list(false,result.status==='gone'?'Powiadomienie nie jest już dostępne.':action==='all'?'Oznaczono jako przeczytane.':'',action==='all'?0:offset)
     if(action==='toggle'&&dlg.open)(area.querySelector('[data-nt=toggle][data-n="'+i+'"]')||key(stepsOnly?'steps':only?'unread':'list')).focus({preventScroll:true})
    }else{
     if(['list','unread','steps','tasks'].includes(action)){tasksOnly=action==='tasks';stepsOnly=action==='steps';only=action==='unread'}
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
    opening=false;busy=false;dlg.removeAttribute('aria-busy');flush()
   }
  }
  bell.onclick=()=>{
   if(busy||dead)return
   hidePop(true);only=false;stepsOnly=false;tasksOnly=false
   dlg.showModal();bell.setAttribute('aria-expanded','true')
   return execute('list')
  }
  dlg.onclick=ev=>{
   const b=ev.target.closest('button[data-nt]')
   if(!b){if(ev.target===dlg&&!opening)clear();return}
   if(b.dataset.nt==='close'){if(!opening)clear();return}
   return execute(b.dataset.nt,Number(b.dataset.n),null,b.dataset.delay)
  }
  dlg.oncancel=ev=>{ev.preventDefault();if(!opening)clear()}
  window.addEventListener('crm-work-changed',workChanged)
  const timer=setInterval(refresh,30000)
  const mailTimer=setInterval(()=>checkMail(true),60000)
  window.addEventListener('focus',onMailFocus)
  document.addEventListener('visibilitychange',onMailFocus)
  checkMail(true)
  window.addEventListener('focus',refresh)
  document.addEventListener('visibilitychange',refresh)
  refresh()
  return {refresh,clear,destroy(){
   clearInterval(mailTimer);window.removeEventListener('focus',onMailFocus);document.removeEventListener('visibilitychange',onMailFocus)
   mailItems.clear();mailStates.clear()
   window.removeEventListener('crm-work-changed',workChanged)
   dead=true;clearInterval(timer);window.removeEventListener('focus',refresh)
   document.removeEventListener('visibilitychange',refresh)
   clear();dlg.remove();pop.remove();bell.onclick=null;badge.textContent='';badge.hidden=true
  }}
 }
 return {mount,preference}
})()
