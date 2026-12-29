/* 4Climat – wspólna nawigacja i szybkie wyszukiwanie. Dane wyłącznie z otwartego obszaru pracy. */
const ClimatUI=(()=>{
 'use strict'
 const q=s=>document.querySelector(s)
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const icon=(path,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 const searchIcon=icon('M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6')
 const foldIcon=icon('M3 4h18v16H3z M9 4v16 M16 9l-3 3 3 3')
 const arrow=icon('m9 6 6 6-6 6',16)
 const check=icon('m5 12 4 4 10-10',16)
 const initials=s=>String(s||'').trim().split(/\s+/).slice(0,2).map(p=>Array.from(p)[0]||'').join('').toLocaleUpperCase('pl')
 const norm=s=>String(s??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9]/g,'')
 const keyHint=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K'
 const still=()=>document.body.classList.contains('pref-still')||matchMedia('(prefers-reduced-motion: reduce)').matches
 let db,launch,head,menu,account,finder,search,results,active=-1,found=[],index=[],fade,noticeTimer
 function entries(source){
  if(!source)return []
  const all=[],clients=new Map(),jobs=new Map()
  function entry(label,title,sub,route,keywords=[],codes=[]){
   const ids=[...new Set(codes.map(norm).filter(Boolean))]
   all.push({label,title,sub,...route,first:norm(title),ids,
    text:[title,sub,...keywords].map(norm).concat(ids).join(' ')})
  }
  function add(label,title,sub,client,job='',tab='Przegląd',keywords=[]){
   if(client)entry(label,title,sub,{client:client.id,job,tab},keywords)
  }
  for(const c of source.clients||[]){
   if(c.archived_at||c.merged_into)continue
   clients.set(c.id,c)
   add('Klient',c.name,c.address||c.phone||c.email||'Karta klienta',c,'','Przegląd',[c.phone,c.email,c.contact_person,c.nip])
  }
  for(const x of source.investments||[]){
   const c=clients.get(x.client_id)
   if(!c)continue
   jobs.set(x.id,{x,c})
   add('Inwestycja',x.title,[c.name,x.address].filter(Boolean).join(' · '),c,x.id,'Przegląd',Array.isArray(x.scope)?x.scope:[x.scope])
  }
  for(const a of source.actions||[]){
   const j=jobs.get(a.investment_id)
   if(!j||j.c.id!==a.client_id)continue
   if(a.kind==='Oferta')add('Oferta',a.title,j.c.name+' · '+j.x.title,j.c,j.x.id,'Oferty')
   if(a.kind==='Urządzenie')add('Urządzenie',a.title,j.c.name+' · '+j.x.title,j.c,j.x.id,'Urządzenia')
  }
  for(const s of source.svcSystems||[]){
   const j=jobs.get(s.investment_id)
   if(!j||s.archived||source.svcError||s.client_id&&s.client_id!==j.c.id)continue
   for(const u of s.units?.length?s.units:[{}]){
    const title=[s.brand,u.model||s.label||s.category,u.serial&&'SN '+u.serial].filter(Boolean).join(' · ')
    const sub=[j.c.name,j.x.title,s.label,u.role,u.room].filter(Boolean).join(' · ')
    entry('Urządzenie',title,sub,{client:j.c.id,job:j.x.id,tab:'Urządzenia',system:s.id},
     [s.category,j.x.address],[u.serial,u.model])
   }
  }
  for(const {key,t,p} of source.catalogRows||[]){
   if(p.archived)continue
   const spec=p.specs||{},code=Catalog.code(p),title=Catalog.name(p)
   const labels=[Catalog.types[t],code,p.out&&spec.catalog_number,spec.order_code,spec.kit_code].filter((v,i,a)=>v&&a.indexOf(v)===i)
   const ids=[code,p.kod,spec.catalog_number,spec.order_code,spec.kit_code,spec.in,spec.out]
   entry('Katalog',title,labels.join(' · '),{product:key},
    [p.marka,p.seria,p.nazwa,p.model,p.typ,p.color,p.moc_kw,p.moc_kw&&p.moc_kw+' kW'],
    ids.flatMap(v=>typeof v==='string'?[v,...v.split(/[+/]/)]:[]))
  }
  return all
 }
 function match(all,query){
  const words=query.trim().split(/\s+/).map(norm).filter(Boolean)
  const whole=norm(query)
  if(!whole)return []
  return all.filter(r=>r.text.includes(whole)||words.every(w=>r.text.includes(w))).map(r=>({r,
   score:r.ids.includes(whole)||r.first===whole?0:r.first.startsWith(whole)||r.ids.some(id=>id.startsWith(whole))?1:
     r.first.includes(whole)||r.ids.some(id=>id.includes(whole))?2:r.text.includes(whole)?3:4}))
   .sort((a,b)=>a.score-b.score||a.r.title.localeCompare(b.r.title,'pl',{numeric:true})).map(v=>v.r)
 }
 function focusResult(i,scroll=true){
  active=i
  Array.from(results.children).forEach((el,k)=>el.setAttribute('aria-selected',String(k===i)))
  const row=results.children[i]
  if(row){
   search.setAttribute('aria-activedescendant',row.id)
   if(scroll)row.scrollIntoView({block:'nearest'})
  }else search.removeAttribute('aria-activedescendant')
 }
 function draw(){
  const raw=search.value
  const hits=match(index,raw)
  found=hits.slice(0,30)
  q('#ui-count').textContent=!norm(raw)?'Wpisz klienta, adres, telefon, numer oferty, serię, model lub numer seryjny urządzenia.':hits.length>30?'Pierwsze 30 z '+hits.length+' wyników. Doprecyzuj wyszukiwanie.':hits.length?'Wyniki · '+hits.length:'Brak wyników w kartach i katalogu. Spróbuj innego hasła.'
  results.innerHTML=found.map((r,i)=>'<div id="ui-hit-'+i+'" role="option" data-hit="'+i+'"><span class="ui-kind">'+r.label+'</span><span><b>'+escape(r.title)+'</b><small>'+escape(r.sub)+'</small></span>'+arrow+'</div>').join('')
  results.scrollTop=0
  focusResult(found.length?0:-1,false)
 }
 function closeSearch(){
  if(!finder)return
  if(finder.open)finder.close()
  index=[];found=[];active=-1;results.replaceChildren();search.value=''
 }
 function openSearch(){
  if(!db||!document.body.classList.contains('online')||q('dialog[open]'))return
  account.open=false
  index=entries(db);search.value='';draw()
  finder.showModal();search.focus()
 }
 function choose(i){
  const result=found[i]
  if(!result||!launch)return
  closeSearch()
  return launch(result)
 }
 function searchBox(){
  finder=document.createElement('dialog');finder.id='ui-find'
  finder.setAttribute('aria-label','Szukaj w CRM')
  finder.innerHTML='<div class="ui-findbar">'+searchIcon+'<input type="search" role="combobox" aria-controls="ui-results" aria-expanded="true" aria-autocomplete="list" aria-label="Szukaj w CRM" placeholder="Szukaj w CRM" autocomplete="off" spellcheck="false"><button type="button" aria-label="Zamknij wyszukiwanie">'+icon('M6 6l12 12M18 6 6 18')+'</button></div><p id="ui-count" role="status"></p><div id="ui-results" role="listbox" aria-label="Wyniki wyszukiwania"></div>'
  document.body.append(finder)
  search=finder.querySelector('input');results=q('#ui-results')
  search.oninput=draw
  search.onkeydown=e=>{
   if(e.isComposing||!found.length)return
   if(e.key==='Enter'){e.preventDefault();choose(active)}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();focusResult((active+(e.key==='ArrowDown'?1:-1)+found.length)%found.length)
   }
  }
  finder.oncancel=e=>{e.preventDefault();closeSearch()}
  finder.onclick=e=>{
   const hit=e.target.closest('[data-hit]')
   if(hit)return choose(Number(hit.dataset.hit))
   if(e.target.closest('button')||e.target===finder)closeSearch()
  }
  document.addEventListener('keydown',e=>{
   if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'&&db&&!q('dialog[open]')&&document.body.classList.contains('online')){
    e.preventDefault();openSearch()
   }
  })
 }
function unit(){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 // Rzut równoległy. Front 148 × 92, głębokość na rysunku 32 w prawo i 16 w górę.
 const grid=repeat(12,i=>'<path d="M'+(10+i*20)+' 6v148"/>')+
   repeat(8,i=>'<path d="M6 '+(10+i*20)+'h228"/>')
 const dimensions='<g stroke-width=".85" opacity=".62">'+
   '<path d="M62 20V6M210 20V6M58 10H214M59 13l6-6M207 13l6-6"/>'+
   '<path d="M26 40H10M26 132H10M14 36V136M11 43l6-6M11 135l6-6"/>'+
   '<path d="M180 136l7 14M212 120l7 14M181 148l40-20M182 145l6 2M214 129l6 2"/>'+
   '<path stroke-dasharray="3 4" d="M26 144H172M30 35V24H56"/><path d="M218 24h10m-5-5v10"/></g>'
 const feet=repeat(2,i=>'<g transform="translate('+(42+106*i)+' 132)"><path d="M0 0V6M18 0v6l8-4V0M-2 6H18"/></g>')
 const fan='<g transform="translate(82 89)"><circle r="38" fill="#09263d"/><circle r="35.5"/>'+
   '<g class="ui-rotor" fill="#39d1c7" fill-opacity=".29">'+
   repeat(3,i=>'<path transform="rotate('+(i*120)+')" d="M5 4C16 3 35-5 29-16C21-30 7-30 4-20C3-14 5-11 0-7Z"/>')+'</g>'+
   '<g stroke-width=".65" opacity=".56">'+repeat(6,i=>'<circle r="'+(12+4*i)+'"/>')+
   repeat(12,i=>'<path transform="rotate('+(i*30)+')" d="M0-8V-35.5"/>')+'</g>'+
   '<circle r="8" fill="#16455b"/><circle r="4"/></g>'
 return '<div class="ui-unit" aria-hidden="true"><svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">'+
   '<g opacity=".17" stroke-width=".6">'+grid+'</g>'+dimensions+feet+
   '<path d="M30 40l32-16h148l-32 16" fill="#4297a4" fill-opacity=".14"/>'+
   '<g transform="matrix(1 -.5 0 1 178 40)"><path d="M0 0H32v92H0" fill="#103854"/>'+
   '<path d="M0 6H32"/><g opacity=".67">'+repeat(7,i=>'<path d="M'+(4+i*4)+' 14v70"/>')+'</g></g>'+
   '<rect x="30" y="40" width="148" height="92" fill="#0c324a"/><path d="M30 46H178M134 46V132"/>'+
   '<path d="M142 56h28v14h-28zm6 5h16m-16 4h8"/>'+
   '<g opacity=".68">'+repeat(8,i=>'<path d="M142 '+(80+i*6)+'h28"/>')+'</g>'+
   '<path stroke-width="2" d="M36 52h.1M128 52h.1M36 126h.1M128 126h.1"/>'+fan+'</svg></div>'
}
 function setup(nav,links){
  menu=nav;head=q('body>header')
  const brand=document.createElement('div')
  brand.className='ui-brand';brand.append(nav.querySelector('img'))
  const buttons=new Map(links.map(b=>[b.textContent,b]))
  const items=['Pulpit','Kalendarz','Zadania','Poczta','SPRZEDAŻ','Klienci','Inwestycje','Oferty','Lejek sprzedaży','REALIZACJA','Umowy i montaż','Serwis','Podwykonawcy','Katalog produktów']
  nav.replaceChildren(brand)
  for(const name of items.concat('Ustawienia')){
   const b=buttons.get(name)
   if(!b){const title=document.createElement('small');title.textContent=name;nav.append(title);continue}
   if(name==='Ustawienia')nav.insertAdjacentHTML('beforeend',unit())
   b.title=name;b.setAttribute('aria-label',name)
   const label=document.createElement('span')
   label.textContent=name
   b.lastChild.replaceWith(label)
   nav.append(b)
  }
  document.addEventListener('click',e=>{
   const tools=q('.ui-tools[open]')
   if(tools&&!tools.contains(e.target))tools.open=false
  })
  document.addEventListener('keydown',e=>{
   const tools=q('.ui-tools[open]')
   if(e.key==='Escape'&&tools){tools.open=false;tools.querySelector('summary').focus()}
  })
  const reload=q('#reload'),logout=q('#logout'),bell=q('#nt-bell'),notice=q('#notice')
  head.insertAdjacentHTML('afterbegin','<button id="ui-fold" type="button" aria-controls="crm-menu">'+foldIcon+'</button><div class="ui-crumb"><span></span>'+arrow+'<b>CRM</b></div><button type="button" id="ui-global" aria-label="Szukaj w CRM" aria-haspopup="dialog">'+searchIcon+'<span>Szukaj w CRM</span><kbd>'+keyHint+'</kbd></button>')
  reload.title='Odśwież dane';reload.setAttribute('aria-label',reload.title)
  reload.innerHTML=icon('M20 5v6h-6M4 19v-6h6M5 9a8 8 0 0 1 15 2M4 13a8 8 0 0 0 15 2')
  head.append(reload,bell)
  head.insertAdjacentHTML('beforeend','<details id="ui-account"><summary aria-label="Menu konta"><span class="ui-avatar">4C</span><b>Profil</b>'+icon('m6 9 6 6 6-6',16)+'</summary><div class="ui-profile-menu"><strong></strong><button type="button" id="ui-settings">'+icon('M5 20v-1a7 7 0 0 1 14 0v1M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0')+'Mój profil</button></div></details>')
  account=q('#ui-account')
  q('.ui-profile-menu').append(logout)
  logout.insertAdjacentHTML('afterbegin',icon('M10 4H4v16h6M9 12h12m-5-5 5 5-5 5'))
  logout.addEventListener('click',()=>account.open=false)
  q('#ui-settings').onclick=()=>{account.open=false;buttons.get('Ustawienia').click()}
  document.addEventListener('click',e=>{if(!account.contains(e.target))account.open=false})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&account.open){account.open=false;account.querySelector('summary').focus()}})
  account.addEventListener('focusout',e=>{if(e.relatedTarget&&!account.contains(e.relatedTarget))account.open=false})
  const fold=q('#ui-fold')
  const compact=value=>{
   document.body.classList.toggle('ui-compact',value)
   fold.title=value?'Rozwiń menu':'Zwiń menu';fold.setAttribute('aria-label',fold.title)
   fold.setAttribute('aria-expanded',String(!value))
  }
  try{compact(localStorage.getItem('4climat.sidebar')==='small')}catch{compact(false)}
  fold.onclick=()=>{
   compact(!document.body.classList.contains('ui-compact'))
   try{localStorage.setItem('4climat.sidebar',document.body.classList.contains('ui-compact')?'small':'full')}catch{}
  }
  searchBox();q('#ui-global').onclick=openSearch
  notice.setAttribute('role','status');notice.setAttribute('aria-live','polite')
  head.append(notice)
  new MutationObserver(()=>{
   clearTimeout(noticeTimer)
   const text=notice.textContent.trim()
   const saved=text.startsWith('Zapisano')
   notice.classList.toggle('ui-saved',saved)
   if(saved)noticeTimer=setTimeout(()=>{if(notice.textContent===text)notice.textContent=''},3700)
  }).observe(notice,{childList:true,characterData:true,subtree:true})
  document.body.classList.add('ui-ready')
 }
 function bind(source,open){
  closeSearch()
  db=source;launch=open
  const full=(source?.advisor||'Profil').trim()
  q('#ui-account summary b').textContent=full.split(/\s+/)[0]
  q('.ui-avatar').textContent=initials(full)
  q('.ui-profile-menu strong').textContent=full
  account.querySelector('summary').setAttribute('aria-label','Menu konta · '+full)
 }
 function reset(){
  closeSearch();db=null;launch=null;clearTimeout(noticeTimer)
  if(account)account.open=false
 }
 function select(name,area,changed){
  const card=name==='Karta',job=name==='Karta inwestycji'
  const group=card?'Klienci':job?'Inwestycje':['Klienci','Inwestycje','Oferty','Lejek sprzedaży'].includes(name)?'Sprzedaż':['Umowy i montaż','Serwis','Podwykonawcy','Katalog produktów'].includes(name)?'Realizacja':'CRM'
  if(!q('.tr-crumbs')){
   q('.ui-crumb span').textContent=group
   q('.ui-crumb b').textContent=card?'Karta klienta':name
  }
  account.open=false
  if(!changed||!area)return
  fade?.cancel()
  if(!still()&&area.animate)fade=area.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:225,easing:'cubic-bezier(.2,.72,.24,1)'})
 }
 return {setup,bind,select,reset,initials}
})()
