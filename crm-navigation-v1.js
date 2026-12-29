// Historia jest lokalna dla bieżącej sesji. Do historii przeglądarki trafiają wyłącznie numer i losowy identyfikator.
const CrmTrail=(()=>{
 'use strict'
 // Stan na czas przeładowania. Zapisujemy tylko pola nawigacji, nigdy dane
 // logowania, zawartość formularzy, treść korespondencji ani dokumenty.
 const storageKey='4climat.view.v1.'+location.pathname
 function forget(){try{sessionStorage.removeItem(storageKey)}catch{}}
 const fields=(obj,keys)=>Object.fromEntries(keys.split(' ').flatMap(k=>{
  const v=obj?.[k]
  return typeof v==='string'||typeof v==='boolean'||Number.isFinite(v)||v===null?[[k,v]]:[]
 }))
 const modules=new Set(['Pulpit','Klienci','Karta','Inwestycje','Oferty','Oferta','Lejek sprzedaży','Zadania','Kalendarz','Poczta','Ustawienia','Umowy i montaż','Serwis','Podwykonawcy','Katalog produktów'])
 function portable(item){
  if(!modules.has(item?.route?.page))return null
  const route=fields(item.route,'page id job tab directory record')
  const s=item.screen,part=item.sub
  const screen=fields(s,'day fromInvestments returnId')
  if(route.page==='Zadania'&&s?.focus?.task)screen.focus=fields(s.focus,'task source')
  if(s?.filters){
   const f=s.filters
   screen.filters=fields(f,'scope filter picked limit scroll returnId top query q type sort group owner page stage contact mode closed direction listTop kind firm status week')
   if(route.page==='Lejek sprzedaży'){
    screen.filters.offsets=Array.from(f.offsets||[]).filter(pair=>Array.isArray(pair)&&typeof pair[0]==='string'&&Number.isFinite(pair[1]))
    if(Array.isArray(f.weights)&&f.weights.length===5&&f.weights.every(n=>Number.isFinite(n)&&n>=0&&n<=100))screen.filters.weights=f.weights
   }
  }
  let sub=null
  if(part)switch(route.page){
   case 'Poczta':
    sub=fields(part,'box folder q input listOffset page unread starred full uid validity wide plain')
    if(!['personal','shared'].includes(sub.box))sub=null
    else if(!sub.validity)delete sub.uid
    break
   case 'Oferta': sub=fields(part,'record series index preview');break
   case 'Ustawienia': sub=fields(part,'k mode');break
   case 'Serwis': sub=fields(part,'job group query filter limit system');break
   case 'Podwykonawcy': sub=fields(part,'query active');break
   case 'Lejek sprzedaży':
    sub={filters:!!part.filters,expanded:(part.expanded||[]).filter(id=>typeof id==='string')}
    break
   case 'Katalog produktów':
    if(!['hp','list'].includes(part.segment)||!['hp','list','vent','library','work','rules','compare','quality','import'].includes(part.tab))break
    sub=fields(part,'shown selected tab segment workFilter')
    sub.f=fields(part.f,'t q brand series power color group tank phase ports issue status sort')
    sub.compare=(part.compare||[]).filter(k=>typeof k==='string')
    if(part.extra){
     sub.extra=fields(part.extra,'query group parts more chosen')
     if(Array.isArray(part.extra.values))sub.extra.values=part.extra.values.map(v=>typeof v==='string'?v:'')
    }
    break
  }
  const scroll=(item.scroll||[]).filter(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isFinite))
  const expanded=(item.expanded||[]).filter(Number.isInteger)
  return {route,screen,sub,scroll,expanded,x:Number(item.x)||0,y:Number(item.y)||0}
 }
 function take(scope){
  try{
   const raw=sessionStorage.getItem(storageKey)
   forget()
   if(!raw||!scope||performance.getEntriesByType('navigation')[0]?.type!=='reload')return null
   const data=JSON.parse(raw),entry=history.state
   if(!entry||data.scope!==scope||data.token!==entry.crmTrail||data.pos!==entry.pos||
      !Number.isSafeInteger(data.pos)||data.pos<0||data.pos>100000||!Number.isSafeInteger(data.start)||data.start<0||
      !Array.isArray(data.views)||data.views.length>51||!data.views[data.pos-data.start])return null
   const views=data.views.map(item=>{
    const clean=portable(item)
    if(!clean)throw Error('view')
    if(clean.screen.filters?.offsets)clean.screen.filters.offsets=new Map(clean.screen.filters.offsets)
    return clean
   })
   return {...data,views}
  }catch{return null}
 }
 let instance
 function reset(){
  forget()
  instance?.destroy()
  instance=null
 }
 function attach(root,adapter){
  const search=document.querySelector('body>header #ui-global')
  if(!search)return null
  const scope=adapter.scope
  if(instance&&instance.root===root&&scope===instance.scope){instance.bind(adapter);return instance}
  if(instance)reset()
  const saved=take(scope)
  const token=saved?.token||crypto.randomUUID(),events=new AbortController()
  const on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:events.signal})
  const group=document.createElement('div')
  group.className='tr-actions'
  group.setAttribute('role','group');group.setAttribute('aria-label','Historia widoków')
  search.before(group)
  const crumbs=document.querySelector('body>header .ui-crumb')
  crumbs.setAttribute('role','navigation');crumbs.setAttribute('aria-label','Ścieżka nawigacji')
  crumbs.classList.add('tr-crumbs')
  function arrow(label,delta){
   const b=document.createElement('button')
   b.type='button';b.dataset.travel=delta
   b.setAttribute('aria-label',label)
   b.setAttribute('aria-keyshortcuts',delta<0?'Alt+ArrowLeft':'Alt+ArrowRight')
   b.title=label+(delta<0?' (Alt + ←)':' (Alt + →)')
   b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
   b.onclick=()=>travel(delta)
   group.append(b)
   return b
  }
  const back=arrow('Wstecz',-1),next=arrow('Dalej',1)
  const snapshots=[]
  if(saved)saved.views.forEach((v,i)=>{snapshots[saved.start+i]=v})
  let index=saved?.pos??-1,view=null,restoring=null,locked=false,returning=false,dead=false
  let scrollStop=()=>{},timer,waiting=false
  const prevMode=history.scrollRestoration
  history.scrollRestoration='manual'
  const state=()=>({crmTrail:token,pos:index})
  const valid=s=>s?.crmTrail===token&&Number.isInteger(s.pos)&&!!snapshots[s.pos]
  const current=()=>snapshots[index]
  function controls(){
   back.disabled=locked||waiting||!snapshots[index-1]
   next.disabled=locked||waiting||index+1>=snapshots.length
  }
  function paint(){
   controls()
   if(!view||dead)return
   const parts=adapter.path(view.route,view.sub?.())
   const fragment=document.createDocumentFragment()
   for(const [i,part] of parts.entries()){
    if(i){
     const separator=document.createElement('i')
     separator.setAttribute('aria-hidden','true');separator.textContent='›'
     fragment.append(separator)
    }
    const last=i===parts.length-1,el=document.createElement(last?'b':'button')
    el.textContent=el.title=part.label
    if(last)el.setAttribute('aria-current','page')
    else{
     el.type='button'
     el.onclick=()=>jump(part)
    }
    fragment.append(el)
   }
   crumbs.replaceChildren(fragment)
  }
  const scrollers='.pipe,.sf-stack,.sf-scroll,.sc-list,.sc-card,.vn-list,.vn-card,.mat-items,.mb-reader,.ops-view,.plan-board,.dash-list,.client-grid>article,.of-list,.sv-page,.cb-scroll,.d2-list,.quote,.q-pages,.st-layout>article'
  const detailPanels='.q-layout details,.of-history,.sales-loss details'
  function snapshot(){
   if(!view)return null
   const scroll=[]
   root.querySelectorAll(scrollers).forEach((el,i)=>{
    if(el.scrollLeft||el.scrollTop)scroll.push([i,el.scrollLeft,el.scrollTop])
   })
   const expanded=Array.from(root.querySelectorAll(detailPanels)).flatMap((d,i)=>d.open?[i]:[])
   return structuredClone({route:view.route,screen:view.read(),sub:view.sub?.()||null,scroll,expanded,x:window.scrollX,y:window.scrollY})
  }
  function saveForReload(){
   if(dead||!scope||!view||index<0)return
   try{
    const start=Math.max(saved?.start||0,index-25)
    const views=snapshots.slice(start,index+26)
    views[index-start]=snapshot()
    sessionStorage.setItem(storageKey,JSON.stringify({scope,token,pos:index,start,views:views.map(portable)}))
   }catch{forget()}
  }
  on(window,'pagehide',saveForReload)
  function stash(){
   if(view&&index>=0)snapshots[index]=snapshot()
   scrollStop()
  }
  function position(item){
   scrollStop()
   if(!item||(!item.x&&!item.y&&!item.scroll?.length&&!item.expanded?.length))return
   const controller=new AbortController(),signal=controller.signal
   let frame,observer,timeout
   const stop=scrollStop=()=>{
    controller.abort();observer?.disconnect();clearTimeout(timeout);cancelAnimationFrame(frame)
   }
   for(const name of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(name,stop,{capture:true,passive:true,signal})
   const apply=()=>{
    if(signal.aborted||dead)return
    let done=true
    if(item.expanded?.length){
     const panels=root.querySelectorAll(detailPanels)
     for(const i of item.expanded)if(panels[i])panels[i].open=true;else done=false
    }
    window.scrollTo({left:item.x,top:item.y,behavior:'instant'})
    const nodes=root.querySelectorAll(scrollers)
    if(Math.abs(window.scrollY-item.y)>=2)done=false
    for(const [i,x,y] of item.scroll||[]){
     const node=nodes[i]
     if(!node){done=false;continue}
     node.scrollLeft=x;node.scrollTop=y
     if(Math.abs(node.scrollTop-y)>1||Math.abs(node.scrollLeft-x)>1)done=false
    }
    if(done)stop()
   }
   const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(apply)}
   observer=new MutationObserver(schedule)
   observer.observe(root,{childList:true,subtree:true})
   timeout=setTimeout(stop,8000)
   schedule()
  }
  function push(){
   index++;snapshots.length=index;snapshots.push({route:view.route})
   if(index===0)history.replaceState(state(),'')
   else history.pushState(state(),'')
  }
  function enter(route,read,distinct=false){
   if(dead)return
   const same=view&&JSON.stringify(view.route)===JSON.stringify(route)
   if(!restoring)stash()
   view={route,read,sub:null}
   if(!restoring&&(!same||distinct))push()
   paint()
  }
  // Zapamiętaj poprzedni widok przed zmianą wewnątrz modułu.
  function step(){
   if(!view||restoring||locked||dead)return
   stash();push();controls()
  }
  function part(read){
   if(!view||dead)return
   view.sub=read
   paint()
  }
  function show(item){
   restoring=item
   try{
    adapter.open(item)
    window.scrollTo({top:0,left:0,behavior:'instant'})
    if(view.route.page===item.route.page)position(item)
   }finally{restoring=null}
  }
  // Identyczna ścieżka po F5 i po ponownym pobraniu danych zespołu.
  function resume(){
   if(dead||index<0)return false
   try{
    if(view)stash()
    if(!current())return false
    show({...current(),reloaded:true})
    return true
   }catch{
    scrollStop();snapshots.length=0;index=-1;view=null
    return false
   }
  }
  async function allowed(action){
   if(dead||adapter.busy()||document.querySelector('.crm-prompt[open]'))return false
   let ok=false
   await leaveEditor(()=>{
    if(dead||adapter.busy())return
    action();ok=true
   })
   return ok
  }
  function report(){
   const note=document.querySelector('#notice')
   if(note)note.textContent='Nie można otworzyć tego widoku. Odśwież dane i sprawdź dostęp.'
  }
  async function jump(part){
   if(dead||locked||waiting)return
   locked=true;controls()
   try{
    await allowed(()=>{
     stash()
     const previous=snapshots.slice(0,index).reverse().find(s=>JSON.stringify(s.route)===JSON.stringify(part.to))
     const target={...previous,route:part.to}
     if('sub' in part)Object.assign(target,{sub:part.sub,scroll:[],x:0,y:0})
     view={route:target.route}
     push();show(target)
    })
   }catch{report()}finally{locked=false;controls()}
  }
  function travel(delta){
   if(dead||locked||waiting||!snapshots[index+delta])return
   waiting=true;controls()
   clearTimeout(timer)
   timer=setTimeout(()=>{waiting=false;controls()},1200)
   history.go(delta)
  }
  function align(){
   const here=history.state
   if(!valid(here)||here.pos===index){
    returning=false;locked=false;controls();return
   }
   returning=true
   history.go(index-here.pos)
  }
  // Odnośniki do stron podglądu oferty nie zmieniają adresu ani stosu modułów.
  on(root,'click',e=>{
   const a=e.target.closest?.('.quote a[href^="#"]')
   if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return
   const target=document.getElementById(a.getAttribute('href').slice(1))
   e.preventDefault()
   if(target&&root.contains(target))target.scrollIntoView({block:'start'})
  })
  on(window,'popstate',async e=>{
   if(dead||!valid(e.state))return
   clearTimeout(timer);waiting=false
   if(returning){align();return}
   if(locked||e.state.pos===index)return
   locked=true;controls()
   const from=index
   try{
    await allowed(()=>{
     const target=history.state
     if(!valid(target)||target.pos===index)return
     stash()
     index=target.pos
     show(current())
    })
   }catch{index=from;report()}finally{if(!dead)align()}
  })
  function bindKeys(doc){
  const listen=doc===document?on:(target,event,fn,opts)=>target.addEventListener(event,fn,opts)
  listen(doc,'keydown',e=>{
   if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   if(!e.repeat)travel(e.key==='ArrowLeft'?-1:1)
  },{capture:true})
  let side=null
  for(const name of ['mousedown','mouseup','auxclick'])listen(doc,name,e=>{
   if(e.button!==3&&e.button!==4)return
   e.preventDefault()
   if(name==='mousedown'){side=e.button;travel(e.button===3?-1:1)}
   else if(name==='auxclick'){
    if(side!==e.button)travel(e.button===3?-1:1)
    side=null
   }
  },{capture:true})
  }
  bindKeys(document)
  // Edycja pól w oknach podrzędnych jest chroniona także przy nawigacji myszą.
  const changed=e=>{
   const dlg=e.target.closest?.('dialog[open]')
   if(dlg&&root.contains(dlg)&&!e.target.matches('input[type=search]'))dlg.dataset.trDirty='1'
  }
  on(document,'input',changed,{capture:true});on(document,'change',changed,{capture:true})
  on(document,'close',e=>{if(e.target instanceof HTMLDialogElement)delete e.target.dataset.trDirty},{capture:true})
  instance={root,scope,resume,enter,step,part,paint,bindKeys,bind(next){adapter=next},
   get restoring(){return !!restoring},
   get saved(){return restoring?.sub},
   destroy(){
    dead=true;scrollStop();clearTimeout(timer);events.abort();group.remove();crumbs.replaceChildren()
    view=null;snapshots.length=0;root.crmTrail=null;history.scrollRestoration=prevMode
   }
  }
  return instance
 }
 return {attach,reset}
})()
