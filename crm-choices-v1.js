// Wspólna lista wyboru. Formularze, walidacja i wartości pozostają w oryginalnych polach.
;(()=>{
 const selector='select:not([multiple]),input[data-crm-suggest]'
 const available=el=>el instanceof HTMLElement&&el.matches(selector)&&!el.matches(':disabled,[readonly]')&&!el.closest('[inert]')&&!(el instanceof HTMLSelectElement&&el.size>1)
 const clean=s=>s.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').trim()
 const node=(name,cls,parent)=>{
  const el=document.createElement(name)
  el.className=cls;parent.append(el);return el
 }
 const attr=(el,values)=>{for(const [k,v] of Object.entries(values))el.setAttribute(k,v)}
 const take=e=>{e.preventDefault();e.stopPropagation()}
 let current,serial=0
 // Przy kilku odbiorcach zmieniamy wyłącznie adres przy kursorze.
 function token(field){
  const v=field.value
  if(field.dataset.crmSuggest!=='mb-people')return {value:v,start:0,end:v.length}
  let start=field.selectionStart??v.length,end=field.selectionEnd??start
  while(start>0&&!/[\s;,]/.test(v[start-1]))start--
  while(end<v.length&&!/[\s;,]/.test(v[end]))end++
  return {value:v.slice(start,end),start,end}
 }
 function open(field,typed='',keyboard=false){
  current?.close()
  const free=field instanceof HTMLInputElement
  const source=free?document.getElementById(field.dataset.crmSuggest):field
  if(!source?.options.length)return
  const rows=[]
  for(const opt of source.options){
   if(opt.hidden||opt.closest('optgroup[hidden]')||free&&(!opt.value||opt.disabled))continue
   const title=opt.label||opt.value||'Bez wyboru'
   const detail=free&&opt.value!==title?opt.value:''
   rows.push({opt,title,detail,disabled:opt.matches(':disabled'),key:clean(title+' '+(detail||''))})
  }
  if(!rows.length)return
  const dialog=field.closest('dialog[open]')
  const panel=node('div','crm-choice',dialog||document.body)
  const id='crm-choice-'+(++serial)
  const name=field.getAttribute('aria-label')||field.labels?.[0]?.firstChild?.textContent?.trim().slice(0,80)||'Wybór'
  const searchable=!free&&rows.length>=10
  const box=searchable?node('div','crm-choice-find',panel):null
  const find=box?node('input','crm-choice-query',box):null
  if(find){
   attr(find,{type:'search',autocomplete:'off',spellcheck:'false',placeholder:'Szukaj na liście…','aria-label':'Szukaj na liście · '+name,role:'combobox','aria-controls':id,'aria-expanded':'true','aria-autocomplete':'list'})
   find.value=typed
  }
  const count=box?node('span','crm-choice-count',box):null
  if(count)count.setAttribute('aria-hidden','true')
  const list=node('div','crm-choice-list',panel)
  attr(list,{id,role:'listbox','aria-label':name,tabindex:'-1'})
  const status=node('div','crm-choice-status',panel)
  status.setAttribute('role','status')
  const old=new Map()
  function set(k,v){
   if(!old.has(k))old.set(k,field.getAttribute(k))
   if(v==null)field.removeAttribute(k)
   else field.setAttribute(k,v)
  }
  if(free){set('role','combobox');set('aria-autocomplete','list')}
  set('aria-controls',id);set('aria-expanded','true');set('data-choice-open','')
  const lifetime=new AbortController()
  const listen=(el,k,fn,opts={})=>el.addEventListener(k,fn,{...opts,signal:lifetime.signal})
  let shown=[],index=-1,frame=0,last='',stamp=0
  const watch=new MutationObserver(()=>{
   if(!field.isConnected||!source.isConnected||!available(field)||!panel.isConnected||!field.getClientRects().length||dialog&&!dialog.open)close()
  })
  const optionsWatch=new MutationObserver(()=>close())
  function close(focus=false){
   if(current?.panel!==panel)return
   current=null
   lifetime.abort();watch.disconnect();optionsWatch.disconnect();cancelAnimationFrame(frame)
   panel.remove()
   for(const [k,v] of old)if(v==null)field.removeAttribute(k);else field.setAttribute(k,v)
   if(focus&&field.isConnected&&!field.matches(':disabled'))field.focus({preventScroll:true})
  }
  function position(){
   frame=0
   if(!field.isConnected||!field.getClientRects().length)return close()
   const r=field.getBoundingClientRect(),v=window.visualViewport
   const left=(v?.offsetLeft||0)+8,top=(v?.offsetTop||0)+8
   const right=left+(v?.width||document.documentElement.clientWidth)-16,bottom=top+(v?.height||innerHeight)-16
   if(r.bottom<top||r.top>bottom||r.right<left||r.left>right)return close()
   const w=Math.min(right-left,Math.max(r.width,searchable||free?272:188))
   panel.style.minWidth=w+'px'
   panel.style.maxWidth=Math.min(right-left,Math.max(414,w))+'px'
   const below=bottom-r.bottom-5,above=r.top-top-5
   const up=below<Math.min(315,list.scrollHeight+(find?52:0)+12)&&above>below
   const room=Math.max(98,up?above:below)
   panel.style.maxHeight=Math.min(370,bottom-top,room)+'px'
   const alignRight=r.right>right-55&&r.right-panel.offsetWidth>=left
   const x=Math.max(left,Math.min(right-panel.offsetWidth,alignRight?r.right-panel.offsetWidth:r.left))
   const y=Math.max(top,Math.min(bottom-panel.offsetHeight,up?r.top-5-panel.offsetHeight:r.bottom+5))
   panel.style.left=Math.round(x)+'px';panel.style.top=Math.round(y)+'px'
  }
  function reposition(e){
   if(!frame&&!(e.target instanceof Node&&panel.contains(e.target)))frame=requestAnimationFrame(position)
  }
  function highlight(i,scroll=true){
   const prev=list.children[index],next=list.children[i]
   if(prev)prev.removeAttribute('data-point')
   index=i
   if(next){
    next.setAttribute('data-point','')
    if(scroll){
     const a=next.getBoundingClientRect(),b=list.getBoundingClientRect()
     if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+4
     else if(a.top<b.top)list.scrollTop-=b.top-a.top+4
    }
   }
   if(free)set('aria-activedescendant',next?.id)
   else for(const el of [list,find])if(el){
    if(next)el.setAttribute('aria-activedescendant',next.id)
    else el.removeAttribute('aria-activedescendant')
   }
  }
  function draw(){
   const value=free?token(field).value:find?.value||''
   const words=clean(value).split(/\s+/).filter(Boolean)
   const all=!words.length||free&&rows.some(r=>r.opt.value===value)
   shown=all?rows:rows.filter(r=>words.every(w=>r.key.includes(w)))
   if(free&&!shown.length)return close()
   const frag=document.createDocumentFragment()
   let selected=-1
   shown.forEach(({opt,title,detail,disabled},i)=>{
    const row=node('div','crm-choice-row',frag)
    const on=free?opt.value===value:opt.selected
    if(on&&!disabled)selected=i
    attr(row,{id:id+'-'+i,role:'option','data-idx':i,'aria-selected':String(on),'aria-disabled':String(disabled)})
    const label=node('div','crm-choice-label',row)
    label.textContent=title
    if(detail)node('div','crm-choice-detail',label).textContent=detail
   })
   list.replaceChildren(frag)
   if(count)count.textContent=String(shown.length)
   status.textContent=shown.length?'':'Brak pasujących pozycji'
   list.hidden=!shown.length;status.hidden=!!shown.length
   list.scrollTop=0;index=-1
   position()
   if(current?.panel===panel)highlight(free?-1:selected>=0?selected:shown.findIndex(r=>!r.disabled))
  }
  function choose(i){
   const row=shown[i]
   if(!row||row.disabled||!available(field)||row.opt.matches(':disabled')||!source.contains(row.opt))return
   const opt=row.opt
   const value=field.value,prior=field.selectedIndex
   close(true)
   if(free){
    const t=token(field)
    field.setRangeText(opt.value,t.start,t.end,'end')
    if(field.value===value)return
   }else{
    if(prior===opt.index)return
    field.selectedIndex=opt.index
   }
   field.dispatchEvent(new Event('input',{bubbles:true}))
   field.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function move(delta,edge=false){
   panel.setAttribute('data-keys','')
   const d=Math.sign(delta)
   let i=edge||index<0?(d>0?-1:shown.length):index,n=Math.abs(delta)
   while(n>0){
    i+=d
    if(!shown[i])break
    if(!shown[i].disabled){highlight(i);n--}
   }
  }
  function key(e){
   const k=e.key
   if(k==='Tab'){close(!free);return}
   if(k==='Escape'||k==='F4'||e.altKey&&k==='ArrowUp'){take(e);close(true);return}
   if(k==='Enter'||k===' '&&!free&&e.target!==find){
    if(!free||index>=0){take(e);choose(index)}
    else close()
    return
   }
   if(k==='ArrowDown'||k==='ArrowUp'){take(e);move(k==='ArrowDown'?1:-1);return}
   if(free)return
   if(k==='PageUp'||k==='PageDown'){take(e);move(k==='PageDown'?7:-7);return}
   if(e.target===find)return
   if(k==='Home'||k==='End'){take(e);move(k==='Home'?1:-1,true);return}
   if(k.length!==1||e.ctrlKey||e.metaKey||e.altKey)return
   take(e)
   if(find){find.value+=k;find.focus({preventScroll:true});draw();return}
   const now=performance.now()
   last=(now-stamp<750?last:'')+clean(k);stamp=now
   const match=shown.findIndex(r=>!r.disabled&&r.key.startsWith(last))
   if(match>=0)highlight(match)
  }
  if(keyboard)panel.setAttribute('data-keys','')
  current={field,panel,close,draw,key,free}
  // Nad przewijaną kolumną, a także w aktywnym oknie modalnym.
  if(panel.showPopover){panel.popover='manual';panel.showPopover()}
  listen(panel,'mousedown',e=>{if(e.target.closest('[role=option]'))e.preventDefault()})
  listen(panel,'click',e=>{
   e.stopPropagation()
   const el=e.target.closest('[role=option]')
   if(el)choose(Number(el.dataset.idx))
  })
  if(find){
   listen(find,'input',e=>{e.stopPropagation();draw()})
   listen(find,'change',e=>e.stopPropagation())
  }
  listen(window,'scroll',reposition,{capture:true,passive:true})
  listen(window,'resize',reposition)
  if(window.visualViewport){
   listen(visualViewport,'resize',reposition)
   listen(visualViewport,'scroll',reposition)
  }
  listen(window,'blur',()=>close())
  if(dialog)listen(dialog,'close',()=>close())
  watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','inert','hidden','open']})
  optionsWatch.observe(source,{subtree:true,childList:true,attributes:true,characterData:true,attributeFilter:['disabled','value','label','hidden','selected']})
  draw()
  if(current?.panel===panel&&!free){
   const focus=find&&(keyboard||matchMedia('(pointer:fine)').matches)?find:list
   focus.focus({preventScroll:true})
  }
 }
 function outside(e){
  if(current&&e.target!==current.field&&!current.panel.contains(e.target))current.close()
 }
 document.addEventListener('pointerdown',outside,true)
 document.addEventListener('focusin',outside,true)
 document.addEventListener('mousedown',e=>{
  if(e.button===0&&available(e.target)&&e.target instanceof HTMLSelectElement)e.preventDefault()
 },true)
 document.addEventListener('click',e=>{
  const el=e.target
  if(!available(el)||e.button!==0)return
  if(el instanceof HTMLSelectElement){
   take(e)
   if(current?.field===el){current.close(true);return}
   el.focus({preventScroll:true})
  }
  open(el)
 },true)
 document.addEventListener('input',e=>{
  const el=e.target
  if(!(el instanceof HTMLInputElement)||!available(el)||document.activeElement!==el||e.isComposing)return
  if(current?.field===el)current.draw()
  else open(el)
 },true)
 document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented)return
  const el=e.target
  if(current&&(el===current.field||current.panel.contains(el)))return current.key(e)
  if(!available(el))return
  const k=e.key,free=el instanceof HTMLInputElement
  const typed=!free&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1&&k!==' '&&el.options.length>=10
  if(!['ArrowDown','ArrowUp'].includes(k)&&(free||!['Enter',' ','F4'].includes(k)&&!typed))return
  take(e);open(el,typed?k:'',true)
  if(free)current?.key(e)
 },true)
})()
