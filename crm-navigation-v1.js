// Historia jest lokalna dla bieżącej sesji. Do historii przeglądarki trafiają wyłącznie numer i losowy identyfikator.
const CrmTrail=(()=>{
 'use strict'
 let instance
 function reset(){
  instance?.destroy()
  instance=null
 }
 function attach(root,adapter){
  const search=document.querySelector('body>header #ui-global')
  if(!search)return null
  if(instance&&instance.root===root){instance.bind(adapter);return instance}
  reset()
  const token=crypto.randomUUID(),events=new AbortController()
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
  let index=-1,view=null,restoring=null,locked=false,returning=false,dead=false
  let scrollStop=()=>{},timer,waiting=false
  const prevMode=history.scrollRestoration
  history.scrollRestoration='manual'
  const state=()=>({crmTrail:token,pos:index})
  const valid=s=>s?.crmTrail===token&&Number.isInteger(s.pos)&&!!snapshots[s.pos]
  const current=()=>snapshots[index]
  function controls(){
   back.disabled=locked||waiting||index<=0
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
  function snapshot(){
   if(!view)return null
   const scroll=[]
   root.querySelectorAll(scrollers).forEach((el,i)=>{
    if(el.scrollLeft||el.scrollTop)scroll.push([i,el.scrollLeft,el.scrollTop])
   })
   return structuredClone({route:view.route,screen:view.read(),sub:view.sub?.()||null,scroll,x:window.scrollX,y:window.scrollY})
  }
  function stash(){
   if(view&&index>=0)snapshots[index]=snapshot()
   scrollStop()
  }
  function position(item){
   scrollStop()
   if(!item||(!item.x&&!item.y&&!item.scroll?.length))return
   const controller=new AbortController(),signal=controller.signal
   let frame,observer,timeout
   const stop=scrollStop=()=>{
    controller.abort();observer?.disconnect();clearTimeout(timeout);cancelAnimationFrame(frame)
   }
   for(const name of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(name,stop,{capture:true,passive:true,signal})
   const apply=()=>{
    if(signal.aborted||dead)return
    window.scrollTo({left:item.x,top:item.y,behavior:'instant'})
    const nodes=root.querySelectorAll(scrollers)
    let done=Math.abs(window.scrollY-item.y)<2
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
    position(item)
   }finally{restoring=null}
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
  instance={root,enter,step,part,paint,bindKeys,bind(next){adapter=next},get saved(){return restoring?.sub},destroy(){
   dead=true;scrollStop();clearTimeout(timer);events.abort();group.remove();crumbs.replaceChildren()
   view=null;snapshots.length=0;root.crmTrail=null;history.scrollRestoration=prevMode
  }}
  return instance
 }
 return {attach,reset}
})()
