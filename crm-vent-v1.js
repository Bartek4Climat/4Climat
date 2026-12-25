// Rekuperacja. Kwoty zakupu i stawki nie wchodzą do danych oferty.
const CrmVent=(()=>{
 const sources={'Viessmann':'Cennik instalatora · 01.09.2026','Zehnder':'Wentylacja komfortowa · 15.06.2026','Thessla Green':'Cennik 2025.1 · 01.08.2025'}
 const money=n=>Number(n).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})
 const normalize=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/³/g,'3').replace(/[^\da-z]+/g,'')
 const matches=(p,d)=>p.brand===d.brand&&p.fits?.includes(d.code)
 const datePL=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'})
 const blocked=(p,today=datePL())=>p.locked||!!(p.validTo&&today>p.validTo)
 const conflict=(p,d)=>!!(p.fits?.length&&d&&!matches(p,d))
 const unit=s=>s?.items.find(i=>i.device&&i.vent)?.vent
 const compat=p=>p.compat?'Do '+p.compat:'Dobór wg projektu • potwierdź zgodność przed zamówieniem'
 const facts=(p,esc)=>p.params.map(f=>'<span>'+esc(f)+'</span>').join('')
 const warning=(p,esc)=>[p.note].filter(Boolean).map(v=>'<div class="vn-note">'+esc(v)+'</div>').join('')
 function connect(db,pages,request,allowed,keep,current){
  let products
  const pending=new Map()
  db.ventPhotos=async keys=>{
   const requested=[...new Set(keys)].filter(k=>/^img-vent-[a-zA-Z0-9_-]+$/.test(k)&&!quoteAssets[k])
   const missing=requested.filter(k=>!pending.has(k))
   for(let i=0;i<missing.length;i+=24){
    const batch=missing.slice(i,i+24)
    const task=pages('vent_images?select=key,data&key=in.('+batch.join(',')+')&order=key').then(list=>{
     if(current())list.forEach(keep)
    }).finally(()=>batch.forEach(k=>pending.delete(k)))
    batch.forEach(k=>pending.set(k,task))
   }
   await Promise.all(new Set(requested.map(k=>pending.get(k))))
  }
  db.loadVent=()=>products??=pages('vent_catalog?select=product&order=source_id').then(list=>{
   if(!list.length||!current())throw Error('catalog')
   return list.map(r=>r.product).sort((a,b)=>a.brand.localeCompare(b.brand,'pl')||a.name.localeCompare(b.name,'pl',{numeric:true}))
  }).catch(e=>{products=null;throw e})
  if(!allowed)return
  db.ventRates=()=>request('/rest/v1/vent_purchase_rates?select=brand,discount_pct&order=brand')
  db.setVentRate=async(row,discount_pct)=>{
   const rows=await request('/rest/v1/vent_purchase_rates?brand=eq.'+encodeURIComponent(row.brand)+'&discount_pct=eq.'+encodeURIComponent(row.discount_pct),'PATCH_STRICT',{discount_pct})
   if(rows.length!==1||Number(rows[0].discount_pct)!==discount_pct)throw Error('conflict')
   return rows[0]
  }
 }
 function problem(s){
  const d=unit(s),today=datePL()
  if(d&&s.items.filter(t=>t.device).length>1)return 'Każdą centralę innego typu dodaj w osobnym systemie.'
  for(const i of s.items){
   if(+i.discount||+i.extra)return 'W rekuperacji nie stosujemy rabatów sprzedażowych.'
   if(!i.vent)continue
   if(blocked(i.vent,today)||i.price!==i.vent.price||i.catalogPrice!==i.price)return 'Sprawdź cenę w katalogu i ponownie dodaj '+i.code+'.'
   if(!Number.isInteger(+i.qty)||+i.qty<1)return 'Wpisz pełną liczbę sztuk dla '+i.code+'.'
   if(!i.device&&conflict(i.vent,d))return i.code+' nie pasuje do '+d.name+'. '+compat(i.vent)+'.'
  }
  return ''
 }
 function add(s,p){
  if(blocked(p)||s.type!=='Rekuperacja')return 'Pozycja niedostępna.'
  if(!p.device&&conflict(p,unit(s)))return compat(p)
  const existing=s.items.find(t=>t.vent?.id===p.id)
  if(existing){existing.qty=Number(existing.qty)+1;return ''}
  if(p.device){
   const bad=s.items.find(t=>t.component&&t.vent&&conflict(t.vent,p))
   if(bad)return 'Najpierw usuń niezgodny osprzęt '+bad.code+'. '+compat(bad.vent)+'.'
   if(s.items.some(i=>i.device)&&!confirm('Zastąpić centralę? Zgodny osprzęt i prace pozostaną.'))return 'Pozostawiono dotychczasowe urządzenie.'
   s.items=s.items.filter(i=>!i.device)
  }
  const {id,brand,name,code,price,params,desc,fits,compat:target,note,validTo}=p
  const i={vent:{id,brand,name,code,price,params,desc,fits,compat:target,note,validTo},brand,code,catalogPrice:price,
   named:true,name:[brand,name,code].join(' · '),unit:'szt.',qty:1,price,photo:p.photo||'',url:'',discount:0,extra:0}
  if(p.device){i.device=true;s.items.unshift(i)}
  else{s.items.push({...i,component:id})}
  return ''
 }
 function item(i,esc){
  const p=i.vent
  return `<details class="vn-info"><summary>${esc(p.name)} · ${esc(p.code)}</summary><p>${esc(p.desc)}</p><div class="vn-tags">${facts(p,esc)}</div></details>
   ${i.device?'':'<small>'+esc(compat(p))+'</small>'}${warning(p,esc)}`
 }
 function print(p,esc){
  return '<p style="font-size:14px;line-height:1.48;margin:12px 0">'+esc(p.desc)+'</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px">'+p.params.map(f=>'<div style="padding:6px 9px;background:#eff6f6;border-radius:6px;line-height:1.35;font-size:13px">'+esc(f)+'</div>').join('')+'</div>'
 }
 async function rates(box,db,esc){
  box.textContent='Pobieranie stawek…'
  try{
   const rows=await db.ventRates()
   if(!rows.length){box.textContent='Brak dostępu do stawek.';return}
   box.innerHTML='<small>Tylko do obliczania kosztów. Zmiana obowiązuje w całym zespole przy kolejnych kalkulacjach.</small>'+rows.map(r=>`<form><label>${esc(r.brand)} (%) <input aria-label="Rabat zakupowy ${esc(r.brand)}" type="number" step="0.01" min="0" max="99.99" required value="${esc(r.discount_pct)}"></label><button>Zapisz</button><small role="status"></small></form>`).join('')
   box.querySelectorAll('form').forEach((form,i)=>form.onsubmit=async e=>{
    e.preventDefault()
    const field=form.elements[0],save=form.elements[1],status=form.querySelector('small')
    if(save.disabled||!form.reportValidity())return
    const next=field.valueAsNumber
    save.disabled=field.disabled=true
    status.textContent='Zapisywanie…'
    try{rows[i]=await db.setVentRate(rows[i],next);status.textContent='Zapisano '+next.toLocaleString('pl-PL')+'%'}
    catch{status.textContent='Nie zapisano. Otwórz ponownie stawki i sprawdź, czy ktoś ich nie zmienił.'}
    finally{save.disabled=field.disabled=false}
   })
  }catch{box.textContent='Nie udało się odczytać stawek. Ponów próbę.'}
 }
 const technicalDomains=new Set(['thesslagreen.com','www.viessmann.pl','www.viessmann-projektant.pl','www.zehnder.pl','zehnder.hu','www.zehnder.ee','zehnder.lt','eprel.ec.europa.eu'])
 function details(p,esc){
  const d=p.detail
  if(!p.device||d?.version!==1)return `<p>${esc(p.desc)}</p><div class="vn-tags">${facts(p,esc)}</div>`
  const refs=d.sources.map(([label,href])=>{
   try{
    const u=new URL(href)
    if(u.protocol==='https:'&&technicalDomains.has(u.hostname))return `<a target="_blank" rel="noopener noreferrer" href="${esc(u.href)}">${esc(label)} ↗</a>`
   }catch{}
   return ''
  }).join('')
  const features=d.highlights.map(([label,body])=>`<li><strong>${esc(label)}</strong><p>${esc(body)}</p></li>`).join('')
  const groups=d.specs.map(([heading,...rows])=>`<section><h3>${esc(heading)}</h3><dl>${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`).join('')
  const faq=d.faq.map(([q,a],i)=>`<details ${i===0?'open':''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')
  return `<div class="vn-profile">
   <div class="vn-profile-menu" role="group" aria-label="Informacje o urządzeniu">
    <button type="button" data-profile="overview" aria-pressed="true">Opis</button>
    <button type="button" data-profile="specs" aria-pressed="false">Dane techniczne</button>
    <button type="button" data-profile="answers" aria-pressed="false">Pytania</button>
   </div>
   <div data-content="overview"><p class="vn-lead">${esc(p.desc)}</p>
    <div class="vn-highlights">${p.params.slice(0,4).map(v=>`<span>${esc(v)}</span>`).join('')}</div>
    <h3>Co wyróżnia ten model?</h3><ul>${features}</ul>
    ${d.opts?`<aside><strong>Przy wycenie</strong><p>${esc(d.opts)}</p></aside>`:''}
   </div>
   <div data-content="specs" hidden>${groups}</div>
   <div data-content="answers" hidden>${faq}</div>
   <div class="vn-references">${refs}</div>
  </div>`
 }
 async function panel(root,db,esc,pick,system=null,parts=false){
  root.classList.add('vn')
  root.innerHTML='<p role="status">Pobieranie katalogu rekuperacji…</p>'
  let all
  const currentDay=datePL()
  try{all=(await db.loadVent()).filter(p=>!p.validTo||p.validTo>=currentDay)}catch{
   root.innerHTML='<p role="alert">Nie udało się pobrać katalogu.</p><button type="button">Ponów próbę</button>'
   root.querySelector('button').onclick=()=>panel(root,db,esc,pick,system,parts)
   return
  }
  if(!root.isConnected)return
  const get=s=>root.querySelector(s),devs=all.filter(p=>p.device),byId=new Map(all.map(p=>[p.id,p]))
  const device=unit(system)
  const options=arr=>arr.map(([k,label])=>`<option value="${esc(k)}">${esc(label)}</option>`).join('')
  const keys=new Map(all.map(p=>{
   const details=p.detail?.specs?.flat(2)||[]
   return [p.id,normalize([p.brand,p.name,p.code,p.ean,p.section,p.compat,...p.params,...details].join(' '))]
  }))
  let chosen=null,more=24
  root.innerHTML=`<div class="vn-head"><div class="vn-tabs"><button type="button" data-dev>Urządzenia · ${devs.length}</button><button type="button" data-parts>Osprzęt · ${all.length-devs.length}</button></div><small>Ceny netto · bez rabatów sprzedażowych</small></div>
   ${!system&&db.setVentRate?'<details class="vn-rates"><summary>Rabaty zakupowe</summary><div></div></details>':''}
   <div class="vn-filter"><label>Szukaj<input type="search" placeholder="Nazwa, kod, EAN, parametr…" autocomplete="off"></label>
   <label>Producent<select data-brand><option value="">Wszyscy</option>${options(Object.keys(sources).map(b=>[b,b]))}</select></label>
   <label data-section>Grupa<select><option value="">Wszystkie grupy</option>${options([...new Set(all.filter(p=>!p.device).map(p=>p.section))].sort().map(b=>[b,b]))}</select></label>
   <label data-recovery>Odzysk<select><option value="">Wszystkie typy</option><option value="humidity">Ciepło i wilgoć</option><option value="heat">Ciepło</option></select></label></div>
   <label data-fit>Osprzęt do centrali<select><option value="">Wszystkie pozycje, również do doboru wg projektu</option>${options(devs.map(p=>[p.id,p.brand+' · '+p.name+' · '+p.code]))}</select></label>
   <div class="vn-head"><small role="status" data-count></small><button type="button" data-clear>Wyczyść filtry</button></div>
   <div class="vn-grid"><div class="vn-list"></div><article class="vn-card" aria-live="polite"></article></div>`
  const brand=get('[data-brand]'),section=get('[data-section] select'),fit=get('[data-fit] select'),search=get('input[type=search]'),recovery=get('[data-recovery] select')
  const list=get('.vn-list'),card=get('.vn-card')
  const ratesEl=get('.vn-rates')
  if(ratesEl)ratesEl.ontoggle=()=>{
   const box=document.createElement('div')
   ratesEl.querySelector('div').replaceWith(box)
   if(ratesEl.open)rates(box,db,esc)

  }
  if(device)fit.value=device.id
  function picture(p,large=false){
   const src=p.photo&&quoteAssets[p.photo]
   if(!src)return '<span class="vn-empty">'+(p.photo?'Wczytywanie…':'Bez zdjęcia')+'</span>'
   const photo='<img src="'+src+'" alt="" decoding="async" referrerpolicy="no-referrer">'
   return large?'<button type="button" class="vn-enlarge" aria-label="Powiększ zdjęcie" title="Powiększ zdjęcie">'+photo+'<span aria-hidden="true">⤢</span></button>':photo
  }
  function enlarge(){
   const p=chosen,src=p?.photo&&quoteAssets[p.photo]
   if(!src)return
   const dlg=document.createElement('dialog')
   dlg.className='cx vn-zoom'
   dlg.setAttribute('aria-label','Zdjęcie produktu')
   dlg.innerHTML='<div class="vn-zoom-head"><strong>'+esc(p.brand+' · '+p.name)+'</strong><button type="button" autofocus>Zamknij</button></div><img alt="'+esc(p.name)+'" src="'+src+'"><small>'+esc(p.code)+' · Zdjęcie poglądowe serii</small>'
   dlg.onclick=e=>{if(e.target===dlg||e.target.closest('button'))dlg.close()}
   dlg.onclose=()=>dlg.remove()
   document.body.append(dlg);dlg.showModal()
  }
  card.addEventListener('click',e=>{if(e.target.closest('.vn-enlarge'))enlarge()})
  card.addEventListener('click',e=>{
   const b=e.target.closest('button[data-profile]')
   if(!b)return
   const menu=b.parentElement
   const top=menu.parentElement.getBoundingClientRect().top-card.getBoundingClientRect().top
   card.querySelectorAll('[data-profile]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   card.querySelectorAll('[data-content]').forEach(x=>x.hidden=x.dataset.content!==b.dataset.profile)
   if(!matchMedia('(max-width:760px)').matches)card.scrollTop=Math.max(0,card.scrollTop+top-16)
   else if(menu.getBoundingClientRect().top<0)menu.scrollIntoView({block:'start'})
  })
  let generation=0
  async function loadPictures(rows){
   const gen=++generation
   const keys=rows.map(p=>p.photo).filter(k=>k&&!quoteAssets[k])
   if(!keys.length)return
   try{await db.ventPhotos(keys)}catch{}
   if(gen!==generation||!root.isConnected)return
   const refresh=(node,p,large=false)=>{
    if(!node||!p?.photo)return
    if(quoteAssets[p.photo])node.outerHTML=picture(p,large)
    else node.textContent='Zdjęcie niedostępne'
   }
   for(const b of list.querySelectorAll('[data-product]'))refresh(b.querySelector('.vn-empty'),byId.get(b.dataset.product))
   refresh(card.querySelector('.vn-empty'),chosen,true)
  }
  function show(p){
   chosen=p
   list.querySelectorAll('[data-product]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.product===p?.id)))
   if(!p){card.innerHTML='<p>Brak wyników. Zmień model lub filtry wyszukiwania.</p>';return}
   const mismatch=!p.device&&conflict(p,device),locked=blocked(p)
   card.innerHTML=`<div class="vn-id">${esc(p.brand)}　/　${esc(p.code)}</div><h2>${esc(p.name)}</h2>
    <div class="vn-picture">${picture(p,true)}</div>
    ${p.photo?'<small>Zdjęcie poglądowe serii</small>':''}
    <div class="vn-price"><strong>${money(p.price)} netto</strong></div>
    ${!p.device?'<div class="vn-fit">'+esc(compat(p))+'</div>':''}
    ${warning(p,esc)}${mismatch?'<div class="vn-note">Osprzęt nie pasuje do centrali w tym systemie.</div>':''}
    <div class="vn-buttons"><button type="button" data-use class="cx-main" ${locked||mismatch?'disabled':''}>${locked?'Do weryfikacji':mismatch?'Niezgodny osprzęt':system?'Dodaj do systemu':'Utwórz ofertę'}</button>
    ${p.device&&!system?'<button type="button" data-related>Dobierz osprzęt</button>':''}</div>
    ${details(p,esc)}
    <small>${esc(sources[p.brand])} · str. ${p.pages.join(', ')}${p.ean?' · EAN '+esc(p.ean):''}</small>`
   get('[data-use]').onclick=async e=>{
    if(mismatch||blocked(p))return
    if(system&&p.photo&&!quoteAssets[p.photo]){
     const b=e.currentTarget
     b.disabled=true
     try{await db.ventPhotos([p.photo])}catch{}
     if(!b.isConnected||chosen!==p||blocked(p))return
     b.disabled=false
    }
    const err=pick(p)
    if(typeof err==='string'&&err)alert(err)
   }
   if(get('[data-related]'))get('[data-related]').onclick=()=>{
    parts=true;reset();fit.value=p.id;brand.value=p.brand;render()
    get('[data-fit]').scrollIntoView({block:'nearest'})
   }
   card.scrollTop=0
  }
  function render(extend=false){
   get('[data-dev]').setAttribute('aria-pressed',String(!parts))
   get('[data-parts]').setAttribute('aria-pressed',String(parts))
   get('[data-section]').hidden=get('[data-fit]').hidden=!parts
   get('[data-recovery]').hidden=parts
   const words=search.value.split(/\s+/).map(normalize).filter(Boolean)
   const energy=search.value.match(/energy\s*(\+{1,2})/i)?.[1]
   const d=byId.get(fit.value)
   const today=datePL()
   if(today!==currentDay)return panel(root,db,esc,pick,system,parts)
   const result=all.filter(p=>{
    if(parts===!!p.device||brand.value&&p.brand!==brand.value)return false
    if(energy&&!p.name.endsWith('Energy'+energy))return false
    if(parts&&(section.value&&p.section!==section.value||d&&!matches(p,d)))return false
    if(!parts&&recovery.value&&(p.detail?.humidity??/wilgo|entalpiczn/i.test(p.params.join(' ')))!==(recovery.value==='humidity'))return false
    return words.every(w=>keys.get(p.id).includes(w))
   })
   if(!extend){more=24;list.scrollTop=0}
   const count=result.length,visible=result.slice(0,more)
   get('[data-count]').textContent='Wyniki · '+count+(parts&&d?'　/　Dopasowanie wg cennika • wyczyść filtry, aby zobaczyć także elementy do doboru indywidualnego.':'')
   list.innerHTML=visible.map(p=>`<button type="button" data-product="${esc(p.id)}">${picture(p)}
    <span><small>${esc(p.brand)} · ${esc(p.code)}</small><b>${esc(p.name)}</b>
    <small>${esc((p.device?p.params.slice(0,2):[p.params[0],p.fits?'Dedykowany':p.compat?'Do wskazanej serii':'Dobór wg projektu']).filter(Boolean).join(' · '))}</small>
    ${blocked(p,today)?'<em>Do weryfikacji</em>':''}</span><strong>${money(p.price)}</strong></button>`).join('')+(more<count?'<button type="button" data-more>Pokaż kolejne</button>':'')
   show(visible.includes(chosen)?chosen:result[0])
   return loadPictures(visible)
  }
  function reset(){search.value=brand.value=fit.value=section.value=recovery.value=''}
  list.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-more')){more+=24;render(true);return}
   show(byId.get(b.dataset.product))
   if(matchMedia('(max-width:760px)').matches)card.scrollIntoView({block:'nearest'})
  }
  get('[data-dev]').onclick=()=>{parts=false;reset();render()}
  get('[data-parts]').onclick=()=>{parts=true;reset();if(device)fit.value=device.id;render()}
  get('[data-clear]').onclick=()=>{reset();render()}
  brand.onchange=()=>{if(brand.value&&brand.value!==byId.get(fit.value)?.brand)fit.value='';render()}
  fit.onchange=()=>{brand.value=byId.get(fit.value)?.brand||'';render()}
  search.oninput=section.onchange=recovery.onchange=()=>render()
  await render()
 }
 function picker(db,esc,s,parts,changed){
  const dlg=document.createElement('dialog')
  dlg.className='cx vn-modal'
  dlg.setAttribute('aria-label','Rekuperacja')
  dlg.innerHTML='<div class="vn-head"><h2>Rekuperacja</h2><button type="button">Zamknij</button></div><section></section>'
  dlg.querySelector('button').onclick=()=>dlg.close()
  dlg.onclose=()=>dlg.remove()
  document.body.append(dlg);dlg.showModal()
  panel(dlg.querySelector('section'),db,esc,p=>{
   const error=add(s,p)
   if(error)return error
   dlg.close();changed()
  },s,parts)
 }
 const has=q=>q?.variants?.some(v=>v.systems?.some(s=>s.items?.some(t=>t.vent)))
 const photos=q=>q?.variants?.flatMap(v=>v.systems?.flatMap(s=>s.items?.filter(i=>i.vent&&i.photo).map(i=>i.photo)||[])||[])||[]
 return {connect,panel,picker,add,problem,item,print,has,photos}
})()
