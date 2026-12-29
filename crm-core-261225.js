const Parts=(()=>{
 const groups={pompa_jedn_zew:'Jednostki zewnętrzne',pompa_jedn_wew:'Jednostki wewnętrzne',zasobnik_cwu:'Zasobniki CWU',bufor_co:'Bufory CO',sterowanie:'Sterowanie',hydraulika:'Hydraulika',osprzet_montazowy:'Osprzęt montażowy',klimakonwektor:'Klimakonwektory i osprzęt',solar:'Układy solarne',inne:'Pozostałe'}
 const rows=db=>db.components||(typeof partDemo==='undefined'?[]:partDemo)
 const options='<option value="">Wszystkie grupy</option>'+Object.entries(groups).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
 const img=p=>quoteAssets[p.imageKey]?'<img alt="" loading="lazy" src="'+quoteAssets[p.imageKey]+'">':'<small>Bez zdjęcia</small>'
 const price=p=>p.cena_kat?Quote.money(Math.round(Math.round(p.cena_kat*100)*(10000-Math.round((p.discount??0)*100))/10000))+' netto'+(p.discount?' po rabacie':''):'Cena do ustalenia'
 const search=p=>[p.marka,p.nazwa,p.kod,p.seria,groups[p.grupa]].join(' ').toLowerCase()
 function card(p,esc){
  const link=Quote.productUrl(p.link)
  return '<small>POMPY CIEPŁA　 /　 '+groups[p.grupa].toUpperCase()+'</small><h2>'+esc(p.nazwa)+'</h2><div class="sc-show">'+img(p)+'<div><b>'+esc(p.marka)+' · '+esc(p.kod)+'</b><p>'+esc(p.seria)+'</p><strong>'+price(p)+'</strong></div></div><p>'+esc(p.specs.opis||'')+'</p>'+
   (link?'<p><a href="'+esc(link)+'" target="_blank" rel="noopener">'+esc(p.linkLabel||'Materiały producenta')+' ↗</a></p>':'')+
   (p.cena_kat?'<button class="cx-main" data-use>Nowa oferta bez montażu</button>':'<p class="price-alert">Dodaj tę pozycję z poziomu kreatora i podaj cenę netto.</p>')
 }
 function add(s,p,value=p.cena_kat){
  if(!(value>0))throw Error('Podaj cenę netto')
  const line={component:p.id,group:p.grupa,named:true,name:p.nazwa,brand:p.marka,code:p.kod,catalogPrice:p.cena_kat>0?Number(p.cena_kat):null,qty:1,unit:'szt.',price:value,discount:p.discount??0,extra:0,device:false,url:Quote.productUrl(p.link),photo:p.imageKey}
  s.items.push(line)
 }
 function choose(db,s,esc,done){
  const data=rows(db),dlg=document.createElement('dialog'),selected=new Set()
  dlg.className='hp-pick'
  dlg.innerHTML='<form class="cx"><div class="cx-row"><h2>Komponenty i akcesoria</h2><button type="button" data-close>Anuluj</button></div><div class="hp-filters"><input type="search" aria-label="Szukaj komponentu" placeholder="Nazwa, kod lub seria…"><select aria-label="Grupa">'+options+'</select><select aria-label="Marka"><option value="">Wszystkie marki</option>'+[...new Set(data.map(p=>p.marka))].sort().map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></div><p>Armatura jest w cenie montażu. Zaznacz tylko dodatkowo płatne pozycje.</p><div class="hp-results"></div><label hidden data-custom>Cena netto Daikin EKECDBCO3AF (zł)<input type="number" min="0.01" step="0.01"></label><div class="cx-row"><button type="button" data-prev>Wstecz</button><small></small><button type="button" data-next>Dalej</button><button class="cx-main" type="submit"></button></div></form>'
  document.body.append(dlg)
  const get=q=>dlg.querySelector(q),[query,group,brand]=get('.hp-filters').children,list=get('.hp-results'),custom=get('[data-custom]'),input=custom.querySelector('input')
  const size=25
  let page=0
  function update(){
   const b=get('[type=submit]')
   b.disabled=!selected.size
   b.textContent='Dodaj do systemu · '+selected.size
   input.disabled=custom.hidden=![...selected].some(p=>!p.cena_kat)
   input.required=!input.disabled
  }
  const unavailable=p=>Pumps.included(s,p.marka,p.kod)?'Jednostka w zestawie':s.items.some(t=>t.component===p.id)?'Już dodano · zmień ilość w wycenie':''
  function show(){
   const words=query.value.trim().toLowerCase().split(/\s+/)
   const hits=data.filter(p=>(!group.value||group.value===p.grupa)&&(!brand.value||brand.value===p.marka)&&words.every(w=>search(p).includes(w)))
   const items=hits.slice(page*size,(page+1)*size)
   list.innerHTML=items.map(p=>'<label><input type="checkbox" '+(unavailable(p)?'disabled':selected.has(p)?'checked':'')+'>'+catalogImage(db,p,'alt="" loading="lazy"','<small>Bez zdjęcia</small>')+'<span>'+esc(p.nazwa)+'<small>'+esc(p.kod)+' · '+groups[p.grupa]+'</small></span><b>'+(unavailable(p)||price(p))+'</b></label>').join('')||'<p>Brak wyników. Zmień filtr.</p>'
   db.showPhotos?.(list)
   list.querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{el.checked?selected.add(items[i]):selected.delete(items[i]);update()})
   get('[data-prev]').disabled=!page
   get('[data-next]').disabled=(page+1)*size>=hits.length
   get('.cx-row small').textContent=hits.length+' wyników · str. '+(page+1)
   list.scrollTop=0
   update()
  }
  get('[data-next]').onclick=()=>{page++;show()}
  get('[data-prev]').onclick=()=>{page--;show()}
  get('.hp-filters').oninput=()=>{page=0;show()}
  get('[data-close]').onclick=()=>dlg.close()
  dlg.onclose=()=>dlg.remove()
  get('form').onsubmit=e=>{e.preventDefault();for(const p of selected)if(!unavailable(p))add(s,p,p.cena_kat||input.valueAsNumber);dlg.close();done()}
  show()
  dlg.showModal()
 }
 return {groups,rows,options,img,price,search,card,choose,add}
})()

const Pumps=(()=>{
 function formatDescription(p,value,esc){
  const source=String(value||'')
  const code=String(p.kod||'').replace(/ \+ /g,' / ')
  const series=(p.seria||'')+(p.specs?.ech2o?' ECH₂O':'')
  const tokens=[code,series,p.seria,series.replace(/ \(kaskada\)$/,'')].filter(Boolean).map(t=>t.replace(/[.*+?^$|{}()[\]\\]/g,'\\$&'))
  const marks=new RegExp('('+tokens.concat(['\\b\\d+(?:,\\d+)?(?:–\\d+(?:,\\d+)?)? kW\\b','\\bR(?:32|290)\\b','\\bA\\+{2,3}','−\\d+ °C']).join('|')+')','g')
  return source.split(marks).map((part,i)=>i%2?'<strong>'+esc(part)+'</strong>':esc(part)).join('')
 }
 const mount='Montaż pompy ciepła z armaturą'
 const rows=db=>db.pumps||(typeof pumpDemo==='undefined'?[]:pumpDemo)
 const kw=v=>v?String(v).replace('.',',')+' kW':''
 function equipment(p){
  const s=p.specs
  const tank=s.zasobnik_zew&&!/osobno/i.test(s.zasobnik_zew)?s.zasobnik_zew:''
  const volume=s.zbiornik_l||Number(tank.match(/(\d+)\s*l\b/i)?.[1])||0
  const mode=/do c\.w\.u\./i.test(p.nazwa)?'Tylko CWU':s.ech2o?'ECH₂O':s.zbiornik_l?'Ze zbiornikiem wbudowanym':tank?'Z zasobnikiem zewnętrznym':s.bez_zasobnika||/bez zbiornika|hydromoduł/i.test(p.nazwa)?'Bez zasobnika':'Pozostałe'
  const type=mode==='Tylko CWU'?'Tylko CWU':s.ech2o?'ECH₂O':s.zrodlo_ciepla?'Gruntowa':/monoblok/i.test(p.nazwa)?'Monoblok':/hydromoduł|naścien/i.test(p.nazwa)?'Hydromoduł':s.zbiornik_l?'All-in-One':'Pozostałe'
  return {mode,type,volume:volume?volume+' l':'',phase:s.faza?s.faza+' faz.':'',gas:(s.czynnik||'').replace('-',''),temperature:s.t_zasilania?s.t_zasilania+' °C':''}
 }
 function partType(item){
  if(item.group==='zasobnik_cwu'&&!/^(?:wiszący )?(?:zasobnik|zbiornik)\b/i.test(item.name))return 'osprzet'
  return item.group
 }
 function included(s,brand,code){
  const key=t=>String(t||'').toUpperCase().trim()
  return code&&s.items.some(t=>t.pump&&key(t.pump.marka)===key(brand)&&[t.pump.specs.out,t.pump.specs.in].some(v=>key(v)===key(code)))
 }
 function warning(s){
  const p=s.items.find(t=>t.pump)?.pump
  const extra=s.items.filter(i=>i.component)
  const tanks=extra.filter(i=>partType(i)==='zasobnik_cwu')
  const buffers=extra.filter(i=>partType(i)==='bufor_co'||(partType(i)==='zasobnik_cwu'&&/bufor CO/i.test(i.name)))
  const count=items=>items.reduce((n,i)=>n+Number(i.qty),0)
  const notices=[]
  if(count(tanks)+(p&&equipment(p).volume?1:0)>1)notices.push('więcej niż jeden zasobnik CWU')
  if(count(buffers)+(p?.specs.bufor_zew?1:0)>1)notices.push('więcej niż jeden bufor CO')
  return notices.length?'Sprawdź zakres dostawy · '+notices.join(' i ')+'.':''
 }
 function problem(s){
  const conflict=s.items.find(t=>t.pump?.specs?.typ==='Nie oferować')
  if(conflict)return conflict.pump.specs.opis
  const devices=s.items.filter(t=>t.device)
  if(devices.length>1)return 'Dodaj każdą pompę jako osobny system lub wariant.'
  const ids=new Set()
  for(const i of s.items.filter(t=>t.device||t.component)){
   if(!Number.isInteger(+i.qty)||+i.qty<1)return 'Podaj pełną liczbę sztuk urządzeń i komponentów.'
   if(i.device&&s.rate!==7&&+i.qty!==1)return 'Każdą montowaną pompę dodaj jako osobny system.'
   const pct=Math.round(+i.discount*100)+Math.round(+i.extra*100)
   if(!(i.price>0)||Math.round(Math.round(+i.price*100)*(10000-pct)/10000)<1)return 'Podaj dodatnią cenę urządzenia lub komponentu po rabatach.'
   if(!i.component)continue
   if(included(s,i.brand,i.code))return 'Jednostka '+i.code+' jest już w zestawie. Usuń powtórzoną pozycję lub przenieś ją do osobnego systemu.'
   if(ids.has(i.component))return 'Powtórzony komponent '+i.code+'. Zmień liczbę sztuk w jednej pozycji.'
   ids.add(i.component)
  }
  return ''
 }
 function name(p,short=false){
  const s=p.specs
  const tank=s.zasobnik_zew?(/osobno/i.test(s.zasobnik_zew)?'Zasobnik CWU dobierany osobno':'Zewnętrzny zasobnik CWU '+s.zasobnik_zew):
   s.zbiornik_l?(s.ech2o?'ECH₂O ':short?'CWU ':'Z wbudowanym zasobnikiem CWU ')+s.zbiornik_l+' l':
   s.bez_zasobnika||/bez zbiornika/i.test(p.nazwa)?'Bez zasobnika CWU':''
  return [(short?'':'Pompa ciepła ')+p.marka+' '+p.seria,kw(p.moc_kw),s.typ,tank,s.bufor_zew&&'Bufor CO '+s.bufor_zew.replace(/^bufor CO\s+/i,''),
   !short&&s.grzalka_kw&&'Grzałka '+kw(s.grzalka_kw),!short&&s.faza&&s.faza+' faz.'].filter(Boolean).join(' · ')
 }
 function facts(p,esc,print=false){
  const s=p.specs
  const fields=[['Jednostka zewnętrzna',s.out],['Jednostka wewnętrzna',s.in],['Czynnik',s.czynnik],['Zasilanie',s.faza&&s.faza+' faz.'],['SCOP 35°C',s.scop35],['SCOP 55°C',s.scop55],['Grzałka',kw(s.grzalka_kw)],['Temperatura zasilania',s.t_zasilania&&String(s.t_zasilania).replace(/\s*°?C$/,'')+' °C'],['COP A7/W35',s.cop_a7w35],['Klasa 35°C',s.klasa35],['Klasa 55°C',s.klasa55]]
  return '<div class="mu-facts">'+fields.filter(r=>r[1]).map(([k,v])=>'<div>'+k+'<strong>'+esc(String(v))+'</strong></div>').join('')+'</div>'+
   (s.foto_przyblizone?'<small>Zdjęcie poglądowe serii</small>':'')+
   (s.opis?'<p>'+formatDescription(p,s.opis,esc)+'</p>':'')
 }
 function img(p){return '<img loading="lazy" alt="" src="'+quoteAssets[p.imageKey]+'">'}
 function printCard(p,esc,lines=[],catalog=[],current=false){
  const s=p.specs
  const text=v=>esc(String(v??''))
  const grid=(header,rows,cls='')=>{
   const data=rows.filter(row=>row.slice(1).some(Boolean))
   if(!data.length)return ''
   return '<div class="qc-grid '+cls+'">'+[header,...data].map(row=>'<div>'+row.map(v=>'<span>'+text(v||'—')+'</span>').join('')+'</div>').join('')+'</div>'
  }
  const efficiency=grid(['Efektywność sezonowa','Zasilanie 35°C','Zasilanie 55°C'],[
   ['Klasa energetyczna',s.klasa35,s.klasa55],['Współczynnik SCOP',s.scop35,s.scop55]])
  const data=[
   ['Czynnik chłodniczy',s.czynnik?.replace(/^R-?/,'R')],
   ['Zasilanie elektryczne',s.faza===1?'1-fazowe':s.faza===3?'3-fazowe':''],
   ['Maks. temp. zasilania',s.t_zasilania&&s.t_zasilania+' °C'],
   ['Min. temp. pracy',s.t_min&&s.t_min+' °C'],
   ['Grzałka elektryczna',kw(s.grzalka_kw)],
   ['COP przy A7/W35',s.cop_a7w35],
   ['Źródło ciepła',s.zrodlo_ciepla]
  ].filter(r=>r[1])
  const params='<div class="hp-params">'+data.map(([k,v])=>'<div>'+k+'<strong>'+text(v)+'</strong></div>').join('')+'</div>'
  const tank=s.zasobnik_zew?(current&&/osobno/i.test(s.zasobnik_zew)?'Zasobnik CWU dobierany osobno':'Zewnętrzny zasobnik CWU'):s.zbiornik_l?(s.ech2o?'Zbiornik ECH₂O':'Zasobnik CWU')+' · '+s.zbiornik_l+' l':s.bez_zasobnika?'Bez wbudowanego zasobnika CWU':''
  const labels={zasobnik_cwu:'Zasobnik CWU',bufor_co:'Bufor CO',pompa_jedn_wew:'Jednostka wewnętrzna',pompa_jedn_zew:'Jednostka zewnętrzna'}
  const extra=[]
  for(const item of lines.filter(t=>t.component)){
   const group=item.group||catalog.find(v=>v.id===item.component)?.grupa||(/^(zasobnik|zbiornik) (CWU|c\.w\.u)/i.test(item.name)?'zasobnik_cwu':/^bufor/i.test(item.name)?'bufor_co':'')
   if(!labels[group]||current&&partType({...item,group})==='osprzet')continue
   const value=item.name.replace(/^(bufor (CO|wody grzewczej)|zasobnik CWU|zbiornik CWU|jednostka (wewnętrzna|zewnętrzna))\s+/i,'')
   extra.push([labels[group],(item.qty>1?item.qty+' × ':'')+value])
  }
  const units=grid(['Elementy zestawu','Model / konfiguracja'],[
   ['Jednostka zewnętrzna',s.out],['Jednostka wewnętrzna',s.in],['Zasobnik zewnętrzny',s.zasobnik_zew],['Bufor CO',s.bufor_zew?.replace(/^bufor CO\s+/i,'')],...extra],'hp-units')
  const intro=[p.moc_kw?(s.punkt_mocy?'Moc zestawu · ':'Klasa mocy · ')+kw(p.moc_kw)+(s.punkt_mocy?' ('+s.punkt_mocy+')':''):s.typ,tank,
   p.kod!==s.out&&p.kod!==[s.out,s.in].join(' + ')?p.kod:''].filter(Boolean)
  const external=extra.some(([label])=>label==='Zasobnik CWU')
  const full=(s.opis||'').trim().replace(/bez (?:zasobnika|zbiornika) CWU/gi,'bez wbudowanego zasobnika CWU')
   .replace(/\(zasobnik CWU dobierany osobno[^)]*\)/gi,x=>external?'(z zasobnikiem zewnętrznym podanym w tabeli)':x)
  const end=full.slice(0,760).lastIndexOf('. ')
  const desc=full.length<=760?full:end>110?full.slice(0,end+1):full.slice(0,755).replace(/\s+\S*$/,'')+'…'
  const heading=intro.shift()||p.kod
  if(external&&!s.zbiornik_l){
   if(current&&tank&&intro.includes(tank))intro.splice(intro.indexOf(tank),1)
   intro.unshift('Zewnętrzny zasobnik CWU')
  }
  return {heading,compact:extra.length>0,title:p.marka+' '+p.seria,hero:intro.map(v=>'<p>'+text(v)+'</p>').join('')+
    (s.foto_przyblizone?'<small>Zdjęcie poglądowe serii</small>':''),
   body:efficiency+params+units+(desc?'<h3>Opis zestawu</h3><div class="qc-desc'+(desc.length>390||extra.length>=4?' hp-narrative':'')+'">'+formatDescription(p,desc,text)+'</div>':'')}
 }
 return {mount,rows,name,facts,img,printCard,formatDescription,equipment,partType,included,problem,warning}
})()

const Multi=(()=>{
 function sameBrand(o,p){return !p.out&&p.marka===o.marka}
  const info=p=>({...p,kind:p.out?'Agregat Multi Split':({kaseta:'Jednostka kasetonowa',kanalowy:'Jednostka kanałowa',przypodlogowy:'Jednostka przypodłogowa',podstropowy:'Jednostka podstropowa',nascienny:'Jednostka ścienna',scienny:'Jednostka ścienna'})[p.typ]||'Jednostka wewnętrzna'})
 function picture(p){
  const key=catalogPhotoKey(p)
  if(key)return quoteAssets[key]
  if(!p.image_url)return ''
  try{
   const url=new URL(p.image_url)
   const hosts=['gree.pl','haier-ac.pl','www.lg.com','mitsubishi-les.pl','les.mitsubishielectric.co.uk','www.aeres.hr','www.toshiba-hvac.pl','toshiba-hvac.pl','samsung-climatesolutions.com','my.daikin.eu']
   if(url.protocol==='https:'&&hosts.includes(url.host)&&!url.username&&!url.password)return url.href
  }catch{}
  return ''
 }
 function photo(p,esc,db){
  if(db?.photoKey)return catalogImage(db,p,'alt="'+esc(p.kod)+'"')
  const src=picture(p)
  return src?'<img referrerpolicy="no-referrer" alt="'+esc(p.kod)+'" src="'+esc(src)+'">':''
 }
 function card(p,esc,staff=false,db){
  const link=Quote.productUrl(p.link)
  const unit=(v,u)=>v?String(v).replace(/(mm|dB\(A\)|kW)$/i,'').trim()+' '+u:''
  const facts=[['Chłodzenie',unit(String(p.moc_kw).replace('.',','),'kW')],['Grzanie',unit(p.heat&&String(p.heat).replace('.',','),'kW')],[p.soundPower?'Moc akustyczna':'Ciśnienie akustyczne',unit(p.soundPower||p.noise,'dB(A)')],['Szer. × wys. × gł.',unit(p.dim,'mm')],['Czynnik',p.gas],['Wykończenie',p.color||p.finish],['Panel',p.panel==='Kolor panelu do wyboru'&&p.color?'':p.panel]]
  return '<div class="mu-spec">'+photo(p,esc,db)+'<div><b>'+esc(Quote.productName(info(p)))+'</b><small>'+esc(p.kod)+'</small>'+
   (link?'<a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">Materiały producenta ↗</a>':'')+'</div></div>'+
   '<div class="mu-facts">'+facts.filter(r=>r[1]).map(([label,v])=>'<div>'+label+'<strong>'+esc(v)+'</strong></div>').join('')+'</div>'+
   (staff&&p.desc?'<p>'+esc(p.desc)+'</p>':'')+
   (staff&&p.review?'<p class="price-alert">'+esc(p.review)+'</p>':'')
 }

 function available(o,n){return !!o&&Number.isInteger(+o.ports)&&n<+o.ports}
 function show(root,db,esc,pick,prev,seed){
  const rows=db.multi||multiDemo
  const dlg=document.createElement('dialog')
  dlg.className='multi-dialog'
  root.append(dlg)
  const name=p=>Quote.productName(info(p))
  const old=prev?.items.filter(t=>t.multi)||[]
  let o=old.length?structuredClone(old[0].multi):null,units=old.slice(1).map(t=>({...t.multi})),page=0
  dlg.innerHTML='<div class="cx"><div class="cx-row"><h2>Multi Split</h2><button data-close>Zamknij</button></div><div class="ms-wrap"><section><div class="cx-row"><select aria-label="Producent"><option value="">Wszystkie marki</option>'+[...new Set(rows.map(p=>p.marka))].sort().map(b=>'<option>'+esc(b)+'</option>').join('')+'</select><input type="search" placeholder="Kod, seria lub moc…"></div><p data-info></p><div class="ms-results"></div><div class="cx-row"><button data-prev>‹ Wstecz</button><small data-page></small><button data-next>Dalej ›</button></div></section><section class="ms-choice"></section></div></div>'
  const queued=[],prior=new WeakMap()
  if(o)[o,...units].forEach((p,i)=>prior.set(p,old[i]))
  let rooms=[]
  function selection(){
   const items=[o,...units].map(p=>{
    const oldLine=prior.get(p)
    const item={multi:structuredClone(p),named:true,name:name(p)+(p.room?.trim()?' · '+p.room.trim():''),device:true,brand:p.marka,qty:1,unit:'szt.',price:p.cena_kat,discount:p.discount??db.splits.find(t=>t.marka===p.marka)?.discount??0,extra:0,url:p.link||'',photo:p.pic||''}
    if(oldLine)for(const k of ['price','discount','extra','url'])item[k]=oldLine[k]
    return item
   })
   return {multiSet:items,multiBrand:o.marka}
  }
  function reset(){
   rooms=units.map(p=>p.room||'')
   o=null;units=[];page=0;brand.value='';search.value=''
  }
  function finish(){
   dlg.close();dlg.remove()
   pick(queued[0],queued.slice(1))
  }
  if(seed?.out)o={...seed}
  const el=k=>dlg.querySelector(k),search=el('input'),brand=el('select')
  let indoorSeed=seed?.out===false?seed:null
  if(indoorSeed)brand.value=indoorSeed.marka
  const series=document.createElement('select')
  series.setAttribute('aria-label','Seria producenta')
  search.before(series)
  let seriesKey
  series.onchange=()=>{page=0;render()}
  function render(){
   const sum=units.reduce((s,p)=>s+Math.round(p.moc_kw*10),0)/10
   const full=o&&!available(o,units.length)
   const ready=o&&units.length&&available(o,units.length-1)
   brand.disabled=!!o||!!indoorSeed
   if(o)brand.value=o.marka
   const words=search.value.toLowerCase().replaceAll(',','.').split(/\s+/)
   const key=brand.value+String(!!o)
   if(key!==seriesKey){
    seriesKey=key;page=0
    const names=[...new Set(rows.filter(p=>p.out===!o&&(!brand.value||p.marka===brand.value)).map(p=>p.seria).filter(Boolean))].sort()
    series.replaceChildren(new Option('Wszystkie serie',''),...names.map(n=>new Option(n,n)))
   }
   const result=rows.filter(p=>(!series.value||p.seria===series.value)&&p.out===!o&&(!brand.value||p.marka===brand.value)&&(!o||sameBrand(o,p))&&words.every(w=>(name(p)+' '+p.kod+' '+(p.specs?.order_code||'')+' '+(p.desc||'')).toLowerCase().replaceAll(',','.').includes(w))).sort((a,b)=>a.marka.localeCompare(b.marka)||a.moc_kw-b.moc_kw)
   el('[data-info]').textContent=(o?'2 · Jednostki wewnętrzne':'1 · Wybierz agregat')+' ('+result.length+')'
   el('.ms-results').innerHTML=result.slice(page*12,page*12+12).map(p=>'<div class="mu-result"><button data-unit="'+p.id+'" '+(full?'disabled':'')+'>'+photo(p,esc,db)+'<b>'+esc(name(p))+'</b><small>'+esc([p.specs?.order_code!==p.kod?p.specs?.order_code:'',p.kod].filter(Boolean).join(' · '))+(acWarning(p)?'<span class="ac-warning">'+esc(acWarning(p))+'</span>':'')+(p.out?' · do '+p.ports+' jednostek':'')+'　·　'+Quote.money(Math.round(p.cena_kat*100))+' netto kat.</small></button><button data-show="'+p.id+'">Karta</button></div>').join('')||'<p>Brak kolejnych urządzeń spełniających filtry.</p>'
   db.showPhotos?.(el('.ms-results'))
   el('[data-page]').textContent=(page+1)+' / '+Math.max(1,Math.ceil(result.length/12))
   el('[data-prev]').disabled=!page;el('[data-next]').disabled=(page+1)*12>=result.length
   el('.ms-choice').innerHTML=!o?'<h3>Dobór zestawu</h3><p>Najpierw wybierz agregat. Następnie dodaj po jednej jednostce na pomieszczenie.</p><p>Po wyborze agregatu zobaczysz wszystkie jednostki wewnętrzne tej marki.</p>':
   '<b>'+esc(name(o))+'</b><p>'+esc(o.kod)+'</p><button data-reset>Zmień agregat</button><h3>'+'Jednostki · '+units.length+'　/　'+sum.toLocaleString('pl')+' kW</h3>'+
   '<p aria-live="polite">Wykorzystane przyłącza · '+units.length+' z '+esc(o.ports)+(full?' · usuń jednostkę, aby dodać inną':'')+'</p>'+
   '<details><summary>Kolor agregatu</summary><label>Kolor agregatu<input data-finish="out" maxlength="48" value="'+esc(o.color||'')+'"></label></details>'+
   units.map((p,i)=>'<div class="ms-room"><button style="float:right" data-remove="'+i+'">Usuń</button>'+esc(name(p))+'<small>'+esc(p.kod)+'</small><details><summary>Kolor urządzenia</summary><input data-finish="'+i+'" maxlength="48" placeholder="Kolor urządzenia lub panelu" value="'+esc(p.color||'')+'"></details><input aria-label="Pomieszczenie '+(i+1)+'" placeholder="Pomieszczenie (opcjonalnie)" maxlength="60" data-room="'+i+'" value="'+esc(p.room||'')+'"></div>').join('')+
   '<p>Urządzenia netto katalogowo · <b>'+Quote.money([o,...units].reduce((n,p)=>n+Math.round(p.cena_kat*100),0))+'</b></p>'+
   '<p><button class="cx-main" data-apply '+(!ready?'disabled':'')+'>'+(queued.length?'Zastosuj warianty ('+(queued.length+1)+')':prev?'Zastosuj zestaw':'Do nowej oferty')+'</button></p>'+
   (prev?'<button data-queue '+(!ready?'disabled':'')+'>Odłóż zestaw i dobierz kolejny</button>':'')
   if(queued.length)el('.ms-choice').insertAdjacentHTML('beforeend','<section class="ms-queue"><h3>Gotowe do porównania · '+queued.length+'</h3>'+queued.map((v,i)=>'<p>'+esc(v.multiSet.map(t=>t.multi.kod).join(' + '))+' <button data-drop="'+i+'">Usuń zestaw</button></p>').join('')+'<button data-finish-batch>Użyj tylko gotowych ('+queued.length+')</button></section>')
  }
  dlg.oncancel=e=>{if(queued.length){e.preventDefault();CrmDialog.ask('Odrzucić odłożone zestawy?').then(ok=>{if(ok)dlg.close()})}}
  dlg.oninput=e=>{
   e.stopPropagation()
   if(e.target.dataset.finish!=null){
    const idx=e.target.dataset.finish
    const p=idx==='out'?o:units[idx]
    p.color=e.target.value.trim()
   }
   if(e.target.dataset.room!=null)units[e.target.dataset.room].room=e.target.value
   if(e.target===search){page=0;render()}
  }
  dlg.onchange=e=>{e.stopPropagation();if(e.target===brand){page=0;render()}}
  dlg.onclick=async e=>{
   e.stopPropagation()
   const b=e.target.closest('button');if(!b)return
   const d=b.dataset
   if(d.show){
    const p=rows.find(x=>x.id===d.show)
    const detail=document.createElement('dialog')
    detail.className='mu-detail'
    detail.innerHTML='<div class="cx"><button style="float:right" data-exit-card>Zamknij</button><h3>'+(p.out?'Agregat':'Jednostka wewnętrzna')+'</h3>'+card(p,esc,true,db)+'<p class="cx-row"><b>'+Quote.money(Math.round(p.cena_kat*100))+' netto kat.</b><button class="cx-main" data-use-card '+(o&&!available(o,units.length)?'disabled':'')+'>'+(p.out?'Wybierz agregat':'Dodaj jednostkę')+'</button></p></div>'
    dlg.append(detail)
    db.showPhotos?.(detail)
    detail.onclose=()=>detail.remove()
    detail.querySelector('[data-exit-card]').onclick=()=>detail.close()
    detail.querySelector('[data-use-card]').onclick=()=>{detail.close();el('[data-unit="'+p.id+'"]').click()}
    detail.showModal();return
   }
   if('close'in d){
    if(!queued.length||await CrmDialog.ask('Odrzucić odłożone zestawy?'))dlg.close()
    return
   }
   if('drop'in d){queued.splice(Number(d.drop),1);render();return}
   if('finishBatch'in d&&queued.length){
    if(!o||await CrmDialog.ask('Pominąć bieżący zestaw i użyć tylko odłożonych?'))finish()
    return
   }
   if('apply'in d||'queue'in d){
    if(!o||!units.length||!available(o,units.length-1)||!units.every(p=>sameBrand(o,p)))return
    queued.push(selection())
    if('apply'in d)return finish()
    reset();render();return
   }
   if('prev'in d)page--
   else if('next'in d)page++
   else{
    page=0
    if(d.unit){const p=rows.find(x=>x.id===d.unit);if(p.out){o={...p};if(indoorSeed&&sameBrand(o,indoorSeed)&&available(o,0))units.push({...indoorSeed});indoorSeed=null}else if(available(o,units.length))units.push({...p,room:rooms[units.length]||''});search.value=''}
    if('reset'in d){if(units.length&&!await CrmDialog.ask('Zmiana agregatu wyczyści listę wybranych jednostek. Kontynuować?'))return;reset()}
    if('remove'in d)units.splice(+d.remove,1)
   }
   render()
  }
  dlg.onclose=()=>dlg.remove()
  render();dlg.showModal()
 }
 return {available,info,picture,show,sameBrand,card,photo}
})()
if(typeof module!=='undefined')module.exports=Multi

const splitImageHosts=['haier-ac.pl','my.daikin.eu','mitsubishi-les.pl','www.toshiba-hvac.pl','samsung-climatesolutions.com','les.mitsubishielectric.co.uk','www.aeres.hr','www.daikin.pl','www.klimatop.pl','klimatlux.pl']
// Fotografie przypisane do tego samego produktu, również po zmianie wersji katalogu.
const productPhotoKeys = new Map()
function catalogPhotoKey(p,preferred=''){
 const keys=photoKeys(p,preferred)
 return keys.find(k=>typeof k==='string' && k && Object.hasOwn(quoteAssets,k) && quoteAssets[k]) || ''
}
function linePhotoKey(item){
 return catalogPhotoKey(item.card||item.pump||item.multi||{id:item.component},item.photo)
}
function keepCatalogImage(row){
 const k=row?.key,v=row?.data
 if(typeof k!=='string'||!/^(?:ac|img|hp|part)-[a-zA-Z0-9._()\-]{1,190}$/.test(k)||typeof v!=='string')return false
 const prefix=v.match(/^data:image\/(?:jpeg|png|webp);base64,/i)
 if(!prefix||v.length<=prefix[0].length)return false
 const bytes=v.slice(prefix[0].length).replace(/[\r\n]/g,'')
 if(!bytes||/[^a-zA-Z0-9+\/=]/.test(bytes)||/=[^=]|===/.test(bytes))return false
 quoteAssets[k]=prefix[0]+bytes
 return true
}
// Pobieraj tylko używane zdjęcia. Klucze są wspólne dla kilku wariantów urządzenia.
function storedPhotoKey(k){
 return typeof k==='string'&&/^(?:ac|img|hp|part)-[a-zA-Z0-9._()\-]{1,190}$/.test(k)&&!k.startsWith('img-vent-')
}
function photoKeys(p,preferred){
 return [preferred,p?.imageKey,p?.pic,p?.photo_key,...(productPhotoKeys.get(p?.id)||[])]
}
function prepareCatalogPhotos(db,read,current){
 const pending=new Map(),absent=new Set(),observers=new WeakMap()
 const valid=k=>storedPhotoKey(k)&&!absent.has(k)
 db.photoKey=(p,preferred)=>photoKeys(p,preferred).find(k=>valid(k)||(k&&Object.hasOwn(quoteAssets,k)&&quoteAssets[k]))
 async function fetchBatch(keys){
  // Cudzysłowy są potrzebne m.in. dla oznaczeń zawierających nawiasy.
  const path='/rest/v1/split_images?select=key,data&key=in.('+keys.map(k=>encodeURIComponent('"'+k+'"')).join(',')+')'
  if(!current())throw Error('obsolete')
  let rows
  try{rows=await read(path)}catch(e){
   if(!current())throw e
   rows=await read(path)
  }
  if(!current())throw Error('obsolete')
  rows.forEach(keepCatalogImage)
  for(const k of keys)if(!quoteAssets[k])absent.add(k)
 }
 function load(keys){
  const wanted=[...new Set(keys)].filter(k=>valid(k)&&!quoteAssets[k])
  const missing=wanted.filter(k=>!pending.has(k))
  for(let i=0;i<missing.length;i+=12){
   const batch=missing.slice(i,i+12)
   const task=fetchBatch(batch).finally(()=>batch.forEach(k=>pending.delete(k)))
   batch.forEach(k=>pending.set(k,task))
  }
  return Promise.all(new Set(wanted.map(k=>pending.get(k))))
 }
 db.productPhotos=products=>load(products.flatMap(p=>photoKeys(p)))
 db.ensurePhotos=(quote,seed)=>{
  const items=[...(seed?.multiSet||[])]
  for(const v of quote?.variants||[])for(const s of v.systems||[])items.push(...(s.items||[]))
  const keys=items.flatMap(t=>photoKeys(t.card||t.multi||t.pump||{id:t.component},t.photo))
  return load(keys.concat((seed?.catalogSet||[seed]).flatMap(p=>photoKeys(p))))
 }
 function display(img){
  if(!current()||!img.isConnected)return
  const src=quoteAssets[img.dataset.catalogPhoto]||img.dataset.fallback
  const zoom=img.closest('.vn-enlarge')
  if(src){
   img.src=src
   img.style.visibility=''
   if(zoom)zoom.disabled=false
  }else{
   const empty=document.createElement('span')
   empty.className='cb-empty';empty.textContent='Zdjęcie niedostępne'
   const holder=zoom||img
   holder.replaceWith(empty)
  }
 }
 function paint(images){
  const visible=images.filter(img=>img.isConnected)
  if(!visible.length||!current())return
  const keys=visible.map(img=>img.dataset.catalogPhoto)
  const done=()=>visible.forEach(display)
  load(keys).then(done,done)
 }
 db.showPhotos=container=>{
  observers.get(container)?.disconnect()
  const waiting=[]
  for(const img of container.querySelectorAll('img[data-catalog-photo]')){
   if(quoteAssets[img.dataset.catalogPhoto])display(img)
   else{
    const zoom=img.closest('.vn-enlarge')
    img.style.visibility='hidden'
    if(zoom)zoom.disabled=true
    waiting.push(img)
   }
  }
  if(!waiting.length)return
  if(container.matches('.sc-list')&&typeof IntersectionObserver!=='undefined'){
   const observer=new IntersectionObserver(entries=>{
    const near=entries.filter(e=>e.isIntersecting).map(e=>e.target)
    near.forEach(img=>observer.unobserve(img))
    paint(near)
   },{root:container,rootMargin:'160px'})
   observers.set(container,observer)
   waiting.forEach(img=>observer.observe(img))
  }else{
   // Szybkie wpisywanie zapytania nie uruchamia transferu dla porzuconych wyników.
   setTimeout(()=>paint(waiting),50)
  }
 }
}
function catalogImage(db,p,attrs,empty='',preferred=''){
 const key=db?.photoKey?.(p,preferred)
 const src=quoteAssets[catalogPhotoKey(p,preferred)]||Catalog.src(p)
 const url=()=>src.replaceAll('&','&amp;').replaceAll('"','&quot;')
 const base='<img decoding="async" referrerpolicy="no-referrer" '+attrs
 if(storedPhotoKey(key)){
  const fallback=src&&!quoteAssets[key]&&src.startsWith('https://')?' data-fallback="'+url()+'"':''
  return base+' data-catalog-photo="'+key+'"'+fallback+'>'
 }
 return src?base+' src="'+url()+'">':empty
}
function loadSplits(rows,images,rates,team=false){
 const discounts=new Map(rates.map(x=>[x.marka,Math.round(Number(x.sell_discount)*10000)/100]))
 images.forEach(keepCatalogImage)
 return rows.map(raw=>{
  const p={...raw,specs:{...raw.specs}}
  p.model=p.model||p.nazwa||p.kod
  p.specs.catalog_number ||= p.kod
  p.specs.refrigerant ||= p.specs.czynnik
  p.specs.typ_jednostki ||= p.typ
  p.moc_kw=String(p.moc_kw)
  p.link=Quote.productUrl(p.link)
  p.photo_key ||= 'empty-'+p.id
  p.localKey=p.id||p.photo_key
  const get=k=>team?null:localStorage.getItem('4c-split-'+k)
  const values=JSON.parse(get(p.localKey)||get(p.photo_key)||'{}')
  Object.assign(p,values)
  if(p.image_url && !quoteAssets[p.photo_key]){
   try{
    const url=new URL(p.image_url)
    const hosts=splitImageHosts
    if(url.protocol==='https:'&&hosts.includes(url.host)&&!url.username&&!url.password)quoteAssets[p.photo_key]=url.href
   }catch{}
  }
  p.img=quoteAssets[catalogPhotoKey(p)]||''
  for(const k of ['heat','color','warranty','service'])p[k]??=''
  if(values.color===undefined&&!p.color)p.color=p.model.match(/srebrny|czarny|biały/i)?.[0]||''
  p.discount=Number(get('brand-'+p.marka)??discounts.get(p.marka.toUpperCase())??0)
  return p
 }).sort((a,b)=>a.marka.localeCompare(b.marka,'pl')||a.seria.localeCompare(b.seria,'pl')||a.moc_kw-b.moc_kw||a.kod.localeCompare(b.kod))
}
function splitConflict(p){
 return p.cena_netto!=null&&Math.round(p.cena_netto*100)!==Math.round(p.cena_kat*(100-p.discount))
}

function colorReview(p){
 return p&&/sprawdź|potwierdź/.test(p.color_source)&&p.specs?.confirmed_color!==p.color?p.color_source:''
}
function airText(p,value,esc,highlight=false){
 const src=String(value||'')
 if(!highlight&&!src.includes('\n'))return esc(src)
 const literal=[p.specs?.kit_code,p.kod].filter(Boolean).map(t=>String(t).replace(/[.*+?^$|{}()[\]\\]/g,'\\$&'))
 const re=new RegExp('('+literal.concat(['\\b\\d+(?:,\\d+)? kW\\b','\\bR(?:32|290)\\b','\\bA\\+{1,3}','\\bWi-Fi\\b']).join('|')+')','g')
 return src.split(re).map((part,i)=>i%2?'<strong>'+esc(part)+'</strong>':esc(part)).join('')
}
function acWarning(p){
 if(p?.marka!=='Gree')return ''
 if(p.seria==='Fairy'&&/^GWH\d{2}AV[CDE]/.test(p.kod))return 'Sprawdź kod przed wyceną. Kod z serii Airy przy modelu Fairy.'
 if(p.seria==='Pular'&&p.color==='biały'&&/^PU\d\dS$/.test(p.specs?.order_code))return 'Wariant Shiny. Potwierdź wykończenie przed zamówieniem.'
 if(p.seria==='Fairy')return 'Seria z cennika letniego. Potwierdź dostępność przed zamówieniem.'
 if(p.seria==='Clivia'&&p.kod==='GWH09AUCXB-K6DNA1A/I'&&+p.moc_kw>3)return 'Sprawdź kod przed wyceną. Oznaczenie 09 nie odpowiada mocy.'
 return ''
}
function splitSpec(p,esc){
 const s=p.specs||{}
 const unit=(x,u)=>x?(String(x).includes(u)?x:x+' '+u):''
 const grid=([header,...rows])=>{
  const data=rows.filter(row=>row[1]||row[2])
  if(!data.length)return ''
  const cols=[0,1,2].filter(i=>data.some(row=>row[i]))
  return '<div class="qc-grid'+(cols.length===2?' sp-pair':'')+'">'+[header,...data].map(row=>'<div>'+cols.map(i=>'<span>'+esc(row[i]||'—')+'</span>').join('')+'</div>').join('')+'</div>'
 }
 const power=String(p.moc_kw||'').replace('.',',')
 return {title:Quote.productName(p),warranty:esc(p.warranty),service:esc(p.service),
  html:grid([['Parametry zestawu','Chłodzenie','Grzanie'],['Moc nominalna',unit(power,'kW'),unit(String(p.heat||'').replace('.',','),'kW')],['Klasa energetyczna',s.class_cool,s.class_heat],['Efektywność sezonowa',s.seer?'SEER '+s.seer:'',s.scop?'SCOP '+s.scop:'']])+
   grid([['Jednostka','Szer. × wys. × gł.','Głośność'],['Wewnętrzna',unit(s.dim_in,'mm'),unit(s.noise_in,'dB(A)')],['Zewnętrzna',unit(s.dim_out,'mm'),unit(s.noise_out,'dB(A)')]])}
}

// Pozycję identyfikuje kategoria i trwały UUID. Kody producenta mogą oznaczać wiele wersji.
const Catalog=(()=>{
 const types={split:'Split',out:'Multi · agregaty',in:'Multi · wewnętrzne',hp:'Pompy ciepła',parts:'Komponenty pomp'}
 const families={ac:'Split i Multi Split',hp:'Pompy ciepła',parts:'Komponenty'}
 const workGroups={ac:'Klimatyzacja',hp:'Pompy ciepła',vent:'Rekuperacja'}
 const workGroup=type=>type==='Pompa ciepła'?'hp':type==='Rekuperacja'?'vent':type==='Inne'?'all':'ac'
 const workFits=(family,group)=>!family||group==='all'||family==='shared'||family===group||family==='acHp'&&group!=='vent'
 const reviews={ac:[['split','Split'],['m2','Multi Split 2+1'],['m3','Multi Split 3+1'],['m4','Multi Split 4+1'],['m5','Multi Split 5+1'],['duct','Klimatyzacja kanałowa']],hp:[['pump','Pompa ciepła']],vent:[['vent','Rekuperacja']]}
 const family=t=>['hp','parts'].includes(t)?t:'ac'
 const kind=p=>p.component?'parts':p.hp?'hp':typeof p.out==='boolean'?p.out?'out':'in':'split'
 const id=p=>kind(p)+'|'+p.id
 const code=p=>p.specs?.catalog_number&&kind(p)==='split'?p.specs.catalog_number:p.kod
 const name=p=>p.component?p.nazwa:p.hp?Pumps.name(p,true)+(p.specs?.dwustrefowy?' · 2 strefy':''):Quote.productName(typeof p.out==='boolean'?Multi.info(p):p)
 const src=p=>typeof p.out==='boolean'?Multi.picture(p):quoteAssets[catalogPhotoKey(p)]||p.img||''
 const money=n=>n>0?Quote.money(Math.round(n*100)):'Do ustalenia'
 const cents=p=>Math.round(Math.round(Number(p.cena_kat)*100)*(10000-Math.round(p.discount*100))/10000)
 const sale=p=>p.cena_kat?Quote.money(cents(p)):'Do ustalenia'
 const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date())
 const norm=v=>String(v??'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/,/g,'.').trim()
 const words=v=>norm(v).split(/\s+/).filter(Boolean)
 const compact=v=>norm(v).replace(/[\s-]/g,'')
 const num=v=>String(v??'').replace('.',',')
 const ruleKey=(t,b)=>'price|'+family(t)+'|'+b.trim().toUpperCase()
 const desc=p=>p.component||p.hp?p.specs.opis:typeof p.out==='boolean'?p.desc:p.opis
 function terms(p,db){
  if(p.hp)return [p.warranty||pumpWarranty(p.marka),p.service||'Jeden przegląd w roku']
  if(typeof p.out==='boolean'){
   const t=multiTerms({items:[{multi:p}]},db.splits)
   return [p.warranty||t.multiWarranty,p.service||t.multiService]
  }
  return [p.warranty,p.service]
 }
 function stats(p){
  const s=p.specs||{},power=p.moc_kw?num(p.moc_kw)+' kW':''
  if(p.hp){
   const f=Pumps.equipment(p)
   return [['Moc',power],['Typ',f.type],['Zasobnik',f.volume||f.mode],['Zasilanie',f.phase],['Czynnik',s.czynnik],['Temperatura zasilania',f.temperature],['SCOP 35°C',s.scop35],['SCOP 55°C',s.scop55],['COP A7/W35',s.cop_a7w35],['Klasa 35°C',s.klasa35],['Klasa 55°C',s.klasa55],['Grzałka',s.grzalka_kw&&s.grzalka_kw+' kW'],['Jednostka zewnętrzna',s.out],['Jednostka wewnętrzna',s.in]]
  }
  if(p.component)return [['Grupa',Parts.groups[p.grupa]||p.grupa],['Seria',p.seria],['Moc',power],['Zastosowanie',s.dotyczy]]
  const unit=(v,u)=>v?num(v)+(String(v).includes(u)?'':' '+u):''
  const common=[['Moc chłodnicza',power],['Moc grzewcza',unit(p.heat,'kW')],['Kolor',p.color],['Czynnik',p.gas||s.refrigerant]]
  common.push(['Kraj pochodzenia marki',AirMail.origin(p)])
  if(typeof p.out==='boolean')return common.concat(p.out?[['Klasa katalogowa chłodzenia',s.class_cool],['Klasa katalogowa grzania',s.class_heat]]:[]).concat([['Przyłącza',p.out?p.ports:''],['Wymiary',unit(p.dim,'mm')],[p.soundPower?'Moc akustyczna':'Ciśnienie akustyczne',unit(p.soundPower||p.noise,'dB(A)')]])
  return common.concat([['Klasa chłodzenia',s.class_cool],['Klasa grzania',s.class_heat],['SEER',s.seer],['SCOP',s.scop],['Zakres mocy',s.power_range],['Wymiary wew.',unit(s.dim_in,'mm')],['Wymiary zew.',unit(s.dim_out,'mm')],['Hałas wew.',unit(s.noise_in,'dB(A)')],['Hałas zew.',unit(s.noise_out,'dB(A)')],['Moc akustyczna wew.',unit(s.sound_in,'dB(A)')],['Moc akustyczna zew.',unit(s.sound_out,'dB(A)')]])
 }
 function build(p,key,b){
  const [type,uid]=key.split('|'),s={...p?.specs,...b.specs}
  const out={...p,...b,id:uid,specs:s}
  if(!out.kod)out.kod=''
  if(type==='parts'){out.component=true;out.kategoria||='inne'}
  if(type==='hp'){out.hp=true;out.kind='Pompa ciepła'}
  if(type==='out'||type==='in'){
   out.out=type==='out'
   if(b.imageKey)out.pic=b.imageKey
   if(!out.out)out.ports=0
  }
  if(type==='split'){
   out.moc_kw=String(out.moc_kw||'')
   s.catalog_number=b.kod||s.catalog_number||out.kod
   out.kod=b.kod||p?.kod||s.catalog_number
   out.model=Quote.productName(out)
   out.img=quoteAssets[catalogPhotoKey(out)]||p?.img||''
   if(b.cena_kat)out.cena_netto=null
  }
  return out
 }
 let standard
 function init(db,states=[]){
  db.catalogBase=new Map([...(db.splits||[]),...(db.multi||[]),...(db.pumps||[]),...(db.components||[])].map(p=>[id(p),p]))
  db.catalogStates=new Map(states.map(r=>[r.key,r]))
  standard??={rates:structuredClone(Quote.rates),extras:structuredClone(Quote.extras)}
  db.defaults=standard
  db.catalogRules=new Map()
  for(const p of db.splits)db.catalogRules.set(ruleKey('split',p.marka),p.discount||0)
  for(const [b,r] of db.rates||[])db.catalogRules.set(ruleKey('split',b),Math.round(+r*10000)/100)
  refresh(db)
 }
 function refresh(db,day=date()){
  const states=db.catalogStates
  db.catalogDay=day
  const all=new Map(db.catalogBase)
  if(db.photoKey){
   for(const [key,p] of all){
    const keys=[states.get(key)?.body?.imageKey,p.imageKey,p.pic,p.photo_key].filter(Boolean)
    productPhotoKeys.set(p.id,[...new Set(keys)])
   }
  }
  const services=[]
  const amount=(key,d)=>states.get(key)?.body?.price??d
  db.defaults.rates.slice(0,6).forEach(([name,base,limit],i)=>{
   const key='work|m'+i,price=amount(key,base)
   services.push({key,name:'Montaż '+name,price,unit:'kpl.',limit,family:'ac'})
   Quote.rates[i][1]=price
  })
  const hp=amount('work|hp',6000)
  services.push({key:'work|hp',name:'Montaż pompy ciepła',price:hp,unit:'kpl.',family:'hp'})
  const vent=amount('work|vent',null)
  services.push({key:'work|vent',name:'Montaż rekuperacji',price:vent,unit:'kpl.',family:'vent'})
  Quote.setVentInstall(vent)
  Quote.setPumpInstall(hp)
  const extras=db.defaults.extras.map(([name,base,unit],i)=>{
   const key='work|e'+i,body=states.get(key)?.body
   const price=body?body.price:base
   const family=[0,9,10].includes(i)?'acHp':[1,2,8,12].includes(i)?'ac':'shared'
   services.push({key,name,unit,price,extra:true,family})
   if(i<3)Quote.rates[i][3]=price
   return [name,price,unit,family]
  })
  for(const [key,r] of states){
   const body=r.body
   if(key.startsWith('price|'))continue
   if(key.startsWith('work|')){
    if(key.startsWith('work|u')){
     const family=body.family||'shared'
     services.push({...body,key,extra:true,custom:true,family})
     if(!body.archived)extras.push([body.name,body.price,body.unit,family])
    }
    continue
   }
   all.set(key,build(all.get(key),key,body))
  }
  Quote.extras.splice(0,Quote.extras.length,...extras)
  const records=[],codes=new Map()
  for(const [key,base] of all){
   const t=kind(base),p={...base},r=states.get(key),rule=ruleKey(t,p.marka),setup=states.get(rule)?.body
   const promo=!!(setup?.start&&day>=setup.start&&day<=setup.end&&setup.promo!=null)
   p.discount=promo?setup.promo:setup?.discount??db.catalogRules.get(rule)??0
   const idx=t+'|'+norm(p.marka)+'|'+compact(code(p))+(p.specs?.order_code?'|'+compact(p.specs.order_code):'')
   const text=norm([types[t],name(p),code(p),p.specs?.catalog_number,p.marka,p.seria,p.color,p.moc_kw,p.specs?.out,p.specs?.in,p.specs?.zbiornik_l,p.specs?.czynnik,p.gas,p.typ,p.component?Parts.groups[p.grupa]:'',p.nazwa,p.specs?.kit_code,p.specs?.order_code,p.component?'':desc(p),...(['split','in'].includes(t)?[...CrmProduct.airFunctions(p,t),...(Array.isArray(p.specs?.features)?p.specs.features:[])]:[])].filter(Boolean).join(' '))
   const row={key,t,p,promo,rule,idx,text,flat:compact(text),verified:p.checked||String(p.updated_at||'').slice(0,10),issues:[]}
   records.push(row)
   if(!p.archived)codes.set(idx,(codes.get(idx)||0)+1)
  }
  for(const r of records){
   const {t,p,issues,verified}=r
   const photo=db.photoKey?.(p)
   const source=storedPhotoKey(photo)?photo:src(p)
   if(!source)issues.push('Brak zdjęcia')
   else if(/^https:/i.test(source))issues.push('Zdjęcie zewnętrzne')
   if(!Quote.productUrl(p.link))issues.push('Brak linku')
   if(!desc(p))issues.push('Brak opisu')
   if(acWarning(p))issues.push(acWarning(p))
   if(!(+p.cena_kat>0))issues.push('Brak ceny')
   else if(!verified)issues.push('Brak daty ceny')
   else if(Date.parse(day)-Date.parse(verified)>180*864e5)issues.push('Cena starsza niż 180 dni')
   if(t==='split'&&(!p.specs.seer||!p.specs.scop))issues.push('Brak SEER lub SCOP')
   if(t==='out'&&!(p.ports>0))issues.push('Brak liczby przyłączy')
   if(codes.get(r.idx)>1)issues.push('Wspólny kod')
   if(t==='split'&&colorReview(p))issues.push('Sprawdź kolor')
  }
  db.catalogRows=records;db.serviceRows=services
  for(const [field,types] of [['splits',['split']],['multi',['out','in']],['components',['parts']],['pumps',['hp']]]){
   db[field]=records.filter(r=>!r.p.archived&&types.includes(r.t)).map(r=>r.p)
  }
 }
 function filter(rows,f,fav=new Set(),recent=[]){
  const tokens=words(f.q)
  const result=rows.filter(({key,p,t,issues,text,flat,promo})=>
   (f.status==='archive'?p.archived:!p.archived)&&(!f.t||f.t==='all'||f.t===t)&&(!f.brand||f.brand===p.marka)&&
   (!f.series||f.series===p.seria)&&(!f.power||+f.power===+p.moc_kw)&&(!f.color||f.color===p.color)&&
   (!f.group||f.group===p.grupa)&&(!f.tank||f.tank===Pumps.equipment(p).volume)&&(!f.phase||+f.phase===+p.specs?.faza)&&
   (!f.ports||+f.ports===+p.ports)&&(!f.issue||issues.includes(f.issue))&&
   (f.status!=='fav'||fav.has(key))&&(f.status!=='recent'||recent.includes(key))&&(f.status!=='promo'||promo)&&
   tokens.every(w=>text.includes(w)||compact(w)&&flat.includes(compact(w))))
  if(f.status==='recent')result.sort((a,b)=>recent.indexOf(a.key)-recent.indexOf(b.key))
  if(f.sort==='name')result.sort((a,b)=>name(a.p).localeCompare(name(b.p),'pl'))
  if(['asc','desc'].includes(f.sort))result.sort((a,b)=>!a.p.cena_kat-(!b.p.cena_kat)||(cents(a.p)-cents(b.p))*(f.sort==='asc'?1:-1))
  return result
 }
 function change(db,key,body,photo){
  const old=db.catalogStates.get(key)
  return {key,expected:old?.revision||null,body,...(photo?{photo}:{})}
 }
 function merge(a,b){
  const out={...a,...b}
  if(b.specs)out.specs={...a?.specs,...b.specs}
  return out
 }
 async function commit(db,batch){
  if(!batch.length||db.catalogBusy)throw Error('busy')
  if(!db.writeCatalog&&!db.demo)throw Error('access')
  db.catalogBusy=true
  try{
   for(const c of batch)if((db.catalogStates.get(c.key)?.revision||null)!==c.expected)throw Error('stale')
   const saved=db.demo?batch.map(c=>({key:c.key,revision:crypto.randomUUID(),changed_at:new Date().toISOString()})):await db.writeCatalog(batch)
   if(!Array.isArray(saved)||saved.length!==batch.length)throw Error('stale')
   const revs=new Map(saved.map(r=>[r.key,r]))
   if(!batch.every(c=>revs.get(c.key)?.revision))throw Error('stale')
   for(const c of batch){
    const old=db.catalogStates.get(c.key)
    if(c.photo)quoteAssets[c.body.imageKey]=c.photo
    db.catalogStates.set(c.key,{...revs.get(c.key),body:merge(old?.body,c.body)})
   }
   refresh(db)
  }finally{db.catalogBusy=false}
 }
 function parseMoney(t){
  const raw=String(t??'').trim().replace(/\s*(pln|zł)$/i,'')
  if(!/^(?:\d+|\d{1,3}(?:[ \u00a0]\d{3})+)(?:[,.]\d{1,2})?$/.test(raw))return null
  const n=Number(raw.replace(/\s/g,'').replace(',','.'))
  return n>0&&n<=9999999?n:null
 }
 function csv(rows){
  const safe=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,s=>"'"+s).replaceAll('"','""').replace(/[\r\n]/g,' ')+'"'
  return '\uFEFFid;typ;marka;kod;cena_netto;wariant\r\n'+rows.filter(r=>!r.p.archived).map(({p,t})=>[p.id,t,p.marka,code(p),String(p.cena_kat??'').replace('.',','),name(p)].map(safe).join(';')).join('\r\n')
 }
 function fields(text,sep){
  const r=[]
  let part='',q=false
  for(let i=0;i<text.length;i++){
   const c=text[i]
   if(c==='"'){
    if(q&&text[i+1]==='"'){part+='"';i++}else q=!q
   }else if(!q&&c===sep){r.push(part.trim());part=''}else part+=c
  }
  if(q)throw Error('csv')
  r.push(part.trim())
  return r
 }
 function plan(db,text){
  const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim())
  if(lines.length<2||lines.length>5001)throw Error('csv')
  const sep=[';','\t',','].find(c=>lines[0].includes(c))
  const header=fields(lines.shift(),sep).map(k=>norm(k).replace(/\s+/g,'_'))
  if(!sep||!['marka','kod','cena_netto'].every(k=>header.includes(k))||new Set(header).size!==header.length)throw Error('csv')
  const byCode=new Map()
  for(const r of db.catalogRows){
   const key=norm(r.p.marka)+'|'+norm(code(r.p))
   if(!byCode.has(key))byCode.set(key,[])
   byCode.get(key).push(r)
  }
  const seen=new Map()
  const items=lines.map((line,i)=>{
   const values=fields(line,sep),get=k=>values[header.indexOf(k)]||''
   const id=get('id'),t=get('typ'),brand=get('marka'),kod=get('kod'),price=parseMoney(get('cena_netto'))
   const pool=(byCode.get(norm(brand)+'|'+norm(kod))||[]).filter(r=>(!t||t===r.t)&&(!id||r.p.id===id))
   const rec=pool.length===1?pool[0]:null
   const blank=!get('cena_netto')&&rec&&!rec.p.cena_kat
   const error=values.length!==header.length?'Liczba kolumn':!price&&!blank?'Nieprawidłowa cena':!pool.length?'Nie znaleziono':!rec?'Niejednoznaczny kod · podaj id':rec.p.archived?'Produkt w archiwum':''
   const row={n:i+2,brand,kod,price,error,rec}
   if(rec){
    if(seen.has(rec.key))seen.get(rec.key).error=row.error='Powtórzony produkt w pliku'
    seen.set(rec.key,row)
   }
   return row
  })
  const errors=items.filter(x=>x.error),changed=items.filter(x=>!x.error&&x.price!=null&&Number(x.rec.p.cena_kat)!==x.price)
  return {items,errors,changed,batch:errors.length?[]:changed.map(x=>change(db,x.rec.key,{cena_kat:x.price,checked:date()}))}
 }
 return {types,families,workGroups,workGroup,workFits,reviews,kind,family,id,code,name,src,desc,money,cents,sale,date,norm,num,ruleKey,terms,stats,init,refresh,filter,change,commit,plan,csv,parseMoney,build}
})()

// Pliki PDF dostępne dopiero po zalogowaniu. Bez adresów Dysku i bez trwałej kopii w przeglądarce.
const CrmMaterials=(()=>{
 const areas={ac:'Klimatyzacja',multi:'Multi Split',hp:'Pompy ciepła',vent:'Rekuperacja',all:'Wspólne'}
 const names={card:'Karta katalogowa',brochure:'Broszura'}
 const clean=v=>String(v||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const size=b=>(b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.ceil(b/1024)+' KB')
 const label=d=>d.brand+' '+d.title
 function connect(read,current){
  let pending
  async function index(){
   if(!current())throw Error('session')
   if(!pending)pending=read('/rest/v1/crm_product_documents?select=id,brand,title,kind,area,pages,bytes,fingerprint,parts&published=eq.true&order=brand,title').then(rows=>{
    if(!Array.isArray(rows)||!current())throw Error('session')
    return rows.filter(d=>Object.hasOwn(areas,d.area)&&Object.hasOwn(names,d.kind)&&Number.isSafeInteger(d.id)&&d.parts>0&&d.parts<=150&&d.bytes>0&&d.bytes<=60000000&&/^[a-f0-9]{64}$/.test(d.fingerprint))
   }).catch(e=>{pending=null;throw e})
   return pending
  }
  async function download(d,alive,progress=()=>{}){
   const parts=[],valid=()=>current()&&alive()
   let total=0
   for(let i=0;i<d.parts;i++){
    if(!valid())throw Error('closed')
    const data=await read('/rest/v1/rpc/crm_product_pdf_part','POST',{p_doc:d.id,p_seq:i})
    if(!valid()||typeof data!=='string'||!data||data.length>1900000)throw Error('missing')
    const str=atob(data),buf=new Uint8Array(str.length)
    for(let n=0;n<str.length;n++)buf[n]=str.charCodeAt(n)
    total+=buf.length
    if(total>d.bytes)throw Error('length')
    parts.push(buf)
    progress(Math.round(100*total/d.bytes))
   }
   const stem=clean(d.brand+' '+d.title).replace(/ /g,'-').slice(0,125)
   const f=new File(parts,['Katalog',stem,d.id].join('-')+'.pdf',{type:'application/pdf'})
   if(f.size!==d.bytes||await f.slice(0,5).text()!=='%PDF-')throw Error('PDF')
   const hash=await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
   if(!valid()||[...new Uint8Array(hash)].map(t=>t.toString(16).padStart(2,'0')).join('')!==d.fingerprint)throw Error('integrity')
   return f
  }
  return {index,download}
 }
 // Powiązanie dotyczy serii. Rozróżniamy typ układu, wersje i zastosowanie jednostki.
 function matches(p,t){
  const b=clean(p?.marka),s=clean(p?.seria),k=clean(p?.specs?.catalog_number||p?.kod).replace(/ /g,'')
  if(!p||p.archived||p.specs?.typ==='Nie oferować'||!b)return []
  if(t==='hp'){
   if(b==='daikin'&&s==='altherma 4 h')return [36]
   if(b==='panasonic'&&s==='aquarea high performance l')return [19]
   if(b==='panasonic'&&/^aquarea (high performance|t cap) k( super cicha)?$/.test(s))return [20]
   if(b==='mitsubishi'&&s.includes('ecodan')&&/puzwz/.test(k))return [15]
   return []
  }
  if(t==='out'||t==='in'){
   if(b==='daikin'&&s!=='multi')return t==='in'&&s==='sensira'?[6,7]:[7]
   if(b==='toshiba')return [37]
   return []
  }
  if(t!=='split'||!s)return []
  if(b==='daikin'){
   if(/^(nepura comfora|comfora nepura)$/.test(s)||s==='comfora'&&k.startsWith('ftxtp'))return [4]
   if(/^(nepura perfera|perfera nepura)$/.test(s)||s==='perfera'&&k.startsWith('ftxtm'))return [5]
   if(s==='perfera przypodlogowa'||s==='perfera'&&k.startsWith('fvxm'))return [11]
   if(/^stylish( |$)/.test(s))return [13]
  }
  if(b==='gree'&&/^clivia( |$)/.test(s))return [22]
  if(b==='mitsubishi'&&s==='standard'&&!k.startsWith('mszay'))return []
  if(b==='toshiba'&&/^daiseikai( drewniany)?$/.test(s)&&k.includes('s4kv'))return [39]
  const id={
   'haier pearl neo plus':1,'haier flexis plus':2,'daikin comfora':8,'daikin emura':9,'daikin perfera':10,'daikin sensira ftxf':12,'daikin ururu sarara':14,
   'mitsubishi diamond':16,'mitsubishi premium':17,'mitsubishi standard':18,'mitsubishi standard ay':18,
   'gree pular':21,'gree pular pro':21,'gree airy':23,'gree cosmo':24,'gree g time':25,
   'panasonic tz':26,'panasonic etherea':27,'panasonic etherea grafit':27,
   'lg artcool ai mirror soft air':31,'lg artcool gallery lcd':32,'lg artcool gallery photo':32,'lg dualcool wz':33,
   'lg dualcool ai premium soft air':34,'lg dualcool ai deluxe soft air':34,'lg standard 2':35,
   'toshiba haori':38,'toshiba daiseikai 10':39,'toshiba shorai edge':40,'toshiba seiya plus':41,'toshiba seiya classic':42,'toshiba shorai curve':43
  }[b+' '+s]
  return id?[id]:[]
 }
 function relevant(q){
  const ids=new Set()
  for(const v of q.variants)for(const sys of v.systems){
   for(const t of sys.items){
    const p=t.card||t.multi||t.pump
    for(const id of matches(p,t.card?'split':t.multi?t.multi.out?'out':'in':'hp'))ids.add(id)
    if(sys.type==='Rekuperacja'&&/\bzehnder\b.*\bcomfoair standard vv r\b/.test(clean([t.brand,t.name,t.code].join(' '))))ids.add(29)
   }
  }
  return d=>Object.hasOwn(names,d.kind)&&ids.has(d.id)
 }
 function panel(target,source,esc,{offer,product,attach,has,busy,allowed}={}){
  if(!source||!target)return
  const onCard=!!product,inMail=!!offer,onPage=!inMail&&!onCard
  const alive=()=>target.isConnected
  const escText=s=>esc(String(s))
  let rows=[],group='all',query='',inFlight=false,showOther=false
  const suitable=inMail?relevant(offer):onCard?d=>matches(product.p,product.t).includes(d.id):()=>true
  target.classList.add('mat-browser')
  const header=onPage?'<h2>Karty katalogowe i broszury</h2><p>Otwórz dokument serii i sprawdź oznaczenie modelu. Pliki możesz dodać do szkicu wiadomości z ofertą.</p>':''
  target.innerHTML=header+(onCard?'':(inMail?'<p>Dokumenty proponowane dla całej oferty. Sprawdź model w PDF i wybierz, co dołączyć.</p><button type="button" class="mat-toggle">Pokaż wszystkie materiały</button>':'')+
   '<div class="mat-controls" '+(inMail?'hidden':'')+'><label>Szukaj<input type="search" placeholder="Marka lub seria…"></label><label>Rodzaj<select><option value="all">Wszystkie materiały</option><option value="card">Karty katalogowe</option><option value="brochure">Broszury</option></select></label></div>')+
   '<div class="mat-info" role="status">Pobieram listę materiałów…</div><div class="mat-items"></div>'
  const el=k=>target.querySelector(k),status=el('.mat-info'),items=el('.mat-items')
  const queryInput=el('input')
  if(onPage){
   const filters=target.closest('main')?.crmTrail?.saved?.extra
   if(filters){query=queryInput.value=filters.query||'';group=el('select').value=filters.group||'all'}
   target.filterState=()=>({query,group})
  }
  function refresh(){
   const list=rows.filter(d=>(showOther||suitable(d))&&(group==='all'||d.kind===group)&&clean(query).split(' ').every(s=>clean([d.brand,d.title,areas[d.area],names[d.kind]].join(' ')).includes(s)))
   if(onCard&&!list.length){target.hidden=true;return}
   target.hidden=false
   status.textContent=onCard?'Dokumenty serii':!list.length?'Brak pasujących materiałów.':inMail&&!showOther?'Dopasowane materiały · '+list.length:'Liczba dokumentów · '+list.length
   items.innerHTML=list.map(d=>{
    const attached=has?.(d)
    const name=escText(label(d))
    return '<div class="mat-item"><div><small>'+escText(names[d.kind])+' · '+escText(areas[d.area])+'</small><b>'+name+'</b><small>PDF　·　'+d.pages+' str.　·　'+size(d.bytes)+'</small></div><div class="mat-actions">'+
     '<button type="button" data-mat="'+d.id+'" data-purpose="open" aria-label="Podgląd PDF · '+name+'">Podgląd</button>'+
     (inMail?'<button type="button" data-mat="'+d.id+'" data-purpose="attach" '+(attached||busy?.()||inFlight?'disabled':'')+' aria-label="'+(attached?'Dodano':'Dołącz')+' · '+name+'">'+(attached?'Dodano ✓':'Dołącz')+'</button>':
     '<button type="button" data-mat="'+d.id+'" data-purpose="save" aria-label="Pobierz · '+name+'">Pobierz</button>')+'</div></div>'
   }).join('')
  }
  if(queryInput){
   queryInput.oninput=()=>{query=queryInput.value;refresh()}
   el('select').onchange=e=>{group=e.target.value;refresh()}
  }
  if(inMail)el('.mat-toggle').onclick=e=>{
   showOther=!showOther
   el('.mat-controls').hidden=!showOther
   queryInput.value=query='';el('select').value=group='all'
   e.currentTarget.textContent=showOther?'Wróć do dopasowanych':'Pokaż wszystkie materiały'
   refresh()
  }
  async function init(){
   status.textContent='Pobieram listę materiałów…'
   try{rows=await source.index();if(alive())refresh()}
   catch{if(alive()){status.textContent='Nie udało się pobrać materiałów. ';const retry=document.createElement('button');retry.type='button';retry.textContent='Spróbuj ponownie';retry.onclick=init;status.append(retry)}}
  }
  items.onclick=async e=>{
   const b=e.target.closest('button[data-mat]')
   if(!b||inFlight||b.disabled)return
   const d=rows.find(t=>t.id===Number(b.dataset.mat)),action=b.dataset.purpose
   if(!d)return
   if(action==='attach'&&(!attach||busy()||has(d)||!allowed(d)))return
   let preview
   if(action==='open'){
    preview=window.open('about:blank','_blank')
    if(!preview){status.textContent='Zezwól na otwieranie podglądu w nowej karcie.';return}
    preview.opener=null
    preview.document.title='4Climat · PDF'
    preview.document.body.textContent='Pobieram dokument…'
   }
   inFlight=true
   target.setAttribute('aria-busy','true')
   status.textContent='Pobieram dokument…'
   let result=''
   try{
    const f=await source.download(d,()=>alive()&&(!preview||!preview.closed),n=>{status.textContent='Pobieram dokument · '+n+'%'})
    if(!alive()){preview?.close();return}
    if(action==='attach'){
     if(!has(d)&&allowed(d))attach(d,f)
    }else{
     const url=URL.createObjectURL(f)
     setTimeout(()=>URL.revokeObjectURL(url),120000)
     if(preview)preview.location.replace(url)
     else{const a=document.createElement('a');a.href=url;a.download=f.name;a.click()}
    }
   }catch{preview?.close();result='Nie udało się pobrać kompletnego PDF. Spróbuj ponownie.'}
   finally{inFlight=false;target.removeAttribute('aria-busy');if(alive()){refresh();if(result)status.textContent=result}}
  }
  let loaded=false
  init().then(()=>{loaded=true})
  return ()=>{if(loaded&&rows.length&&alive()&&!inFlight)refresh()}
 }
 return {panel,connect,matches,relevant,names,size}
})()

function splitCatalogue(root,db,esc,pick,productKey){
 const C=Catalog
 if(!db.catalogStates){
  if(db.demo){db.multi||=multiDemo;db.pumps||=pumpDemo;db.components||=partDemo}
  C.init(db)
 }
 if(db.catalogDay!==C.date())C.refresh(db)
 const manage=!!(db.writeCatalog||db.demo),scope='4c.catalog.'+(db.calendarOwner||'demo')+'.'
 const read=k=>{try{const a=JSON.parse(localStorage.getItem(scope+k));return Array.isArray(a)?a:[]}catch{return []}}
 const save=(k,v)=>{try{localStorage.setItem(scope+k,JSON.stringify([...v]))}catch{}}
 const sortLabels=new Intl.Collator('pl',{numeric:true})
 const fav=new Set(read('fav')),compare=new Set(),recent=read('recent')
 let f={t:'all'},selected=null,shown=24,results=[],tab='list',workFilter='ac',segment='list'
 const segmentFor=t=>t==='hp'||t==='parts'?'hp':'list'
 const segmentRows=()=>db.catalogRows.filter(r=>segmentFor(r.t)===segment)
 const categoryTabs={list:{all:'Wszystkie',split:C.types.split,in:C.types.in,out:C.types.out},hp:{hp:'Urządzenia',parts:'Osprzęt'}}
 const segments=[['list','Klimatyzacja','M3 5h18v9H3z M6 11h12 M7 17v2 M12 17v4 M17 17v2'],['hp','Pompy ciepła','M2 5h20v14H2z M16 5v14 M19 9v1 M13 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],...(db.loadVent?[['vent','Rekuperacja','M3 8h17l-4-4 M20 8l-4 4 M21 16H4l4 4 M4 16l4-4']]:[])]
 const el=s=>root.querySelector(s)
 const btn=(k,label,cls='')=>'<button type="button" class="'+cls+'" data-ca="'+k+'">'+esc(label)+'</button>'
 const opts=(arr,v)=>arr.map(([k,label])=>'<option value="'+esc(k)+'" '+(String(v)===String(k)?'selected':'')+'>'+esc(label)+'</option>').join('')
 const photo=(p,large=false)=>catalogImage(db,p,'class="cb-photo" alt="'+(large?esc(C.name(p)):'')+'" loading="lazy"','<span class="cb-empty">Brak zdjęcia</span>')
 const url=(href,text)=>Quote.productUrl(href)?'<a href="'+esc(Quote.productUrl(href))+'" target="_blank" rel="noopener noreferrer">'+text+' ↗</a>':''
 const member=k=>db.catalogRows.find(r=>r.key===k)
 const format=s=>s?new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('pl-PL'):'brak daty'
 const price=p=>CrmProduct.prices(C.money(p.cena_kat),C.num(p.discount)+'%',C.sale(p),esc)
 root.innerHTML='<div class="cx cb"><div class="cb-heading"><div><h1>Katalog produktów</h1><p data-total></p></div><div class="cb-actions"><button data-multi type="button">Dobierz Multi Split</button>'+(manage?btn('new','+ Dodaj produkt','cx-main'):'')+'</div></div>'+
  '<div class="cb-segments" role="group" aria-label="Rodzaj instalacji">'+segments.map(([k,label,path])=>'<button type="button" data-tab="'+k+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg>'+label+'</button>').join('')+'</div>'+
  '<div class="cb-nav">'+[...(db.materials?[['library','Karty i broszury']]:[]),['work','Cenniki usług'],['rules','Ceny i promocje'],['compare','Porównanie'],['quality','Do sprawdzenia'],...(manage?[['import','Import cen']]:[])].map(([k,v])=>'<button type="button" data-tab="'+k+'">'+v+'</button>').join('')+'</div>'+
  '<p data-status role="status" hidden></p><div data-panel></div><dialog></dialog></div>'
 const app=el('.cb'),panel=el('[data-panel]'),status=el('[data-status]')
 app.addEventListener('error',e=>{
  if(e.target.matches?.('img.cb-photo')){
   const fallback=document.createElement('span');fallback.className='cb-empty';fallback.textContent='Zdjęcie niedostępne'
   const holder=e.target.closest('.vn-enlarge')||e.target
   holder.replaceWith(fallback)
  }
 },true)
 const message=(s,bad=false)=>{status.textContent=s;status.hidden=!s;status.classList.toggle('cb-error',bad)}
 const remember=p=>{
  const k=C.id(p),i=recent.indexOf(k)
  if(i>=0)recent.splice(i,1)
  recent.unshift(k);recent.splice(30);save('recent',recent)
 }
 function use(r){
  if(!r||r.p.archived||!r.p.cena_kat)return
  if(db.catalogDay!==C.date()){C.refresh(db);switchTo(segmentFor(r.t));message('Zmieniła się data. Sprawdź aktualne ceny przed wyceną.');return}
  remember(r.p)
  if(r.t==='out'||r.t==='in')return Multi.show(root,db,esc,pick,null,r.p)
  pick(r.p)
 }
 el('[data-multi]').onclick=()=>Multi.show(root,db,esc,pick)
 function nav(){
  el('[data-total]').textContent=tab==='work'?'Montaż i prace dodatkowe · przeglądy okresowe':!Object.hasOwn(categoryTabs,tab)?'Klimatyzacja i pompy ciepła':segmentRows().filter(r=>!r.p.archived).length+' aktywnych produktów · ceny netto w PLN'+(db.demo?' · wersja demonstracyjna, zmiany do odświeżenia':'')
  el('[data-tab=compare]').textContent='Porównanie ('+compare.size+')'
  root.querySelectorAll('[data-tab]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.tab===tab)))
 }
 function switchTo(t,nextFilters=null){
  if(Object.hasOwn(categoryTabs,t)&&(t!==segment||nextFilters)){
   segment=t
   f=nextFilters||{t:t==='hp'?'hp':'all'}
   shown=24;selected=null
  }
  tab=t;nav();message('')
  if(root.contains(panel))root.crmTrail?.paint()
  el('.cb-actions').hidden=!Object.hasOwn(categoryTabs,t)
  el('[data-multi]').hidden=t!=='list'
  if(t==='vent'&&db.loadVent){
   el('[data-total]').textContent='Rekuperacja · centrale i osprzęt'
   panel.innerHTML='<section></section>'
   return CrmVent.panel(panel.firstChild,db,esc,p=>pick({ventProduct:p}))
  }
  if(t==='library'&&db.materials){panel.innerHTML='<section data-library></section>';el('[data-total]').textContent='Materiały dla klientów · PDF';return CrmMaterials.panel(el('[data-library]'),db.materials,esc)}
  if(t==='work')return services()
  if(t==='rules')return rules()
  if(t==='compare')return comparison()
  if(t==='quality')return quality()
  if(t==='import'&&manage)return imports()
  panel.innerHTML='<div class="cb-cats">'+Object.entries(categoryTabs[segment]).map(([key,v])=>'<button type="button" data-type="'+key+'">'+v+' <span>'+segmentRows().filter(r=>!r.p.archived&&(key==='all'||r.t===key)).length+'</span></button>').join('')+'</div>'+
   '<div class="sc-layout"><section class="cb-browse"><label class="cb-search">Szukaj w katalogu<input type="search" value="'+esc(f.q)+'" placeholder="Marka, seria, kod lub moc…" autocomplete="off"></label>'+
   '<div class="cb-filters"></div><div class="cb-row"><small data-count aria-live="polite"></small><button type="button" data-reset-filters>Wyczyść filtry</button></div><div class="sc-list"></div></section><section class="sc-card"></section></div>'
  el('.cb-search input').oninput=e=>{
   f.q=e.target.value;shown=24
   if(f.t==='hp'&&C.norm(f.q))selected=null
   renderList()
  }
  el('[data-reset-filters]').onclick=()=>{switchTo(segment,{t:f.t})}
  el('.cb-filters').onchange=e=>{
   const k=e.target.dataset.f
   if(!k)return
   f[k]=e.target.value
   if(k==='brand')for(const v of ['series','power','group','color','ports','tank','phase'])delete f[v]
   if(k==='status'&&f.status==='archive')delete f.issue
   shown=24;filters();renderList()
  }
  filters();renderList()
 }
 function filters(){
  root.querySelectorAll('[data-type]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.type===f.t)))
  const base=segmentRows().filter(r=>(f.t==='all'||f.t===r.t)&&(f.status==='archive'?r.p.archived:!r.p.archived))
  const select=(k,label,entries)=>{
   if(!entries.some(([v])=>String(v)===String(f[k])))delete f[k]
   return '<select aria-label="'+label+'" data-f="'+k+'">'+opts([['',label],...entries],f[k]||'')+'</select>'
  }
  const values=(k,label,map,format=v=>v)=>select(k,label,[...new Set(base.filter(r=>k==='brand'||!f.brand||r.p.marka===f.brand).map(r=>map(r.p)).filter(Boolean).map(String))].sort(sortLabels.compare).map(v=>[v,format(v)]))
  el('.cb-filters').innerHTML=values('brand','Wszystkie marki',p=>p.marka)+values('series','Wszystkie serie',p=>p.seria)+
   (f.t!=='parts'?values('power','Każda moc',p=>p.moc_kw&&Number(p.moc_kw),v=>C.num(v)+' kW'):values('group','Wszystkie grupy',p=>p.grupa,v=>Parts.groups[v]||v))+
   (f.t==='hp'?values('tank','Zasobnik CWU',p=>Pumps.equipment(p).volume)+values('phase','Zasilanie',p=>p.specs.faza,v=>v+' faz.'):f.t==='out'?values('ports','Przyłącza',p=>p.ports):f.t!=='parts'?values('color','Wszystkie kolory',p=>p.color):'')+
   select('status','Aktywne',[['fav','★ Ulubione'],['recent','Ostatnio otwierane'],['promo','Promocje'],['archive','Archiwum']])+
   select('sort','Kolejność katalogu',[['asc','Cena rosnąco'],['desc','Cena malejąco'],['name','Nazwa A–Z']])+
   (f.issue?'<div class="cb-tags"><span>'+esc(f.issue)+'</span></div>':'')
 }
 function renderList(append=false){
  const list=el('.sc-list')
  const scoped=segmentRows().filter(r=>f.t==='all'||r.t===f.t)
  results=C.filter(scoped,f,fav,recent)
  if(f.t==='hp'&&C.norm(f.q)){
   const query=C.norm(f.q).replace(/[\s-]/g,'')
   const exact=results.findIndex(r=>C.norm(C.code(r.p)).replace(/[\s-]/g,'')===query)
   if(exact>0)results.unshift(...results.splice(exact,1))
  }
  if(!results.some(r=>r.key===selected))selected=results[0]?.key
  const toShow=results.slice(0,shown),old=append?list.scrollTop:0
  el('[data-count]').textContent='Wyniki · '+results.length+' / '+scoped.filter(r=>!!r.p.archived===(f.status==='archive')).length
  list.innerHTML=toShow.map(({p,key,t,promo},i)=>'<button type="button" data-view="'+i+'" aria-pressed="'+(key===selected)+'" class="'+(key===selected?'chosen':'')+'"><span class="cb-thumb">'+photo(p)+'</span><span><small>'+esc(C.types[t])+(promo?' · Promocja':'')+(fav.has(key)?' · ★':'')+(compare.has(key)?' · Wybrano':'')+'</small><b>'+esc(C.name(p))+'</b><small>'+esc([p.specs?.order_code,p.out&&p.specs?.catalog_number,C.code(p)].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))+'</small><strong>'+C.sale(p)+'</strong></span></button>').join('')+
   (results.length>shown?'<button data-more type="button">Pokaż kolejne '+Math.min(24,results.length-shown)+'</button>':'')
  list.scrollTop=old
  card()
  db.showPhotos?.(list)
 }
 function card(){
  const target=el('.sc-card'),r=member(selected)
  if(!r){target.classList.remove('cp-card','vn-card','cp-pump');target.innerHTML='<h2>Brak produktów</h2><p>Zmień zapytanie lub wyczyść filtry.</p>';return}
  const {p,t,promo,key,issues}=r,term=C.terms(p,db)
  const links=[url(p.link,'Strona produktu'),url(p.doc,'Dokumentacja')].filter(Boolean).join('')
  const tech=C.stats(p).filter(([,v])=>v!=null&&v!=='')
  const info=t==='hp'?CrmProduct.pump(p,esc):CrmProduct.productInfo(p,t,tech,esc)
  const shot=photo(p,true),caption=p.specs?.foto_przyblizone?'Zdjęcie poglądowe':''
  const media=db.photoKey?.(p)||C.src(p)?CrmProduct.image(shot,caption):shot
  const code=[p.specs?.order_code,p.specs?.kit_code,p.out&&p.specs?.catalog_number,C.code(p)].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ')
  const docs=db.materials&&CrmMaterials.matches(p,t).length?'<div data-product-docs></div>':''
  const description=C.types[t]+(p.archived?' · Archiwum':promo?' · Cena promocyjna':'')
  const actions=(!p.archived&&p.cena_kat?'<button type="button" data-use class="cx-main">'+(t==='out'?'Dobierz jednostki':t==='in'?'Dobierz agregat':'Utwórz ofertę')+'</button>':'')+
    (!p.archived?btn('compare',compare.has(key)?'Usuń z porównania':'Porównaj'):'')+(compare.size?btn('showcompare','Porównanie · '+compare.size):'')
  const notice=info.notice?'<div class="'+(t==='parts'?'vn-fit':'vn-note')+'">'+esc(info.notice)+'</div>':''
  const footer=docs+
    '<div class="cb-support"><b>Gwarancja</b><span>'+esc(term[0]||'Według dokumentacji producenta')+'</span><b>Serwis</b><span>'+esc(term[1]||'Według dokumentacji producenta')+'</span></div>'+
    '<small>'+(p.checked?'Cena sprawdzona · ':'Aktualizacja źródła · ')+format(r.verified)+'</small>'+(issues.length?'<div class="cb-tags">'+issues.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+
    (p.review||colorReview(p)?'<p class="cb-note">'+esc(p.review||colorReview(p))+'</p>':'')+
    (manage?'<div class="cb-actions cb-admin">'+(p.archived?'':'<button type="button" data-edit>Edytuj produkt</button>')+btn('copy','Duplikuj')+btn('archive',p.archived?'Przywróć':'Archiwizuj')+btn('history','Historia zmian')+'</div>':'')
  target.classList.add('cp-card','vn-card')
  target.classList.toggle('cp-pump',t==='hp')
  target.innerHTML=CrmProduct.sheet({
   category:description,brand:p.marka,title:C.name(p),code,tool:btn('fav',fav.has(key)?'★ W ulubionych':'☆ Ulubione'),
   photo:media,intro:info.lead,formatIntro:t==='hp'&&C.desc(p)?value=>Pumps.formatDescription(p,value,esc):esc,
   links,notice,price:price(p),actions,body:info.html,footer
  },esc)
  db.showPhotos?.(target)
  if(el('[data-product-docs]'))CrmMaterials.panel(el('[data-product-docs]'),db.materials,esc,{product:r})
  if(el('[data-use]'))el('[data-use]').onclick=()=>use(r)
  if(el('[data-edit]'))el('[data-edit]').onclick=()=>editProduct(r,false)
 }
 function comparison(){
  const list=[...compare].map(member).filter(Boolean)
  const props=list.map(({p})=>new Map(C.stats(p)))
  const canQuote=list.length>=2&&['split','hp'].includes(list[0].t)&&list.every(r=>r.t===list[0].t&&r.p.cena_kat)
  const fields=[...new Set(props.flatMap(m=>[...m.keys()]))].filter(k=>props.some(m=>m.get(k)))
  const line=(label,fn)=>'<tr><th scope="row">'+esc(label)+'</th>'+list.map((r,i)=>'<td>'+fn(r,i)+'</td>').join('')+'</tr>'
  panel.innerHTML='<div class="cb-section"><div class="cb-row"><h2>Porównanie produktów</h2>'+btn('back','Wróć do listy')+'</div>'+(canQuote?'<p>'+btn('variants','Utwórz ofertę · '+list.length+' warianty','cx-main')+'</p>':'')+
   (!list.length?'<p>Otwórz kartę produktu i wybierz „+ Porównaj”. Możesz zestawić do czterech urządzeń.</p>':
    '<div class="cb-scroll"><table><thead><tr><th>Produkt</th>'+list.map(({p},i)=>'<th>'+photo(p)+esc(C.name(p))+'<br>'+btn('del'+i,'Usuń')+'</th>').join('')+'</tr></thead><tbody>'+
    line('Kod',r=>esc(C.code(r.p)))+line('Katalog netto',r=>C.money(r.p.cena_kat))+line('Rabat',r=>C.num(r.p.discount)+'%')+line('Sprzedaż netto',r=>'<b>'+C.sale(r.p)+'</b>')+
    fields.map(k=>line(k,(_,i)=>esc(props[i].get(k)||'—'))).join('')+
    ['Gwarancja','Serwis'].map((k,i)=>line(k,r=>esc(C.terms(r.p,db)[i]||'—'))).join('')+line('Oferta',(r,i)=>r.p.cena_kat?btn('offer'+i,'Wybierz'):'—')+'</tbody></table></div>')+'</div>'
  db.showPhotos?.(panel)
 }
 function quality(){
  const summary=(key,title)=>{
   const totals=new Map()
   for(const r of db.catalogRows){
    if(r.p.archived||(key==='all'?segmentFor(r.t)!=='list':r.t!==key))continue
    for(const issue of r.issues)totals.set(issue,(totals.get(issue)||0)+1)
   }
   if(!totals.size)return ''
   return '<h3>'+title+'</h3><div class="cb-metrics">'+[...totals].map(([label,n])=>'<button data-scope="'+key+'" data-issue="'+esc(label)+'"><strong>'+n+'</strong>'+esc(label)+'</button>').join('')+'</div>'
  }
  panel.innerHTML='<div class="cb-section"><h2>Do sprawdzenia</h2><p>Wybierz pozycję, aby zobaczyć produkty. Wspólny kod może oznaczać inny kolor lub pojemność. Cena starsza niż 180 dni wymaga weryfikacji. Zdjęcia zewnętrzne zależą od dostępności strony producenta.</p>'+summary('all','Klimatyzacja')+summary('hp','Pompy ciepła · urządzenia')+summary('parts','Pompy ciepła · osprzęt')+'</div>'
 }
 function modal(title,content,submit,apply){
  const dlg=document.createElement('dialog')
  dlg.className='cb-modal'
  dlg.innerHTML='<form><div class="cb-row"><h2>'+esc(title)+'</h2><button type="button" data-exit>Zamknij</button></div><div data-fields>'+content+'</div><div class="cb-foot"><span role="alert"></span>'+(submit?'<button class="cx-main" type="submit">'+esc(submit)+'</button>':'')+'</div></form>'
  app.append(dlg)
  const form=dlg.querySelector('form'),err=dlg.querySelector('[role=alert]')
  dlg.querySelector('[data-exit]').onclick=()=>dlg.close()
  dlg.onclose=()=>dlg.remove()
  dlg.oncancel=e=>{if(form.inert)e.preventDefault()}
  form.onsubmit=async e=>{
   e.preventDefault();if(!apply||form.inert)return
   try{
    form.inert=true;err.textContent=''
    const batch=await apply(Object.fromEntries(new FormData(form)),form)
    if(!batch)return
    await C.commit(db,batch)
    if(!dlg.isConnected)return
    dlg.close()
    if(Object.hasOwn(categoryTabs,tab)){
     if(!batch[0].body.archived){selected=batch[0].key;f={t:selected.split('|')[0],q:C.code(member(selected).p)};shown=24}
     else compare.delete(batch[0].key)
    }
    switchTo(tab==='import'?segment:tab)
    message(db.demo?'Zmieniono tylko podgląd lokalny.':'Zapisano. Zespół zobaczy zmiany po odświeżeniu CRM.')
   }catch(e){err.textContent=e.user|| (e.message==='stale'?'Ktoś zmienił te dane. Odśwież CRM i sprawdź nową wersję.':'Brak potwierdzenia zapisu. Sprawdź dane, połączenie i uprawnienia.')}
   finally{form.inert=false}
  }
  dlg.showModal()
  return dlg
 }
 function fail(user){throw Object.assign(Error('field'),{user})}
 const input=(key,label,value='',attrs='')=>'<label>'+esc(label)+'<input name="'+key+'" value="'+esc(value)+'" '+attrs+'></label>'
 const box=(label,html)=>'<fieldset><legend>'+label+'</legend><div class="cb-fields">'+html+'</div></fieldset>'
 const textarea=(key,label,value,n)=>'<label class="cb-wide">'+label+'<textarea name="'+key+'" rows="3" maxlength="'+n+'">'+esc(value)+'</textarea></label>'
 const currency='type="number" step="0.01" min="0.01" max="9999999"'
 function editProduct(r,copy=false,t=r?.t){
  if(!manage)return
  if(!t){
   const d=modal('Nowy produkt','<p>Wybierz rodzaj produktu.</p><div class="cb-actions">'+Object.entries(C.types).filter(([v])=>segmentFor(v)===segment).map(([v,n])=>'<button type="button" data-kind="'+v+'">'+n+'</button>').join('')+'</div>')
   d.querySelectorAll('[data-kind]').forEach(n=>n.onclick=()=>{d.close();editProduct(null,false,n.dataset.kind)})
   return
  }
  const p=r?.p||{},s=p.specs||{},hp=t==='hp',parts=t==='parts',multi=['out','in'].includes(t)
  const key=r&&!copy?r.key:t+'|'+crypto.randomUUID()
  const basic=(k,label,v,extra='')=>input(k,label,v,(extra.includes('maxlength')?'':'maxlength="240" ')+extra)
  const specNames=hp?{out:'Jednostka zewnętrzna',in:'Jednostka wewnętrzna',typ:'Typ zestawu',czynnik:'Czynnik',zbiornik_l:'CWU (l)',faza:'Liczba faz',t_zasilania:'Zasilanie (°C)',grzalka_kw:'Grzałka (kW)',scop35:'SCOP 35°C',scop55:'SCOP 55°C',cop_a7w35:'COP A7/W35',klasa35:'Klasa 35°C',klasa55:'Klasa 55°C',zasobnik_zew:'Zasobnik zewnętrzny',bufor_zew:'Bufor zewnętrzny',zrodlo_ciepla:'Źródło gruntowe (tylko gruntowe)'}:
   parts?{dotyczy:'Zastosowanie'}:t==='out'?{class_cool:'Klasa katalogowa chłodzenia',class_heat:'Klasa katalogowa grzania'}:multi?{}:{sound_in:'Moc akustyczna wew.',sound_out:'Moc akustyczna zew.',refrigerant:'Czynnik',class_cool:'Klasa chłodzenia',class_heat:'Klasa grzania',seer:'SEER',scop:'SCOP',power_range:'Zakres mocy',dim_in:'Wymiary wewnętrzne',dim_out:'Wymiary zewnętrzne',noise_in:'Hałas wewnętrzny',noise_out:'Hałas zewnętrzny'}
  const specFields=Object.entries(specNames).map(([k,label])=>basic('sp_'+k,label,s[k]??'',k==='faza'?'type="number" min="1" max="3" step="2"':k==='zbiornik_l'?'type="number" min="1" max="9999"':'')).join('')
  const fields=box(C.types[t],
   basic('marka','Producent',p.marka,'required data-crm-suggest="cb-brands" autocomplete="off" maxlength="70"')+'<datalist id="cb-brands">'+opts([...new Set(segmentRows().map(x=>x.p.marka))].map(x=>[x,x]))+'</datalist>'+
   basic('seria','Seria',p.seria,t==='out'?'':'required')+
   basic('kod','Kod katalogowy',r?C.code(p):'','required')+input('cena_kat','Cena katalogowa netto (zł)',p.cena_kat,currency+' required')+
   basic('moc_kw','Moc (kW)',p.moc_kw,'type="number" min="0.01" step="0.01" max="1000" '+(hp||parts?'':'required'))+
   (parts?'<label>Grupa<select name="grupa">'+opts(Object.entries(Parts.groups),p.grupa)+'</select></label>':'')+
   (parts||hp?basic('nazwa','Pełna nazwa',p.nazwa,'required'):'')+
   (multi||t==='split'?basic('color','Kolor',p.color)+basic('heat','Grzanie (kW)',p.heat)+basic('typ','Typ jednostki',p.typ||(t==='out'?'multi':'nascienny')):'')+
   (t==='out'?basic('ports','Liczba przyłączy',p.ports,'type="number" min="1" max="99" step="1" required'):'')+
   (multi?basic('gas','Czynnik',p.gas)+basic('dim','Wymiary (mm)',p.dim)+basic('noise','Hałas (dB)',p.noise):'')+
   '<label class="cb-check"><input type="checkbox" name="verify" '+(!r||copy?'checked':'')+'> Potwierdzam aktualność ceny na dziś</label>')+
   (specFields?box('Parametry techniczne',specFields+(hp?'<label class="cb-check"><input type="checkbox" name="cool" '+(s.chlodzenie===true?'checked':'')+'> Funkcja chłodzenia</label>':'')):'')+
   box('Materiały i obsługa',textarea('description','Opis produktu',r?C.desc(p):'',3500)+textarea('mailText','Skrót używany przy braku pełnego opisu',p.mailText,220)+
   basic('warranty','Gwarancja',p.warranty)+basic('service','Wymagany serwis',p.service)+
   input('link','Strona produktu',p.link,'type="url" maxlength="1800"')+input('doc','Dokumentacja producenta · link',p.doc,'type="url" maxlength="1800"')+
   '<label class="cb-wide">Zdjęcie · JPG, PNG lub WebP do 10 MB<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>'+
   (r?'<div class="cb-thumb">'+photo(p)+'</div>':''))
  const dlg=modal((copy?'Duplikuj':r?'Edytuj':'Dodaj')+' produkt',fields,'Zapisz produkt',async(data,form)=>{
   const b={specs:{}}
   for(const [k,v] of Object.entries(data)){
    if(typeof v!=='string'||['verify','cool','description'].includes(k))continue
    const text=v.trim()
    if(k.startsWith('sp_')){
     const sub=k.slice(3)
     if(text!==String(s[sub]??'').trim()||!r||copy)b.specs[sub]=text
    }else b[k]=text
   }
   if(!b.marka||/[|]/.test(b.marka)||b.marka.length>70||!b.kod||!b.seria&&t!=='out'||(hp||parts)&&!b.nazwa)fail('Uzupełnij producenta, kod i nazwę.')
   if([b.doc,b.link].some(v=>v&&!Quote.productUrl(v)))fail('Użyj pełnego adresu HTTPS.')
   b.cena_kat=C.parseMoney(data.cena_kat)
   if(!b.cena_kat)fail('Podaj prawidłową cenę katalogową.')
   if(data.verify||copy||+p.cena_kat!==b.cena_kat)b.checked=C.date()
   if(b.ports)b.ports=Number(b.ports)
   if(hp)b.specs.chlodzenie=!!data.cool
   if(multi)b.desc=data.description.trim()
   else if(hp||parts)b.specs.opis=data.description.trim()
   else{b.opis=data.description.trim();b.specs.catalog_number=b.kod;b.specs.typ_jednostki=b.typ;b.specs.confirmed_color=b.color}
   if(copy&&p.specs)for(const k of ['ech2o','monoblok','bez_zasobnika','foto_przyblizone'])if(typeof p.specs[k]==='boolean')b.specs[k]=p.specs[k]
   if(db.catalogRows.some(x=>x.key!==key&&x.t===t&&C.norm(x.p.marka)===C.norm(b.marka)&&C.norm(C.code(x.p))===C.norm(b.kod)&&!x.p.archived)){
    if(!await CrmDialog.ask('Ten kod występuje już u tego producenta. Sprawdź kolor, pojemność i konfigurację. Zapisać osobny wariant?'))return
   }
   let upload
   if(data.photo?.size)upload=await encodePicture(data.photo)
   else if(copy){
    await db.productPhotos?.([p])
    const src=C.src(p)
    if(src.startsWith('data:image/'))upload=await encodePicture(await (await fetch(src)).blob())
    else if(src&&!await CrmDialog.ask('Skopiować produkt bez zdjęcia zewnętrznego?'))return
   }
   if(upload)b.imageKey='img-'+crypto.randomUUID()
   return [C.change(db,key,b,upload)]
  })
  db.showPhotos?.(dlg)
  const file=dlg.querySelector('[name=photo]')
  file.onchange=()=>{
   if(!file.files[0])return
   const img=new Image()
   img.className='cb-preview';img.src=URL.createObjectURL(file.files[0])
   img.onload=img.onerror=()=>URL.revokeObjectURL(img.src)
   dlg.querySelector('.cb-preview')?.remove();file.after(img)
  }
 }
 async function encodePicture(file){
  if(file.size>10000000||!/^image\/(jpeg|png|webp)$/.test(file.type))fail('Wybierz JPG, PNG lub WebP do 10 MB.')
  const img=new Image(),url=URL.createObjectURL(file)
  try{
   img.src=url;await img.decode()
   const c=document.createElement('canvas'),s=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight))
   c.width=Math.max(1,Math.round(img.naturalWidth*s));c.height=Math.max(1,Math.round(img.naturalHeight*s))
   const ctx=c.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
   return c.toDataURL('image/jpeg',.88)
  }finally{URL.revokeObjectURL(url)}
 }
 function workAmounts(cents){
  const cell=(label,n,rate)=>'<div data-tax="'+rate+'"><small>'+label+'</small><b>'+Quote.money(n)+'</b></div>'
  return '<div class="fee-columns">'+cell('Netto',cents,0)+[8,23].map(rate=>cell('Brutto · VAT '+rate+'%',cents+Math.round(cents*rate/100),rate)).join('')+'</div>'
 }
 function services(){
  const rows=db.serviceRows,settings=db.settings,available=settings?.pricing&&!settings.offline
  const canEdit=available&&settings.state?.edit===true
  const pick=Object.entries(C.workGroups).map(([k,label])=>'<button type="button" data-work-family="'+k+'" aria-pressed="'+(k===workFilter)+'">'+label+'</button>').join('')
  const amount=(value,unit,service=false)=>{
   if(!(value>0))return '<b class="cb-individual">Wycena indywidualna</b>'
   const cents=Math.round(value*100)
   if(!service)return workAmounts(cents)
   return '<div class="cb-amount"><b>'+Quote.money(cents)+' brutto</b><small>'+Quote.money(Math.round(cents*100/123))+' netto / '+esc(unit)+'</small></div>'
  }
  const line=(r,i)=>{
   if(!C.workFits(r.family,workFilter)||r.archived&&!manage)return ''
   const note=r.limit?'W cenie do '+r.limit+' m':r.family==='shared'?'Wspólna stawka we wszystkich cennikach':r.family==='acHp'?'Wspólna stawka dla klimatyzacji i pomp ciepła':''
   return '<div data-price-row="'+esc(r.key)+'"><span>'+esc(r.name)+' · '+esc(r.unit)+(r.archived?' · Archiwum':'')+(note?'<small>'+esc(note)+'</small>':'')+'</span>'+
    amount(r.price,r.unit)+(manage?btn('work'+i,'Edytuj'):'')+'</div>'
  }
  const group=extra=>rows.map((r,i)=>!!r.extra===extra?line(r,i):'').join('')
  const review=available?C.reviews[workFilter].map(([key,title])=>'<div data-review-price="'+key+'"><span>Przegląd · '+title+'</span>'+
   amount(settings.pricing[key]/100,'system',true)+(canEdit?'<button type="button" data-review="'+key+'">Edytuj</button>':'')+'</div>').join(''):'<p role="alert">Nie wczytano stawek przeglądów. Odśwież ustawienia firmy.</p>'
  const section=(name,vat,content,action='')=>'<section class="cb-fees"><div class="cb-row"><h3>'+name+' <small>'+(vat===23?'VAT 23%':'VAT 8% i 23%')+'</small></h3>'+action+'</div><div class="cb-table">'+content+'</div></section>'
  panel.innerHTML='<div class="cb-section cb-prices"><h2>Cenniki usług</h2>'+
   '<div class="cb-families" role="group" aria-label="Rodzaj instalacji">'+pick+'</div>'+
   section('Montaż',null,group(false))+
   section('Przeglądy okresowe',23,review)+
   '<p class="cb-price-tip">Cena za cały system. W przypomnieniu pierwszeństwo ma kwota indywidualna z karty urządzenia.</p>'+
   section('Prace dodatkowe',null,group(true),manage?btn('addwork','+ Nowa praca','cx-main'):'')+
   '<p class="cb-price-tip">Obie ceny brutto wynikają z tej samej kwoty netto. W ofercie stosowana jest wybrana w niej stawka VAT.</p></div>'
 }
 function editReview(key){
  const settings=db.settings,entry=C.reviews[workFilter].find(([k])=>k===key)
  if(!entry||settings?.offline||!settings?.state?.edit)return
  const value=settings.pricing[key],optional=['vent','duct'].includes(key),revision=settings.state.orgRev
  const dlg=modal('Przegląd · '+entry[1],box('Stawka za cały system',input('gross','Cena brutto z VAT 23% (zł)',value==null?'':C.num((value/100).toFixed(2)),
   'inputmode="decimal" maxlength="9" placeholder="Wycena indywidualna"'+(optional?'':' required'))+
   '<p class="cb-wide">Zmiana dotyczy całego zespołu i przyszłych przypomnień bez ustalonej ceny indywidualnej.'+(optional?' Zostaw puste pole, aby wyceniać każdy przegląd indywidualnie.':'')+'</p>'),
   'Zapisz stawkę',async d=>{
    const raw=d.gross.trim(),gross=raw?C.parseMoney(raw):null
    if((!gross&&(raw||!optional))||gross>999999.99)fail('Podaj dodatnią cenę brutto z dokładnością do grosza.')
    const cents=gross==null?null:Math.round(gross*100)
    if(cents===value){dlg.close();return}
    if(!await CrmDialog.ask('Zapisać stawkę przeglądu dla zespołu? Zmiana obejmie również przyszłe przypomnienia.'))return
    await CrmSettings.setReviewPrice(db,key,cents,revision)
    if(!dlg.isConnected)return
    dlg.close();services();message('Zapisano cenę przeglądu w cenniku i ustawieniach firmy.')
   })
 }
 function editWork(row){
  const key=row?.key||'work|u'+crypto.randomUUID(),custom=!row||row.custom
  const fixed=!custom&&key!=='work|vent'&&!(row.extra&&!/^work\|e[0-2]$/.test(key))
  const families={...C.workGroups,shared:'Wszystkie cenniki'}
  const choice=custom?'<label class="cb-wide">Cennik<select name="family">'+opts(Object.entries(families),row?.family||workFilter)+'</select></label>':''
  const note=row?.family==='shared'?' Wspólna stawka zmieni się we wszystkich cennikach.':row?.family==='acHp'?' Zmiana obejmuje klimatyzację i pompy ciepła.':''
  const dlg=modal('Stawka za usługę',box('Montaż i prace',choice+(custom?input('name','Nazwa',row?.name,'required maxlength="165"')+input('unit','Jednostka',row?.unit||'szt.','required maxlength="16"'):'<p class="cb-wide">'+esc(row.name)+' · '+esc(row.unit)+'</p>')+
   input('price','Cena netto (zł)',row?.price??'','type="text" inputmode="decimal" maxlength="18"'+(fixed?' required':' placeholder="Wycena indywidualna"'))+
   (row?.custom?'<label class="cb-check"><input name="archived" type="checkbox" '+(row.archived?'checked':'')+'> Archiwum</label>':'')+
   '<div class="cb-wide fee-preview" aria-live="polite"></div>'+
   '<p class="cb-wide">Zapisane wersje ofert zachowują poprzednie kwoty.'+note+'</p>'),'Zapisz stawkę',d=>{
    const price=C.parseMoney(d.price)
    if(!price&&(fixed||d.price))fail('Podaj dodatnią stawkę z dokładnością do grosza.')
    if(custom&&(!Object.hasOwn(families,d.family)||!d.name.trim()||!d.unit.trim()||db.serviceRows.some(t=>t.key!==key&&C.norm(t.name)===C.norm(d.name)&&(t.family==='shared'||d.family==='shared'||C.workFits(t.family,d.family)))))fail('Podaj jednostkę i unikatową nazwę pracy w tym cenniku.')
    return [C.change(db,key,custom?{name:d.name.trim(),unit:d.unit.trim(),family:d.family,price,archived:!!d.archived}:{price})]
   })
  const field=dlg.querySelector('[name=price]'),preview=dlg.querySelector('.fee-preview')
  function recalc(){
   const value=C.parseMoney(field.value)
   preview.innerHTML=value?workAmounts(Math.round(value*100)):!fixed&&!field.value.trim()?'Wycena indywidualna':'Wpisz cenę netto, aby porównać kwoty brutto.'
  }
  field.addEventListener('input',recalc);recalc()
 }
 let groups=[]
 function rules(){
  const byKey=new Map()
  for(const r of db.catalogRows.filter(r=>!r.p.archived)){
   if(!byKey.has(r.rule))byKey.set(r.rule,{key:r.rule,brand:r.p.marka,group:C.families[C.family(r.t)],number:0,active:r.promo,body:db.catalogStates.get(r.rule)?.body||{discount:db.catalogRules.get(r.rule)??0}})
   byKey.get(r.rule).number++
  }
  groups=[...byKey.values()].sort((a,b)=>a.brand.localeCompare(b.brand,'pl')||a.group.localeCompare(b.group,'pl'))
  panel.innerHTML='<div class="cb-section"><h2>Rabaty sprzedażowe</h2><p>Stawki obejmują całą grupę danej marki. Promocja zastępuje zwykły rabat w wybranych dniach. Nie zmienia cen katalogowych ani warunków zakupu.</p><div class="cb-table">'+
   groups.map(({brand,group,number,active,body:b},i)=>'<div><span><b>'+esc(brand)+'</b> · '+group+' ('+number+')'+(b.start?'<small>Promocja '+C.num(b.promo)+'% · '+format(b.start)+' – '+format(b.end)+'</small>':'')+'</span><b>'+C.num(active?b.promo:b.discount)+'%'+(active?' · promocja':'')+'</b>'+(manage?btn('rule'+i,'Ustaw'):'')+'</div>').join('')+'</div></div>'
 }
 function editRule({key,brand,group,number,body:b}){
  const attr='type="number" min="0" max="99.99" step="0.01"'
  modal(brand+' · '+group,'<p>Zmiana obejmie '+number+' produktów. Aby wyłączyć promocję, wyczyść jej trzy pola.</p>'+input('discount','Rabat standardowy (%)',b.discount,attr+' required')+
   box('Promocja opcjonalna',input('promo','Łączny rabat promocyjny (%)',b.promo,attr)+input('start','Od',b.start,'type="date"')+input('end','Do włącznie',b.end,'type="date"')),'Zapisz warunki',async d=>{
    const discount=+d.discount,promo=d.promo===''?null:+d.promo
    if((d.start||d.end||promo!==null)&&(!d.start||!d.end||d.start>d.end||promo===null||promo<=discount))fail('Podaj obie daty i promocyjny rabat wyższy od standardowego.')
    if(!await CrmDialog.ask('Zapisać rabat '+C.num(discount)+'% dla '+brand+' · '+group+(promo!=null?' oraz promocję '+C.num(promo)+'%':'')+'?'))return
    return [C.change(db,key,{discount,promo,start:d.start,end:d.end})]
   })
 }
 function imports(){
  panel.innerHTML='<section class="cb-section"><h2>Import cen katalogowych</h2><p>Pobierz aktualne produkty, popraw kolumnę cena_netto i zapisz jako CSV UTF-8. Zachowaj id, typ, markę i kod. Import aktualizuje istniejące pozycje. Kwoty w PLN bez VAT.</p><div class="cb-actions">'+btn('csv','Pobierz cennik CSV')+'<label>Wybierz plik CSV<input type="file" accept=".csv,.tsv,.txt" data-file></label></div><div data-plan aria-live="polite"></div></section>'
  const file=el('[data-file]'),out=el('[data-plan]')
  file.onchange=async()=>{
   const doc=file.files[0];out.replaceChildren()
   if(!doc)return
   try{
    if(doc.size>5000000)throw Error()
    const result=C.plan(db,new TextDecoder('utf-8',{fatal:true}).decode(await doc.arrayBuffer()))
    if(file.files[0]!==doc)return
    const rows=[...result.errors,...result.changed]
    out.innerHTML='<h3>Wiersze · '+result.items.length+'　Zmiany · '+result.changed.length+'　Błędy · '+result.errors.length+'</h3>'+
     (result.errors.length?'<p class="cb-error">Popraw błędy i wczytaj plik ponownie. Zapis jest zablokowany.</p>':'')+
     (rows.length?'<div class="cb-scroll"><table><thead><tr><th>Wiersz</th><th>Produkt</th><th>Obecna cena</th><th>Nowa cena</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.n+'</td><td>'+esc(r.brand+' · '+r.kod)+(r.rec?'<br>'+esc(C.name(r.rec.p)):'')+'</td><td>'+(r.rec?C.money(r.rec.p.cena_kat):'—')+'</td><td>'+esc(r.error||C.money(r.price))+'</td></tr>').join('')+'</tbody></table></div>':'<p>Brak zmian cen.</p>')+
     (result.batch.length?'<button class="cx-main" type="button" data-apply>Potwierdź zmianę cen · '+result.batch.length+'</button>':'')
    const submit=el('[data-apply]')
    if(submit)submit.onclick=async()=>{
     if(!await CrmDialog.ask('Zmienić ceny katalogowe netto dla '+result.batch.length+' produktów? Zapisane wersje ofert zachowają swoje ceny.'))return
     submit.disabled=file.disabled=true
     try{await C.commit(db,result.batch);switchTo('import');message('Zaktualizowano ceny · '+result.batch.length)}
     catch{message('Brak potwierdzenia importu. Odśwież katalog i sprawdź wersje cen.',true);file.disabled=false}
    }
   }catch{out.textContent='Sprawdź plik CSV UTF-8 do 5 MB, maksymalnie 5000 wierszy i nagłówki marka, kod, cena_netto.'}
  }
 }
 async function history(r){
  const d=modal('Historia produktu','<p>Wczytuję historię zmian…</p>'),target=d.querySelector('[data-fields]')
  try{
   const rows=db.catalogHistory?await db.catalogHistory(r.key):[]
   target.innerHTML='<p>'+esc(C.name(r.p))+'</p>'+(rows.length?'<div class="cb-table">'+rows.map(row=>'<div><span>'+esc(new Date(row.changed_at).toLocaleString('pl-PL'))+'<small>'+esc(row.summary)+'</small></span><b>'+C.money(row.price)+'</b></div>').join('')+'</div>':'<p>Brak zapisanych zmian od uruchomienia historii.</p>')+
    (db.catalogBase.has(r.key)?'<p>Cena bazowa · '+C.money(db.catalogBase.get(r.key).cena_kat)+'</p>':'')
  }catch{target.textContent='Nie udało się odczytać historii.'}
 }
 app.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||db.catalogBusy||b.closest('dialog'))return
  const d=b.dataset,action=d.ca,r=member(selected)
  if(d.tab){if(d.tab!==tab)root.crmTrail?.step();return switchTo(d.tab)}
  if(tab==='vent')return
  if(b.closest('.cp-card')){
   if(b.matches('.vn-enlarge')&&r)return CrmProduct.zoom(b,C.name(r.p),C.code(r.p)+(r.p.specs?.foto_przyblizone?' · Zdjęcie poglądowe':''))
   if(d.profile||d.water)return CrmProduct.switchPane(b)
  }
  if(d.workFamily&&Object.hasOwn(C.workGroups,d.workFamily)){
   workFilter=d.workFamily;message('');services()
   el('[data-work-family="'+workFilter+'"]').focus({preventScroll:true})
   return
  }
  if(d.review)return editReview(d.review)
  if(d.type&&Object.hasOwn(categoryTabs[segment],d.type))return switchTo(segment,{t:d.type})
  if(d.issue)return switchTo(segmentFor(d.scope),{t:d.scope,issue:d.issue})
  if(d.view!=null){
   const v=results[+d.view]
   if(v.key!==selected)root.crmTrail?.step()
   selected=v.key;remember(v.p)
   el('.sc-list').querySelectorAll('[data-view]').forEach(n=>{n.classList.toggle('chosen',n===b);n.setAttribute('aria-pressed',String(n===b))})
   card()
   if(window.innerWidth<900)el('.sc-card').scrollIntoView({block:'start'})
   return
  }
  if(d.more!=null){shown+=24;return renderList(true)}
  if(!action)return
  if(action==='back')return switchTo(segment)
  if(action==='fav'){if(fav.has(selected))fav.delete(selected);else fav.add(selected);save('fav',fav);return renderList(true)}
  if(action==='variants'){
   if(db.catalogDay!==C.date()){C.refresh(db);switchTo('compare');message('Sprawdź nowe warunki sprzedaży.');return}
   const chosen=[...compare].map(member)
   if(chosen.length>=2&&['split','hp'].includes(chosen[0].t)&&chosen.every(x=>x.t===chosen[0].t&&!x.p.archived&&x.p.cena_kat)){
    chosen.forEach(r=>remember(r.p));pick({catalogSet:chosen.map(r=>r.p)})
   }
   return
  }
  if(action==='showcompare')return switchTo('compare')
  if(action==='compare'){
   if(compare.has(selected))compare.delete(selected)
   else if(compare.size>=4)return message('Porównujesz już cztery produkty. Usuń jeden w zakładce Porównanie.',true)
   else compare.add(selected)
   nav();message('');return renderList(true)
  }
  if(/^del\d$/.test(action)){compare.delete([...compare][+action.slice(3)]);return switchTo('compare')}
  if(/^offer\d$/.test(action))return use(member([...compare][+action.slice(5)]))
  if(!manage)return
  if(action==='archive')return modal(r.p.archived?'Przywrócić produkt?':'Przenieść do archiwum?','<p>'+esc(C.name(r.p))+'</p><p>Zapisane oferty pozostaną bez zmian. Produkt w archiwum znika z wyboru w nowych wycenach.</p>',r.p.archived?'Przywróć':'Archiwizuj',()=>[C.change(db,r.key,{archived:!r.p.archived})])
  if(action==='history')return history(r)
  if(action==='new')return editProduct()
  if(action==='copy')return editProduct(r,true)
  if(action==='addwork')return editWork()
  if(/^work\d+$/.test(action))return editWork(db.serviceRows[+action.slice(4)])
  if(/^rule\d+$/.test(action))return editRule(groups[+action.slice(4)])
  if(action==='csv'){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([C.csv(db.catalogRows)],{type:'text/csv;charset=utf-8'}))
   a.download='4Climat-cennik-'+C.date()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
 })
 const saved=root.crmTrail?.saved
 root.crmTrail?.part(()=>({f,shown,selected,tab,segment,workFilter,compare:[...compare],
  extra:panel.firstChild?.filterState?.(),caption:segments.find(([k])=>k===tab)?.[1]||el('[data-tab="'+tab+'"]')?.textContent}))
 const target=db.settingsTarget;delete db.settingsTarget
 if(saved?.f){
  f={...saved.f};selected=saved.selected;shown=saved.shown;segment=saved.segment;workFilter=saved.workFilter
  for(const key of saved.compare)if(member(key))compare.add(key)
  return switchTo(saved.tab==='import'&&!manage?'list':saved.tab)
 }
 if(productKey){
  const hit=member(productKey)
  if(!hit||hit.p.archived){
   switchTo('list')
   message('Produkt jest niedostępny. Wyszukaj go ponownie.',true)
   return
  }
  segment=segmentFor(hit.t)
  selected=hit.key
  f={t:hit.t,brand:hit.p.marka,q:C.code(hit.p)||''}
  remember(hit.p)
  switchTo(segment)
  return
 }
 switchTo(['work','rules'].includes(target)?target:'list')
}

function caseStore(data,write){
 const db={...data}
 db.create=async(table,row)=>{
   if(table==='actions'&&!db.investments.some(x=>x.id===row.investment_id&&x.client_id===row.client_id))throw Error('Niezgodny klient')
   const saved=await write(table,row,null)
   if((table==='investments'||table==='events'||table==='actions'&&row.kind==='Zadanie')&&saved?.id===row.id)Object.assign(row,saved)
   db[table].unshift(row)
   if(row.kind==='Zadanie')window.dispatchEvent(new Event('crm-work-changed'))
 }
 db.update=async(table,row,patch)=>{
   const saved=await write(table,row,patch)
   const task=row.kind==='Zadanie'||patch.kind==='Zadanie'
   Object.assign(row,patch,(table==='investments'||table==='actions'||table==='events')&&saved?.id===row.id?saved:{})
   if(task)window.dispatchEvent(new Event('crm-work-changed'))
 }
 return db
}
async function loadCaseDatabase(request){
 const tables={clients:'crm_clients',investments:'investments',actions:'investment_actions',events:'team_events'}
 const data={}
 await Promise.all(Object.entries(tables).map(async ([k,t])=>{
   data[k]=[]
   for(let offset=0;;){
     const rows=await request('/rest/v1/'+t+'?select=*&order=id&limit=500&offset='+offset)
     if(!rows.length)break
     data[k].push(...rows);offset+=rows.length
   }
 }))
 return caseStore(data,async (table,row,patch)=>{
   const guarded=table==='investments'&&!!patch,revision=row.revision??0
   const confirming=table==='actions'&&!!patch?.contacted_at
   const moving=table==='actions'&&!!patch?.due_at
   const assigning=patch&&Object.hasOwn(patch,'assignee_id')
   const scheduled=table==='actions'&&row.due_at&&patch&&(moving||patch.done||assigning)
   const event=table==='events'&&patch
   const before=scheduled?'&done=eq.false&client_id=eq.'+encodeURIComponent(row.client_id)+'&investment_id=eq.'+encodeURIComponent(row.investment_id)+'&due_at=eq.'+encodeURIComponent(row.due_at):event?'&done=eq.'+!!row.done+'&due_at=eq.'+encodeURIComponent(row.due_at):''
   const assignee=patch&&row.kind==='Zadanie'&&(table==='actions'||table==='events')?'&assignee_id='+(row.assignee_id?'eq.'+encodeURIComponent(row.assignee_id):'is.null'):''
   const condition=guarded?'&client_id=eq.'+encodeURIComponent(row.client_id)+'&revision=eq.'+revision:before+assignee
   const rows=await request('/rest/v1/'+tables[table]+(patch?'?id=eq.'+encodeURIComponent(row.id)+condition:''),patch?'PATCH_STRICT':'POST',patch||row)
   if(guarded&&(rows?.[0]?.id!==row.id||rows[0].revision!==revision+1||rows[0].client_id!==row.client_id))throw Error('investment_conflict')
   if(rows?.[0]?.id!==row.id)throw Error('Nie potwierdzono zapisu')
   if(!patch&&table==='actions'&&row.quote)row.title=rows[0].title
   if(confirming&&!rows[0].contacted_at)throw Error('contact_conflict')
   if(moving&&(Date.parse(rows[0].due_at)!==Date.parse(patch.due_at)||rows[0].done))throw Error('schedule_conflict')
   if((assigning||!patch&&row.assignee_id)&&rows[0].assignee_id!==(patch||row).assignee_id)throw Error('assignment_conflict')
   if(table==='investments'||confirming||moving||event||assigning||!patch&&(table==='events'||table==='actions'&&row.kind==='Zadanie'))return rows[0]
 })
}
function caseLegacy(data,tasks){
 const items=[]
 for(const [key,kind,field] of [['offers','Oferta','offer_no'],['followups','Kontakt','note'],['surveys','Wizja','address'],['contracts','Dokument','contract_number'],['units','Urządzenie','model'],['services','Serwis','description'],['tasks','Zadanie','title']]){
  for(const a of (key==='tasks'?tasks:data[key])||[]){
   if(!a.id)continue
   items.push({client_id:data.client.id,kind,title:a[field]||kind,source_key:key+':'+a.id,created_at:a.created_at,due_at:a.due_at||a.planned_at||a.survey_date||a.scheduled_date,amount_cents:a.total_br==null?null:Math.round(a.total_br*100),done:['done','completed','cancelled'].includes(a.status)})
  }
 }
 return items
}

function readableVariant(v){
 return Array.isArray(v?.systems)&&v.systems.length>0&&v.systems.every(s=>
  Array.isArray(s?.items)&&s.items.every(t=>t&&typeof t==='object')&&
  (s.tariff?Array.isArray(s.tariff)&&s.tariff.length>=3:Array.isArray(Quote.rates[s.rate])))
}
function installationData(db,x){
 const a=db.actions.find(t=>t.investment_id===x.id&&t.client_id===x.client_id&&t.accepted_variant!=null&&t.quote)
 const v=a?.quote?.variants?.[a.accepted_variant]
 if(!readableVariant(v))return
 const plan=(db.plans||[]).find(p=>p.id===x.id&&p.offer_id===a.id&&p.variant===a.accepted_variant)
 const gross=Quote.total(v,a.quote.vat).gross
 if(!Number.isSafeInteger(gross)||gross<0)return
 const units=v.systems.flatMap((s,i)=>s.items.map((t,j)=>({t,key:i+'-'+j,room:t.multi?.room||s.label||s.type})).filter(({t})=>t.device||t.component))
 return {a,v,plan,gross,units}
}
function installationAgenda(db){
 return (db.plans||[]).filter(p=>p.confirmed&&!p.finished&&p.scheduled_at).flatMap(p=>{
  const x=db.investments.find(i=>i.id===p.id)
  if(!x||!installationData(db,x)?.plan)return []
  return [{installation:true,id:p.id,kind:'Montaż',client_id:x.client_id,investment_id:p.id,title:p.contractor+' · '+x.address,due_at:p.scheduled_at}]
 })
}
async function contractDeposit(db,x,data){
 const {a,gross}=data
 const standard={amount:Math.round(gross/2),title:'Domyślna zaliczka 50% · brak powiązanej umowy'}
 if(!db.team)return standard
 const res=await request('/rest/v1/rpc/crm_client_documents','POST',{p_op:'list',p_client:x.client_id,p_input:{}})
 const doc=res.records.find(r=>!r.superseded&&r.kind===3&&r.job===x.id&&r.offer===a.id&&r.variant===a.accepted_variant)
 if(!doc)return standard
 if(doc.gross!==gross||!Number.isSafeInteger(doc.deposit)||doc.deposit<0||doc.deposit>gross)throw Error('doc_deposit')
 return {amount:doc.deposit,title:'Zaliczka wg umowy '+doc.number+(doc.method?'':' · brak potwierdzenia zawarcia')}
}
async function renderInstallment(slot,db,x,esc){
 const data=installationData(db,x)
 if(!data)return
 const paid=data.plan?.paid_cents||0,M=Quote.money
 try{
  const {amount,title}=await contractDeposit(db,x,data)
  if(!slot.isConnected)return
  const info=[paid?'Wpłacono '+M(paid)+(data.plan.paid_on?' · '+data.plan.paid_on.split('-').reverse().join('.'):''):'',paid<amount?'Brakuje '+M(amount-paid):''].filter(Boolean).join(' · ')
  slot.innerHTML='<small>'+esc(title)+' · '+M(amount)+'</small><b>'+(amount===0?'Bez zaliczki':paid>=amount?'Opłacona':paid?'Częściowa wpłata':'Brak wpłaty')+'</b>'+esc(info)
 }catch{slot.textContent='Sprawdź zaliczkę w umowie. Nie udało się potwierdzić kwoty.'}
}
function installationPanel(db,x,esc,date,button){
 const data=installationData(db,x)
 if(!data)return ''
 const {plan:p,units,gross,v}=data,M=Quote.money,paid=p?.paid_cents||0
 const count=list=>list.reduce((n,{t})=>n+(Number.isInteger(+t.qty)&&+t.qty>0?+t.qty:1),0)
 const total=count(units)
 const arrived=count(units.filter(u=>p?.orders?.[u.key]==='Dostarczono'))
 const ordered=count(units.filter(u=>['Zamówiono','Dostarczono'].includes(p?.orders?.[u.key])))
 const cell=(title,value,sub='')=>'<div><small>'+title+'</small><b>'+esc(value)+'</b>'+esc(sub)+'</div>'
 return '<section class="ip"><div class="cx-row"><h2>Realizacja inwestycji</h2>'+button(p?'Edytuj realizację':'Zaplanuj realizację','installation',x.id,'cx-main')+'</div><p>'+esc(v.name)+' · '+M(gross)+' brutto</p><div class="ip-grid">'+
 cell('Podwykonawca',db.contractors?.find(c=>c.id===p?.contractor_id)?.name||p?.contractor||'Nie wybrano')+
 cell('Termin montażu',p?.scheduled_at?date(p.scheduled_at):'Do ustalenia',p?.finished?'Montaż zakończony':p?.confirmed?'Potwierdzony przez klienta':p?.scheduled_at?'Czeka na zgodę klienta':'')+
 cell('Zamówienie urządzeń',units.length?'Zamówiono '+ordered+' z '+total:'Brak pozycji sprzętowych',units.length?'Dostarczono '+arrived+' z '+total:'')+
 cell('Podstawa sprzedaży',p?.basis||'Do ustalenia',p?.document_ref||'')+
 (db.workflow?'</div><div data-ip-balance></div>':'<div data-ip-deposit>Wczytuję zaliczkę…</div>'+cell('Kwota po odjęciu zaliczki',M(gross-paid),'Nie uwzględnia wpłat zarejestrowanych ręcznie w Rozliczeniach.')+'</div>')+'</section>'
}
function editInstallation(db,x,dlg,esc,render){
 const data=installationData(db,x),{a,v,plan,units,gross}=data,p=plan||{},M=Quote.money
 const local=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
 const opts=(arr,current)=>arr.map(t=>'<option value="'+esc(t)+'" '+(current===t?'selected':'')+'>'+esc(t||'Do ustalenia')+'</option>').join('')
 const directory=db.contractors||[]
 const contractors=[...new Set([...directory.filter(c=>c.active).map(c=>c.name),...(db.plans||[]).filter(t=>!t.contractor_id).map(t=>t.contractor).filter(Boolean)])].sort()
 const today=local(new Date()).slice(0,10)
 dlg.classList.add('ip-dialog')
 dlg.onclose=()=>dlg.classList.remove('ip-dialog')
 dlg.innerHTML=`<form><h2>Realizacja inwestycji</h2><p>${esc(x.title)} · ${esc(a.title)} · ${esc(v.name)} · ${M(gross)} brutto</p>
 <div class="ip-grid"><label>Podwykonawca<input data-crm-suggest="ip-firms" autocomplete="off" name="contractor" maxlength="160" placeholder="Wybierz lub wpisz firmę" value="${esc(directory.find(c=>c.id===p.contractor_id)?.name||p.contractor||'')}"><datalist id="ip-firms">${opts(contractors)}</datalist></label>
 <label>Termin montażu<input type="datetime-local" name="slot" value="${p.scheduled_at?local(new Date(p.scheduled_at)):''}"></label>
 <label>Status terminu<select name="status">${opts(['Wstępny','Potwierdzony przez klienta','Montaż zakończony'],p.finished?'Montaż zakończony':p.confirmed?'Potwierdzony przez klienta':'Wstępny')}</select></label>
 <label>Podstawa sprzedaży<select name="basis">${opts(['','Umowa','OWS'],p.basis)}</select></label></div>
 <label>Numer umowy lub wersja OWS (opcjonalnie)<input name="ref" maxlength="150" value="${esc(p.document_ref||'')}"></label>
 <h3>Urządzenia i akcesoria</h3>${units.map(({t,key,room})=>'<label class="ip-unit"><span>'+esc(Quote.lineName(t))+'<small>'+esc([room,t.code||t.card?.kod||t.multi?.kod||t.pump?.kod,t.qty+' '+t.unit].filter(Boolean).join(' · '))+'</small></span><select name="item'+key+'">'+opts(['Do zamówienia','Zamówiono','Dostarczono'],p.orders?.[key])+'</select></label>').join('')||'Brak urządzeń w wariancie.'}
 <h3 data-ip-title>Wczytuję zaliczkę…</h3><button type="button" disabled data-paid>Wpisz pełną zaliczkę</button>
 <div class="ip-grid"><label>Łączna wpłacona zaliczka (zł)<input name="paid" type="number" step="0.01" min="0" max="${gross/100}" required value="${(p.paid_cents||0)/100}"></label>
 <label>Data ostatniej wpłaty<input name="day" type="date" max="${today}" value="${esc(p.paid_on||'')}"></label></div>
 <p role="alert"></p><div class="cx-buttons"><button type="button" data-cmd="cancel">Anuluj</button><button type="submit" class="cx-main">Zapisz realizację</button></div></form>`
 const form=dlg.querySelector('form'),fields=form.elements
 const pay=form.querySelector('[data-paid]'),heading=form.querySelector('[data-ip-title]')
 if(db.workflow){
  heading.textContent='Wpłaty i terminy płatności znajdziesz na karcie inwestycji w zakładce Rozliczenia.'
  pay.hidden=true;pay.style.display='none'
  fields.paid.closest('.ip-grid').style.display='none'
  fields.paid.disabled=fields.day.disabled=true
 }else contractDeposit(db,x,data).then(({title,amount})=>{
  if(!form.isConnected)return
  heading.textContent=title+' · '+M(amount)
  const paid=()=>Math.round(Number(fields.paid.value)*100)
  const refresh=()=>{pay.disabled=amount<=0||paid()>=amount}
  fields.paid.addEventListener('input',refresh)
  refresh()
  pay.onclick=async()=>{
   if(paid()>=amount)return
   if(paid()>0&&!await CrmDialog.ask('Ustawić łączną wpłatę na '+M(amount)+' i dzisiejszą datę ostatniej wpłaty?'))return
   if(!form.isConnected)return
   fields.paid.value=(amount/100).toFixed(2);fields.day.value=today;refresh()
  }
 }).catch(()=>{heading.textContent='Sprawdź kwotę zaliczki w umowie.'})
 fields.basis.onchange=()=>{fields.ref.value=fields.basis.value===p.basis?p.document_ref||'':''}
 fields.slot.onchange=()=>{fields.status.selectedIndex=0}
 fields.contractor.oninput=()=>{fields.status.selectedIndex=0}
 form.onsubmit=async e=>{
  e.preventDefault()
  const fail=msg=>form.querySelector('[role=alert]').textContent=msg
  const confirmed=fields.status.selectedIndex>0,finished=fields.status.selectedIndex===2
  const contractor=fields.contractor.value.trim(),slot=fields.slot.value,paid=Math.round(Number(fields.paid.value)*100)
  if(slot&&!validPlanTime(slot))return fail('Podaj prawidłową datę i godzinę montażu. Sprawdź zmianę czasu.')
  if(confirmed&&(!contractor||!slot))return fail('Podaj podwykonawcę i termin montażu.')
  if(finished&&new Date(slot)>new Date())return fail('Termin montażu jest w przyszłości.')
  if(!db.workflow&&paid&&!fields.day.value)return fail('Podaj datę wpłaty.')
  const crew=directory.find(c=>c.name.toLowerCase()===contractor.toLowerCase())
  if(crew&&!crew.active&&crew.id!==p.contractor_id)return fail('Wybierz aktywną firmę.')
  const changes={contractor_id:crew?.id||null,contractor,scheduled_at:slot?new Date(slot).toISOString():null,confirmed,finished,basis:fields.basis.value,document_ref:fields.ref.value.trim(),paid_cents:paid,paid_on:paid?fields.day.value:null,orders:Object.fromEntries(units.map(u=>[u.key,fields['item'+u.key].value])),revision:crypto.randomUUID()}
  if(db.workflow&&plan){delete changes.paid_cents;delete changes.paid_on}
  const row={id:x.id,offer_id:a.id,variant:a.accepted_variant,...changes}
  form.inert=true
  try{
   if(db.savePlan){
    await db.savePlan(row,changes,plan?.revision)
    if(plan)Object.assign(plan,changes);else db.plans.push(row)
   }else{
    db.plans||=[]
    if(plan)await db.update('plans',plan,changes);else await db.create('plans',row)
   }
   dlg.close();render()
  }catch{fail('Nie zapisano zmian. Sprawdź połączenie. Jeśli inna osoba zmieniła realizację, odśwież dane przed kolejną próbą.')}
  finally{form.inert=false}
 }
 dlg.showModal()
}


// Prywatne dane są pobierane wyłącznie w oknie rozliczenia. Wszystkie kwoty w groszach netto.
const JobResult=(()=>{
 const cents=value=>{
  const s=String(value??'').trim().replace(',','.')
  if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(s))return null
  return Math.round(Number(s)*100)
 }
 const show=n=>n==null?'':(n/100).toFixed(2)
 function allocation(rows,total){
  const shares={}
  for(const [id,value] of rows){
   const amount=cents(value)
   if(!id||Object.hasOwn(shares,id)||!amount)return null
   shares[id]=amount
  }
  return total>0&&Object.values(shares).reduce((a,b)=>a+b,0)===total?shares:null
 }
 function calc(job,r,bills){
  const list=bills.filter(b=>!b.voided&&b.shares[job]>0)
  const crew=list.length?list.reduce((n,b)=>n+b.shares[job],0):r.no_crew?0:null
  const sale=r.sale_actual??r.sale_plan
  function balance(s,g,c,o){
   if(!s||[g,c,o].some(n=>n==null))return null
   const value=s-g-c-o
   return {value,margin:100*value/s}
  }
  const plan=balance(r.sale_plan,r.gear_plan,r.crew_plan,0)
  const actual=balance(sale,r.gear_actual,crew,r.other_actual)
  return {crew,sale,plan,actual,delta:plan&&actual?actual.value-plan.value:null}
 }
 async function fileData(file){
  if(!file)return null
  if(file.size>5*1024*1024||file.size<5)throw Error('pdf')
  const bytes=new Uint8Array(await file.arrayBuffer())
  if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('pdf')
  const blocks=[]
  for(let i=0;i<bytes.length;i+=16384)blocks.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
  return btoa(blocks.join(''))
 }
 function preset(db,x,rates){
  const data=installationData(db,x)
  const base={offer:null,variant:null,sale_plan:null,gear_plan:null,crew_plan:null,sale_actual:null,gear_actual:null,other_actual:0,note:'',no_crew:false}
  if(!data)return {base,info:'Brak zaakceptowanej oferty. Uzupełnij plan ręcznie.'}
  const {a,v}=data,t=Quote.breakdown(v,a.quote.vat)
  const gear=Quote.profit(v,a.quote.vat,rates)?.purchase
  Object.assign(base,{offer:a.id,variant:a.accepted_variant,sale_plan:t.net,gear_plan:gear??null,no_crew:v.systems.every(s=>s.rate===7)})
  if(base.no_crew)base.crew_plan=0
  return {base,info:a.title+' · '+v.name+' · sprzedaż netto za urządzenia '+Quote.money(t.equipment)+', montaż '+Quote.money(t.mounting)+', pozostałe prace '+Quote.money(t.work)}
 }
 async function open(db,x,root,esc,preferredCrew){
  if(!db.settle||!x)return
  const dlg=document.createElement('dialog')
  dlg.className='result-dialog'
  root.querySelector('.cx').append(dlg)
  const M=n=>n==null?'Do uzupełnienia':Quote.money(n)
  const button=(k,label,cls='')=>'<button type="button" class="'+cls+'" data-fin="'+k+'">'+label+'</button>'
  const field=(k,label,n,att='')=>'<label>'+label+'<input autocomplete="off" name="'+k+'" type="number" step="0.01" min="0" max="999999999.99" value="'+show(n)+'" '+att+'></label>'
  const get=k=>dlg.querySelector(k),all=k=>[...dlg.querySelectorAll(k)]
  const crewName=id=>db.contractors.find(c=>c.id===id)?.name||'Podwykonawca'
  const jobName=i=>[db.clients.find(c=>c.id===i.client_id)?.name,i.title,i.address].filter(Boolean).join(' · ')
  const heading='<div class="cx-row"><h2>Wynik inwestycji</h2>'+button('close','Zamknij')+'</div><small>'+esc(jobName(x))+' · prywatne · kwoty netto w zł</small>'
  let data,defaults,editing=null,dirty=false,changed=false,busy=false
  const close=async()=>{if(!busy&&(!(dirty||changed)||await CrmDialog.ask('Zamknąć bez zapisywania wprowadzonych zmian?')))dlg.close()}
  dlg.onclose=()=>dlg.remove()
  dlg.oncancel=e=>{e.preventDefault();close()}
  dlg.innerHTML=heading+'<p>Wczytywanie rozliczenia…</p>'
  dlg.showModal()
  dlg.onclick=e=>{if(e.target.closest('[data-fin="close"]'))close()}
  try{
   const [record,rates]=await Promise.all([db.settle(x.id,'read'),db.readAcRates()])
   if(!dlg.open)return
   data=record;defaults=preset(db,x,rates)
  }catch{
   if(dlg.open)dlg.innerHTML=heading+'<p role="alert">Nie udało się odczytać rozliczenia. Sprawdź uprawnienia lub odśwież CRM.</p>'
   return
  }
  const initial=data.result||defaults.base
  dlg.innerHTML=heading+
   '<p>'+esc(defaults.info)+'</p><div data-home><form autocomplete="off" data-main>'+
   '<h3>Plan</h3><div class="fin-fields">'+field('sale_plan','Sprzedaż netto',initial.sale_plan,'required')+field('gear_plan','Sprzęt po rabatach',initial.gear_plan)+field('crew_plan','Podwykonawca z materiałami',initial.crew_plan)+'</div>'+
   (defaults.base.offer&&data.result?button('resetPlan','Wstaw ceny z aktualnej oferty'):'')+
   '<p>Sprzęt wyceniamy według rabatów zakupowych. Koszt ekipy oszacuj razem z materiałami. Puste pole oznacza nieznany koszt.</p>'+
   '<h3>Wykonanie</h3><div class="fin-fields">'+field('gear_actual','Zakup sprzętu po promocjach',initial.gear_actual)+
   field('sale_actual','Sprzedaż po zmianie (opcjonalnie)',initial.sale_actual,'placeholder="Jak w planie"')+
   field('other_actual','Inne koszty 4Climat',initial.other_actual,'required')+'</div>'+
   button('same','Zakup sprzętu jak w planie')+
   '<label data-free><input name="no_crew" type="checkbox" '+(initial.no_crew?'checked':'')+'> Bez kosztu podwykonawcy</label>'+
   '<label>Uwagi wewnętrzne<input name="note" maxlength="500" value="'+esc(initial.note)+'" placeholder="Np. promocja lub rozszerzenie prac"></label>'+
   '<div data-balance aria-live="polite"></div><div class="cx-row"><small data-saved></small><button class="cx-main" type="submit">Zapisz rozliczenie</button></div></form>'+
   '<div class="cx-row"><h3>Faktury podwykonawców</h3>'+button('add','+ Dodaj fakturę')+'</div>'+
   '<div data-register></div></div><div data-editor hidden></div><p data-info role="status"></p>'
  const main=get('[data-main]'),f=main.elements
  let source={offer:initial.offer,variant:initial.variant}
  const report=(text,error=false)=>{const p=get('[data-info]');p.textContent=text;p.classList.toggle('fin-negative',error)}
  function values(){
   const out={...source,revision:data.result?.revision||null,no_crew:f.no_crew.checked,note:f.note.value.trim()}
   for(const k of ['sale_plan','gear_plan','crew_plan','gear_actual','sale_actual','other_actual'])out[k]=cents(f[k].value)
   return out
  }
  function balance(){
   const withCrew=data.bills.some(b=>!b.voided&&b.shares[x.id]>0)
   if(withCrew)f.no_crew.checked=false
   get('[data-free]').hidden=withCrew
   const t=calc(x.id,values(),data.bills)
   const cell=(title,n,margin)=>'<div><small>'+title+'</small><b class="'+(n<0?'fin-negative':'')+'">'+M(n)+'</b>'+(margin==null?'':'Marża '+margin.toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+'%')+'</div>'
   get('[data-balance]').innerHTML='<div class="fin-grid">'+cell(f.sale_actual.value===''?'Sprzedaż wg planu':'Sprzedaż końcowa',t.sale)+cell('Podwykonawcy łącznie',t.crew)+cell('Wynik planowany',t.plan?.value,t.plan?.margin)+cell('Wynik wg wpisanych kosztów',t.actual?.value,t.actual?.margin)+cell('Odchylenie od planu',t.delta)+'</div>'+
    (t.crew==null?'<p>Dodaj fakturę podwykonawcy. Przy fakturze zbiorczej liczymy tylko część tej inwestycji.</p>':'')+
    (f.gear_actual.value===''?'<p>Potwierdź zakup sprzętu lub wpisz faktyczny koszt.</p>':'')
   get('[data-saved]').textContent=dirty?'Niezapisane zmiany':data.result?'Zapisano rozliczenie':'Plan do zatwierdzenia'
  }
  function register(){
   get('[data-register]').innerHTML=data.bills.map((b,i)=>'<div class="fin-bill"><b>'+esc(b.number)+' · '+esc(crewName(b.contractor))+'</b><small>'+esc(b.issued)+(b.due_on?' · Termin '+esc(b.due_on):'')+' · '+(b.voided?'Anulowana':b.paid?'Opłacona':'Do zapłaty')+'</small><div class="cx-row"><span>'+M(b.shares[x.id])+' z '+M(b.total)+' · inwestycje ('+Object.keys(b.shares).length+')</span><div class="cx-buttons">'+(b.has_pdf?button('pdf-'+i,'Pobierz PDF'):'')+(b.voided?'':button('edit-'+i,'Edytuj'))+'</div></div></div>').join('')||'<p>Brak faktur przypisanych do tej inwestycji.</p>'
   balance()
  }
  function renderInvoice(b){
   editing=b||{}
   const selected=b?.contractor||preferredCrew||db.plans.find(p=>p.id===x.id)?.contractor_id
   const crews=db.contractors.filter(c=>c.active||c.id===selected)
   if(!crews.length)return report('Najpierw dodaj firmę w module Podwykonawcy.',true)
   get('[data-home]').hidden=true
   const editor=get('[data-editor]')
   editor.hidden=false
   editor.innerHTML='<form data-invoice autocomplete="off"><h3>'+(b?'Edytuj fakturę':'Nowa faktura')+'</h3><div class="fin-fields"><label>Podwykonawca<select name="contractor" required><option value="">Wybierz firmę</option>'+crews.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===selected?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label>'+
    '<label>Numer faktury<input name="number" maxlength="100" required value="'+esc(b?.number||'')+'"></label><label>Data wystawienia<input name="issued" type="date" required value="'+esc(b?.issued||'')+'"></label>'+
    '<label>Termin płatności<input name="due_on" type="date" value="'+esc(b?.due_on||'')+'"></label>'+
    field('total','Cała faktura netto',b?.total,'required')+'</div><label><input name="paid" type="checkbox" '+(b?.paid?'checked':'')+'> Faktura opłacona</label>'+
    '<label>'+(b?.has_pdf?'Zastąp załączony PDF':'PDF faktury (opcjonalnie)')+' · do 5 MB<input type="file" accept=".pdf,application/pdf" name="attachment"></label>'+
    '<h3>Podział między inwestycje</h3><div data-rows></div>'+button('split','+ Dodaj inwestycję')+'<p data-left aria-live="polite"></p>'+
    '<p>Zapis faktury działa od razu we wszystkich wskazanych inwestycjach. Dane formularza rozliczenia zapisujesz osobno.</p>'+
    '<div class="cx-buttons">'+button('cancel','Wróć')+(b?button('void','Anuluj fakturę'):'')+'<button type="submit" class="cx-main">Zapisz fakturę</button></div></form>'
   addRow(x.id,b?.shares[x.id])
   for(const [id,value] of Object.entries(b?.shares||{}))if(id!==x.id)addRow(id,value)
   left();dlg.scrollTop=0;changed=false
  }
  function addRow(id='',amount=null){
   const fixed=id===x.id
   const list=db.investments.filter(i=>fixed?i.id===x.id:i.id!==x.id)
   const fallback=id&&!list.some(i=>i.id===id)?'<option selected value="'+esc(id)+'">Inwestycja spoza listy · '+esc(id)+'</option>':''
   get('[data-rows]').insertAdjacentHTML('beforeend','<div class="fin-share"><label>Inwestycja<select required '+(fixed?'disabled':'')+'><option value="">Wybierz inwestycję</option>'+fallback+list.map(i=>'<option value="'+esc(i.id)+'" '+(id===i.id?'selected':'')+'>'+esc(jobName(i))+'</option>').join('')+'</select></label>'+field('part','Część netto',amount,'required')+(fixed?'':button('remove','Usuń'))+'</div>')
  }
  function left(){
   const rows=all('.fin-share'),form=get('[data-invoice]'),total=cents(form.elements.total.value)
   if(rows.length===1){const first=rows[0].querySelector('input');first.value=form.elements.total.value;first.readOnly=true}
   else rows[0].querySelector('input').readOnly=false
   const delta=total-rows.reduce((sum,row)=>sum+(cents(row.querySelector('input').value)||0),0)
   get('[data-left]').textContent=total==null?'Wpisz kwotę całej faktury.':delta===0?'Kwoty sumują się do wartości faktury.':(delta>0?'Pozostało do podziału · ':'Przekroczono kwotę o ')+M(Math.abs(delta))
  }
  function home(){
   changed=false;editing=null
   get('[data-home]').hidden=false;get('[data-editor]').hidden=true;get('[data-editor]').replaceChildren();register()
  }
  async function send(mode,payload){
   if(busy)return
   busy=true
   get('[data-home]').inert=true;get('[data-editor]').inert=true
   report(mode==='pdf'?'Pobieranie…':'Zapisywanie…')
   try{
    if(mode==='bill'){
     const pdf=await fileData(get('[data-invoice]').elements.attachment.files[0])
     if(pdf)payload.pdf=pdf
    }
    const result=await db.settle(x.id,mode,payload)
    if(!dlg.open)return
    if(mode==='pdf'){
     const bytes=Uint8Array.from(atob(result.base64),c=>c.charCodeAt(0))
     const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
     const a=document.createElement('a');a.href=url;a.download='Faktura-'+payload.id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
     report('Pobrano PDF.');return
    }
    if(mode!=='result'&&result.result?.revision!==data.result?.revision){
     data.bills=result.bills;home()
     report('Fakturę zapisano. Druga osoba zmieniła rozliczenie. Zamknij i otwórz ponownie okno przed kolejnym zapisem.',true)
     return
    }
    data=result
    if(mode==='result')dirty=false
    home()
    report(mode==='result'?'Zapisano rozliczenie.':mode==='void'?'Anulowano fakturę.':'Zapisano fakturę.')
   }catch(e){
    report(({pdf:'Wybierz dokument PDF do 5 MB.',duplicate:'Ta firma ma już fakturę o tym numerze.',stale:'Dane zmieniły się w innej sesji. Otwórz ponownie rozliczenie i porównaj zmiany.'})[e.message]||'Operacja nie powiodła się. Sprawdź dane, połączenie i uprawnienia.',true)
   }finally{
    busy=false;get('[data-home]').inert=false;get('[data-editor]').inert=false
   }
  }
  dlg.oninput=e=>{
   e.stopPropagation()
   if(main.contains(e.target)){dirty=true;balance()}
   else{changed=true;left()}
  }
  dlg.onchange=e=>e.stopPropagation()
  dlg.onclick=async e=>{
   e.stopPropagation()
   const b=e.target.closest('button[data-fin]')
   if(!b||busy)return
   const [k,i]=b.dataset.fin.split('-')
   report('')
   if(k==='close')return close()
   if(k==='same'){
    if(f.gear_plan.value==='')return report('Uzupełnij planowany zakup sprzętu.',true)
    f.gear_actual.value=f.gear_plan.value;dirty=true;balance()
   }
   if(k==='resetPlan'&&await CrmDialog.ask('Wstawić sprzedaż i zakup sprzętu z aktualnego wariantu? Rzeczywiste koszty pozostaną bez zmian.')){
    const p=defaults.base
    source={offer:p.offer,variant:p.variant}
    f.sale_plan.value=show(p.sale_plan);f.gear_plan.value=show(p.gear_plan);dirty=true;balance()
   }
   if(k==='add')renderInvoice()
   if(k==='edit')renderInvoice(data.bills[i])
   if(k==='pdf'){const {id,revision}=data.bills[i];return send('pdf',{id,revision})}
   if(k==='cancel'&&(!changed||await CrmDialog.ask('Odrzucić zmiany faktury?')))home()
   if(k==='split'){addRow();left();changed=true}
   if(k==='remove'){b.closest('.fin-share').remove();left();changed=true}
   if(k==='void'&&await CrmDialog.ask('Anulować fakturę we wszystkich przypisanych inwestycjach? Dokument pozostanie w historii.'))send('void',{id:editing.id,revision:editing.revision})
  }
  dlg.onsubmit=async e=>{
   e.preventDefault();e.stopPropagation()
   if(busy)return
   if(e.target===main){
    const row=values()
    if(!row.sale_plan||row.sale_actual===0||row.other_actual==null)return report('Podaj dodatnią sprzedaż i nieujemne koszty netto.',true)
    return send('result',row)
   }
   const fields=e.target.elements,total=cents(fields.total.value),number=fields.number.value.trim()
   const rows=all('.fin-share').map(r=>[r.querySelector('select').value,r.querySelector('input').value])
   const shares=allocation(rows,total)
   if(!number||!shares)return report('Sprawdź numer, różne inwestycje, dodatnie części oraz sumę kwot netto.',true)
   if((rows.length>1||Object.keys(editing.shares||{}).length>1)&&!await CrmDialog.ask('Zatwierdzić podział faktury we wszystkich wskazanych inwestycjach?'))return
   if(fields.due_on.value&&fields.due_on.value<fields.issued.value)return report('Termin płatności nie może poprzedzać wystawienia faktury.',true)
   return send('bill',{due_on:fields.due_on.value||null,id:editing.id,revision:editing.revision,number,contractor:fields.contractor.value,issued:fields.issued.value,paid:fields.paid.checked,total,shares})
  }
  register()
 }
 return {open,calc,preset,cents,allocation,fileData}
})()
if(typeof module!=='undefined')module.exports=JobResult

// Na liście pokazujemy klienta raz, zachowując pełne dane do wyszukiwania.
function taskProjects(db,clientId){
 const clients=new Map(db.clients.map(c=>[c.id,c]))
 const rows=[]
 for(const x of db.investments){
  const c=clients.get(x.client_id)
  if(!c||c.merged_into||c.archived_at||(clientId&&c.id!==clientId))continue
  const name=c.name||'Klient'
  let title=String(x.title||'').trim()
  const suffix=title.match(/\s+[-–—·]\s+(?:(?:pan|pani|państwo)\s+)?(.+)$/iu)
  if(suffix&&investmentNorm(suffix[1])===investmentNorm(name))title=title.slice(0,suffix.index)
  const address=x.address&&!investmentNorm(title).includes(investmentNorm(x.address))?x.address:''
  const index=[c.name,x.title,x.address,c.phone].map(investmentNorm).join(' ')
  rows.push({x,name,title,address,index})
 }
 const compare=new Intl.Collator('pl',{numeric:true}).compare
 return rows.sort((a,b)=>compare(a.name,b.name)||compare(a.title,b.title))
}

function taskProjectPicker(form,db,esc,onPick,linked){
 const input=form.elements.lookup,list=form.querySelector('[data-results]'),count=form.querySelector('[data-count]')
 const find=form.querySelector('[data-find]'),picked=form.querySelector('[data-picked]')
 let projects,selected=null,limit=30
 const info=t=>'<span class="task-info"><b>'+esc(t.name)+'</b><span>'+esc(t.title)+'</span>'+(t.address?'<small>'+esc(t.address)+'</small>':'')+'</span>'
 function pick(t){
  selected=t
  find.hidden=true
  picked.hidden=false
  picked.innerHTML=info(t)+(projects.length>1?'<span>Zmień</span>':'')
  picked.disabled=projects.length===1
 }
 if(linked){
  projects=taskProjects(db,linked.clientId)
  const initial=projects.length===1?projects[0]:projects.find(t=>t.x.id===linked.projectId)
  if(initial)pick(initial)
 }
 function draw(more=false){
  projects??=taskProjects(db)
  const terms=input.value.split(/\s+/).map(investmentNorm).filter(Boolean)
  const hits=projects.filter(t=>terms.every(w=>t.index.includes(w)))
  const shown=hits.slice(0,limit)
  count.textContent='Wyniki · '+hits.length
  list.innerHTML=shown.map((t,i)=>'<button type="button" data-hit-task="'+i+'">'+info(t)+'<span aria-hidden="true">›</span></button>').join('')+
   (hits.length>limit?'<button type="button" data-more-tasks>Pokaż więcej ('+(hits.length-limit)+')</button>':'')+
   (hits.length?'':'<p>'+(projects.length?'Brak wyników. Spróbuj innego nazwiska lub adresu.':'Brak dostępnych inwestycji.')+'</p>')
  list.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-more-tasks')){limit+=30;draw(true);return}
   pick(shown[Number(b.dataset.hitTask)])
   onPick()
  }
  if(more)list.children[limit-30]?.focus()
  else list.scrollTop=0
 }
 function open(){
  selected=null
  picked.hidden=true
  find.hidden=false
  limit=30
  draw()
  input.focus()
 }
 picked.onclick=()=>{selected=null;onPick()}
 input.oninput=()=>{limit=30;draw()}
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='ArrowDown'||e.key==='Enter'){
   e.preventDefault()
   const first=list.querySelector('button')
   if(e.key==='Enter'&&list.querySelectorAll('button').length===1)first?.click()
   else first?.focus()
  }
 }
 list.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const b=e.target.closest('button')
  if(e.key==='ArrowDown')b?.nextElementSibling?.focus()
  else (b?.previousElementSibling||input).focus()
 }
 return {get value(){return selected?.x},show(){if(!selected)open()}}
}

// Pobieramy wyłącznie zadania. Nie podmieniamy lokalnej wersji w trakcie zapisu lub edycji.
function taskCount(db){
 if(!db.calendarOwner)return 0
 return [db.actions,db.events||[]].reduce((n,rows)=>n+rows.filter(a=>a.assignee_id===db.calendarOwner&&!a.done).length,0)
}
async function refreshTaskRows(db,idle){
 if(!db.readTasks||!idle())return false
 const task=a=>a.kind==='Zadanie'
 const collect=()=>[db.events.filter(task),db.actions.filter(task)]
 const signature=groups=>JSON.stringify(groups.map(rows=>rows.map(a=>[a.id,a.assignee_id,a.assigned_by,a.done,a.due_at,a.ends_at,a.title,a.location,a.client_id,a.investment_id]).sort((a,b)=>a[0].localeCompare(b[0]))))
 const before=signature(collect())
 const fresh=await db.readTasks()
 if(!idle()||signature(collect())!==before)return false
 const jobs=new Map(db.investments.map(x=>[x.id,x.client_id]))
 const groups=[fresh[0],fresh[1].filter(a=>jobs.get(a.investment_id)===a.client_id)]
 if(before===signature(groups))return false
 for(const [i,key] of ['events','actions'].entries()){
  const byId=new Map(groups[i].map(a=>[a.id,a]))
  const kept=db[key].filter(a=>!task(a)||byId.has(a.id))
  for(const a of kept)if(task(a)){Object.assign(a,byId.get(a.id));byId.delete(a.id)}
  db[key]=[...byId.values(),...kept]
 }
 return true
}

function taskAssignment(db,a){
 if(!a?.assignee_id)return ''
 const name=id=>db.taskStaff?.find(p=>p.staff_id===id)?.display_name||'Pracownik'
 const by=a.assigned_by||a.created_by
 if(a.assignee_id===db.calendarOwner)return by&&by!==db.calendarOwner?'Dla Ciebie · zleca '+name(by):'Dla Ciebie'
 if(by===db.calendarOwner)return 'Zlecono · '+name(a.assignee_id)
 return 'Wykonuje '+name(a.assignee_id)+(by?' · zleca '+name(by):'')
}

// Zmiana inwestycji unieważnia poprzedni wybór i spóźnione odpowiedzi z serwera.
function taskPeoplePicker(form,db,esc,changed){
 const box=form.querySelector('[data-task-people]')
 let current='',selected='',people=[],version=0,ready=false
 function paint(){
  for(const button of box.querySelectorAll('[data-worker]')){
   button.setAttribute('aria-pressed',String(selected===button.dataset.worker))
  }
 }
 box.onclick=e=>{
  const button=e.target.closest('[data-worker]')
  if(!button)return
  selected=button.dataset.worker
  paint();changed()
 }
 async function show(client,initial=''){
  const key=client===undefined?'':client===null?'standalone':'client:'+client
  if(current===key)return
  current=key
  const serial=++version
  selected='';people=[];ready=false
  box.hidden=!key
  box.innerHTML=''
  if(!key)return
  const project=client!==null
  const label=project?'Osoba odpowiedzialna za zadanie':'Komu zlecasz zadanie?'
  box.innerHTML='<small role="status">Wczytuję listę pracowników…</small>'
  try{
   const staff=await db.taskPeople(client)
   if(serial!==version)return
   if(!Array.isArray(staff))throw Error('staff')
   if(!project)db.taskStaff=staff
   people=staff.filter(p=>p.staff_id&&p.display_name&&(project||p.staff_id!==db.calendarOwner))
   if(people.some(p=>p.staff_id===initial))selected=initial
   const entry=(id,name,initials)=>'<button type="button" data-worker="'+esc(id)+'"><span aria-hidden="true">'+esc(initials)+'</span>'+esc(name)+'</button>'
   const rows=people.map(p=>{
    const initials=p.display_name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toLocaleUpperCase('pl-PL')
    return entry(p.staff_id,p.display_name+(p.staff_id===db.calendarOwner?' (Ty)':''),initials)
   })
   if(project)rows.unshift(entry('','Bez przypisania','–'))
   box.innerHTML='<b>'+label+'</b><div class="task-people" role="group" aria-label="'+label+'">'+rows.join('')+'</div>'+
    (project?'<small>Tylko osoby z dostępem do karty klienta.</small>':people.length?'':'<small>Brak innych aktywnych pracowników.</small>')
   ready=true;paint()
  }catch{
   if(serial!==version)return
   box.innerHTML='<small role="status">Nie udało się pobrać pracowników.</small><button type="button" data-retry-people>Spróbuj ponownie</button>'
   box.querySelector('[data-retry-people]').onclick=()=>{current='';show(client,initial)}
  }
  changed()
 }
 return {show,get ready(){return ready},get value(){return selected},get valid(){return !!selected&&people.some(p=>p.staff_id===selected)}}
}

function assignTask(ctx,a){
 const {root,db,esc,render}=ctx
 if(!a||a.done||a.is_personal||a.kind!=='Zadanie'||!db.taskPeople)return
 const client=a.client_id||null
 if(!client&&a.created_by!==db.calendarOwner)return
 const dlg=root.querySelector('dialog')
 dlg.innerHTML='<form class="task-form"><h2>'+(a.assignee_id?'Zmień wykonawcę':'Przypisz zadanie')+'</h2><b class="task-subject">'+esc(a.title)+'</b>'+
  '<p>'+(client?'Zadanie pozostanie na karcie klienta.':'Po przypisaniu zadanie zobaczycie tylko Ty i wybrana osoba.')+'</p>'+
  '<div data-task-people></div><p role="alert" data-problem></p><div class="cx-buttons"><button type="button" data-cmd="cancel">Anuluj</button><button type="submit" class="cx-main" disabled>Zapisz</button></div></form>'
 const form=dlg.querySelector('form'),save=form.querySelector('[type=submit]'),problem=form.querySelector('[data-problem]')
 const picker=taskPeoplePicker(form,db,esc,()=>{
  save.disabled=!picker.ready||(!client&&!picker.valid)||picker.value===(a.assignee_id||'')
  problem.textContent=''
 })
 picker.show(client,a.assignee_id)
 const prevent=e=>e.preventDefault()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form.inert||save.disabled||!client&&!picker.valid)return
  form.inert=true
  dlg.addEventListener('cancel',prevent)
  try{
   await db.update(client?'actions':'events',a,{assignee_id:picker.value||null})
  }catch{
   problem.textContent='Nie potwierdzono przypisania. Odśwież dane i sprawdź dostęp pracownika.'
   return
  }finally{form.inert=false;dlg.removeEventListener('cancel',prevent)}
  dlg.close();render()
 }
 dlg.showModal()
}

function eventForm(root,db,esc,schedule,day,refresh,task=false,row=null,linked=null){
 const dlg=root.querySelector('dialog')
 const local=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
 const kinds=['Spotkanie','Szkolenie','Wizja','Montaż','Serwis','Kontakt','Zadanie','Inne']
 const start=row?local(new Date(row.due_at)):planDefaultTime(day)
 const paths={
  worker:'M16 21v-2a6 6 0 0 0-12 0v2M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 9v6m-3-3h6',
  personal:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
  team:'M2 20v-1a6 6 0 0 1 12 0v1M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a3.5 3.5 0 0 1 0 7m1 3a6 6 0 0 1 5 6',
  project:'M3 10 12 3l9 7v11H3zM9 21v-8h6v8',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6'
 }
 const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
 const scopes={personal:'Tylko dla mnie',...(db.taskPeople?{worker:'Pracownik'}:{}),team:'Zespół',project:'Inwestycja'}
 let kind=row?.kind||(task?'Zadanie':'Spotkanie')
 let scope=linked?'project':row?(row.is_personal?'personal':row.assignee_id?'worker':'team'):task?'personal':'team'
 const heading=row?(kind==='Zadanie'?'Edytuj zadanie':'Edytuj wydarzenie'):task?'Nowe zadanie':'Nowe wydarzenie'
 dlg.innerHTML=`<form class="task-form" autocomplete="off">
 <h2>${heading}</h2>
 ${!task&&!row?'<div class="task-kinds" role="group" aria-label="Rodzaj wydarzenia">'+kinds.map(t=>'<button type="button" data-type-task="'+t+'">'+t+'</button>').join('')+'</div>':''}
 <div class="task-scopes" role="group" aria-label="Widoczność zadania" hidden>
 ${Object.entries(scopes).map(([k,label])=>'<button type="button" data-task-scope="'+k+'">'+icon(k)+label+'</button>').join('')}</div>
 <div class="task-note" role="status"></div>
 <div data-project hidden>
  <div data-find><label>Wybierz inwestycję<span class="task-search">${icon('search')}<input type="search" name="lookup" placeholder="Klient, inwestycja, adres lub telefon" maxlength="160"></span></label>
   <small data-count role="status"></small><div data-results role="group" aria-label="Dostępne inwestycje"></div>
  </div>
  <button type="button" data-picked hidden></button>
 </div>
 <div data-task-people hidden></div>
 <div data-task-fields>
  <label><span data-title></span><input name="title" value="${esc(row?.title)}"></label>
  <div class="task-dates">
   <label>Termin<input name="start" type="datetime-local" value="${start}"></label>
   <label data-extra>Koniec (opcjonalnie)<input name="end" type="datetime-local" value="${row?.ends_at?local(new Date(row.ends_at)):''}"></label>
  </div>
  <label data-extra>Miejsce lub link do spotkania (opcjonalnie)<input name="location" maxlength="250" value="${esc(row?.location)}"></label>
 </div>
 <p role="alert"></p>
 <div class="cx-buttons"><button type="button" data-cmd="cancel">Anuluj</button><button type="submit" class="cx-main">Zapisz</button></div></form>`
 const form=dlg.querySelector('form'),el=form.elements
 const q=s=>form.querySelector(s),all=s=>form.querySelectorAll(s)
 const error=msg=>q('[role=alert]').textContent=msg
 const save=q('[type=submit]'),fields=q('[data-task-fields]')
 const picker=taskProjectPicker(form,db,esc,()=>{
  sync()
  if(picker.value)(kind==='Zadanie'?el.title:save).focus()
 },linked)
 const ready=()=>{save.disabled=scope==='project'&&!picker.value||scope==='worker'&&!row&&!people.valid}
 const people=taskPeoplePicker(form,db,esc,()=>{error('');ready()})
 const drafts=new Map()
 function change(nextKind,nextScope){
  if(row||linked||kind===nextKind&&scope===nextScope)return
  // Zachowaj osobny szkic dla każdej widoczności. Prywatny opis nie trafia do zadania zespołu.
  const names=['title','start','end','location']
  drafts.set(kind+scope,names.map(k=>el[k].value))
  kind=nextKind;scope=nextScope
  const draft=drafts.get(kind+scope)||['',start,'','']
  names.forEach((k,i)=>el[k].value=draft[i])
  sync()
 }
 function sync(){
  const job=kind==='Zadanie',project=scope==='project',waiting=project&&!picker.value
  error('')
  for(const b of all('[data-type-task]'))b.setAttribute('aria-pressed',String(b.dataset.typeTask===kind))
  q('.task-scopes').hidden=!!row||!!linked||!job
  for(const b of all('[data-task-scope]'))b.setAttribute('aria-pressed',String(b.dataset.taskScope===scope))
  const note=q('.task-note')
  note.innerHTML=icon(scope)+(scope==='personal'?'To zadanie widzisz tylko Ty.':scope==='worker'?(row?esc(taskAssignment(db,row)):'Zadanie zobaczycie tylko Ty i wybrana osoba.'):project?'Wpis zobaczą osoby z dostępem do karty klienta.':'Wpis będzie widoczny dla całego zespołu.')
  q('[data-project]').hidden=!project
  fields.hidden=waiting||project&&!job
  q('[data-title]').textContent=job?'Co trzeba zrobić?':'Nazwa wydarzenia'
  el.title.placeholder=job?'Np. Sprawdzić dostępność urządzeń':'Wpisz nazwę'
  el.title.maxLength=project?160:200
  el.title.required=el.start.required=!fields.hidden
  el.title.disabled=el.start.disabled=fields.hidden
  for(const extra of all('[data-extra]'))extra.hidden=project
  el.end.disabled=el.location.disabled=project
  people.show(!row&&job&&db.taskPeople?(scope==='worker'?null:project?picker.value?.client_id:undefined):undefined)
  ready()
  save.textContent=project&&!job?'Dalej':row?'Zapisz zmiany':scope==='worker'?'Zleć zadanie':job?'Zapisz zadanie':'Zapisz'
  if(waiting)picker.show()
 }
 for(const b of all('[data-task-scope]'))b.onclick=()=>change(kind,b.dataset.taskScope)
 for(const b of all('[data-type-task]'))b.onclick=()=>{
  const next=b.dataset.typeTask
  if(kind!==next)change(next,next==='Zadanie'?'personal':['Kontakt','Wizja','Serwis','Montaż'].includes(next)?'project':'team')
 }
 form.oninput=()=>error('')
 const prevent=e=>e.preventDefault()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form.inert)return
  const project=scope==='project'?picker.value:null
  if(scope==='project'){
   if(!project||(linked&&project.client_id!==linked.clientId)||!db.investments.includes(project)||!db.clients.some(c=>c.id===project.client_id&&!c.archived_at&&!c.merged_into))return error('Wybierz dostępną inwestycję.')
   if(kind!=='Zadanie'){dlg.close();return schedule(project.id,kind,day)}
  }
  const title=el.title.value.trim()
  if(!title)return error('Podaj nazwę.')
  const from=new Date(el.start.value),end=!project&&el.end.value?new Date(el.end.value):null
  if(!Number.isFinite(+from)||local(from)!==el.start.value)return error('Sprawdź termin rozpoczęcia.')
  if(end&&(!Number.isFinite(+end)||local(end)!==el.end.value||end<=from))return error('Koniec musi przypadać po rozpoczęciu.')
  if(!row&&scope==='worker'&&!people.valid)return error('Wybierz osobę odpowiedzialną.')
  const item={kind,title,due_at:from.toISOString()}
  if(!row&&(scope==='worker'||project)&&people.valid)item.assignee_id=people.value
  form.inert=true
  dlg.addEventListener('cancel',prevent)
  try{
   if(project){
    await db.create('actions',{...item,id:crypto.randomUUID(),client_id:project.client_id,investment_id:project.id,
     created_at:new Date().toISOString(),amount_cents:null,done:false,source_key:null})
   }else{
    item.location=el.location.value.trim()
    item.ends_at=end?.toISOString()||null
    if(row)await db.update('events',row,item)
    else await db.create('events',{...item,id:crypto.randomUUID(),done:false,is_personal:scope==='personal'})
   }
  }catch{return error('Nie udało się potwierdzić zapisu. Sprawdź połączenie i uprawnienia.')}
  finally{form.inert=false;dlg.removeEventListener('cancel',prevent)}
  dlg.close()
  refresh(el.start.value.slice(0,10),project?.id)
 }
 sync()
 dlg.showModal()
 if(linked&&!picker.value)el.lookup.focus()
 else if(task||row)el.title.focus()
}

function crewEmails(value){
 const addresses=[],unique=new Set()
 const bad=()=>{throw Error('crew-email')}
 for(let token of String(value??'').trim().split(/[,;\r\n]+/)){
  token=token.trim()
  if(!token)continue
  const wrapper=token.match(/^[^<>@]*<\s*([^<>]+?)\s*>$/)
  if(wrapper)token=wrapper[1]
  token=token.replace(/^mailto:/i,'').trim()
  const pieces=token.split('@'),local=pieces[0],host=pieces[1]?.toLowerCase().normalize('NFC')
  if(pieces.length!==2||token.length>254||!local||local.length>64||!host||host.length>253)bad()
  if(!/^[\p{L}\p{N}.!#$%&'*+/=?^_{|}~\x60-]+$/u.test(local)||/^\.|\.$|\.\./.test(local))bad()
  const labels=host.split('.')
  if(labels.length<2||labels.some(v=>!v||v.length>63||!/^[\p{L}\p{N}-]+$/u.test(v)||v.startsWith('-')||v.endsWith('-')))bad()
  const ascii=crewMailHost(host),key=local.toLowerCase()+'@'+ascii
  if(ascii.length+local.length+1>254||ascii.split('.').some(v=>v.length>63))bad()
  if(!unique.has(key))addresses.push(local+'@'+labels.map(crewPolishLabel).join('.'))
  unique.add(key)
 }
 if(!addresses.length&&String(value??'').trim())bad()
 return addresses
}
function crewMailHost(host){
 if(!/[^\x00-\x7f]|(?:^|\.)xn--/.test(host))return host
 let ascii
 try{ascii=new URL('https://'+host).hostname}catch{throw Error('crew-email')}
 if(!/(?:^|\.)xn--/.test(ascii))throw Error('crew-email')
 return ascii
}
// RFC 3492. Display Polish labels only after an exact browser IDNA round trip.
function crewPolishLabel(label){
 if(!label.startsWith('xn--'))return label
 const invalid=()=>{throw Error('crew-email')}
 const input=label.slice(4),cut=input.lastIndexOf('-'),out=cut<0?[]:[...input.slice(0,cut)]
 let p=cut+1,n=128,i=0,bias=72
 while(p<input.length){
  const start=i
  for(let k=36,w=1;;k+=36){
   if(p>=input.length)invalid()
   const digit='abcdefghijklmnopqrstuvwxyz0123456789'.indexOf(input[p++])
   if(digit<0)invalid()
   i+=digit*w
   if(!Number.isSafeInteger(i))invalid()
   const t=Math.max(1,Math.min(26,k-bias))
   if(digit<t)break
   w*=36-t
  }
  const size=out.length+1
  let d=Math.floor((i-start)/(start?2:700))
  d+=Math.floor(d/size)
  bias=0
  while(d>455){d=Math.floor(d/35);bias+=36}
  bias+=Math.floor(36*d/(d+38))
  n+=Math.floor(i/size)
  if(n<160||n>0x10ffff||(n>=0xd800&&n<=0xdfff))invalid()
  i%=size
  out.splice(i++,0,String.fromCodePoint(n))
 }
 const shown=out.join('')
 try{if(new URL('https://'+shown+'.pl').hostname!==label+'.pl')invalid()}catch{invalid()}
 return /^[a-z0-9ąćęłńóśźż-]+$/.test(shown)?shown:label
}
function crewEmailText(value){
 try{return crewEmails(value).join(', ')}catch{return value||''}
}
function crewMailReview(list,previous){
 const changes=[]
 list.forEach((email,index)=>{
  const [local,host]=email.split('@')
  if(previous.includes(email)||!/[^\x00-\x7f]|(?:^|\.)xn--/.test(host))return
  const plain=host.replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const polish=/^[a-z0-9.ąćęłńóśźż-]+$/.test(host)&&!/(?:^|\.)xn--/.test(host)
  changes.push({email,index,alternative:polish&&host!==plain?local+'@'+plain:''})
 })
 return changes
}
function crewEmailHtml(value,esc){
 try{
  return crewEmails(value).map(v=>{
   const [local,host]=v.split('@')
   return '<a href="mailto:'+esc(encodeURIComponent(local)+'@'+crewMailHost(host))+'">'+esc(v)+'</a>'
  }).join('')||'—'
 }catch{return esc(value)}
}
async function persistCrew(request,db,c,row){
 const id=c?.id||row.id,base='/rest/v1/crm_contractors',path=base+'?id=eq.'+encodeURIComponent(id)
 let written
 try{
  written=await request(c?path+'&revision=eq.'+encodeURIComponent(c.revision):base,c?'PATCH_STRICT':'POST',row)
 }catch(err){
  if(['crew-duplicate','crew-access','crew-schema'].includes(err.message))throw err
  // A lost response can follow a committed write. Check the same id and revision before retrying.
  written=null
 }
 if(written&&(!Array.isArray(written)||written.length!==1||written[0].revision!==row.revision||written[0].id!==id))throw Error('crew-conflict')
 const records=await request(path+'&select=*')
 const saved=records?.[0]
 if(!saved||saved.id!==id||saved.revision!==row.revision)throw Error(written||saved&&saved.revision!==c?.revision?'crew-conflict':'crew-unknown')
 if(Object.keys(row).some(k=>row[k]!==saved[k]))throw Error('crew-mismatch')
 if(c)Object.assign(c,saved)
 else db.contractors.push(saved)
 return saved
}

function serviceAgenda(db){return typeof ServiceDesk==='undefined'?[]:ServiceDesk.agenda(db)}
function operationsPage(page,ctx){
 const {root,db,esc,button,stages,line,latest,update,render,schedule}=ctx
 const search=(s,q)=>String(s).toLowerCase().includes(q.trim().toLowerCase())
 const select=(label,list)=>'<select aria-label="'+label+'"><option value="">'+label+'</option>'+list.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'
 const base=(header,filters)=>{
  root.innerHTML='<div class="cx ops"><div class="cx-row"><h1>'+header+'</h1></div><div class="ops-bar">'+filters+'</div><div class="ops-view"></div><dialog></dialog></div>'
  return root.querySelector('.ops-view')
 }
 const empty='<p class="cx-empty">Brak wyników dla wybranych filtrów.</p>'
 if(page==='Serwis'){
  if(typeof ServiceDesk==='undefined'){base(page,'').textContent='Nie udało się wczytać modułu serwisowego. Odśwież stronę.';return}
  return ServiceDesk.mount(ctx)
 }
 if(page==='Podwykonawcy'){
  if(typeof CrewDesk==='undefined'){base(page,'').textContent='Nie udało się wczytać modułu. Odśwież stronę.';return}
  return CrewDesk.mount(page,ctx,base,select,search,empty)
 }
 if(page==='Lejek sprzedaży')return salesBoard(ctx,base,select,empty)
 return planPage(page,ctx,base)
}

function validPlanTime(value){
 const d=new Date(value)
 return Number.isFinite(+d)&&planDay(d)+'T'+d.toTimeString().slice(0,5)===value
}
function planDefaultTime(day){
 const min=new Date(Math.ceil((Date.now()+600000)/900000)*900000)
 if(day!==planDay(new Date()))return day+'T10:00'
 return planDay(min)+'T'+(min.getHours()>=10?min.toTimeString().slice(0,5):'10:00')
}
function planDay(d){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function planState(){
 const filters=()=>({query:'',kind:'',owner:'',firm:'',status:'',limit:30})
 return {calendar:{...filters(),week:false},tasks:filters()}
}
function planItems(db,calendar,privateItems=[],now=new Date()){
 const clients=new Map(db.clients.map(c=>[c.id,c])),projects=new Map(db.investments.map(x=>[x.id,x]))
 const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
 const items=[]
 function add(a,source,firm=''){
  const at=Date.parse(a.due_at)
  if(!Number.isFinite(at))return
  const x=source==='client'?projects.get(a.investment_id):null,c=x&&clients.get(x.client_id)
  if(source==='client'&&(!c||a.client_id!==x.client_id))return
  const end=Date.parse(a.ends_at),running=!a.done&&at<=now&&end>now
  const status=a.done?'closed':at<now&&!running?'late':at<tomorrow?'today':'later'
  const start=planDay(new Date(at)),last=end>at?planDay(new Date(end-1)):start
  const owner=c?(pendingOwner(c)?'pending':c.owner_id):source
  const assignment=taskAssignment(db,a)
  const mine=!!a.assignee_id&&a.assignee_id===db.calendarOwner
  const sent=!!a.assignee_id&&!mine&&(a.assigned_by||a.created_by)===db.calendarOwner
  const heading=assignment?[assignment,c?.name].filter(Boolean).join(' · '):c?.name||(source==='private'?'Google · prywatne':source==='personal'?'Tylko dla mnie':'Zespół')
  const index=[a.kind,a.title,a.location,heading,x?.title,x?.address,c?.phone,c&&clientOwner(c,db),firm].map(investmentNorm).join(' ')
  items.push({a,x,c,at,start,last,source,status,heading,owner,firm,index,running,mine,sent})
 }
 for(const a of db.actions)if(a.due_at)add(a,'client')
 for(const a of serviceAgenda(db))add(a,'client',a.firm)
 for(const e of db.events||[])add(e,e.is_personal?'personal':e.assignee_id?'worker':'team')
 for(const p of db.plans||[]){
  if(!p.scheduled_at||(!calendar&&(!p.confirmed||p.finished)))continue
  const x=projects.get(p.id)
  if(!x||!installationData(db,x)?.plan)continue
  const firm=db.contractors?.find(t=>t.id===p.contractor_id)?.name||p.contractor||''
  add({installation:true,id:p.id,kind:'Montaż',investment_id:x.id,client_id:x.client_id,due_at:p.scheduled_at,done:p.finished,
   title:[firm,p.finished?'Zakończony':p.confirmed?'Potwierdzony':'Wstępny'].filter(Boolean).join(' · ')},'client',firm)
 }
 if(calendar)for(const e of privateItems)add(e,'private')
 return items.sort((a,b)=>a.at-b.at)
}
function planFilter(items,state){
 const words=state.query.split(/\s+/).map(investmentNorm)
 return items.filter(t=>(!state.kind||t.a.kind===state.kind)&&(!state.firm||t.firm===state.firm)&&
  (!state.owner||t.owner===state.owner||state.owner==='inbox'&&t.mine||state.owner==='outbox'&&t.sent)&&words.every(w=>t.index.includes(w)))
}
function planCanMove(a){
 return !a.installation&&!a.serviceSystem&&!a.done&&a.due_at&&['Kontakt','Wizja','Serwis','Zadanie'].includes(a.kind)
}
function planMove(ctx,a,complete){
 if(!a||!planCanMove(a))return
 const {root,esc,button,db}=ctx,dlg=root.querySelector('dialog'),old=new Date(a.due_at)
 const local=d=>planDay(d)+'T'+d.toTimeString().slice(0,5)
 dlg.innerHTML='<form class="plan-move"><h2>Przełóż termin</h2><b>'+esc(a.title)+'</b><p>Obecny termin · '+old.toLocaleString('pl-PL')+'</p>'+
 '<label>Nowy termin<input name="slot" type="datetime-local" value="'+local(old)+'" required></label>'+
 '<div class="cx-buttons"><button type="button" data-shift-day="1">Jutro</button><button type="button" data-shift-day="7">Za 7 dni</button></div>'+
 '<p role="alert"></p><div class="cx-buttons">'+button('Anuluj','cancel')+'<button class="cx-main" type="submit">Zapisz termin</button></div></form>'
 const form=dlg.querySelector('form'),slot=form.elements.slot,msg=form.querySelector('[role=alert]')
 form.querySelectorAll('[data-shift-day]').forEach(b=>b.onclick=()=>{
  const d=new Date();d.setDate(d.getDate()+Number(b.dataset.shiftDay));slot.value=planDay(d)+'T'+(slot.value.slice(11)||local(old).slice(11))
  msg.textContent=''
 })
 form.onsubmit=async e=>{
  e.preventDefault()
  const date=new Date(slot.value)
  if(!(date>Date.now())||local(date)!==slot.value){msg.textContent='Wybierz prawidłowy termin w przyszłości.';return}
  if(local(old)===slot.value){msg.textContent='Wybierz inny termin.';return}
  form.inert=true
  try{
   await db.update('actions',a,{due_at:date.toISOString()})
   dlg.close();complete(planDay(date))
  }catch{msg.textContent='Nie potwierdzono zmiany. Sprawdź dostęp i odśwież dane przed ponowną próbą.'}
  finally{form.inert=false}
 }
 dlg.showModal()
}
function planPage(page,ctx,base){
 const {root,db,esc,button,schedule,planner}=ctx
 const calendar=page==='Kalendarz',state=calendar?planner.calendar:planner.tasks
 const statuses={late:'Po terminie',today:'Na dziś',later:'Od jutra',closed:'Zamknięte'}
 let personal=calendar&&db.calendarOwner?privateSessions.get(db)?.items||[]:[]
 let day=db.calendarDay?new Date(db.calendarDay+'T12:00'):new Date()
 const data=()=>planItems(db,calendar,personal)
 const options=list=>list.map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')
 const kinds=['Kontakt','Wizja','Zadanie','Montaż','Serwis','Spotkanie','Szkolenie','Inne',...(calendar&&db.calendarOwner?['Google']:[])]
 const staff=(db.clientStaff||[]).map(t=>[t.staff_id,t.display_name])
 const firms=[...new Set(data().map(t=>t.firm).filter(Boolean))]
 const dropdown=(key,label,list)=>'<select data-part="'+key+'" aria-label="'+label+'"><option value="">'+label+'</option>'+options(list)+'</select>'
 const view=base(page,'<input type="search" data-part="query" aria-label="Szukaj w planie" placeholder="Klient, adres, temat, telefon…">'+
  dropdown('kind','Wszystkie rodzaje',kinds.map(k=>[k,k]))+
  dropdown('owner',staff.length?'Opiekun lub widoczność':'Widoczność',[['inbox','Przypisane mi'],['outbox','Zlecone przeze mnie'],['personal','Tylko dla mnie'],['team','Zespół'],...staff,...(staff.length?[['pending','Do przydzielenia']]:[])])+
  (firms.length?dropdown('firm','Wszyscy podwykonawcy',firms.map(k=>[k,k])):'')+
  (calendar?dropdown('status','Wszystkie wpisy',[['open','Otwarte'],['closed','Zamknięte']]):'')+'<button data-reset-plan>Wyczyść</button>')
 const bar=root.querySelector('.ops-bar'),head=root.querySelector('.cx-row'),dlg=root.querySelector('dialog')
 bar.classList.add('plan-filters')
 head.insertAdjacentHTML('beforeend','<div class="cx-buttons">'+button(calendar?'Zadania':'Kalendarz','page',calendar?'Zadania':'Kalendarz')+(calendar?'<button class="cx-main" data-new-event>+ Dodaj wydarzenie</button>':button('+ Dodaj zadanie','newTask','','cx-main'))+'</div>')
 function reset(){
  Object.assign(state,{query:'',kind:'',firm:'',owner:'',status:'',limit:30})
  bar.querySelectorAll('[data-part]').forEach(el=>el.value='')
 }
 for(const field of ['query','kind','owner','firm',...(calendar?['status']:[])]){
  const el=bar.querySelector('[data-part="'+field+'"]')
  if(!el){state[field]='';continue}
  el.value=state[field]
  if(el.selectedIndex===-1)state[field]=el.value=''
  el[el.tagName==='SELECT'?'onchange':'oninput']=()=>{state[field]=el.value;state.limit=30;draw()}
 }
 bar.querySelector('[data-reset-plan]').onclick=()=>{reset();draw()}
 const time=d=>new Date(d).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
 const stamp=d=>new Date(d).toLocaleDateString('pl-PL',{day:'numeric',month:'short',year:'numeric'})
 function line(t){
  const {a,x,c,source,status,heading,running}=t
  const standalone=source==='team'||source==='personal'||source==='worker',priv=source==='private'
  const flag=priv?'Google':running?'W toku':a.done?(a.source_key?.startsWith('follow:')&&!a.contacted_at?'Zamknięte':'Wykonano'):statuses[status]
  const date=priv&&a.display==='Cały dzień'?'Cały dzień':time(t.at)+(a.ends_at&&t.start===planDay(new Date(a.ends_at))?' – '+time(a.ends_at):'')
  const details=[heading,x?.title,x?.address,a.location].filter(Boolean).join(' · ')
  const canAssign=db.taskPeople&&a.kind==='Zadanie'&&!a.done&&!a.is_personal&&!priv&&
   (c?!c.archived_at&&!c.merged_into:standalone&&a.created_by===db.calendarOwner)
  const assign=canAssign?button(a.assignee_id?'Zmień osobę':'Przypisz',c?'assignAction':'assignEvent',a.id):''
  const actions=priv?'<button data-private="'+personal.indexOf(a)+'">Otwórz</button>':
   standalone?button('Edytuj','editEvent',a.id)+button(a.done?'Przywróć':'Wykonano','doneEvent',a.id):
   button('Karta','pick',x.id)+(a.serviceSystem?button('Serwis','serviceOpen',a.serviceSystem):a.installation?button('Realizacja','installation',x.id):
    (planCanMove(a)?'<button data-postpone="'+esc(a.id)+'">Przełóż</button>':'')+(!a.done?button('Wykonano','done',a.id):''))
  const end=a.ends_at&&t.start!==planDay(new Date(a.ends_at))?'Do '+stamp(a.ends_at)+' · '+time(a.ends_at):''
  return '<section class="plan-row '+(priv?'private':status)+'"><div class="plan-time"><b>'+date+'</b><small>'+stamp(t.at)+'</small></div><div class="plan-body"><small>'+esc(a.kind)+' · '+flag+'</small><b>'+esc(a.title)+'</b><small>'+esc(details)+'</small>'+
   (end?'<small>'+esc(end)+'</small>':'')+(c&&c.phone?clientPhone(c,esc):'')+'</div><div class="cx-buttons">'+assign+actions+'</div></section>'
 }
 function tasks(pool){
  const counts={open:0,late:0,today:0,later:0,closed:0}
  for(const t of pool){counts[t.status]++;if(!t.a.done)counts.open++}
  const group=state.status||'open'
  const list=pool.filter(t=>group==='open'?!t.a.done:t.status===group)
  if(group==='closed')list.reverse()
  const focused=state.focus?list.findIndex(t=>t.a.kind==='Zadanie'&&t.a.id===state.focus.task&&
    (state.focus.source==='project'?t.source==='client':['personal','worker','team'].includes(t.source))):-1
  state.focus=null
  if(focused>=0)state.limit=Math.max(state.limit,focused+1)
  const labels={open:'Otwarte',...statuses}
  view.innerHTML='<div class="plan-counts">'+Object.entries(labels).map(([k,label])=>'<button data-plan-group="'+k+'" aria-pressed="'+(k===group)+'">'+label+'<b>'+counts[k]+'</b></button>').join('')+'</div>'+
    '<article class="plan-board"><div class="cx-row"><h2>'+labels[group]+' <em>'+list.length+'</em></h2><small>'+(group==='closed'?'Według terminu, od najnowszych':'Według terminu, od najwcześniejszych')+'</small></div>'+
    (list.slice(0,state.limit).map(line).join('')||'<p class="cx-empty">Brak działań dla wybranych filtrów.</p>')+
    (list.length>state.limit?'<button data-next-plan>Pokaż więcej ('+(list.length-state.limit)+')</button>':'')+'</article>'
  if(focused>=0){
   const el=view.querySelectorAll('.plan-row')[focused]
   el.dataset.taskFocus='';el.tabIndex=-1
   el.taskRef={task:list[focused].a.id,source:list[focused].source==='client'?'project':'event'}
   if(!root.crmTrail?.restoring)requestAnimationFrame(()=>{if(el.isConnected){el.focus({preventScroll:true});el.scrollIntoView({block:'center'})}})
  }
  view.querySelectorAll('[data-plan-group]').forEach(b=>b.onclick=()=>{state.status=b.dataset.planGroup;state.limit=30;draw()})
  const more=view.querySelector('[data-next-plan]')
  if(more)more.onclick=()=>{state.limit+=30;draw()}
 }
 function addEvent(){
  eventForm(root,db,esc,schedule,planDay(day),key=>{
   day=new Date(key+'T12:00');reset();draw()
   if(typeof crmNavigation!=='undefined')crmNavigation.assigned(taskCount(db))
  })
 }
 function month(pool){
  const week=state.week
  const rows=pool.filter(t=>!state.status||(state.status==='closed'?t.a.done:!t.a.done))
  const y=day.getFullYear(),m=day.getMonth(),first=new Date(y,m,week?day.getDate():1,12)
  const offset=(first.getDay()+6)%7
  db.calendarDay=planDay(day)
  const today=planDay(new Date())
  const on=k=>rows.filter(t=>t.start<=k&&t.last>=k)
  const picked=on(db.calendarDay)
  const count=week?7:Math.ceil((offset+new Date(y,m+1,0).getDate())/7)*7
  const cells=Array.from({length:count},(_,i)=>{
   const d=new Date(y,m,first.getDate()+i-offset,12),k=planDay(d),list=on(k)
   return '<button data-day="'+k+'" aria-label="'+stamp(d)+', wpisów '+list.length+'" aria-pressed="'+(k===db.calendarDay)+'" class="'+(k===db.calendarDay?'picked':d.getMonth()!==m&&!week?'muted':'')+(k===today?' current-day':'')+'"><b>'+d.getDate()+'</b>'+
    list.slice(0,2).map(t=>'<span data-kind="'+esc(t.a.kind)+'" class="'+(t.a.done?'closed':'')+'">'+(t.a.display==='Cały dzień'?'Cały dzień':k>t.start?'Trwa':time(t.at))+' '+esc(t.a.kind)+' · '+esc(t.c?.name||t.a.title)+'</span>').join('')+
    (list.length>2?'<small>+'+(list.length-2)+'</small>':'')+'</button>'
  })
  const title=week?stamp(new Date(y,m,day.getDate()-offset))+' – '+stamp(new Date(y,m,day.getDate()+6-offset)):day.toLocaleDateString('pl-PL',{month:'long',year:'numeric'})
  const unit=week?'tydzień':'miesiąc'
  view.innerHTML='<div class="plan-nav"><button data-prev aria-label="Poprzedni '+unit+'">‹</button><b data-month>'+title+'</b><button data-next aria-label="Następny '+unit+'">›</button><button data-now>Dzisiaj</button><div><button data-span="month" aria-pressed="'+!week+'">Miesiąc</button><button data-span="week" aria-pressed="'+week+'">Tydzień</button></div></div>'+
   '<div class="plan-layout '+(week?'plan-week':'')+'"><div class="cal">'+['Pon','Wt','Śr','Czw','Pt','Sob','Ndz'].map(n=>'<b>'+n+'</b>').join('')+cells.join('')+'</div>'+
   '<article class="plan-board"><div class="cx-row"><h2 aria-live="polite">'+day.toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'})+' <em>'+picked.length+'</em></h2><button data-plan>+ Dodaj na ten dzień</button></div>'+
   (picked.map(line).join('')||'<p class="cx-empty">Brak wpisów na ten dzień przy wybranych filtrach.</p>')+'</article></div>'
  if(db.calendarOwner)personalCalendar(db,view,day,esc,items=>{personal=items;draw()})
  view.querySelector('[data-plan]').onclick=addEvent
  view.querySelectorAll('[data-day]').forEach(b=>b.onclick=e=>{
   day=new Date(b.dataset.day+'T12:00');draw()
   if(!e.detail)view.querySelector('.picked').focus({preventScroll:true})
  })
  view.querySelectorAll('[data-span]').forEach(b=>b.onclick=()=>{state.week=b.dataset.span==='week';draw()})
  view.querySelector('[data-now]').onclick=()=>{day=new Date();draw()}
  for(const [key,n] of [['prev',-1],['next',1]])view.querySelector('[data-'+key+']').onclick=()=>{
   day=week?new Date(y,m,day.getDate()+n*7,12):new Date(y,m+n,1,12);draw()
  }
 }
 function draw(){
  const pool=planFilter(data(),state)
  if(calendar)month(pool);else tasks(pool)
  view.querySelectorAll('[data-postpone]').forEach(b=>b.onclick=()=>planMove(ctx,db.actions.find(a=>a.id===b.dataset.postpone),key=>{
   if(calendar)day=new Date(key+'T12:00')
   draw()
   const notice=document.createElement('p');notice.className='customer-saved';notice.setAttribute('role','status')
   notice.textContent='Zapisano nowy termin · '+new Date(db.actions.find(a=>a.id===b.dataset.postpone).due_at).toLocaleString('pl-PL')
   view.prepend(notice)
  }))
 }
 if(calendar)head.querySelector('[data-new-event]').onclick=addEvent
 draw()
}

const privateSessions=new WeakMap()
function personalCalendar(db,view,day,esc,show){
 const panel=document.createElement('article')
 panel.className='plan-google'
 view.prepend(panel)
 const state=privateSessions.get(db)||{list:[],items:[]}
 privateSessions.set(db,state)
 const key='4c.google.id.'+db.calendarOwner
 const month=day.getFullYear()+'-'+day.getMonth()
 const base='https://www.googleapis.com/calendar/v3/'
 const path=()=> 'calendars/'+encodeURIComponent(state.id)+'/events'
 const live=()=>panel.isConnected&&privateSessions.get(db)===state
 const stop=()=>{clearTimeout(state.timer);privateSessions.delete(db);show([])}
 panel.innerHTML='<b>Google · tylko dla mnie</b> <span role="status"></span><div></div>'
 const msg=panel.querySelector('span'),box=panel.querySelector('div')
 const fail=()=>{if(live())msg.textContent='Nie udało się połączyć. Sprawdź dostęp i spróbuj ponownie.'}
 async function api(url,options={}){
  const res=await fetch(base+url,{...options,cache:'no-store',headers:{Authorization:'Bearer '+state.token,'Content-Type':'application/json'}})
  if(res.status===401&&live())stop()
  if(!res.ok)throw Error('Google')
  return res.json()
 }
 async function pages(url){
  let token,rows=[]
  do{
   const data=await api(url+(token?'&pageToken='+encodeURIComponent(token):''))
   rows.push(...data.items||[])
   token=data.nextPageToken
  }while(token&&live())
  return rows
 }
 async function refresh(){
  const y=day.getFullYear(),m=day.getMonth()
  msg.textContent='Pobieranie…'
  const data=await pages(path()+'?'+new URLSearchParams({singleEvents:true,orderBy:'startTime',timeMin:new Date(y,m,-6).toISOString(),timeMax:new Date(y,m+1,15).toISOString(),fields:'nextPageToken,items(summary,start,end,htmlLink)'}))
  if(!live())return
  state.month=month
  state.items=data.map(e=>({private:true,kind:'Google',title:e.summary||'Zajęty',due_at:e.start.dateTime||e.start.date+'T00:00',ends_at:e.end.dateTime||e.end.date+'T00:00',display:e.start.date?'Cały dzień':new Date(e.start.dateTime).toLocaleString('pl-PL')+' – '+new Date(e.end.dateTime).toLocaleString('pl-PL'),url:e.htmlLink}))
  show(state.items)
 }
 if(!state.token){
  box.innerHTML='<details><summary>Połącz Kalendarz Google</summary><p>Wybierz własny kalendarz. Wpisy pozostają w Google. Zespół nie zobaczy ich przez CRM.</p><label>Publiczny identyfikator klienta Google<input placeholder="…apps.googleusercontent.com"></label><button disabled>Połącz z Google</button></details>'
  const d=box.firstChild,input=box.querySelector('input'),btn=box.querySelector('button')
  input.value=localStorage.getItem(key)||''
  d.ontoggle=()=>{
   if(!d.open)return
   if(window.google?.accounts?.oauth2){btn.disabled=false;return}
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.onload=()=>btn.disabled=false
   script.onerror=fail
   document.head.append(script)
  }
  btn.onclick=()=>{
   const id=input.value.trim()
   if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)){msg.textContent='Sprawdź identyfikator aplikacji.';return}
   localStorage.setItem(key,id)
   google.accounts.oauth2.initTokenClient({client_id:id,scope:'https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/calendar.events.owned',prompt:'select_account',error_callback:fail,callback:async r=>{
    if(!live())return
    if(!r.access_token)return fail()
    state.token=r.access_token
    try{
     state.list=await pages('users/me/calendarList?minAccessRole=owner&fields=nextPageToken,items(id,summary)')
     if(live())show([])
    }catch{state.token=null;fail()}
   }}).requestAccessToken()
  }
  return
 }
 if(!state.until)state.until=Date.now()+3300000
 clearTimeout(state.timer)
 state.timer=setTimeout(()=>{if(live())stop();else privateSessions.delete(db)},Math.max(0,state.until-Date.now()))
 box.innerHTML='<select aria-label="Mój kalendarz"><option value="">Wybierz swój kalendarz</option>'+state.list.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.summary)+'</option>').join('')+'</select><button>Rozłącz w CRM</button>'
 const sel=box.querySelector('select')
 sel.value=state.id||''
 sel.onchange=()=>{state.id=sel.value;state.month=null;state.items=[];show([])}
 box.querySelector('button').onclick=stop
 if(!state.id)return
 const reload=document.createElement('button')
 reload.textContent='Odśwież Google'
 reload.onclick=()=>refresh().catch(fail)
 box.append(reload)
 if(month!==state.month){refresh().catch(fail);return}
 view.querySelectorAll('[data-private]').forEach(b=>b.onclick=()=>{
  const url=state.items[b.dataset.private]?.url
  if(/^https:\/\/(calendar|www)\.google\.com\//.test(url))window.open(url,'_blank','noopener,noreferrer')
 })
 const form=document.createElement('form')
 form.innerHTML='<details><summary>+ Wpis tylko w Google</summary><label>Tytuł<input required maxlength="200"></label><label>Od<input type="time" required value="09:00"></label><label>Do<input type="time" required value="10:00"></label><button type="submit">Zapisz w Google</button></details>'
 view.querySelector('[data-plan]').after(form)
 form.onsubmit=async e=>{
  e.preventDefault()
  const [title,start,end,save]=form.elements
  const time=t=>new Date(db.calendarDay+'T'+t.value).toISOString()
  if(!title.value.trim()||end.value<=start.value){msg.textContent='Sprawdź nazwę i godziny.';return}
  save.disabled=true
  try{
   await api(path(),{method:'POST',body:JSON.stringify({summary:title.value.trim(),visibility:'private',start:{dateTime:time(start)},end:{dateTime:time(end)}})})
   if(live()){form.remove();refresh().catch(fail)}
  }catch{msg.textContent='Sprawdź w Google, czy zapis się udał, zanim ponowisz próbę.';save.disabled=false}
 }
}

function activityCharts(db,now,esc){
 const months=Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1))
 const data=months.map(d=>{
  const same=x=>x&&new Date(x).getFullYear()===d.getFullYear()&&new Date(x).getMonth()===d.getMonth()
  return [d.toLocaleString('pl-PL',{month:'short'}),new Set(db.actions.filter(a=>a.kind==='Oferta'&&same(a.created_at)).map(a=>a.quote?.series||a.id)).size,db.investments.filter(x=>same(x.won_at)).length]
 })
 const max=Math.max(1,...data.flatMap(r=>r.slice(1)))
 const stages=new Map()
 for(const x of db.investments)stages.set(x.stage||'Bez etapu',(stages.get(x.stage||'Bez etapu')||0)+1)
 return '<div class="activity-charts"><article><h2>Sprzedaż · 6 miesięcy</h2><p>Oferty　 /　 <b>Wygrane inwestycje</b></p><div class="month-bars">'+data.map(([label,a,b])=>'<div><div>'+[a,b].map(n=>'<span style="height:'+Math.max(2,n/max*84)+'px"></span>').join('')+'</div><div class="bar-values"><b>'+a+'</b><b>'+b+'</b></div>'+label+'</div>').join('')+'</div></article><article><h2>Inwestycje według etapu</h2>'+([...stages].sort((a,b)=>b[1]-a[1]).map(([label,n])=>'<div class="stage-count">'+esc(label)+'<b>'+n+'</b><div style="width:'+100*n/db.investments.length+'%"></div></div>').join('')||'Brak inwestycji')+'</article></div>'
}
function caseDashboard(db,now=new Date()){
 const month=d=>d&&new Date(d).getFullYear()===now.getFullYear()&&new Date(d).getMonth()===now.getMonth()
 const offers=new Set(db.actions.filter(a=>a.kind==='Oferta'&&month(a.created_at)).map(a=>a.quote?.series||a.id)).size
 const wins=db.investments.filter(a=>month(a.won_at)).length
 const recent=db.investments.filter(a=>a.created_at&&now-new Date(a.created_at)<90*86400000&&now>=new Date(a.created_at))
 const converted=recent.filter(a=>a.won_at).length
 const pct=recent.length?(converted/recent.length).toLocaleString('pl-PL',{style:'percent',maximumFractionDigits:1}):'—'
 const indicators=[
 ['Oferty w tym miesiącu',offers,'Zapisane wyceny','M5 3H15L20 8V21H5ZM14 3V9H20M9 13H16M9 17H14'],
 ['Wygrane w tym miesiącu',wins,'Zaakceptowane inwestycje','M21 12A9 9 0 1 1 18 5M8 11L12 15L22 4'],
 ['Konwersja',pct,'Inwestycje z ostatnich 90 dni','M4 20L20 4M9 6A3 3 0 1 1 3 6A3 3 0 1 1 9 6M21 18A3 3 0 1 1 15 18A3 3 0 1 1 21 18'],
 ['Aktywni klienci',db.clients.filter(c=>!c.archived_at).length,'W tym firmy · '+db.clients.filter(c=>!c.archived_at&&c.client_type==='company').length,'M15 21V19Q15 15 8 15T1 19V21M12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7M16 4Q22 7 16 11M18 15Q23 16 23 21']]
 return '<div class="cx-stats">'+indicators.map(([label,value,hint,path])=>`<section><b>${label}</b><div><strong>${value}</strong><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></div><small>${hint}</small></section>`).join('')+'</div>'
}
function caseWonAt(stage,prior=null){
 return ['Zaakceptowana','Montaż','Zrealizowana'].includes(stage)?prior||new Date().toISOString():null
}

// Otwarty plan i stan sprzedaży na podstawie danych widocznych w CRM.
function dailyModel(db,agenda,stages,now){
 const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
 const projects=new Map(db.investments.map(x=>[x.id,x]))
 const clients=new Map(db.clients.map(x=>[x.id,x]))
 const events=new Set(db.events||[])
 const byProject=new Map(),contacts=new Map(),sent=new Map(),accepted=new Set()
 const lists={day:[],late:[],today:[],future:[],calls:[],waiting:[],missing:[]}
 // agenda jest już posortowana według terminu.
 for(const a of agenda){
  const at=Date.parse(a.due_at)
  if(a.done||!Number.isFinite(at))continue
  const team=events.has(a),x=team?null:projects.get(a.investment_id)
  if(!team&&(!x||!clients.has(x.client_id)||x.client_id!==a.client_id))continue
  const running=team&&at<=now&&Date.parse(a.ends_at)>now
  const group=at<now&&!running?'late':at<tomorrow?'today':'future'
  const item={a,x,c:clients.get(x?.client_id),at,group,team,running}
  lists[group].push(item)
  if(group!=='future')lists.day.push(item)
  if(a.kind==='Kontakt')lists.calls.push(item)
  if(!x)continue
  if(!byProject.has(x.id))byProject.set(x.id,item)
  if(a.kind==='Kontakt'&&!contacts.has(x.id))contacts.set(x.id,item)
 }
 for(const a of db.actions){
  const id=a.investment_id
  if(projects.get(id)?.client_id!==a.client_id)continue
  if(a.accepted_variant!=null)accepted.add(id)
  if(a.kind!=='Oferta'||!a.quote||!Number.isFinite(Date.parse(a.sent_at)))continue
  const prev=sent.get(id)
  if(!prev||Date.parse(a.sent_at)>Date.parse(prev.sent_at)||
    (Date.parse(a.sent_at)===Date.parse(prev.sent_at)&&Date.parse(a.created_at)>Date.parse(prev.created_at)))sent.set(id,a)
 }
 for(const x of db.investments){
  if(!stages.slice(0,5).includes(x.stage)||x.won_at||accepted.has(x.id)||!clients.has(x.client_id)||clients.get(x.client_id).archived_at||clients.get(x.client_id).merged_into)continue
  const offer=sent.get(x.id),next=byProject.get(x.id),contact=contacts.get(x.id)
  const item={x,c:clients.get(x.client_id),offer,contact,next}
  if(offer)lists.waiting.push(item)
  if(!next)lists.missing.push(item)
 }
 lists.waiting.sort((a,b)=>Date.parse(a.offer.sent_at)-Date.parse(b.offer.sent_at))
 lists.missing.sort((a,b)=>(Date.parse(a.x.created_at)||0)-(Date.parse(b.x.created_at)||0))
 return lists
}

function dailyDashboard(db,agenda,stages,esc,button,filter,limit,now=new Date()){
 const lists=dailyModel(db,agenda,stages,now)
 const titles={day:'Plan dnia',late:'Po terminie',today:'Na dziś',calls:'Kontakty',future:'Od jutra',waiting:'Oferty bez decyzji',missing:'Bez kolejnego kroku'}
 const descriptions={
  day:'Zaległe i dzisiejsze działania w kolejności terminów.',
  late:'Niewykonane działania, których termin już minął.',
  today:'Trwające wydarzenia i pozostałe działania na dziś.',
  future:'Wszystkie zaplanowane działania od jutra.',
  calls:'Najpierw zaległe rozmowy, potem kolejne według terminu.',
  waiting:'Ostatnia oferta oznaczona jako wysłana w każdej otwartej inwestycji.',
  missing:'Otwarte inwestycje bez działania z terminem. Najstarsze są na górze.'
 }
 const empty={day:'Na dziś wszystko zrobione. Brak zaległości.',late:'Nie masz zaległości.',today:'Brak kolejnych działań na dziś.',future:'Brak działań od jutra.',calls:'Nie ma zaplanowanych kontaktów.',waiting:'Brak wysłanych ofert oczekujących na decyzję.',missing:'Każda otwarta inwestycja ma zaplanowane działanie.'}
 const icons={
  late:'M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z',
  today:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4',
  waiting:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
  missing:'M5 4h14v11H9l-5 5V4ZM9 9h6m-3-3v6'
 }
 const stamp=t=>new Date(t).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',...(new Date(t).getFullYear()!==now.getFullYear()?{year:'numeric'}:{})})
 const time=t=>new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
 const today=stamp(now),items=lists[filter]
 const tiles=Object.entries(icons).map(([k,path])=>'<button type="button" data-cmd="daily" data-key="'+k+'" aria-pressed="'+(k===filter)+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><span>'+titles[k]+'</span><strong>'+lists[k].length+'</strong></button>').join('')
 const tabs=['day','calls','future'].map(k=>'<button type="button" data-cmd="daily" data-key="'+k+'" aria-pressed="'+(k===filter)+'">'+titles[k]+(k==='calls'?' · '+lists.calls.length:'')+'</button>').join('')
 function phone(c){
  const raw=String(c?.phone||'').trim(),number=raw.replace(/[ ().-]/g,'')
  return /^\+?\d{6,15}$/.test(number)?'<a href="tel:'+number+'">'+esc(raw)+'</a>':''
 }
 function row({a,x,c,at,group,team,running,offer,contact,next}){
  let when,title,sub,actions,details='',label=''
  if(a){
   label=running?'W toku':group==='late'?'Zaległe':stamp(at)===today?'Dziś':stamp(at)
   when='<strong>'+time(at)+'</strong><small>'+label+'</small>'+(stamp(at)!==today&&group!=='future'?'<small>'+stamp(at)+'</small>':'')
   title=a.title
   sub=team?[taskAssignment(db,a)||(a.is_personal?'Tylko dla mnie':'Zespół'),a.location]:[taskAssignment(db,a),c.name,x.title].filter(Boolean)
   details=a.kind==='Kontakt'?phone(c):''
   if(team&&a.ends_at)details='Do '+(stamp(a.ends_at)!==stamp(at)?stamp(a.ends_at)+' ':'')+time(a.ends_at)
   actions=team?button('Edytuj','editEvent',a.id):button('Karta','pick',x.id)
   actions+=a.serviceSystem?button('Serwis','serviceOpen',a.serviceSystem):a.installation?button('Realizacja','installation',x.id):button('Wykonano',team?'doneEvent':'done',a.id)
  }else{
   const sent=filter==='waiting'
   when='<small>'+(sent?'Wysłano':'Utworzono')+'</small><strong>'+(sent?stamp(offer.sent_at):x.created_at?stamp(x.created_at):'—')+'</strong>'
   title=c.name
   sub=[x.title,offer?.title]
   details=phone(c)
   const step=contact||next
   if(step)details+='<small class="'+(step.group==='late'?'cx-late':'')+'">'+esc(step.a.kind)+' · '+stamp(step.at)+' '+time(step.at)+'</small>'
   actions=button('Karta','pick',x.id)+(offer?button('Oferta','openQuote',offer.id):'')
   if(!contact)actions+=button('Zaplanuj kontakt',offer?'follow':'dailyCall',offer?.id||x.id)
  }
  return '<div class="dash-item"><div class="dash-date '+(group||'')+'">'+when+'</div><div class="dash-info"><small>'+esc(a?a.kind:x.stage)+'</small><b>'+esc(title)+'</b><small>'+sub.filter(Boolean).map(esc).join(' · ')+'</small>'+details+'</div><div class="cx-buttons">'+actions+'</div></div>'
 }
 const next=lists.future[0]
 const fallback=filter==='day'&&next?'<div class="dash-next"><small>Najbliższy termin</small>'+row(next)+'</div>':'<div class="dash-shortcuts">'+button('Kalendarz','page','Kalendarz')+button('Wszystkie zadania','page','Zadania')+'</div>'
 const heading='<div class="cx-row dash-head"><div><h1>Pulpit</h1><span>'+now.toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</span></div><div class="cx-buttons">'+button('+ Dodaj zadanie','newTask')+button('+ Nowa oferta','start','','cx-main')+'</div></div>'
 const list='<article class="dash-plan"><div class="dash-tabs">'+tabs+'</div><div class="dash-title"><h2 aria-live="polite">'+titles[filter]+' <em>'+items.length+'</em></h2><small>'+descriptions[filter]+'</small></div>'+
  '<div class="dash-list">'+(items.slice(0,limit).map(row).join('')||'<div class="cx-empty">'+empty[filter]+'</div>'+fallback)+
  (items.length>limit?button('Pokaż więcej ('+(items.length-limit)+')','dailyMore','','dash-more'):'')+'</div></article>'
 const stats='<aside class="dash-stats"><div class="cx-row"><h2>Sprzedaż</h2>'+button('Lejek sprzedaży →','page','Lejek sprzedaży')+'</div>'+caseDashboard(db,now)+'</aside>'
 return heading+'<div class="dash-tiles">'+tiles+'</div><div class="dash-grid">'+list+stats+'</div>'+activityCharts(db,now,esc)
}

// Lista i karta korzystają tylko z rekordów załadowanych dla bieżącego użytkownika.
function clientPhone(c,esc){
 const raw=String(c.phone||'').trim(),n=raw.replace(/[ ().-]/g,'')
 return /^\+?\d{6,15}$/.test(n)?'<a href="tel:'+n+'">'+esc(raw)+'</a>':esc(raw)
}
function clientEmail(c,esc){
 const raw=String(c.email||'').trim()
 return /^[^\s?&#%]+@[^\s?&#%]+$/.test(raw)?'<a href="mailto:'+esc(raw)+'">'+esc(raw)+'</a>':esc(raw)
}
function pendingOwner(c){return c.id.startsWith('unassigned:')&&!c.assigned_at}
function clientOwner(c,db){
 if(pendingOwner(c))return 'Do przydzielenia'
 const staff=db.clientStaff?.find(p=>p.staff_id===c.owner_id)
 if(staff)return staff.display_name
 return db.links?.get(c.id)?.[0]?.owner||c.handlerName||c.handler_email||(db.calendarOwner&&c.owner_id===db.calendarOwner?db.advisor:'')
}
function customerRows(db,stages,now){
 const duplicates=duplicateCounts(db.clients)
 const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9]/g,'')
 const rows=new Map(db.clients.map(c=>[c.id,{c,owner:clientOwner(c,db),projects:[],terms:[],unassigned:pendingOwner(c),missing:0}]))
 for(const x of db.investments)rows.get(x.client_id)?.projects.push(x)
 for(const a of db.actions)if(a.kind==='Oferta')rows.get(a.client_id)?.terms.push(a.title)
 const agenda=[...db.actions,...serviceAgenda(db),...installationAgenda(db)].filter(a=>!a.done&&Number.isFinite(Date.parse(a.due_at))).sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at))
 const model=dailyModel(db,agenda,stages,now)
 for(const item of [...model.day,...model.future]){
  const row=rows.get(item.c.id)
  row.next||=item
 }
 for(const item of model.missing)rows.get(item.c.id).missing++
 for(const r of rows.values()){
  const c=r.c
  r.none=!r.projects.length
  r.archived=!!c.archived_at
  r.people=db.links?.get(c.id)||[]
  r.shared=r.people.length>0
  r.duplicates=duplicates.get(c.id)||0
  r.index=[c.name,c.phone,c.email,c.nip,c.address,c.contact_person,c.lead_source,r.owner,...r.people.map(p=>p.name),...r.terms,...r.projects.flatMap(x=>[x.title,x.address,x.stage,...x.scope])].map(norm).join(' ')
 }
 return {rows:[...rows.values()],norm}
}
function customerList(esc,button,state){
 const assigned=state.owner?'<div class="tm-selection" data-team-owner><strong>Opiekun · '+esc(state.owner.name)+'</strong><button type="button" data-team-clear>Pokaż wszystkich klientów</button></div>':''
 return assigned+'<div class="cx-row"><h1>Klienci</h1>'+button('+ Nowy klient','newClient','','cx-main')+'</div>'+
 '<article class="customers"><div class="customer-tools">'+
 '<input type="search" data-client-search aria-label="Klient, telefon, e-mail, NIP, adres, inwestycja lub numer oferty" value="'+esc(state.query)+'" placeholder="Klient, telefon lub nr oferty…">'+
 '<select data-customer-type aria-label="Typ klienta"><option value="">Wszystkie typy</option><option value="private">Osoby prywatne</option><option value="company">Firmy</option></select>'+
 '<select data-customer-sort aria-label="Sortowanie klientów"><option value="name">Nazwa A–Z</option><option value="next">Najbliższy termin</option><option value="new">Ostatnio dodani</option></select></div>'+
 '<div class="customer-filters"></div><div class="cx-row customer-count"><p data-found role="status"></p><button type="button" data-clear>Wyczyść filtry</button></div>'+
 '<div data-customer-list></div><div class="customer-pages"></div></article>'
}
function bindCustomerList(root,db,stages,esc,button,state){
 const el=s=>root.querySelector(s),search=el('[data-client-search]'),type=el('[data-customer-type]'),sort=el('[data-customer-sort]')
 const filters=el('.customer-filters'),pages=el('.customer-pages'),clear=el('[data-clear]')
 const {rows,norm}=customerRows(db,stages,new Date())
 const groups={all:'Aktywni',duplicates:'Możliwe duplikaty',archived:'Archiwum',late:'Po terminie',missing:'Bez kolejnego kroku',none:'Bez inwestycji',unassigned:'Do przydzielenia'}
 if(db.share)groups.shared='Wspólne'
 const compare=new Intl.Collator('pl',{sensitivity:'base',numeric:true})
 const size=25
 function row({c,owner,projects,next,late,missing,unassigned,archived,duplicates,people}){
  const company=c.client_type==='company',badges=[company?'Firma':'Osoba prywatna',c.nip?'NIP '+c.nip:'']
  const info=[c.contact_person,c.address,c.lead_source].filter(Boolean).map(esc).join(' · ')
  const initials=c.name.trim().split(/\s+/).slice(0,2).map(s=>s.charAt(0)).join('').toLocaleUpperCase('pl')
  const id='<div class="customer-name"><span aria-hidden="true" class="customer-icon '+(company?'company':'')+'">'+esc(initials)+'</span><div>'+button(c.name,'client',c.id,'customer-link')+'<small>'+badges.filter(Boolean).map(esc).join(' · ')+'</small>'+(info?'<small>'+info+'</small>':'')+'</div></div>'
  const links=[clientPhone(c,esc),clientEmail(c,esc)].filter(Boolean)
  const contact='<div class="customer-contact">'+(links.length?links.map(s=>'<div>'+s+'</div>').join(''):'<small>Brak telefonu i e-maila</small>')+'</div>'
  const marker=archived?(c.merged_into?'Scalona':'Archiwum'):duplicates?'Możliwy duplikat':''
  const account='<div>'+(marker?'<small class="unassigned">'+marker+'</small>':'')+'<b>Inwestycje · '+projects.length+'</b>'+(owner?'<small class="'+(unassigned?'unassigned':'')+'">'+esc(owner)+'</small>':'')+(people.length?'<small class="co-badge">'+(people.some(p=>p.mine)?'Udostępniono mi':'Współpraca')+' · '+esc(people.map(p=>p.name).join(', '))+'</small>':'')+'</div>'
  const deadline=next?'<b class="'+(late?'overdue':'')+'">'+(late?'Po terminie · ':'')+new Date(next.at).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'})+'</b><small>'+esc(next.a.kind)+' · '+esc(next.x.title)+'</small>':''
  const step='<div>'+deadline+(missing?'<small class="unassigned">Bez kolejnego kroku · '+missing+'</small>':next?'':'<small>'+(projects.length?'Brak terminu':'Bez inwestycji')+'</small>')+'</div>'
  return '<div data-customer class="customer-row">'+id+contact+account+step+button('Karta klienta','client',c.id)+'</div>'
 }
 function draw(){
  const now=Date.now()
  for(const r of rows)r.late=!!r.next&&r.next.at<now
  const query=state.query.trim()
  const number=query.replace(/[ ().-]/g,'').replace(/^(?:\+48|0048|48)(?=\d{9}$)/,'').replace(/^PL(?=\d{10}$)/i,'')
  const words=/^\d{6,15}$/.test(number)?[number]:query.split(/\s+/).map(norm).filter(Boolean)
  const pool=rows.filter(r=>(!state.owner||r.c.owner_id===state.owner.id)&&(!state.type||state.type===(r.c.client_type||'private'))&&words.every(w=>r.index.includes(w)))
  const match=(r,k)=>k==='archived'?r.archived:!r.archived&&(k==='all'||r[k])
  filters.innerHTML=Object.entries(groups).map(([k,label])=>'<button type="button" data-group="'+k+'" aria-pressed="'+(state.group===k)+'">'+label+' <b>'+pool.filter(r=>match(r,k)).length+'</b></button>').join('')
  const result=pool.filter(r=>match(r,state.group)).sort((a,b)=>{
   const order=state.sort==='next'?(a.next?.at??Infinity)-(b.next?.at??Infinity):state.sort==='new'?(Date.parse(b.c.created_at)||0)-(Date.parse(a.c.created_at)||0):0
   return order||compare.compare(a.c.name,b.c.name)
  })
  const total=result.length,max=Math.max(1,Math.ceil(total/size))
  state.page=Math.min(max,Math.max(1,state.page))
  const start=(state.page-1)*size
  el('[data-found]').textContent=total?'Wyniki '+(start+1)+'–'+Math.min(start+size,total)+' z '+total:'Brak wyników'
  clear.hidden=!(state.owner||state.query||state.type||state.group!=='all'||state.sort!=='name')
  el('[data-customer-list]').innerHTML=total?'<div class="customer-row customer-labels" aria-hidden="true"><span>Klient</span><span>Kontakt</span><span>Inwestycje i opiekun</span><span>Najbliższe działanie</span></div>'+result.slice(start,start+size).map(row).join(''):'<p class="cx-empty">'+(rows.length?'Zmień zapytanie lub wyczyść filtry.':'Dodaj pierwszego klienta.')+'</p>'
  pages.innerHTML=max===1?'':'<button type="button" data-shift="-1" '+(state.page===1?'disabled':'')+'>Poprzednia</button><span>'+state.page+' / '+max+'</span><button type="button" data-shift="1" '+(state.page===max?'disabled':'')+'>Następna</button>'
 }
 type.value=state.type;sort.value=state.sort
 search.oninput=type.onchange=sort.onchange=()=>{
  Object.assign(state,{query:search.value,type:type.value,sort:sort.value,page:1});draw()
 }
 filters.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  state.group=b.dataset.group;state.page=1;draw()
  if(!e.detail)filters.querySelector('[aria-pressed=true]').focus()
 }
 pages.onclick=e=>{
  if(!e.target.dataset.shift)return
  state.page+=Number(e.target.dataset.shift);draw()
  window.scrollTo(0,0)
  if(!e.detail)search.focus()
 }
 clear.onclick=()=>{delete state.owner;el('[data-team-owner]')?.remove();state.group='all';type.value=search.value='';sort.value='name';search.oninput();search.focus()}
 if(el('[data-team-clear]'))el('[data-team-clear]').onclick=clear.onclick
 draw()
}
const leadChannels=['Formularz WWW','E-mail','Telefon','Salon Domar','Polecenie','Google','Facebook','Instagram','Oferteo','Fixly','Partner handlowy','Inne']
function sourcePicker(esc,source=''){
 const channel=source&&!leadChannels.includes(source)?'Inne':source
 const note=source&&channel==='Inne'&&source!=='Inne'?source.replace(/^Inne · /,''):''
 return '<label>Źródło pozyskania<select name="lead_source"><option value="">Nie określono</option>'+
  leadChannels.map(k=>'<option'+(channel===k?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label>'+
  '<label data-source-note hidden>Jakie źródło? (opcjonalnie)<input name="source_note" maxlength="150" value="'+esc(note)+'"></label>'
}
function bindSource(form){
 const select=form.elements.lead_source
 select.onchange=()=>{form.querySelector('[data-source-note]').hidden=select.value!=='Inne'}
 select.onchange()
}
function chosenSource(read){
 const channel=read('lead_source')
 return channel==='Inne'&&read('source_note')?'Inne · '+read('source_note'):channel||null
}
function clientMatchKeys(data,includeName=false){
 const phone=v=>String(v||'').replace(/[ ().-]/g,'').replace(/^(?:\+48|0048|48)(?=\d{9}$)/,'')
 const email=v=>String(v||'').trim().toLowerCase()
 const tax=v=>String(v||'').replace(/^PL/i,'').replace(/[\s-]/g,'')
 const n=phone(data.phone),mail=email(data.email),nip=tax(data.nip)
 const keys={}
 if(/^\+?\d{6,15}$/.test(n))keys.telefon=n
 if(mail)keys['e-mail']=mail
 if(/^\d{10}$/.test(nip))keys.NIP=nip
 const name=includeName&&String(data.name||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('pl')
 if(name)keys.nazwa=name
 return keys
}
function matchingClients(clients,data,includeName=false){
 const target=Object.entries(clientMatchKeys(data,includeName)),found=[]
 if(target.length)for(const c of clients){
  if(c.merged_into)continue
  const fields=clientMatchKeys(c,includeName)
  const keys=target.filter(([k,v])=>fields[k]===v).map(([k])=>k)
  if(keys.length)found.push({c,keys})
 }
 return found
}
function duplicateCounts(clients){
 const index=new Map(),groups=new Map(),counts=new Map()
 for(const c of clients){
  if(c.archived_at||c.merged_into)continue
  const buckets=Object.entries(clientMatchKeys(c,true)).map(([k,v])=>{
   const key=k+':'+v
   if(!index.has(key))index.set(key,new Set())
   const ids=index.get(key)
   ids.add(c.id)
   return ids
  })
  groups.set(c.id,buckets)
 }
 for(const [id,buckets] of groups){
  const shared=buckets.filter(ids=>ids.size>1)
  if(!shared.length)continue
  if(shared.length===1){counts.set(id,shared[0].size-1);continue}
  const ids=new Set()
  for(const group of shared)for(const other of group)ids.add(other)
  counts.set(id,ids.size-1)
 }
 return counts
}
function clientWarning(f,db,button,editing){
 const candidates=editing?db.clients.filter(c=>c.id!==editing.id):db.clients
 const box=f.querySelector('[data-matches]')
 function check(){
  const found=matchingClients(candidates,Object.fromEntries(new FormData(f)))
  box.hidden=!found.length
  box.innerHTML=found.length?'<b>Możliwy duplikat</b>'+found.slice(0,4).map(({c,keys})=>'<div>'+button(c.name+(c.archived_at?' (archiwum)':''),'client',c.id,'customer-link')+'<small>Zgodność · '+keys.join(', ')+'</small></div>').join('')+
   (found.length>4?'<small>Inne pasujące karty · '+(found.length-4)+'</small>':'')+'<label><input type="checkbox" name="separate"> '+(editing?'Potwierdzam zapis mimo zgodności danych.':'To inny klient. Dodaj osobną kartę.')+'</label>':''
 }
 f.addEventListener('input',e=>{if(['phone','email','nip'].includes(e.target.name))check()})
 f.addEventListener('change',e=>{if(e.target.name==='client_type')check()})
 return check
}

function clientEditor(root,db,c,assign,esc,button,render){
 if(!db.saveClient||!c||assign&&(!db.manageCrews||!db.clientStaff?.length))return
 const dlg=root.querySelector('dialog'),revision=c.revision??0
 const field=(k,title,required=false)=>'<label>'+title+'<input name="'+k+'" maxlength="160" value="'+esc(c[k])+'" '+(required?'required':'')+'></label>'
 const company=c.client_type==='company',pending=pendingOwner(c)
 const owner=clientOwner(c,db)||'Brak aktywnego opiekuna'
 const options=(db.clientStaff||[]).filter(p=>pending||p.staff_id!==c.owner_id)
 const assignment='<p>Obecnie · <strong>'+esc(owner)+'</strong></p><label>Nowy opiekun<select name="owner" required><option value="">Wybierz osobę</option>'+
  options.map(p=>'<option value="'+esc(p.staff_id)+'">'+esc(p.display_name)+'</option>').join('')+'</select></label>'+
  '<p>Nowy opiekun uzyska dostęp do karty, inwestycji i ofert. Poprzedni doradca utraci dostęp do sprawy. Zmiana opiekuna zakończy bieżące udostępnienia. Kierownictwo zachowa dostęp.</p>'+
  '<p>Prywatne szkice pozostają przy autorze. Do ich otwarcia potrzebny jest również dostęp do inwestycji.</p>'+
  '<label class="confirm-transfer"><input type="checkbox" name="confirm" required><span data-confirm>Potwierdzam wybór opiekuna</span></label>'
 const edit='<div class="cx-choice"><label><input type="radio" name="client_type" value="private" '+(!company?'checked':'')+'>Osoba prywatna</label><label><input type="radio" name="client_type" value="company" '+(company?'checked':'')+'>Firma</label></div>'+
  field('name','Nazwa klienta',true)+'<div data-company>'+field('nip','NIP')+field('contact_person','Osoba kontaktowa')+'</div>'+
  (company&&(c.nip||c.contact_person)?'<label class="confirm-transfer" data-remove hidden><input type="checkbox" name="remove">Potwierdzam usunięcie NIP i osoby kontaktowej przy zmianie typu klienta.</label>':'')+
  field('phone','Telefon')+field('email','E-mail')+field('address','Adres klienta')+sourcePicker(esc,c.lead_source)+
  '<label>Informacje o kliencie<textarea name="notes" rows="3" maxlength="4000">'+esc(c.notes)+'</textarea></label>'+
  '<p>Adresy istniejących inwestycji i zapisane wersje ofert pozostaną bez zmian.</p><div data-matches hidden aria-live="polite"></div>'
 dlg.innerHTML='<form class="customer-edit"><h2>'+(assign?(pending?'Przydziel opiekuna':'Zmień opiekuna'):'Edytuj dane klienta')+'</h2><b>'+esc(c.name)+'</b>'+
  (assign?assignment:edit)+'<p role="alert"></p><div class="cx-buttons">'+button('Anuluj','cancel')+'<button type="submit" class="cx-main">'+(assign?'Zapisz opiekuna':'Zapisz zmiany')+'</button></div></form>'
 const f=dlg.querySelector('form'),controls=f.elements,save=f.querySelector('[type=submit]')
 const fail=msg=>{f.querySelector('[role=alert]').textContent=msg}
 let saving=false,check
 if(assign){
  controls.owner.onchange=()=>{
   controls.confirm.checked=false
   f.querySelector('[data-confirm]').textContent=controls.owner.value?'Potwierdzam wybór opiekuna · '+controls.owner.selectedOptions[0].textContent:'Potwierdzam wybór opiekuna'
  }
 }else{
  const setType=()=>{
   const firm=controls.client_type.value==='company'
   f.querySelector('[data-company]').hidden=!firm
   controls.nip.disabled=controls.contact_person.disabled=!firm
   controls.namedItem('name').parentElement.firstChild.textContent=firm?'Pełna nazwa firmy':'Imię i nazwisko'
   controls.address.parentElement.firstChild.textContent=firm?'Adres siedziby':'Adres klienta'
   if(controls.remove){controls.remove.checked=false;controls.remove.required=!firm;f.querySelector('[data-remove]').hidden=firm}
  }
  f.querySelectorAll('[name=client_type]').forEach(r=>r.onchange=setType);setType()
  bindSource(f);controls.email.maxLength=254
  check=clientWarning(f,db,button,c)
  check()
 }
 f.onsubmit=async e=>{
  e.preventDefault()
  if(saving||save.disabled)return
  const data=new FormData(f),read=k=>String(data.get(k)||'').trim()
  const payload={p_id:c.id,p_revision:revision,p_fields:null,p_owner:null}
  if(assign){
   if(!data.has('confirm')||!options.some(p=>p.staff_id===read('owner')))return fail('Wybierz opiekuna i potwierdź zmianę.')
   payload.p_owner=read('owner')
  }else{
   const nip=read('nip').replace(/^PL/i,'').replace(/[\s-]/g,'')
   if(!read('name'))return fail('Uzupełnij nazwę klienta.')
   if(read('nip')&&!/^\d{10}$/.test(nip))return fail('NIP powinien zawierać 10 cyfr.')
   const fields={name:read('name'),phone:read('phone'),email:read('email'),address:read('address'),notes:read('notes'),lead_source:chosenSource(read),client_type:read('client_type'),nip:nip||null,contact_person:read('contact_person')||null}
   if(matchingClients(db.clients.filter(t=>t.id!==c.id),fields).length&&!data.has('separate')){check();return fail('Sprawdź dane podobnego klienta.')}
   payload.p_fields=fields
  }
  saving=true;save.disabled=true;fail('Trwa zapisywanie…')
  const lock=ev=>{if(saving)ev.preventDefault()}
  dlg.addEventListener('cancel',lock)
  for(const input of controls)input.disabled=true
  let blocked=false
  try{
   const result=await db.saveClient(payload)
   if(!dlg.isConnected)return
   const messages={stale:'Ktoś zmienił tę kartę. Twoje zmiany nie zostały zapisane. Skopiuj je, zamknij okno i wybierz „Odśwież dane”.',unavailable:'Karta jest niedostępna. Zamknij okno i odśwież dane.',invalid_owner:'Ten opiekun jest niedostępny. Odśwież dane.',invalid_fields:'Sprawdź długość pól i dane firmy.'}
   if(result?.status!=='saved'){
    blocked=['stale','unavailable','invalid_owner'].includes(result?.status)
    return fail(messages[result?.status]||'Nie potwierdzono zapisu. Odśwież dane.')
   }
   const row=result.client
   if(row?.id!==c.id||row.revision!==revision+1||(assign&&row.owner_id!==payload.p_owner))throw Error('response')
   Object.assign(c,row)
   if(assign){db.links?.delete(c.id);delete c.handlerName;delete c.handler_email}
   dlg.close();render()
   const note=document.createElement('p')
   note.className='customer-saved';note.setAttribute('role','status')
   note.textContent=assign?'Zapisano opiekuna · '+clientOwner(c,db):'Zapisano zmiany w karcie klienta.'
   root.querySelector('.client-head')?.before(note)
  }catch{fail('Nie potwierdzono zapisu. Sprawdź połączenie i odśwież dane przed ponowną próbą.')}
  finally{
   saving=false;dlg.removeEventListener('cancel',lock)
   for(const input of controls)input.disabled=false
   if(!assign)controls.nip.disabled=controls.contact_person.disabled=controls.client_type.value!=='company'
   save.disabled=blocked
  }
 }
 dlg.showModal()
}

function cardMatches(db,c){
 if(c.archived_at||c.merged_into)return []
 return matchingClients(db.clients.filter(x=>x.id!==c.id&&!x.archived_at),c,true)
}
function lifeTools(db,c,button){
 const matches=cardMatches(db,c)
 let tools=db.history?button('Historia zmian','cardHistory'):''
 if(!c.archived_at){
  if(db.saveClient)tools+=button('Edytuj dane','editClient')
  if(db.manageCrews&&db.clientStaff?.length)tools+=button(pendingOwner(c)?'Przydziel opiekuna':'Zmień opiekuna','assignClient')
  if(db.manageCard)tools+=button(matches.length?'Porównaj karty ('+matches.length+')':'Scal karty','mergeCards')+button('Archiwizuj','archive')
 }else if(db.manageCard&&!c.merged_into)tools+=button('Przywróć','restore','','cx-main')
 return tools
}
function lifeStatus(db,c,button,esc){
 if(c.merged_into){
  const next=db.clients.find(x=>x.id===c.merged_into)
  return '<div class="life-note"><b>Karta scalona</b><p>Dane zachowane do wglądu. Inwestycje przeniesiono na kartę '+esc(next?.name||'główną')+'.</p>'+(next?button('Otwórz kartę główną','client',next.id):'')+'</div>'
 }
 if(c.archived_at)return '<div class="life-note"><b>Archiwum · '+new Date(c.archived_at).toLocaleDateString('pl-PL')+'</b><p>Terminy nadal obowiązują. Aby edytować dane lub dodać inwestycję, przywróć kartę.</p></div>'
 const found=cardMatches(db,c)
 return found.length?'<div class="life-note"><b>Możliwe duplikaty · '+found.length+'</b>'+found.slice(0,4).map(({c,keys})=>'<div class="cx-row">'+button(c.name,'client',c.id,'customer-link')+'<small>Zgodność · '+keys.join(', ')+'</small></div>').join('')+'</div>':''
}
async function cardHistory(dlg,db,c,esc,button){
 const labels={name:'Nazwa',phone:'Telefon',email:'E-mail',address:'Adres',contact_person:'Osoba kontaktowa',client_type:'Typ klienta',nip:'NIP',notes:'Informacje',lead_source:'Źródło pozyskania',owner:'Opiekun',source:'Scalenie'}
 const events={...(db.share?CrmCollaboration.actions:{}),created:'Utworzenie karty',edited:'Edycja danych',assigned:'Zmiana opiekuna',archived:'Archiwizacja',restored:'Przywrócenie',merged:'Scalenie z inną kartą',absorbed:'Dołączenie drugiej karty'}
 const show=(k,v)=>!v?'—':k==='client_type'?(v==='company'?'Firma':'Osoba prywatna'):esc(v)
 dlg.innerHTML='<div class="card-life"><h2>Historia zmian</h2><b>'+esc(c.name)+'</b><p>'+(db.share?'Zmiany na karcie i w powiązanych sprawach. Czas polski. Starsze wpisy obejmują tylko zarejestrowane wcześniej operacje.':'Historia obejmuje operacje od włączenia rejestru.')+'</p><div data-log></div><p role="status"></p><div class="cx-buttons"><button type="button" data-older>Starsze zmiany</button>'+button('Zamknij','cancel')+'</div></div>'
 const log=dlg.querySelector('[data-log]'),status=dlg.querySelector('[role=status]'),older=dlg.querySelector('[data-older]')
 let before=null
 async function more(){
  older.disabled=true;status.textContent='Pobieranie zmian…'
  try{
   const rows=await db.history(c.id,before)
   if(!log.isConnected)return
   log.insertAdjacentHTML('beforeend',rows.map(r=>'<section><b>'+esc(events[r.action]||r.action)+'</b><small>'+(db.share?CrmCollaboration.date(r.happened_at):new Date(r.happened_at).toLocaleString('pl-PL'))+' · '+esc(r.actor)+'</small>'+(db.share?CrmCollaboration.detail(r,esc):'')+
    Object.entries(r.changes).map(([field,[prev,next]])=>'<div class="life-diff"><small>'+esc(labels[field]||field)+'</small><span>'+show(field,prev)+'</span><b>→</b><span>'+show(field,next)+'</span></div>').join('')+'</section>').join(''))
   older.hidden=rows.length<25;status.textContent=log.children.length?'':'Brak zmian od włączenia historii.'
   if(rows.length)before=rows.at(-1).revision
  }catch{status.textContent='Nie udało się pobrać historii.';older.textContent='Ponów próbę'}
  finally{older.disabled=false}
 }
 older.onclick=more;dlg.showModal();await more()
}
function cardOperation(dlg,db,card,cmd,esc,button,open){
 const merge=cmd==='mergeCards',archive=cmd==='archive'
 const action=merge?'merge':cmd
 const matches=cardMatches(db,card)
 const choices=db.clients.filter(c=>c.id!==card.id&&!c.archived_at)
 const suggested=new Map(matches.map(m=>[m.c.id,m.keys.join(', ')]))
 choices.sort((a,b)=>Number(suggested.has(b.id))-Number(suggested.has(a.id))||a.name.localeCompare(b.name,'pl'))
 const counts=c=>[db.investments.filter(x=>x.client_id===c.id).length,db.actions.filter(x=>x.client_id===c.id).length]
 const info=c=>[c.name,c.phone,c.email,c.nip,c.address].filter(Boolean).join(' · ')
 const title=merge?'Porównaj i scal karty':archive?'Przenieś do archiwum':'Przywróć klienta'
 const picker='<label>Znajdź drugą kartę<input type="search" data-find-card placeholder="Nazwa, telefon, e-mail lub NIP"></label><label>Druga karta<select name="second" required></select></label><div data-preview></div>'
 const text=archive?'Karta zniknie z listy aktywnych klientów. Inwestycje, oferty i terminy pozostaną dostępne. Kartę można przywrócić w zakładce Archiwum.':'Karta wróci na listę aktywnych klientów z tym samym opiekunem.'
 dlg.innerHTML='<form class="card-life"><h2>'+title+'</h2><b>'+esc(card.name)+'</b>'+(merge?picker:'<p>'+text+'</p>')+(db.share&&(merge||archive)?'<p class="life-note">'+(merge?'Scalenie zakończy udostępnienia obu kart.':'Archiwizacja zakończy udostępnienia tej karty.')+' W razie potrzeby ponownie dodaj współpracowników.</p>':'')+
  '<p role="alert"></p><div class="cx-buttons">'+button('Anuluj','cancel')+'<button type="submit" class="cx-main">'+(merge?'Scal karty':archive?'Archiwizuj':'Przywróć')+'</button></div></form>'
 const f=dlg.querySelector('form'),save=f.querySelector('[type=submit]'),err=f.querySelector('[role=alert]')
 let keep=card,source=null,locked=false
 const describe=(c,label)=>{
  const [projects,entries]=counts(c)
  return '<section><small>'+label+'</small><b>'+esc(c.name)+'</b><p>Opiekun · '+esc(clientOwner(c,db)||'—')+'</p>'+
   ['nip','contact_person','phone','email','address','notes'].filter(k=>c[k]).map(k=>'<div>'+esc(k==='nip'?'NIP '+c[k]:c[k])+'</div>').join('')+
   '<small>Inwestycje · '+projects+'　Wpisy · '+entries+'</small></section>'
 }
 if(merge){
  const input=f.querySelector('[data-find-card]'),select=f.elements.second,preview=f.querySelector('[data-preview]')
  function compare(){
   save.disabled=true;err.textContent=''
   if(!source){preview.innerHTML='';return}
   const mismatch=(source.client_type||'private')!==(keep.client_type||'private')||(source.nip&&keep.nip&&source.nip!==keep.nip)
   preview.innerHTML='<div class="life-compare">'+describe(keep,'Karta główna')+describe(source,'Do archiwum')+'</div><button type="button" data-flip>Zamień karty</button>'+
   (mismatch?'<p role="alert">Różne typy klientów lub różne NIP-y. Scalanie zablokowane.</p>':
    '<p>Zostaną dane i opiekun karty głównej. Puste pola uzupełnimy z drugiej karty. Przeniesiemy jej inwestycje, oferty i działania. Karta źródłowa zostanie w archiwum bez możliwości przywrócenia.</p>'+
    (source.owner_id!==keep.owner_id?'<p class="life-note">Różni opiekunowie. Doradca przekazujący sprawę utraci do niej dostęp. Nowy opiekun zobaczy przeniesione sprawy, bez cudzych szkiców.</p>':'')+
    '<label class="life-confirm"><input type="checkbox" name="confirm" required>To ten sam klient. Potwierdzam scalenie bez możliwości cofnięcia.</label>')
   preview.querySelector('[data-flip]').onclick=()=>{[keep,source]=[source,keep];compare()}
   if(!mismatch)f.elements.confirm.onchange=()=>{save.disabled=!f.elements.confirm.checked}
  }
  input.oninput=()=>{
   const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s().-]/g,'').replaceAll('ł','l')
   const filtered=choices.filter(x=>norm(info(x)).includes(norm(input.value)))
   select.innerHTML='<option value="">'+(filtered.length?'Wybierz kartę':'Brak pasujących kart')+'</option>'+filtered.map(x=>'<option value="'+esc(x.id)+'">'+(suggested.has(x.id)?'Zgodność · '+suggested.get(x.id)+' — ':'')+esc(info(x))+'</option>').join('')
   keep=card;source=null;compare()
  }
  select.onchange=()=>{keep=card;source=choices.find(c=>c.id===select.value);compare()}
  input.oninput()
 }
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 f.onsubmit=async e=>{
  e.preventDefault()
  if(locked||save.disabled||merge&&(!source||!f.elements.confirm?.checked))return
  const payload={p_id:keep.id,p_revision:keep.revision??0,p_action:action,p_source:source?.id??null,p_source_revision:source?(source.revision??0):null,p_counts:source?[...counts(keep),...counts(source)]:null}
  locked=true;for(const el of f.elements)el.disabled=true
  err.textContent='Trwa zapisywanie…'
  try{
   const result=await db.manageCard(payload)
   if(!dlg.isConnected)return
   if(result.status!=='saved'||result.client?.id!==keep.id||result.client.revision!==payload.p_revision+1||merge&&(result.source?.id!==source.id||result.source.merged_into!==keep.id)){
    const errors={stale:'Dane zmieniły się. Odśwież je i ponownie porównaj karty.',collision:'Obie karty zawierają ten sam wpis źródłowy. Nic nie scalono.',incompatible:'Niezgodny typ klienta lub NIP.'}
    err.textContent=errors[result.status]||'Nie potwierdzono operacji. Odśwież dane.'
    return
   }
   db.links?.delete(keep.id);if(merge)db.links?.delete(source.id)
   Object.assign(keep,result.client)
   if(merge){
    Object.assign(source,result.source)
    for(const a of [...db.investments,...db.actions])if(a.client_id===source.id)a.client_id=keep.id
   }
   dlg.close();open(keep.id)
   const status=document.createElement('p');status.className='customer-saved';status.setAttribute('role','status')
   status.textContent=merge?'Scalono karty. Inwestycje są na karcie głównej.':archive?'Przeniesiono do archiwum.':'Przywrócono kartę.'
   document.querySelector('.client-head')?.before(status)
  }catch{err.textContent='Nie potwierdzono zapisu. Zamknij okno i odśwież dane.'}
  finally{locked=false;dlg.oncancel=null;f.querySelector('[data-cmd=cancel]').disabled=false}
 }
 dlg.showModal()
}

// Lista, lejek i karta inwestycji korzystają z tych samych zasad wyceny.
function investmentOffer(actions){
 const offers=actions.filter(a=>a.kind==='Oferta')
 return offers.find(a=>a.accepted_variant!=null)||offers.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))[0]
}
function investmentPrices(a){
 if(!a?.quote)return a?.amount_cents!=null?[a.amount_cents]:[]
 const variants=a.quote.variants
 if(!Array.isArray(variants))return []
 const selected=variants.filter((v,i)=>a.accepted_variant==null||a.accepted_variant===i)
 if(!selected.every(readableVariant))return []
 const prices=selected.map(v=>Quote.total(v,a.quote.vat).gross)
 return prices.every(Number.isSafeInteger)?prices:[]
}
function investmentTotal(rows){
 const priced=rows.filter(r=>r.prices.length)
 if(!priced.length)return 'Bez wyceny'
 const min=priced.reduce((v,r)=>v+Math.min(...r.prices),0),max=priced.reduce((v,r)=>v+Math.max(...r.prices),0)
 return Quote.money(min)+(min===max?'':' – '+Quote.money(max))
}
function investmentStageIssue(db,x,stage){
 const offers=db.actions.filter(a=>a.kind==='Oferta'&&a.investment_id===x.id&&a.client_id===x.client_id)
 const won=['Zaakceptowana','Montaż','Zrealizowana'].includes(stage)
 const accepted=offers.some(a=>a.accepted_variant!=null)
 if(!accepted&&won&&offers.some(a=>a.quote))return 'Najpierw wybierz zaakceptowany wariant oferty na karcie inwestycji.'
 if(accepted&&!won)return 'Inwestycja ma zaakceptowany wariant. Wybierz etap realizacji.'
 return ''
}
function investmentError(e){
 return e.message==='investment_conflict'?'Ktoś zmienił inwestycję lub zmienił się dostęp do niej. Nie zapisano zmian. Odśwież dane.':'Nie potwierdzono zapisu. Sprawdź połączenie i odśwież dane przed ponowną próbą.'
}
function selectedInvestment(x,items,stages,esc,button){
 const a=investmentOffer(items)
 const options=stages.map(s=>'<option '+(s===x.stage?'selected':'')+'>'+esc(s)+'</option>').join('')
 const label=a?.accepted_variant!=null?'Zaakceptowany wariant':a?.sent_at?'Oferta wysłana':'Ostatnia wycena'
 return '<section class="inv-summary"><div class="cx-row"><h2>'+esc(x.title)+'</h2>'+button('Edytuj inwestycję','editCase')+'</div>'+
  '<p>'+esc(x.address)+'</p><div class="inv-tags">'+x.scope.map(t=>'<i>'+esc(t)+'</i>').join('')+'</div>'+
  '<div class="inv-state"><label>Etap sprzedaży<select data-stage>'+options+'</select></label>'+
  '<div><small>'+(a?label+' · brutto':'Wartość brutto')+'</small><strong>'+esc(Quote.price(a))+'</strong>'+(a?'<small>'+esc(a.title)+'</small>':'')+'</div></div></section>'
}
function investmentContacts(items,line,button){
 const calls=items.filter(a=>a.kind==='Kontakt')
 const todo=calls.filter(a=>!a.done&&a.due_at).sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at))
 const past=calls.filter(a=>a.done||!a.due_at).sort((a,b)=>Date.parse(b.contacted_at||b.due_at||b.created_at)-Date.parse(a.contacted_at||a.due_at||a.created_at))
 return '<div class="cx-row client-section"><h2>Zaplanowane kontakty <em>'+todo.length+'</em></h2>'+button('Zaplanuj kontakt','activity','Kontakt')+'</div>'+
  (todo.map(line).join('')||'<p class="cx-empty">Brak zaplanowanych kontaktów.</p>')+
  '<h2>Historia kontaktów <em>'+past.length+'</em></h2>'+(past.map(line).join('')||'<p class="cx-empty">Nie ma jeszcze zakończonych kontaktów.</p>')
}
function investmentNorm(t){return String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9]/g,'')}
// Etapy wykonawcze są częścią konkretnej inwestycji. Nie zmieniają lejka ani wyceny.
const WorkPlan=(()=>{
 const status={plan:'Do zaplanowania',scheduled:'Zaplanowany',active:'W trakcie',wait:'Oczekuje na klienta',quote:'Do ponownej wyceny',done:'Wykonany',cancelled:'Anulowany'}
 const commitment={pending:'Do ustalenia',ordered:'Zamówiony',option:'Do decyzji klienta'}
 const closed=s=>['done','cancelled'].includes(s.status)
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date())
 const day=v=>v.split('-').reverse().join('.')
 const stamp=s=>s.author&&s.changed?'<small class="wp-stamp">Ostatnia zmiana · '+s.author+' · '+new Date(s.changed).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'})+'</small>':''
 const waiting=s=>s.status==='wait'||s.status==='quote'||s.commitment==='option'
 const lacksContact=s=>!s.contact&&(waiting(s)||!s.scheduled&&s.status==='plan')
 const dueText=(v,now)=>v<now?'Kontakt po terminie · '+day(v):v===now?'Kontakt dzisiaj':'Kontakt · '+day(v)
 function stats(x,now){
  const steps=x.work_steps||[],live=steps.filter(s=>s.status!=='cancelled')
  const open=live.filter(s=>!closed(s)),done=live.length-open.length
  const next=open.find(s=>s.status==='active')||open[0]
  const calls=open.filter(s=>s.contact).sort((a,b)=>a.contact.localeCompare(b.contact))
  const call=calls[0],undated=open.find(lacksContact)
  const dates=open.flatMap(s=>[s.contact,s.status==='scheduled'||s.status==='plan'?s.scheduled:'']).filter(Boolean).sort()
  const label=!live.length?'Etapy anulowane':!next?'Wszystkie etapy wykonane':done+' z '+live.length+' wykonano'
  return {steps,live,open,done,next,call,undated,now,label,first:dates[0]||'9999-12-31'}
 }
 function timing(s){
  if(s.status==='done')return 'Wykonano '+day(s.finished)
  if(s.status==='cancelled')return ''
  return s.scheduled?'Termin · '+day(s.scheduled):s.window?'Orientacyjnie · '+s.window:'Termin do ustalenia'
 }
 function summary(p,esc){
  if(!p.steps.length)return ''
  const s=p.next,c=p.call
  return '<span class="wp-summary">'+esc(p.label)+(s?' · '+esc(s.name)+' · '+esc(status[s.status])+
   '<span>'+esc([timing(s),commitment[s.commitment]].join(' · '))+'</span>':'')+
   (c?'<span class="'+(c.contact<=p.now?'wp-attn':'')+'">'+esc(dueText(c.contact,p.now))+(c!==s?' · '+esc(c.name):'')+'</span>':'')+
   (p.undated?'<span class="wp-attn">Brak daty kontaktu · '+esc(p.undated.name)+'</span>':'')+'</span>'
 }
 function panel(x,esc,button,readonly,compact=false){
  const p=stats(x,today())
  if(!p.steps.length&&readonly)return ''
  const edit=readonly?'':button(p.steps.length?'Edytuj etapy':'+ Zaplanuj etapy','workSteps',x.id)
  const row=(s,i)=>'<li data-work-id="'+esc(s.id)+'" data-progress="'+esc(s.status)+'"><span class="wp-index">'+(i+1)+'</span><div class="wp-copy">'+
   '<div class="wp-heading"><strong>'+esc(s.name)+'</strong><span class="wp-status">'+esc(status[s.status])+'</span></div>'+
   (s.status==='cancelled'?'':'<div>'+esc([timing(s),commitment[s.commitment]].join(' · '))+'</div>')+
   (!closed(s)&&s.contact?'<div class="'+(s.contact<=p.now?'wp-attn':'wp-call')+'">'+esc(dueText(s.contact,p.now))+'</div>':
    !closed(s)&&lacksContact(s)?'<div class="wp-attn">Ustal termin kontaktu</div>':'')+
   (s.note?'<div class="wp-note">'+esc(s.note)+'</div>':'')+stamp({...s,author:esc(s.author)})+'</div></li>'
  return '<section class="wp-panel" data-plan-for="'+esc(x.id)+'"><div class="wp-heading"><div><h2>Przebieg realizacji</h2>'+
   (compact||!p.steps.length?'':'<small>'+esc(p.label)+'</small>')+'</div>'+edit+'</div>'+
   (compact?summary(p,esc):p.steps.length?'<ol>'+p.steps.map(row).join('')+'</ol>':'')+'</section>'
 }
 function edit(root,x,db,esc,refresh){
  if(root.querySelector('dialog[open]'))return
  const dlg=document.createElement('dialog'),now=today(),initial=x.work_steps||[],revision=x.revision,clientId=x.client_id
  const names=x.scope.length===1&&x.scope.includes('Rekuperacja')?['Rozprowadzenie kanałów','Montaż i uruchomienie centrali']:
   x.scope.length===1&&x.scope.includes('Pompa ciepła')?['Przygotowanie instalacji','Montaż i uruchomienie pompy ciepła']:
   ['Wykonanie instalacji','Montaż i uruchomienie urządzeń']
  dlg.className='wp-dialog'
  dlg.setAttribute('aria-labelledby','wp-title')
  dlg.innerHTML='<form><h2 id="wp-title">Przebieg realizacji</h2><p>'+esc(x.title)+' · '+esc(x.address)+'</p>'+
   '<p>Dokładna data prac lub kontaktu uruchamia przypomnienia pod dzwonkiem. Przy terminie orientacyjnym wpisz datę kontaktu.</p>'+
   '<div class="wp-start"><button type="button" class="cx-main" data-pair>Instalacja i urządzenia · 2 etapy</button></div>'+
   '<div class="wp-list"></div><button type="button" data-more>+ Dodaj etap</button>'+
   '<div class="wp-foot"><div role="alert"></div><div class="wp-actions"><button type="button" data-close>Anuluj</button><button type="submit" class="cx-main">Zapisz etapy</button></div></div></form>'
  root.querySelector('.cx').append(dlg)
  const form=dlg.querySelector('form'),list=form.querySelector('.wp-list'),error=form.querySelector('[role=alert]')
  const more=form.querySelector('[data-more]'),start=form.querySelector('.wp-start'),save=form.querySelector('[type=submit]')
  const options=(set,v)=>Object.entries(set).map(([k,label])=>'<option value="'+k+'" '+(v===k?'selected':'')+'>'+label+'</option>').join('')
  function update(){
   const size=list.children.length
   start.hidden=!!size;more.hidden=size>=50;save.disabled=!size
   Array.from(list.children).forEach((el,i)=>{
    el.querySelector('strong').textContent='Etap '+(i+1)
    el.querySelector('[data-up]').disabled=i===0
    el.querySelector('[data-down]').disabled=i===size-1
   })
  }
  function add(data){
   const el=document.createElement('fieldset')
   const s=data.id?data:{id:crypto.randomUUID(),status:'plan',commitment:'pending',...data}
   el.dataset.id=s.id
   const input=(key,title,attrs='')=>'<label class="wp-'+key+'">'+title+'<input name="'+key+'" value="'+esc(s[key]||'')+'" '+attrs+'></label>'
   const date=(key,title,attrs='')=>input(key,title,'type="date" min="1000-01-01" max="'+(key==='finished'?now:'9999-12-31')+'" '+attrs)
   el.innerHTML='<div class="wp-heading"><strong></strong><div class="wp-actions">'+
    '<button type="button" data-up aria-label="Przesuń etap wyżej">↑</button><button type="button" data-down aria-label="Przesuń etap niżej">↓</button>'+
    (!data.id?'<button type="button" data-remove>Usuń</button>':'')+'</div></div>'+
    '<div class="wp-grid">'+input('name','Nazwa etapu','required maxlength="120" placeholder="np. Montaż urządzeń"')+
    '<label>Status<select name="status">'+options(status,s.status)+'</select></label>'+
    '<label>Zamówienie<select name="commitment">'+options(commitment,s.commitment)+'</select></label>'+
    date('scheduled','Termin prac')+input('window','Orientacyjnie','maxlength="64" placeholder="np. wiosna 2027"')+
    date('finished','Data wykonania','required')+date('contact','Kolejny kontakt')+
    '<label class="wp-memo">Ustalenia<textarea name="note" rows="2" maxlength="500" placeholder="np. Zadzwonić po zakończeniu tynków">'+esc(s.note)+'</textarea></label></div>'+
    '<div class="wp-hint"></div>'
   list.append(el)
   const f=el.elements
   const sync=()=>{
    const k=f.status.value,finished=k==='done',off=k==='cancelled',fixed=k==='scheduled'
    if(finished&&!f.finished.value)f.finished.value=now
    f.scheduled.required=fixed
    for(const [key,hide] of Object.entries({scheduled:off||finished,window:off||finished||fixed||!!f.scheduled.value,finished:!finished,contact:off||finished})){
     f[key].disabled=hide;f[key].parentElement.hidden=hide
    }
    el.querySelector('.wp-hint').textContent=finished?'Jeśli wrócicie do klienta, dodaj lub uzupełnij kolejny etap.':
     !off&&!f.contact.value&&waiting({status:k,commitment:f.commitment.value})?'Bez daty kontaktu ten etap pojawi się w filtrze „Bez daty kontaktu”.':''
   }
   el.oninput=()=>{f.name.setCustomValidity('');sync()}
   el.onchange=sync
   el.querySelector('[data-up]').onclick=()=>{if(el.previousElementSibling)list.insertBefore(el,el.previousElementSibling);update();el.scrollIntoView({block:'nearest'})}
   el.querySelector('[data-down]').onclick=()=>{if(el.nextElementSibling)list.insertBefore(el.nextElementSibling,el);update();el.scrollIntoView({block:'nearest'})}
   if(!data.id)el.querySelector('[data-remove]').onclick=()=>{el.remove();update()}
   sync()
   return el
  }
  start.querySelector('button').onclick=()=>{names.forEach(name=>add({name}));update();list.querySelector('select').focus()}
  more.onclick=()=>{if(list.children.length<50){const el=add({});update();el.elements.name.focus()}}
  initial.forEach(add);update()
  form.querySelector('[data-close]').onclick=()=>dlg.close()
  dlg.oncancel=e=>{if(form.inert)e.preventDefault()}
  dlg.onclose=()=>dlg.remove()
  form.onsubmit=async e=>{
   e.preventDefault()
   if(form.inert||!list.children.length)return
   const work_steps=[]
   for(const el of list.children){
    const f=el.elements
    if(!f.name.value.trim()){f.name.setCustomValidity('Podaj nazwę etapu.');f.name.reportValidity();return}
    const step={id:el.dataset.id}
    for(const k of ['name','status','commitment','scheduled','window','finished','contact','note'])step[k]=f[k].value.trim()
    if(step.scheduled)step.window=''
    if(step.status!=='done')step.finished=''
    if(closed(step))step.contact=''
    work_steps.push(step)
   }
   if(work_steps.length===initial.length&&work_steps.every((s,i)=>Object.keys(s).every(k=>s[k]===initial[i][k]))){dlg.close();return}
   error.textContent='';form.inert=true
   try{
    if(x.revision!==revision||x.client_id!==clientId)throw Error('investment_conflict')
    await db.update('investments',x,{work_steps})
    if(dlg.isConnected){dlg.close();refresh()}
    window.dispatchEvent(new Event('crm-work-changed'))
   }catch(e){error.textContent=investmentError(e)}
   finally{form.inert=false}
  }
  dlg.showModal()
 }
 function highlight(root,target){
  const panel=Array.from(root.querySelectorAll('[data-plan-for]')).find(el=>el.dataset.planFor===target.investment)
  const line=panel&&Array.from(panel.querySelectorAll('[data-work-id]')).find(el=>el.dataset.workId===target.step)
  if(!line||['done','cancelled'].includes(line.dataset.progress))return false
  line.classList.add('wp-target')
  line.tabIndex=-1
  requestAnimationFrame(()=>{
   if(!line.isConnected||document.querySelector('dialog[open]:not(#nt-center)'))return
   if(!document.querySelector('#nt-center[open]'))line.focus({preventScroll:true})
   line.scrollIntoView({block:'center'})
  })
  return true
 }
 return {stats,summary,panel,edit,today,waiting,highlight}
})()
function investmentRows(db,stages){
 const clients=new Map(db.clients.map(c=>[c.id,c]))
 const actions=new Map(db.investments.map(x=>[x.id,[]]))
 for(const a of [...db.actions,...serviceAgenda(db)])actions.get(a.investment_id)?.push(a)
 const plans=new Map(installationAgenda(db).map(a=>[a.investment_id,a]))
 return db.investments.map(x=>{
  const c=clients.get(x.client_id)
  const items=actions.get(x.id).filter(a=>a.client_id===x.client_id)
  const a=investmentOffer(items),prices=investmentPrices(a)
  const pending=items.filter(t=>!t.done&&Number.isFinite(Date.parse(t.due_at)))
  if(plans.has(x.id))pending.push(plans.get(x.id))
  const next=pending.sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at))[0]
  const active=!!c&&!c.archived_at&&!c.merged_into&&stages.slice(0,5).includes(x.stage)&&!x.won_at&&a?.accepted_variant==null
  const terms=[c?.name,c?.phone,c?.email,c?.nip,c?.contact_person,c&&clientOwner(c,db),x.title,x.address,x.stage,...x.scope,...items.filter(t=>t.kind==='Oferta').map(t=>t.title)]
  for(const s of x.work_steps||[])terms.push(s.name,s.window)
  return {x,c,a,prices,next,active,missing:active&&!next,at:next?Date.parse(next.due_at):Infinity,index:terms.map(investmentNorm).join(' ')}
 }).filter(r=>r.c)
}
function investmentDirectory(stages,scopes,esc,button,state){
 const opts=(arr,v)=>arr.map(s=>'<option '+(s===v?'selected':'')+'>'+esc(s)+'</option>').join('')
 return '<div class="cx-row"><h1>Inwestycje</h1>'+button('+ Nowa inwestycja','startInvestment','','cx-main')+'</div>'+
 '<article class="inv-directory"><div class="inv-search"><input type="search" data-invest-search aria-label="Szukaj po kliencie, adresie, telefonie lub numerze oferty" placeholder="Klient, adres, nr oferty…" value="'+esc(state.query)+'">'+
 '<select aria-label="Etap sprzedaży" data-invest-stage><option value="">Wszystkie etapy</option>'+opts(stages,state.stage)+'</select>'+
 '<select aria-label="Zakres prac" data-invest-scope><option value="">Wszystkie systemy</option>'+opts(scopes,state.scope)+'</select>'+
 '<select aria-label="Sortowanie" data-invest-sort><option value="date">Najbliższy termin</option><option value="new">Ostatnio dodane</option><option value="price">Najwyższa cena</option><option value="name">Klient A–Z</option></select></div>'+
 '<div data-invest-filters></div><div class="cx-row inv-results"><div data-results role="status"></div><button type="button" data-invest-clear>Wyczyść filtry</button></div><div data-projects></div><div class="customer-pages" data-invest-pages></div></article>'
}
function bindInvestments(root,db,stages,esc,button,state){
 const find=s=>root.querySelector(s)
 const query=find('[data-invest-search]'),stage=find('[data-invest-stage]'),scope=find('[data-invest-scope]'),sort=find('[data-invest-sort]')
 const filter=find('[data-invest-filters]'),pages=find('[data-invest-pages]'),clear=find('[data-invest-clear]')
 const rows=investmentRows(db,stages),size=20
 const labels={all:'Wszystkie',active:'W sprzedaży',late:'Po terminie',today:'Na dziś',missing:'Bez kolejnego kroku',won:'Wygrane',lost:'Utracone'}
 const groups={unfinished:'Do dokończenia',ordered:'Zamówione etapy',waiting:'Czekają na decyzję lub wycenę',follow:'Kontakt dziś lub zaległy',undated:'Bez daty kontaktu'}
 function renderRow({x,c,a,next,late,today,missing,progress}){
  const info=a?(a.accepted_variant!=null?'Zaakceptowany wariant':a.sent_at?'Wysłana oferta':'Ostatnia wycena'):''
  const deadline=next?'<b>'+esc(next.kind)+'</b><small>'+(late?'Po terminie · ':today?'Dziś · ':'')+new Date(next.due_at).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'})+'</small><small>'+esc(next.title)+'</small>':missing?'<b>Bez kolejnego kroku</b>':'<small>Brak terminu</small>'
  return '<section class="inv-row" data-invest-row><div class="inv-id">'+button(x.title,'pick',x.id,'customer-link')+'<b>'+esc(c.name)+'</b><small>'+esc(x.address)+'</small><small>'+esc(x.scope.join(' · '))+'</small>'+WorkPlan.summary(progress,esc)+'</div>'+
   '<div class="inv-money"><em>'+esc(x.stage)+'</em><strong>'+esc(Quote.price(a))+'</strong>'+(a?'<small>'+info+' · '+esc(a.title)+'</small>':'')+'</div>'+
   '<div class="inv-next '+(late?'late':missing?'missing':today?'today':'')+'">'+deadline+'</div>'+
   '<div class="cx-buttons">'+button('Otwórz kartę','pick',x.id)+(missing?button('Zaplanuj kontakt','planInvestment',x.id):'')+'</div></section>'
 }
 function draw(){
  const now=new Date(),tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
  const tokens=state.query.split(/\s+/).map(investmentNorm)
  const pool=rows.filter(r=>(!state.stage||r.x.stage===state.stage)&&(!state.scope||r.x.scope.includes(state.scope))&&tokens.every(w=>r.index.includes(w)))
   const day=WorkPlan.today()
   for(const r of pool){
    const p=r.progress=WorkPlan.stats(r.x,day)
    r.unfinished=!!p.open.length&&!r.c.archived_at
    r.ordered=r.unfinished&&p.open.some(s=>s.commitment==='ordered')
    r.waiting=r.unfinished&&p.open.some(WorkPlan.waiting)
    r.follow=r.unfinished&&!!p.call&&p.call.contact<=day
    r.undated=r.unfinished&&!!p.undated
   r.late=r.at<now;r.today=!r.late&&r.at<tomorrow
   r.won=['Zaakceptowana','Montaż','Zrealizowana'].includes(r.x.stage);r.lost=r.x.stage==='Utracona'
  }
  const match=(r,k)=>k==='all'||r[k]
   const buttons=set=>Object.entries(set).map(([k,label])=>'<button type="button" data-group="'+k+'" aria-pressed="'+(k===state.group)+'">'+label+' <b>'+pool.filter(r=>match(r,k)).length+'</b></button>').join('')
   filter.innerHTML='<div class="customer-filters">'+buttons(labels)+'</div><div class="wp-filters"><strong>Realizacja</strong><div class="customer-filters">'+buttons(groups)+'</div></div>'
   const byWork=Object.hasOwn(groups,state.group)
   const byDay=r=>state.group==='follow'?r.progress.call.contact:r.progress.first
  const visible=pool.filter(r=>match(r,state.group)).sort((a,b)=>{
   const diff=state.sort==='date'?(byWork?byDay(a).localeCompare(byDay(b)):a.at-b.at):state.sort==='new'?Date.parse(b.x.created_at)-Date.parse(a.x.created_at):state.sort==='price'?Math.max(-1,...b.prices)-Math.max(-1,...a.prices):0
   return diff||a.c.name.localeCompare(b.c.name,'pl')||a.x.title.localeCompare(b.x.title,'pl')
  })
  const max=Math.max(1,Math.ceil(visible.length/size))
  state.page=Math.max(1,Math.min(state.page,max))
  const priced=visible.filter(r=>r.prices.length)
  find('[data-results]').innerHTML='Wyniki · '+visible.length+' / '+rows.length+'　<span>Wartość brutto ('+priced.length+') · <b>'+investmentTotal(priced)+'</b></span>'
  clear.hidden=!(state.query||state.stage||state.scope||state.sort!=='date'||state.group!=='all')
  find('[data-projects]').innerHTML=visible.length?'<div class="inv-row inv-labels" aria-hidden="true"><span>Inwestycja i klient</span><span>Etap i wycena brutto</span><span>Najbliższe działanie</span></div>'+visible.slice((state.page-1)*size,state.page*size).map(renderRow).join(''):'<p class="cx-empty">'+(rows.length?'Brak pasujących inwestycji. Zmień filtry.':'Dodaj pierwszą inwestycję i przypisz ją do klienta.')+'</p>'
  pages.innerHTML=max===1?'':'<button data-shift="-1" '+(state.page===1?'disabled':'')+'>Poprzednia</button><span>'+state.page+' / '+max+'</span><button data-shift="1" '+(state.page===max?'disabled':'')+'>Następna</button>'
 }
 sort.value=state.sort
 query.oninput=stage.onchange=scope.onchange=sort.onchange=()=>{Object.assign(state,{query:query.value,stage:stage.value,scope:scope.value,sort:sort.value,page:1});draw()}
 filter.onclick=e=>{const b=e.target.closest('button');if(b){state.group=b.dataset.group;state.page=1;draw();if(!e.detail)filter.querySelector('[aria-pressed=true]').focus()}}
 pages.onclick=e=>{if(e.target.dataset.shift){state.page+=Number(e.target.dataset.shift);draw();window.scrollTo(0,0)}}
 clear.onclick=()=>{state.group='all';sort.value='date';query.value=stage.value=scope.value='';query.oninput();query.focus()}
 draw()
}
function chooseInvestmentClient(dlg,db,esc,button,forOffer=false){
 const candidates=db.clients.filter(c=>!c.archived_at&&!c.merged_into).sort((a,b)=>a.name.localeCompare(b.name,'pl'))
 dlg.innerHTML='<div class="inv-picker"><h2>Nowa inwestycja</h2><label>Wybierz klienta<input type="search" placeholder="Nazwa, telefon, adres lub NIP…" autofocus></label><div data-client-options></div><div class="cx-buttons">'+(forOffer?button('Wstecz','start'):button('Anuluj','cancel'))+button('+ Nowy klient',forOffer?'createForOffer':'createForProject','','cx-main')+'</div></div>'
 const input=dlg.querySelector('input'),options=dlg.querySelector('[data-client-options]')
 input.oninput=()=>{
  const keys=input.value.split(/\s+/).map(investmentNorm)
  const records=candidates.filter(c=>keys.every(k=>[c.name,c.phone,c.address,c.nip,c.email,c.contact_person].some(t=>investmentNorm(t).includes(k))))
  options.innerHTML=records.map(c=>'<button type="button" data-cmd="'+(forOffer?'chooseForOffer':'chooseForProject')+'" data-key="'+esc(c.id)+'">'+esc(c.name)+'<small>'+[c.address,c.phone,c.email,c.nip].filter(Boolean).map(esc).join(' · ')+'</small></button>').join('')||'<p>Brak pasujących aktywnych klientów.</p>'
 }
 input.oninput();dlg.showModal()
}

const salesReasons=['Cena','Konkurencja','Brak odpowiedzi','Termin realizacji','Rezygnacja klienta','Warunki techniczne','Inny powód']
const initialWeights=[10,20,40,60,80]
function salesState(){
 return {query:'',scope:'',stage:'',owner:'',contact:'',weights:[...initialWeights],scroll:null,
  mode:'board',closed:false,sort:'priority',direction:1,page:0,offsets:new Map(),listTop:0}
}
function salesDays(value,now){
 const t=Date.parse(value)
 if(!Number.isFinite(t))return null
 const d=new Date(t)
 const day=x=>Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())
 return Math.max(0,Math.round((day(now)-day(d))/86400000))
}
function salesRows(db,stages,now){
 const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
 const last=new Map(),future=new Map()
 for(const a of db.actions){
  if(a.kind!=='Kontakt')continue
  const prev=last.get(a.investment_id),next=future.get(a.investment_id)
  if(a.done&&Number.isFinite(Date.parse(a.contacted_at))&&(!prev||Date.parse(a.contacted_at)>Date.parse(prev.contacted_at)))last.set(a.investment_id,a)
  if(!a.done&&Number.isFinite(Date.parse(a.due_at))&&(!next||Date.parse(a.due_at)<Date.parse(next.due_at)))future.set(a.investment_id,a)
 }
 return investmentRows(db,stages).filter(r=>r.c&&!r.c.archived_at&&!r.c.merged_into).map(r=>{
  const {x,c,active}=r,next=future.get(x.id),previous=last.get(x.id)
  const contactDays=salesDays(previous?.contacted_at,now),stageDays=salesDays(x.stage_started_at,now)
  const trackedDays=stageDays??salesDays(x.tracked_since,now)
  const idle=active&&trackedDays!=null&&trackedDays>=7&&(contactDays==null||contactDays>=7)
  const at=Date.parse(next?.due_at),late=at<now,today=!late&&at<tomorrow,missing=active&&!next
  return {...r,next,contactDays,stageDays,trackedDays,idle,late,today,missing,urgent:late||today||missing||idle,
   last:previous?.contacted_at,owner:pendingOwner(c)?'pending':c.owner_id||'unknown',at:at||Infinity}
 })
}
function salesForecast(rows,stages,weights){
 let low=0,high=0,count=0
 for(const r of rows){
  const pos=stages.indexOf(r.x.stage)
  if(!r.active||pos<0||pos>=5||!r.prices.length)continue
  low+=Math.min(...r.prices)*weights[pos]
  high+=Math.max(...r.prices)*weights[pos]
  count++
 }
 return {low:Math.round(low/100),high:Math.round(high/100),count}
}
function lossInputs(x={}){
 return '<label>Powód utraty<select name="reason" required><option value="">Wybierz powód</option>'+salesReasons.map(s=>'<option '+(s===x.loss_reason?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
 '<label>Uwagi (opcjonalnie)<textarea name="lossNote" rows="3" maxlength="300"></textarea></label>'
}
function bindLossFields(f,x={}){
 const reason=f.elements.reason,note=f.elements.lossNote
 note.value=x.loss_note||''
 reason.onchange=()=>{
  note.required=reason.value==='Inny powód'
  note.parentElement.firstChild.textContent=note.required?'Opisz powód utraty':'Uwagi (opcjonalnie)'
 }
 reason.onchange()
}
function reasonDialog(dlg,x,esc,button){
 return new Promise(resolve=>{
  dlg.innerHTML='<form class="sales-dialog"><h2>Powód utraty</h2><b>'+esc(x.title)+'</b>'+lossInputs(x)+'<p>Zmiana etapu nie zamknie zaplanowanych kontaktów.</p><p role="alert"></p><div class="cx-buttons">'+button('Anuluj','cancel')+'<button type="submit" class="cx-main">Zapisz powód</button></div></form>'
  const f=dlg.querySelector('form')
  bindLossFields(f,x)
  const cancel=e=>{e.preventDefault();e.stopPropagation();finish(null)}
  function finish(data){
   dlg.removeEventListener('cancel',cancel)
   dlg.close()
   resolve(data)
  }
  dlg.addEventListener('cancel',cancel)
  f.querySelector('[data-cmd=cancel]').onclick=cancel
  f.onsubmit=e=>{
   e.preventDefault()
   const note=f.elements.lossNote.value.trim()
   if(!note&&f.elements.lossNote.required){f.querySelector('[role=alert]').textContent='Opisz powód utraty.';return}
   finish({loss_reason:f.elements.reason.value,loss_note:note||null})
  }
  dlg.showModal()
 })
}
async function salesTransition(root,db,x,stage,esc,button){
 const issue=investmentStageIssue(db,x,stage)
 if(issue){CrmDialog.notice(issue);return false}
 if(stage===x.stage&&stage!=='Utracona')return false
 const loss=stage==='Utracona'?await reasonDialog(root.querySelector('dialog'),x,esc,button):{loss_reason:null,loss_note:null}
 if(!loss)return false
 const patch={stage,won_at:caseWonAt(stage,x.won_at),...loss}
 if(db.demo){
  if(stage!==x.stage)patch.stage_started_at=new Date().toISOString()
  if(loss.loss_reason)patch.loss_log=[...(x.loss_log||[]),{recorded_at:new Date().toISOString(),reason:loss.loss_reason,note:loss.loss_note}]
 }
 try{await db.update('investments',x,patch);return true}
 catch(e){CrmDialog.notice(investmentError(e));return false}
}
function salesLossInfo(x,esc,button){
 const history=x.loss_log||[]
 const active=x.stage==='Utracona'
 const main=active?'<div class="cx-row"><div><b>'+esc(x.loss_reason||'Brak powodu utraty')+'</b><small>'+esc(x.loss_note)+'</small></div>'+button(x.loss_reason?'Zmień powód':'Dodaj powód','lossReason',x.id)+'</div>':''
 const old=active?history.slice(0,-1):history
 return !main&&!old.length?'':'<div class="sales-loss">'+main+(old.length?'<details><summary>Wcześniejsze powody utraty ('+old.length+')</summary>'+[...old].reverse().map(v=>'<p>'+new Date(v.recorded_at).toLocaleDateString('pl-PL')+' · '+esc(v.reason)+' '+esc(v.note)+'</p>').join('')+'</details>':'')+'</div>'
}
function salesWeights(dlg,state,stages,button,draw){
 dlg.innerHTML='<form class="sales-dialog"><h2>Prognoza sprzedaży brutto</h2><p>Każda otwarta wycena jest mnożona przez szansę sprzedaży na jej etapie. Przy kilku wariantach zobaczysz przedział. Sprawy bez wyceny nie wchodzą do sumy.</p><p>Wagi są przykładowe. Możesz zmienić je na czas tej sesji.</p>'+stages.slice(0,5).map((s,i)=>'<label class="weight-row">'+s+' (%)<input type="number" min="0" max="100" step="1" required value="'+state.weights[i]+'"></label>').join('')+
 '<div class="cx-buttons">'+button('Anuluj','cancel')+'<button type="button" data-default>Domyślne</button><button type="submit" class="cx-main">Przelicz</button></div></form>'
 const inputs=[...dlg.querySelectorAll('input')]
 dlg.querySelector('[data-default]').onclick=()=>inputs.forEach((el,i)=>el.value=initialWeights[i])
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();state.weights=inputs.map(el=>el.valueAsNumber);dlg.close();draw()}
 dlg.showModal()
}
// Kolejność na tablicy jest stała. Lista pozwala dodatkowo wybrać kolumnę sortowania.
function salesPriority(r){
 return r.late?0:r.today?1:r.idle?2:r.next?3:4
}
function salesCompare(state,stages){
 const key=state.mode==='list'?state.sort:'priority'
 const names=new Intl.Collator('pl',{numeric:true,sensitivity:'base'})
 function priority(a,b){
  const rank=salesPriority(a)-salesPriority(b)
  if(rank)return rank
  if(a.idle&&b.idle&&!a.late&&!a.today&&a.trackedDays!==b.trackedDays)return b.trackedDays-a.trackedDays
  return a.at-b.at||(b.trackedDays||0)-(a.trackedDays||0)||names.compare(a.c.name,b.c.name)||names.compare(a.x.id,b.x.id)
 }
 if(key==='priority')return priority
 const value={
  client:r=>r.c.name,job:r=>r.x.title,owner:r=>r.advisor,
  stage:r=>stages.indexOf(r.x.stage),age:r=>r.trackedDays,
  price:r=>r.prices.length?Math.min(...r.prices):null,
  contact:r=>r.next?r.at:null
 }[key]
 return (a,b)=>{
  const left=value(a),right=value(b)
  const missing=v=>v==null||v===''
  if(missing(left)||missing(right))return Number(missing(left))-Number(missing(right))||priority(a,b)
  return (typeof left==='number'?left-right:names.compare(left,right))*state.direction||priority(a,b)
 }
}

function salesDrag(pipe,move){
 let source=null,frame=0,x=0,y=0,last=0,target=null
 function mark(col){
  if(col===target)return
  target?.classList.remove('drop-here')
  target=col
  target?.classList.add('drop-here')
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;last=0;mark(null)
 }
 function reset(){
  stop();source?.classList.remove('in-flight');source=null;pipe.classList.remove('dragging')
 }
 // Najechanie na krawędź przewija widok, nawet gdy wskaźnik stoi w miejscu.
 function speed(pos,from,to){
  if(to<=from)return 0
  const edge=Math.min(56,(to-from)/4)
  return Math.max(-1,Math.min(1,(Math.max(0,pos-to+edge)-Math.max(0,from+edge-pos))/edge))
 }
 function tick(time){
  frame=0
  if(!source||!pipe.isConnected)return reset()
  const b=pipe.getBoundingClientRect()
  if(x<b.left||x>b.right||y<b.top||y>b.bottom)return stop()
  const step=Math.min(28,last?time-last:16)*.85
  last=time
  const dx=speed(x,b.left,b.right)
  if(dx)pipe.scrollLeft+=Math.sign(dx)*Math.ceil(Math.abs(dx*step))
  const col=document.elementFromPoint(x,y)?.closest('[data-column]')
  mark(col&&pipe.contains(col)?col:null)
  const stack=target?.querySelector('.sf-stack')
  if(stack){
   const zone=stack.getBoundingClientRect()
   const dy=speed(y,Math.max(zone.top,0),Math.min(zone.bottom,innerHeight))
   if(dy)stack.scrollTop+=Math.sign(dy)*Math.ceil(Math.abs(dy*step))
  }
  frame=requestAnimationFrame(tick)
 }
 pipe.ondragstart=e=>{
  const card=e.target.closest('[data-project-id]')
  if(!card||e.target.closest('a,button,select,input,.sf-extra')){e.preventDefault();return}
  source=card
  e.dataTransfer.setData('text/plain',card.dataset.projectId)
  e.dataTransfer.effectAllowed='move'
  card.classList.add('in-flight');pipe.classList.add('dragging')
 }
 pipe.ondragover=e=>{
  if(!source)return
  e.preventDefault();e.dataTransfer.dropEffect='move'
  x=e.clientX;y=e.clientY
  mark(e.target.closest('[data-column]'))
  if(!frame)frame=requestAnimationFrame(tick)
 }
 pipe.ondragleave=e=>{if(!pipe.contains(e.relatedTarget))stop()}
 pipe.ondragend=reset
 pipe.ondrop=e=>{
  e.preventDefault()
  const dest=e.target.closest('[data-column]'),id=source?.dataset.projectId
  reset()
  if(id&&dest)move(id,dest.dataset.column)
 }
}

const salesClosed=stage=>stage==='Zrealizowana'||stage==='Utracona'
const salesPageSize=40
function salesBoard(ctx,base,select,empty){
 const {root,db,esc,button,stages,schedule,pipeline:state}=ctx
 const groups={'Do kontaktu':'urgent','Zaległe':'late','Na dziś':'today','Bez terminu':'missing','Bez postępu ≥ 7 dni':'idle'}
 const staff=db.clientStaff||[]
 const staffPicker=staff.length?'<select aria-label="Opiekun" data-sales-owner><option value="">Wszyscy opiekunowie</option>'+staff.map(p=>'<option value="'+esc(p.staff_id)+'">'+esc(p.display_name)+'</option>').join('')+'<option value="pending">Do przydzielenia</option></select>':''
 const view=base('Lejek sprzedaży','<input type="search" aria-label="Wyszukaj inwestycję" placeholder="Klient, adres, nr oferty…">'+
  '<button type="button" class="sf-filter-toggle" aria-expanded="false">Filtry</button>'+
  select('Wszystkie etapy',stages)+select('Wszystkie kontakty',Object.keys(groups))+select('Wszystkie systemy',[...new Set(db.investments.flatMap(x=>x.scope))])+staffPicker+'<button data-clear>Wyczyść</button>')
 const app=view.closest('.ops'),bar=app.querySelector('.ops-bar'),dlg=app.querySelector('dialog')
 app.classList.add('sf');bar.classList.add('sales-filters')
 const icon=d=>'<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
 const title=app.querySelector('.cx-row')
 title.insertAdjacentHTML('beforeend','<div class="sf-tools"><button type="button" data-closed><span class="sf-switch"></span>Zakończone <b></b></button>'+
  '<div class="sf-mode" role="group" aria-label="Widok lejka"><button data-mode="board">'+icon('M2 3h4v11H2z M8 3h4v14H8z M14 3h4v8h-4z')+'Tablica</button>'+
  '<button data-mode="list">'+icon('M3 5h1 M7 5h10 M3 10h1 M7 10h10 M3 15h1 M7 15h10')+'Lista</button></div></div>')
 const closed=title.querySelector('[data-closed]'),filters=bar.querySelector('.sf-filter-toggle')
 closed.title='Pokaż lub ukryj etapy „Zrealizowana” i „Utracona”'
 const q=bar.querySelector('input'),[stage,contact,scope,owner]=bar.querySelectorAll('select')
 q.value=state.query;stage.value=state.stage;contact.value=state.contact;scope.value=state.scope
 if(owner)owner.value=state.owner
 const columns={client:'Klient',job:'Inwestycja',stage:'Etap',price:'Wartość brutto',contact:'Kolejny kontakt',age:'Na etapie',owner:'Opiekun'}
 const stamp=new Intl.DateTimeFormat('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'})
 const clock=new Intl.DateTimeFormat('pl-PL',{hour:'2-digit',minute:'2-digit'})
 let saving=false,observer,byId=new Map()
 const amount=r=>esc(Quote.price(r.a))
 function phase(r){
  return '<select aria-label="Etap sprzedaży" data-move="'+esc(r.x.id)+'">'+stages.map(st=>'<option '+(st===r.x.stage?'selected':'')+'>'+esc(st)+'</option>').join('')+'</select>'
 }
 function age(r){
  const n=r.trackedDays
  const days=n==null?'Brak daty':n+(n===1?' dzień':' dni')
  const label=r.stageDays==null?'Obserwacja':'Na etapie'
  return '<span class="sf-age">'+label+' · '+days+(r.idle?'<b class="sf-idle" title="Brak zmiany etapu i potwierdzonego kontaktu od co najmniej 7 dni">Bez postępu ≥ 7 dni</b>':'')+'</span>'
 }
 function due(r){
  let text=r.missing?'Brak terminu kontaktu':'Brak kolejnego kontaktu',color=r.missing?'missing':'none'
  if(r.next){
   const date=new Date(r.at)
   text=(r.late?'Zaległy · ':r.today?'Dziś · ':'Kontakt · ')+(r.today?'':stamp.format(date)+' ')+clock.format(date)
   color=r.late?'late':r.today?'today':'future'
  }
  return '<span class="sf-due sf-'+color+'">'+icon('M5 2v3m10-3v3M3 8h14M4 4h12q1 0 1 1v11q0 1-1 1H4q-1 0-1-1V5q0-1 1-1Z')+text+'</span>'
 }
 function details(r,list){
  const {x,c,a,next,active,last}=r
  const phone=clientPhone(c,esc),advisor=clientOwner(c,db)
  const lastText=last?'Ostatni kontakt · '+stamp.format(new Date(last)):'Brak potwierdzonego kontaktu'
  const lost=x.stage==='Utracona'
  return '<div class="sf-extra"><div class="sf-info"><b>'+esc(x.title)+'</b>'+
   [c.name,x.address,advisor&&'Opiekun · '+advisor,a?.title,lastText].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')+
   (lost?'<span class="sf-loss">'+esc(x.loss_reason||'Brak powodu utraty')+'</span>':'')+(phone?'<span>'+phone+'</span>':'')+'</div>'+
   '<div class="sf-actions">'+button('Karta inwestycji','pick',x.id)+
   (next?button('Wykonano','done',next.id):active?(a?.sent_at?button('Zaplanuj kontakt','follow',a.id):'<button data-call="'+esc(x.id)+'">Zaplanuj kontakt</button>'):'')+
   (active&&a?.quote&&!a.sent_at?button('Oznacz jako wysłaną','sent',a.id):'')+
   (lost?button(x.loss_reason?'Zmień powód':'Dodaj powód','lossReason',x.id):'')+(list?'':phase(r))+'</div></div>'
 }
 function expandButton(r){
  return '<button type="button" data-expand="'+esc(r.x.id)+'" aria-label="Szczegóły · '+esc(r.c.name)+'" aria-expanded="false">Szczegóły '+icon('m5 8 5 5 5-5')+'</button>'
 }
 function card(r){
  const {c,x}=r
  return '<article class="sf-card" data-project-id="'+esc(x.id)+'" draggable="'+(!stage.value)+'">'+
   '<div class="sf-who"><b title="'+esc(c.name)+'">'+esc(c.name)+'</b>'+(stage.value?'':'<span aria-hidden="true" title="Przeciągnij kartę do innego etapu">⠿</span>')+'</div>'+
   '<div class="sf-job" title="'+esc(x.title)+'">'+esc(x.title)+'</div><strong>'+amount(r)+'</strong>'+due(r)+
   '<div class="sf-foot">'+age(r)+expandButton(r)+'</div></article>'
 }
 function listBody(items){
  const head=Object.entries(columns).map(([key,label])=>{
   const active=state.sort===key
   return '<th scope="col"'+(active?' aria-sort="'+(state.direction===1?'ascending':'descending')+'"':'')+'><button data-sort="'+key+'">'+label+' <span aria-hidden="true">'+(active?state.direction===1?'↑':'↓':'↕')+'</span></button></th>'
  }).join('')
  const cell=(key,content)=>'<td data-label="'+columns[key]+'">'+content+'</td>'
  const body=items.map(r=>'<tr data-project-id="'+esc(r.x.id)+'">'+
   cell('client',button(r.c.name,'pick',r.x.id))+
   cell('job',esc(r.x.title)+(r.a?.title?'<small>'+esc(r.a.title)+'</small>':''))+
   cell('stage',phase(r))+cell('price','<strong>'+amount(r)+'</strong>')+
   cell('contact',due(r))+cell('age',age(r))+cell('owner',esc(r.advisor||'—'))+
   '<td>'+expandButton(r)+'</td></tr>').join('')
  return '<div class="sf-scroll" tabindex="0" role="region" aria-label="Lista inwestycji"><table class="sf-list" aria-label="Inwestycje w lejku sprzedaży"><thead><tr>'+head+'<th scope="col">Szczegóły</th></tr></thead><tbody>'+body+'</tbody></table></div>'
 }
 function tableControls(total){
  const pages=Math.ceil(total/salesPageSize)
  return '<div class="sf-table-tools"><select data-sortby aria-label="Sortowanie listy"><option value="priority">Najpierw pilne</option>'+
   Object.entries(columns).map(([k,label])=>'<option value="'+k+'" '+(state.sort===k?'selected':'')+'>'+label+'</option>').join('')+'</select>'+
   (state.sort==='priority'?'':'<button data-direction aria-label="Odwróć sortowanie">'+(state.direction===1?'↑':'↓')+'</button>')+
   (pages>1?'<button data-step="-1" aria-label="Poprzednia strona" '+(!state.page?'disabled':'')+'>‹</button><span>'+(state.page+1)+' / '+pages+'</span><button data-step="1" aria-label="Następna strona" '+(state.page===pages-1?'disabled':'')+'>›</button>':'')+'</div>'
 }
 function boardBody(names,items){
  return '<div class="pipe'+(stage.value?' sf-single':'')+'">'+names.map(name=>{
   const col=items.filter(r=>r.x.stage===name)
   return '<section data-column="'+esc(name)+'"><div class="sf-head"><h3>'+esc(name)+' <b>'+col.length+'</b></h3><small>'+investmentTotal(col)+'</small></div>'+
    '<div class="sf-stack" tabindex="0" role="region" aria-label="'+esc(name)+'">'+(col.length?col.map(card).join(''):'<div class="sf-blank">Brak inwestycji</div>')+'</div></section>'
  }).join('')+'</div>'
 }


 function draw({reveal='',notice='',end=false}={}){
  if(!view.isConnected)return
  observer?.disconnect()
  const list=state.mode==='list'
  const words=q.value.split(/\s+/).map(investmentNorm)
  const rows=salesRows(db,stages,new Date())
  const matches=rows.filter(r=>(!owner?.value||r.owner===owner.value)&&(!scope.value||r.x.scope.includes(scope.value))&&words.every(w=>r.index.includes(w)))
  const hasContact=r=>!contact.value||r[groups[contact.value]]
  const done=matches.filter(r=>salesClosed(r.x.stage)&&hasContact(r)).length
  const names=stages.filter(s=>(state.closed||!salesClosed(s))&&(!stage.value||s===stage.value))
  const pool=matches.filter(r=>names.includes(r.x.stage))
  const filtered=pool.filter(hasContact)
  if(list)for(const r of filtered)r.advisor=clientOwner(r.c,db)
  filtered.sort(salesCompare(state,stages))
  byId=new Map(filtered.map(r=>[r.x.id,r]))
  const active=filtered.filter(r=>r.active)
  const forecast=salesForecast(active,stages,state.weights)
  const weighted=forecast.count?Quote.money(forecast.low)+(forecast.low!==forecast.high?' – '+Quote.money(forecast.high):''):'Bez wyceny'
  const metrics='<div class="sales-metrics"><div><small>Otwarte inwestycje</small><b>'+active.length+'</b></div><div><small>Otwarte wyceny brutto · '+forecast.count+'</small><b>'+investmentTotal(active)+'</b></div><div><small>Prognoza ważona brutto</small><b>'+weighted+'</b></div><button data-weights>Wagi prognozy</button></div>'
  const chips='<div class="sales-strip sales-groups">'+Object.entries(groups).map(([label,key])=>'<button data-filter-contact="'+label+'" aria-pressed="'+(contact.value===label)+'">'+label+'<b>'+pool.filter(r=>r[key]).length+'</b></button>').join('')+'</div>'
  const index=reveal?filtered.findIndex(r=>r.x.id===reveal):-1
  state.page=Math.max(0,Math.min(state.page,Math.ceil(filtered.length/salesPageSize)-1))
  if(list&&index>=0)state.page=Math.floor(index/salesPageSize)
  const start=state.page*salesPageSize
  const count=[stage,contact,scope,owner].filter(e=>e?.value).length
  filters.textContent='Filtry'+(count?' ('+count+')':'')
  closed.setAttribute('aria-pressed',String(state.closed))
  closed.querySelector('b').textContent=done
  for(const b of title.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode))
  const hint=stage.value?'Zmień etap w szczegółach karty.':'Przeciągnij kartę lub zmień etap w szczegółach.'
  const summary='<div class="pipe-summary"><span role="status">Wyniki · <b>'+filtered.length+'</b>'+
   (notice?' <em>'+esc(notice)+'</em>':list?'':'<span>'+hint+'</span>')+'</span>'+
   (list?tableControls(filtered.length):'<div class="pipe-controls"><button data-shift="-1" aria-label="Poprzednie etapy">‹</button><button data-shift="1" aria-label="Następne etapy">›</button></div>')+'</div>'
  const showDone=!state.closed&&done&&!stage.value
  const noResults=showDone?'<div class="cx-empty">Brak otwartych spraw dla tych kryteriów. <button data-show-closed>Pokaż zakończone ('+done+')</button></div>':empty
  const content=!filtered.length?noResults:list?listBody(filtered.slice(start,start+salesPageSize)):boardBody(names,filtered)
  view.innerHTML=metrics+chips+summary+content
  const pipe=view.querySelector('.pipe'),scroll=view.querySelector('.sf-scroll'),toolbar=view.querySelector('.pipe-controls')
  if(toolbar)toolbar.hidden=!pipe||!!stage.value
  const frame=pipe||scroll
  if(!frame)return
  let sync=()=>{}
  if(pipe){
   const cols=[...pipe.children]
   const [prev,next]=toolbar.children
   const step=()=>pipe.firstElementChild.getBoundingClientRect().width+14
   sync=()=>{
    state.scroll=pipe.scrollLeft
    prev.disabled=pipe.scrollLeft<2
    next.disabled=pipe.scrollWidth-pipe.clientWidth-pipe.scrollLeft<2
    toolbar.hidden=prev.disabled&&next.disabled
   }
   for(const b of toolbar.children)b.onclick=()=>pipe.scrollBy({left:+b.dataset.shift*step(),behavior:'smooth'})
   const first=cols.findIndex(s=>s.querySelector('article'))
   pipe.scrollLeft=end&&done?pipe.scrollWidth:state.scroll??Math.max(0,first)*step()
   pipe.onscroll=sync
   if(!stage.value)salesDrag(pipe,move)
  }
  function fit(){
   if(!frame.isConnected){observer?.disconnect();return}
   sync()
   const top=Math.ceil(frame.getBoundingClientRect().top+window.scrollY)+14
   frame.style.setProperty('--sf-top',top+'px')
  }
  fit()
  observer=new ResizeObserver(fit)
  for(const el of [app,title,bar,view.querySelector('.sales-metrics'),view.querySelector('.pipe-summary'),document.body,document.querySelector('body>header')])if(el)observer.observe(el)
  for(const stack of view.querySelectorAll('.sf-stack')){
   const name=stack.parentNode.dataset.column
   stack.scrollTop=state.offsets.get(name)||0
   stack.onscroll=()=>state.offsets.set(name,stack.scrollTop)
  }
  if(scroll){
   scroll.scrollTop=state.listTop
   scroll.onscroll=()=>{state.listTop=scroll.scrollTop}
  }
  if(index>=0){
   const row=[...frame.querySelectorAll('[data-project-id]')].find(el=>el.dataset.projectId===reveal)
   if(!row)return
   const pane=scroll||row.parentElement
   if(pipe){
    const c=pane.parentElement.getBoundingClientRect(),b=pipe.getBoundingClientRect()
    pipe.scrollLeft+=Math.min(0,c.left-b.left)+Math.max(0,c.right-b.right)
    sync()
   }
   const rect=row.getBoundingClientRect(),box=pane.getBoundingClientRect()
   const top=box.top+(scroll?.querySelector('thead')?.offsetHeight||0)
   if(rect.top<top||rect.bottom>box.bottom)pane.scrollTop+=rect.top-top
   row.classList.add('sf-moved')
   setTimeout(()=>row.classList.remove('sf-moved'),2400)
  }
 }
 async function move(id,to){
  const x=byId.get(id)?.x
  if(saving||!x||x.stage===to||!stages.includes(to))return
  saving=view.inert=bar.inert=title.inert=true
  let ok=false
  try{
   ok=await salesTransition(root,db,x,to,esc,button)
   if(ok&&stage.value){
    stage.value=salesClosed(to)&&!state.closed?'':to
    state.stage=stage.value;state.scroll=null
   }
  }finally{
   saving=view.inert=bar.inert=title.inert=false
   if(ok)draw({reveal:id,notice:'Przeniesiono do „'+to+'”'+(!state.closed&&salesClosed(to)?' · etap ukryty':'')})
   else for(const el of view.querySelectorAll('[data-move]'))if(el.dataset.move===id)el.value=x.stage
  }
 }
 function toggle(b){
  const r=byId.get(b.dataset.expand)
  if(!r)return
  const open=b.getAttribute('aria-expanded')==='true',row=b.closest('[data-project-id]')
  b.setAttribute('aria-expanded',String(!open))
  if(state.mode==='list'){
   if(open)row.nextElementSibling.remove()
   else row.insertAdjacentHTML('afterend','<tr class="sf-detail"><td colspan="8">'+details(r,true)+'</td></tr>')
  }else if(open)row.querySelector('.sf-extra').remove()
  else row.insertAdjacentHTML('beforeend',details(r,false))
  if(!open){
   // Odsłoń akcje bez przesuwania całej strony ani sąsiednich etapów.
   const pane=row.closest('.sf-stack,.sf-scroll'),bounds=pane.getBoundingClientRect()
   const end=(state.mode==='list'?row.nextElementSibling:row).getBoundingClientRect().bottom
   const space=b.getBoundingClientRect().top-bounds.top-(pane.querySelector('thead')?.offsetHeight||0)
   pane.scrollTop+=Math.max(0,Math.min(end-bounds.bottom+5,space-4))
  }
 }
 function sort(key,direction=1){
  state.sort=key;state.direction=direction;state.page=state.listTop=0;draw()
 }
 function change(end=false){
  if(salesClosed(stage.value))state.closed=true
  Object.assign(state,{query:q.value,stage:stage.value,contact:contact.value,scope:scope.value,owner:owner?.value||'',scroll:null,page:0,listTop:0})
  state.offsets.clear()
  draw({end:end===true})
 }
 closed.onclick=()=>{
  state.closed=!state.closed
  if(salesClosed(stage.value)||state.closed)stage.value=''
  change(state.closed)
 }
 title.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  if(state.mode!==b.dataset.mode){state.mode=b.dataset.mode;draw()}
 })
 filters.onclick=()=>filters.setAttribute('aria-expanded',String(filters.getAttribute('aria-expanded')!=='true'))
 bar.querySelector('[data-clear]').onclick=()=>{q.value=stage.value=contact.value=scope.value='';if(owner)owner.value='';change()}
 q.oninput=stage.onchange=contact.onchange=scope.onchange=change
 if(owner)owner.onchange=change
 view.onchange=e=>{
  const el=e.target
  if(el.matches('[data-move]'))move(el.dataset.move,el.value)
  if(el.matches('[data-sortby]'))sort(el.value)
 }
 view.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const d=b.dataset
  if(b.hasAttribute('data-weights'))salesWeights(dlg,state,stages,button,draw)
  if(b.hasAttribute('data-show-closed'))closed.click()
  if(d.filterContact){contact.value=contact.value===d.filterContact?'':d.filterContact;change()}
  if(d.expand)toggle(b)
  if(d.sort)sort(d.sort,state.sort===d.sort?-state.direction:1)
  if(b.hasAttribute('data-direction'))sort(state.sort,-state.direction)
  if(d.step){state.page+=+d.step;state.listTop=0;draw()}
  if(d.call){
   const date=new Date();date.setDate(date.getDate()+1)
   schedule(d.call,'Kontakt',new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10))
  }
 }
 const saved=root.crmTrail?.saved
 root.crmTrail?.part(()=>({expanded:[...view.querySelectorAll('[data-expand][aria-expanded=true]')].map(b=>b.dataset.expand),
  filters:filters.getAttribute('aria-expanded')==='true'}))
 draw()
 if(saved){
  if(saved.filters)filters.setAttribute('aria-expanded','true')
  for(const b of view.querySelectorAll('[data-expand]'))if(saved.expanded?.includes(b.dataset.expand))toggle(b)
 }
}

function offerExpiry(q,now=new Date()){
 if(!q||!q.date||!Number.isInteger(+q.validity)||+q.validity<1)return null
 const end=new Date(q.date+'T12:00:00')
 if(!Number.isFinite(+end)||planDay(end)!==q.date)return null
 end.setDate(end.getDate()+Number(q.validity))
 if(!Number.isFinite(+end)||end.getFullYear()>9999)return null
 const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())
 const left=(day(end)-day(now))/86400000
 return {left,date:end.toLocaleDateString('pl-PL'),description:left<0?'Ważność minęła':left===0?'Ważna do dziś':left===1?'Ważna do jutra':'Ważna do'}
}
function offerSnapshot(c,x){
 return {name:c.name,nip:c.nip,email:c.email,phone:c.phone,contact:c.contact_person,address:x.address}
}
function offerDifferences(q,c,x){
 const current=offerSnapshot(c,x)
 return Object.entries({name:'Klient',nip:'NIP',email:'E-mail',phone:'Telefon',contact:'Osoba kontaktowa',address:'Adres montażu'})
  .filter(([k])=>String(q.client?.[k]||'').trim()!==String(current[k]||'').trim())
  .map(([k,label])=>({label,old:q.client?.[k]||'—',value:current[k]||'—'}))
}
function offerGroups(db,now=new Date()){
 const clients=new Map(db.clients.map(c=>[c.id,c])),projects=new Map(db.investments.map(x=>[x.id,x]))
 const groups=new Map(),won=new Set(),contacts=new Map()
 for(const a of db.actions){
  const x=projects.get(a.investment_id),c=clients.get(a.client_id)
  if(!x||!c||x.client_id!==c.id)continue
  if(a.kind==='Kontakt'&&!a.done&&a.due_at){
   const old=contacts.get(x.id)
   if(!old||Date.parse(a.due_at)<Date.parse(old.due_at))contacts.set(x.id,a)
  }
  if(a.kind!=='Oferta')continue
  if(a.accepted_variant!=null)won.add(x.id)
  const key=JSON.stringify([x.id,a.quote?.series||a.id])
  if(!groups.has(key))groups.set(key,{versions:[],x,c})
  groups.get(key).versions.push(a)
 }
 return [...groups.values()].map(({x,c,versions})=>{
  versions.sort((a,b)=>(b.quote?.version||0)-(a.quote?.version||0)||Date.parse(b.created_at)-Date.parse(a.created_at))
  const a=versions.find(t=>t.accepted_variant!=null)||versions[0]
  const expires=offerExpiry(a.quote,now),contact=contacts.get(x.id)
  const status=a.accepted_variant!=null?'accepted':c.archived_at||c.merged_into||won.has(x.id)||x.won_at||x.stage==='Utracona'?'closed':!a.quote?'legacy':a.sent_at?'sent':'ready'
  const active=status==='ready'||status==='sent'
  const sent=versions.find(t=>t.sent_at)
  const terms=[c.name,c.phone,c.email,x.title,x.address,clientOwner(c,db),...versions.flatMap(t=>[t.title,t.quote?.author,t.quote?.title,t.quote?.client?.name,...(t.quote?.variants||[]).flatMap(v=>(v.systems||[]).flatMap(s=>(s.items||[]).map(i=>[i.name,i.brand,i.kod].join(' '))))])]
  return {x,c,a,versions,expires,status,contact,sent,expired:active&&expires?.left<0,waiting:active&&!!sent&&!contact,
   owner:pendingOwner(c)?'pending':c.owner_id,index:terms.map(investmentNorm).join(' ')}
 }).sort((a,b)=>Date.parse(b.versions[0].created_at)-Date.parse(a.versions[0].created_at))
}
function offerDirectory(root,db,esc,button,actions,state,resume){
 const groups=offerGroups(db)
 const names={all:'Wszystkie',ready:'Do wysłania',sent:'Wysłane',waiting:'Bez kontaktu',expired:'Wygasłe',accepted:'Zaakceptowane',closed:'Zamknięte',legacy:'Wpisy ręczne'}
 const staff=db.clientStaff||[]
 const select='<select data-of-owner aria-label="Opiekun"><option value="">Wszyscy opiekunowie</option>'+staff.map(t=>'<option value="'+esc(t.staff_id)+'">'+esc(t.display_name)+'</option>').join('')+'<option value="pending">Do przydzielenia</option></select>'
 const controls='<div class="of-tools"><input type="search" aria-label="Szukaj ofert" placeholder="Numer oferty, klient, adres, model…">'+(staff.length?select:'')+
  '<select data-of-group aria-label="Filtr ofert">'+Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><select data-of-sort aria-label="Kolejność ofert"><option value="new">Najnowsze</option><option value="date">Koniec ważności</option><option value="price">Najwyższa cena</option></select><button data-of-reset>Wyczyść</button></div>'
 root.innerHTML='<div class="cx"><div class="cx-row"><h1>Oferty</h1><div class="cx-buttons">'+(db.drafts?.all?'<button data-of-drafts>Moje szkice</button>':'')+button('+ Nowa oferta','start','','cx-main')+'</div></div>'+controls+'<div class="of-results"></div><dialog></dialog></div>'
 const input=root.querySelector('input'),owner=root.querySelector('[data-of-owner]'),filter=root.querySelector('[data-of-group]'),sort=root.querySelector('[data-of-sort]'),view=root.querySelector('.of-results')
 const money=r=>Math.max(0,...investmentPrices(r.a))
 const match=(r,key)=>key==='ready'?r.status==='ready'&&!r.expired:key==='all'||r.status===key||key==='waiting'&&r.waiting||key==='expired'&&r.expired
 const stamp=t=>new Date(t).toLocaleDateString('pl-PL')
 const format=t=>new Date(t).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'})
 function card(r){
  const {c,x,a,status,expires,versions,sent,contact}=r
  const older=versions.filter(v=>v!==a)
  const name=clientOwner(c,db)
  const follow=!a.quote?'':contact?'Kontakt · '+format(contact.due_at):r.waiting?'Brak terminu kontaktu':''
  const label=r.expired&&status==='ready'?'Wygasła':status==='legacy'?'Wpis ręczny':status==='closed'&&x.stage==='Utracona'?'Utracona':({ready:'Do wysłania',sent:'Wysłana',accepted:'Zaakceptowana',closed:'Zamknięta'})[status]
  const history=older.length?'<details class="of-history"><summary>Pozostałe wersje ('+older.length+')</summary>'+older.map(v=>'<div class="of-old"><div><b>'+esc(v.title)+'</b><small>'+esc(v.quote.author)+' · '+stamp(v.created_at)+(v.sent_at?' · Wysłana '+stamp(v.sent_at):'')+'</small></div>'+actions(v)+'</div>').join('')+'</details>':''
  return '<article class="of-card" data-offer="'+esc(a.id)+'"><div class="of-top"><div><small>'+esc(a.title)+' · '+stamp(a.created_at)+'</small><h2>'+esc(c.name)+'</h2><div>'+esc(x.title)+'</div><small>'+esc([x.address,name].filter(Boolean).join(' · '))+'</small></div>'+
   '<div><em class="of-'+status+'">'+label+'</em>'+(expires?'<small class="'+(r.expired?'cx-late':'')+'">'+expires.description+' · '+expires.date+'</small>':'')+
   (sent&&sent!==a?'<small>Wysłano inną wersję · '+esc(sent.title)+'</small>':'')+
   (follow?'<small class="'+(r.waiting||Date.parse(contact?.due_at)<Date.now()?'cx-late':'')+'">'+follow+'</small>':'')+'</div>'+
   '<div class="of-value"><small>Wartość brutto</small><strong>'+esc(Quote.price(a))+'</strong><small>'+(a.quote?'Liczba wariantów · '+(a.quote.variants?.length||0):'Bez dokumentu CRM')+'</small></div></div>'+
   '<div class="of-actions">'+button('Karta inwestycji','pick',x.id)+(a.quote?actions(a):'')+'</div>'+history+'</article>'
 }
 function draw(){
  const words=state.q.split(/\s+/).map(investmentNorm)
  const pool=groups.filter(r=>(!owner?.value||r.owner===owner.value)&&words.every(w=>r.index.includes(w)))
  const list=pool.filter(r=>match(r,state.group))
  if(state.sort==='date')list.sort((a,b)=>(a.expires?.left??Infinity)-(b.expires?.left??Infinity))
  if(state.sort==='price')list.sort((a,b)=>money(b)-money(a))
  view.innerHTML='<div class="of-tabs">'+['all','ready','sent','waiting','expired','accepted'].map(k=>'<button data-of-tab="'+k+'" aria-pressed="'+(k===state.group)+'">'+names[k]+'<b>'+pool.filter(r=>match(r,k)).length+'</b></button>').join('')+'</div>'+
   '<p class="of-info" role="status">Oferty · '+list.length+' / '+groups.length+'　'+({waiting:'Wysłano co najmniej jedną wersję. Brak zaplanowanego kontaktu przy inwestycji.',expired:'Minął termin ważności bieżącej wersji otwartej oferty.'}[state.group]||'Pokazujemy zaakceptowaną wersję lub najnowszą, jeśli klient jeszcze nie wybrał wariantu.')+'</p>'+
   (list.slice(0,state.limit).map(card).join('')||'<article>Brak ofert spełniających te warunki.</article>')+
   (list.length>state.limit?'<button data-of-more>Pokaż więcej ('+(list.length-state.limit)+')</button>':'')
  view.querySelectorAll('[data-of-tab]').forEach(b=>b.onclick=()=>{filter.value=b.dataset.ofTab;change()})
  const more=view.querySelector('[data-of-more]')
  if(more)more.onclick=()=>{state.limit+=20;draw()}
 }
 function change(){
  Object.assign(state,{q:input.value,owner:owner?.value||'',sort:sort.value,group:filter.value,limit:20})
  draw()
 }
 input.value=state.q
 filter.value=state.group
 sort.value=state.sort
 input.oninput=filter.onchange=sort.onchange=change
 if(owner){owner.value=state.owner;owner.onchange=change}
 root.querySelector('[data-of-reset]').onclick=()=>{input.value='';filter.value='all';sort.value='new';if(owner)owner.value='';change()}
 const drafts=root.querySelector('[data-of-drafts]')
 if(drafts)drafts.onclick=async()=>{
  const dlg=root.querySelector('dialog')
  dlg.innerHTML='<form><h2>Moje szkice</h2><div class="of-draft-list">Pobieranie…</div>'+button('Zamknij','cancel')+'</form>'
  const area=dlg.querySelector('.of-draft-list')
  dlg.showModal()
  try{
   const rows=await db.drafts.all()
   if(!area.isConnected||!dlg.open)return
   const projects=new Map(db.investments.map(x=>[x.id,x]))
   const clients=new Map(db.clients.map(c=>[c.id,c]))
   area.innerHTML=rows.map((r,i)=>{
    const x=projects.get(r.investment_id),c=x&&clients.get(x.client_id)
    return c?'<button type="button" class="cx-project" data-resume="'+i+'">'+esc(c.name)+' · '+esc(x.title)+'<small>'+esc(x.address)+' · '+format(r.updated_at)+'</small></button>':''
   }).join('')||'<p>Nie masz rozpoczętych szkiców.</p>'
   area.querySelectorAll('[data-resume]').forEach(b=>b.onclick=async()=>{
    const r=rows[b.dataset.resume]
    area.inert=true
    try{
     const fresh=(await db.drafts.list(r.investment_id)).find(v=>v.series===r.series)
     if(!area.isConnected||!dlg.open)return
     if(!fresh)throw Error()
     dlg.close();resume(projects.get(r.investment_id),fresh)
    }catch{area.textContent='Szkic jest już niedostępny lub nie udało się go pobrać. Odśwież dane.'}
    finally{area.inert=false}
   })
  }catch{area.textContent='Nie udało się pobrać listy szkiców. Spróbuj ponownie.'}
 }
 draw()
}

const quoteAssets={"real.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXIAAAFyCAIAAABnRsZeAAAHn0lEQVR4nO3cy40jNhRFwW5jwuignIvjcC4OSnnIW68EY3iIR0pVe2n0aR1wgAt+P5/PL4DOH+FzAcgK0HNaAWKyAsRkBYjJChCTFSAmK0BMVoCYrAAxWQFisgLEZAWIyQoQkxUgJitATFaAmKwAMVkBYr9WHvzz599f7+Xxz1+//X5fP3bqc973ql5b+az2PXbF1L87ZeUvx2kFiMkKEJMVICYrQExWgJisADFZAWKyAsRkBThpZXvmvnNqsXrmNnRqoXvjZ7XvL/bxdr+F15xWgJisADFZAWKyAsRkBYjJChCTFSAmK0BMVoB7Vrav3biVXLHvHtyp3fCKqf3uazfeVXzmb8FpBYjJChCTFSAmK0BMVoCYrAAxWQFisgLEZAV4l5Xtjc7cs64884270tevamqvzH85rQAxWQFisgLEZAWIyQoQkxUgJitATFYAWQHOZmV7wVJ2xdRttTcukqn4TxAQkxUgJitATFaAmKwAMVkBYrICxGQFiMkK8C4r20/bO+7bs9544+zUv3vmbbWPt/stOK0AMVkBYrICxGQFiMkKEJMVICYrQExWgJisAPesbM9cNO57Ryv7zn3b0DNf88qu9MzP+dN+C685rQAxWQFisgLEZAWIyQoQkxUgJitATFaAmKwAse/n81k/54c68wZWN92e8Fl9GqcVICYrQExWgJisADFZAWKyAsRkBYjJChCTFeBdVrZn3jn6aWvXFVPf0b7P+cbv97Ht/a48s9MKEJMVICYrQExWgJisADFZAWKyAsRkBYjJChD7tfLglZXeykbz0xaNZ64/p0z95dz4705xWgFisgLEZAWIyQoQkxUgJitATFYAWQHO5rQCnLSyfW3f/u/MZSH/35k3sK54v3e0wmkFiMkKEJMVICYrQExWgJisADFZAWKyAsRkBbhnZTt1M+i+x964hpy6B3ffp7FvzzrlceRvYYXTChCTFSAmK0BMVoCYrAAxWQFisgLEZAWIyQoQ+34+n1/nmVpDTi04p3aWU6a2oVOf5GNogT31mp1WgJisADFZAWKyAsRkBYjJChCTFSAmK0BMVoCT7rLdt+Gb2jue+cwr3m85umLqO/q58D7aFU4rQExWgJisADFZAWKyAsRkBYjJChCTFSAmK8BJK9vXztz/nbkrPfPG2X1W3u++1emZG9wbOa0AMVkBYrICxGQFiMkKEJMVICYrQExWgJisAPesbPdtJaf2u2fuO6c2mvv+3alPY99f3c+F99GucFoBYrICxGQFiMkKEJMVICYrgKwAZ3NaAWKyArzLynbfZnHF1JJyain7abfzTv3VPY7c0e57VU4rQExWgJisADFZAWKyAsRkBYjJChCTFSAmK0Ds+/l8fu1hOfr/3Xg779Sq+MzP6sZN+b7X7LQCxGQFiMkKEJMVICYrQExWgJisADFZAWKyApy0sj1zZzl10+2Nd9lOuXGDu/L97nPmvc5OK0BMVoCYrAAxWQFisgLEZAWIyQoQkxUgJivAPXfZvja1sp1aQ37aznLft3Dm93vmMniK0woQkxUgJitATFaAmKwAMVkBYrICxGQFiMkKEPv1NeTMNeSZt9WufFYrr2rl/e7b0e6zb7/7OHJVvO+ZnVaAmKwAMVkBYrICxGQFiMkKEJMVICYrQExWgHtWtlNbyal175lryH3fwtSdsp/2fm/8DTqtADFZAWKyAsRkBYjJCiArwNmcVoCYrAAxWQFOWtlO3Qu78qqmtpLvt0m98ZlXnHnP8ZmcVoCYrAAxWQFisgLEZAWIyQoQkxUgJitATFaAk1a2+7aD+zapU1vJqc9qxdROesX77bMfFz6z0woQkxUgJitATFaAmKwAMVkBYrICxGQFiMkKEPt+Pp+//eBPu79zajm6z403+/qrO//bd1oBYrICxGQFiMkKEJMVICYrQExWgJisADFZAe65y3bfY6eceXvrja/qRlOb4xu/facVICYrQExWgJisADFZAWKyAsRkBYjJChCTFeCkle2nLSlvXAZP2XeT8Zl3JO9bu/4cuaN9zWkFiMkKEJMVICYrQExWgJisADFZAWKyAsRkBThpZfvamfu/ffeG7tuG7tv+3rj+PHOhu+/9Po78Hb3mtALEZAWIyQoQkxVAVoCzOa0AMVkBYrICxGQFuGdl+9q+O0fPXCVOrXv32bdYXdnv7vusbrwl92doCe20AsRkBYjJChCTFSAmK0BMVoCYrAAxWQFisgK8y8r2RvsWjVO3qJ65dZ7as07ts3+GFsn7OK0AMVkBYrICxGQFiMkKEJMVICYrQExWgJisADEr2+vvlF3ZWa5sf/ftO29cu565on5t3zfotALEZAWIyQoQkxUgJitATFaAmKwAMVkBYrICvMvKdmpJeeb9rPs2mp/2ft/vmVdM3XTrtALEZAWIyQoQkxUgJitATFaAmKwAMVkBYrIC3LOyPfPm1097v1O70n0LzqlF8tQzPy7c4DqtADFZAWKyAsRkBYjJChCTFSAmK0BMVoCYrACx7+fzWT8n8NGcVoCYrAAxWQFisgLEZAWIyQoQkxUgJitATFaAmKwAMVkBYrICxGQFiMkKEJMVICYrQExWgJisADFZAb5a/wLiu9k91aIQtAAAAABJRU5ErkJggg==","fb.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXIAAAFyCAIAAABnRsZeAAAKXUlEQVR4nO3dv6tsVxnH4TO5v2Iu8QpJMxdEsTWCRSSFnYWFhbUIQSy0TqU2VoLcMn9DrETQ2iZgp0XAUrCwUBgsFMFfl3uTjEXwoDJne87Z3zXrXWs/T5vMmb3n7P2ZNXPerOyOx+MFQM4LwZ8FICtAntUKECYrQJisAGGyAoTJChAmK0CYrABhsgKEyQoQJitAmKwAYbIChMkKECYrQJisAGGyAoTJChB2d82D99/768VcDk9ebnS+a37y8mOXtfvJvZ635m9ha/fCMqsVIExWgDBZAcJkBQiTFSBMVoAwWQHCZAUIkxWg0pTtsnYTnGv0mtHc2k/uNYNb86o7lDyqdpPBVitAmKwAYbIChMkKECYrQJisAGGyAoTJChAmK8A4U7a9Jvxq7s864p6yy4/tNaG7bMQ9ZfcD3gvLrFaAMFkBwmQFCJMVIExWgDBZAcJkBQiTFSBMVoBZpmxHVHNH0na71a7Ra+a45quxNVYrQJisAGGyAoTJChAmK0CYrABhsgKEyQogK0BtpmxvYM1saM2dbpeted6a+7OawT0PH4KAMFkBwmQFCJMVIExWgDBZAcJkBQiTFSBMVoBZpmxr7gtb85hr7sDa7qjWzBzXnFdeVvOo1rBaAcJkBQiTFSBMVoAwWQHCZAUIkxUgTFaAMFkBxpmyrTkbOuL0Z7vHLhvxmGvaT3dGy6xWgDBZAcJkBQiTFSBMVoAwWQHCZAUIkxUgTFaASlO28+3BuUavedaaRpyjXfM6j/g7asdqBQiTFSBMVoAwWQHCZAUIkxUgTFaAMFkBwmQFGGcv217WTHAuz0qOODnaa7q316vR7phH3Kv40Oyxy6xWgDBZAcJkBQiTFSBMVoAwWQHCZAUIkxUgTFaAsN3xeLz1g9tN+PXaN7TmzGKvedZev8GaE7q9rvZlNa9JqxUgTFaAMFkBwmQFCJMVIExWgDBZAWQFqM1qBZhlL9s104G9pjDXPG+vecc1ek1C99qPdo35Zo7XsFoBwmQFCJMVIExWgDBZAcJkBQiTFSBMVoAwWQEq7WW7tV1jaxpxR+Fev/12V858U7aHFa+G1QoQJitAmKwAYbIChMkKECYrQJisAGGyAsyy6SQpvbZ3XGNrI4tbM2RWRpyGdCNVMN9v8NDpXljmQxAQJitAmKwAYUN+t0Jr1/zUXfPrBrqTFW7/Bd5/PkRiuCQrW5f6c8Dlz9EXZGWj2v1xUV+Qlc05225jHz2RxcsGycqGdNm+UFw26O7Qy+yTlt8ee00l3vqxqXf7XluiXj57hWXLfHO0+5JnZLUyv75BuWTZsh3G4SZXpCllj4cWZGVmNe/hmkdFkA9Bcyp+6/pANDerlQkVb8pwx8lNycpsxrpXxzparklWpjLiXTriMbNMVoAwWZnHuG/74x45J+2Ox+NFvX1ha16jNacwp7kzIy9vu6nTXlf7fsUZ9ZrBtVqZwQRNmeYskBUgz2pleDO9yc90LlsmK2Ob7z6c74w2SFaAMFkZ2Kxv7LOe13bIChAmK6Oa+y197rObnqwAlaZsa77h9JqkXBafaJz+/fz8M80194XdN5vubXe+tnEa0vmb8omXdl/93N3XP3Xntcd3Xnm4+/iLuxfvnfjXPvuDv/3578eZdtXmFmSF/+Ph/d33v/Lga6/fe+Bi4XpcKSzZP9r99NsvffoV38FxAy6X8ZztE9D9uxfvfKNnU6b//mhWssKVvv6Fe689doVwYy4arvStL9736nALvlvhtMePdp959cp3nV/89v0nP3/2mz9+8PS5F5D/ZbUymLN93fD5T9656h/95R/Hb77z9Nd/OEdTfL0yIlnhtFcf7q56aX75uw/++bzVFCUT6PYhqOZetgUnKXsd0qOPXZmVP4UG3qppN5O6L3lN2suWc7tz9UL2wzmrQowPQUCYvwTx70vhhYvf//Ba6+0337j35hsn/ougt37y9Mfv+csQVitAmg9BQJisAGGyAoTJChAmK8A4f2BuN3c43063Fbz/4X+d4Ftfuv/dLz84+W/+6FfPv/OzpxcDGnFf2HbaHbPVymBqXqDtbO185yArQJisAGGyAoTJyni283XDds50MrIChMkKECYrQ9rCp4MtnOOsZAUYZ8q21/6dy88796TsFrSbDe312GU198FdZrUyqrk/I8x9dtOTFSBMVgY261v6rOe1HbIChMnK2OZ7Y5/vjDZIVoY3030407lsmawAYbIygzne5Oc4C2RlHqPfk6MfP8PvZdtuznLovU4PT14edIb4Rqff67qab4/kQ7OU+38wc9rb7z57+91nXh1uwXcrUxnxo8SIx8wyWZnNWHfpWEfLNcnKhEa5V0c5Tm7Kdytz+uiOLfsNrqDMzWplZjXv3ppHRZCsTK7aPVzteGjBh6D5FflAJCjbYbWyFX3vak3ZlFWrlV7Tru3mLNtd/RXuqy7Llgon3n0Wdt/sNe8+232SD0Gbc7a4lAoK5yQrG3V5z8f7oibIytal+qImXJIVTnThmomREk6SFU7QC9bwB2YgTFaAMFkBwmQFCNsdj8dbP3i+Wdh2RpxIbvc697pyal5X++nOyGoFCJMVIExWgDBZAcJkBZAVoDarFSBMVoAwWQFm2RhhzSRlr03k18ws9pocXdZruneNmnPDvRxKvhpWK0CYrABhsgKEyQoQJitAmKwAYbIChMkKECYrQNiQ//uxdpOFa6Zd1zxvu2nXdo9tN3Pcy4j7De9L7mRstQKEyQoQJitAmKwAYbIChMkKECYrQJisAGGyAoTtjsfjrR/cawfWmjO4NWd/1+h1VL1mjms6dHo1TNkChfgQBITJChAmK0CYrABhsgKEyQoQJitAmKwAlfayrbkjac1jbve87aYwa04Vt9tDt93z9vot9GK1AoTJChAmK0CYrABhsgKEyQoQJitAmKwAYbICVJqy3dq+oSPusdpu2rXXXrY1dwUecRb20OyorFaAMFkBwmQFCJMVIExWgDBZAcJkBQiTFSBMVoBKU7bLak4WrpmzXDNJOeKE7rJ2Z9TulWyn11HtS14bVitAmKwAYbIChMkKICtAbVYrQJisAGGyAoTJCjDOlO2yXjuh9vrJNfc6bTdz3E67Cd1ee/f2uuraXZNWK0CYrABhsgKEyQoQJitAmKwAYbIChMkKECYrwCxTtvOpuavomrnSNY91VPV3UG53xVqtAGGyAoTJChAmK0CYrABhsgKEyQoQJitAmKwAYaZsz6TXvOMaveZol7WbDG63t+uh06vRi9UKECYrQJisAGGyAoTJChAmK0CYrABhsgKEyQowy5TtmpnF+dR8NXpNBq95NdpNyo44g3vodF1ZrQBhsgKEyQoQJitAmKwAYbIChMkKECYrQJisAONM2dbcZXNr+8IuP3a+HXZ7Taz2msFd1u6ollmtAGGyAoTJChAmK0CYrABhsgKEyQoQJitAmKwAYbvj8Zj+mcCmWa0AYbIChMkKECYrQJisAGGyAoTJChAmK0CYrABhsgKEyQoQJitAmKwAYbIChMkKECYrQJisAGGyAoTJCnCR9S/As6z3aXZMdgAAAABJRU5ErkJggg==","logo.jpg":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCACoASwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7LooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiijI9aACiiigAooooAKKKTI9aAFooyKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBvvSfWncVheMPEFh4Y0O51nVJdsEC5Cg/NI3ZFHdieB+uBk0RTk1GK1ZMpKKbexk/FLxtaeCfD/wBskCTX0+Us7ctjzH7k+iLkEn6DqRXg/wANvFnibVfidpC3/iDVJ4rm9JlgN24ibIYkeXnaF/2cYFY8s/iL4t/EIAACe4OFXlorK2U8n6DPJ43Me2QBJ8ObaOw+N2n6bHIzpZ6vLbqzAAsEZ0BOO5xX1OHwVGhQnGVnPlbflofM1sZUr14SV1DmSXnqj7Aooor5Y+oG5461518Qvix4d8KSyWMbtqmprw1tbsAIz6SP0X6DLcjjHNcb8evitNp9zN4U8M3RiuFG2+vY2+aIn/llGR0bH3m/h6D5slea+EfwhuvE0MWueImns9IkG+CFflmuged2f4EPr1bqMDBPrYbA0oUvb4l2j0XVnkYjGVJ1PY4dXl1fREGr/GTx3rd0bbS2hsg3KQ2Nv5spH1bcT9VAqqh+MV+PtK/8JgAvP/LeHP8AwHjP5V9LaB4e0Xw/a/ZdG0u2sYj1ESAFj6serH3JJrXPA7CqlmVGOlKkkvPcSy2rPWrUbfkfJ/8AwnHxT8MgPqN5q9tEpxjUbI7G7Y3SLk/UGu78HfHuJ5I7bxVpy24OAbyyBZB7tEcsB/ulj7V7jLFHIhR0VlYYYEZBFeYfED4N+HtfikutEjj0XU8Eq0SfuJD6PGOBn+8uDzk7sYpxxmExHu1qfL5r+v8AMl4TFYf3qU+byZ6NpmoWWp2MN/YXUN1azLujmiYMrD2Iq7kV8x+ALD4ofD/xE6w+HNTutOM228togHinA48yM5wGxyDxnAB9vpS3cSwpKFdQyhsOpVhn1B5B9q4MXho0J+5JSi9mv1O/C15Vo+9Fxa3v+haooorlOsKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiig9KAKd/d22n2E99ezxwW9vG0kskhwqKBkkn0Ar5I+J3jXVfiZ4xg0/SbWeWySbydMtF4aVjwZWB4DHnrwq+nzE7P7RHxObxHqL+FfD9wW0e2kxcyx8/bJQegx1jU9P7zDI4Ck+k/s+fDP/AIRXTBr2twD+27yPhGHNpEedn++eCx7cKOhJ9jDwjgqft6i997I8avOWMqeypv3Vuzp/hL4Fs/A/h37KNk+o3OHvbkD77dkU9di5IH4nqTXzz4PkI/aLijA6+IroE/8AbSU19etyOK+O/A5B/aMi9vENz/6MkFPA1ZVFWnN3bRONpRpulCKsk/8AI+xAtcN8aPGX/CFeCJ9Qt9h1C4YW1irc/vWB+YjuFUM3vgDvXdd6+X/2s9SuL7x/o+gW6Sy/ZrHzUijBZnkldgQFHJOIl/OuDA0FWrpS23fyO7G1nSotx32RU/Z+8CL4w1mfxBraNPpVjNykhLfa7g/MQ5PVRkM2fvFgDkbhX1SB0549K4L4bQ6T4O8AaTo13dwwXEVsJLqMtlxM/wA8mR1+8xHI6Yrc/wCE08Og4+2P/wCA8n/xNbYydbE1W0m4rRaHJhauGwtNKc0pPe7R0Y5orl5fHGgIuVnml9lgb+oFZd98QYwNun6dNM54HmME5+gyT9OK5o4SrJ6R/Q2nm+Dgr86fpr+R28rKiFmICgZJJwAKpaXqCakr3Fsu61VtscvaUjqy/wCz2B789sE8hY6T4g8TTpP4hla30/g/ZEBTzfZhnIH+8SfQDrXcAQWdsABHDBEmAOFVFA/IAClUpKHu3u/LZF4fEzr/ALxxcYdL7vzt0RMpyOn4U8Vz2masNdv3SwZm0+2bEk/QTP8A3F9VHBJ78DkE10IFZyTjo9zqp1I1FeLuu/cdRTdw3bc/NjOKdUmoUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAMbpxzXgP7TPxU/syKfwR4euMXsqbdSuEPMEbD/VKezsDyf4VPHJyvqHxd1u/wDDnw31vW9LYJe2tsTA7ruCMSFDY6HGc4PHHNfEeg6pYw+IodU8RWM2swCYz3FubjYbl85+dyGyCeW4yeeec16WXYZTbqS1t08zzMfiHBKmtL9fI96/Zn+GPmva+ONetsRgB9KtnXqe1ww9P7n/AH1/dNfSIr5uT9p+3SNUTwOyqowFGpAAD0/1VO/4aih/6El//BmP/jVPEYfFV6jnKP4r/MMNXw1GHLGX4M+jz92vjTwE+f2kI1HT/hIbo5z1/eyV3Z/ajj/6Epx/3Ex/8ary74U6l/aHx50jUFj8kXusyThCdxUOXbbnvgHGeOlbYTD1aNOo5q11/mY4qtTrVKfI72f+R9qX95HZwF3DOxOEjUZZz6Aev/668O+KfjzSPC/iSX+17O4i1ee2RnjsLdGl8n5tqvKzLkcHgEjPOM17xtXcGIGQMA+3+cV4n8adA8F3/iqPxR4huYxFa2y2TLcTCK1LqzuAcfNI4DH5F9OQwyK48G0qmqHmsL07zlp0S6ncW/hPQ1sYr64vpVhkjV9zSKq4IyOo/rWfd23gq2kKC/nkb0jBcfmFx+tUfA1hp/jbQbfWdO1lZrDc8ESpAy7BGxTaFbbsHHA2jgjiuo/4QPSlHN1d5/3lH/stbe1jCTU5u/keQ8JVqxvSoRS7yd2c7DN4Mj+aSG9m9jx/IitGz8U+GdNx9h0m4DYxuES7vxJbNS3XhfwzaHFzrDQe0k0Y/mKZb6R4JiOZNWhmHo90oH6YqnKlLfmZjTo4qlL3VCL76XIr74hXLgx6fpqqx4V5Xz/46MfzqG00bxF4pkWbXLia2schhEF2Fueydvq2T6ZroLS88G6Yoe3ubBGUfeVg7/nyaivvHuhQLmB5ro+kce3/ANCxSU5LShTs+7Wv47HWlG/NjMQpL+VNJfO2rOmsbO3sreO1tYliijXaqKOAKyfE3iWw0SIrKTNdPxDbxcvIT047DPf8sniuL1DxzrWpyi10yBbYyHaoT95I30OMD8vxrb8F+EXtLj+2NXdpr9/mVWO7YSOrH+Jv5Vk8L7Jc9d/Jbs66eZPFS9jg46LeTVkl5d2dD4egu0szc6gQ15Od8oX7sY/hRfZR+ZJPetYeteDftt/8ky0X/sPR/wDpNc16b8Gv+SQ+DfbQbL/0nSuScLwU+72PWpPll7Pst+51pIo5IrzD9orwHqvxB8H6fo+kXdjbTW+pLdu927KjKIZUwCqsc5kHboDXX+ANKutA8DaFod20Utxp2m29pK8LEozRxKpKkgEgkcZAqHFKKlfXsaqTcnG2nc6KimO6oMuyqPUnFNlljjiMskiLGBksxwAPXNI0JOaXNZllrmjX9wbey1ewuph1jhuUdh+AOa0uKbViU0woxWWuv6I16bNda043IO0wi6TeD6bc5zWpmhpoLoWiiquoXtnYW7XN7dwWsK9ZJpAij8TxSKLWKK5+z8ZeEr2cW9n4q0O4mPAji1CJ2P4Bs1v8Gm01uSmnsJij3orwf9q74h+KPA8Xh9/CmpRWjXi3ZuMwRy7vLEW37wOMb26etVSpyqyUY7smpUVOLlI96oqC2mR40xIrMVBOCKnqWrFJ3CiiikUFFFFAGV4g0fTtf0e50fV7cXFldLsmi3su4ZB6qQRyB0NcR/wor4Wf9CuP/A65/wDjlek8+1LVQqTgrRk18zOdKE3eSTPNv+FFfCr/AKFUf+B1z/8AHKP+FFfCr/oVR/4HXP8A8cr0rFGKv6xV/mf3sn2FP+VfcjzP/hRXwsPTwuP/AAOuP/jlfMvw0hgsv2jNNsLVfLgt9fnhjQEnaitIFGT1wAOtfcgz3xXw58PmH/DUVsP+pmuv/Rktd2DrVJwqczb06/M4cXShGcHFW1/yPuFlDIQTjIxkV518d/BEfi34ZXel2McEV3Zst3Y72CIJEzlSTwNyM65PALZPSvRmIVdzHAAyc9q5q8026125WW+eWGwU5jtx8rP7v6fTqB6HNcFKTjJSvaxvi21HljHmk9F/wX2PI/gxp2r/AA+8P3elR6jHqM99Ms5SOI+Tbvt2t5efmckBckhfuj5epPVXFr4o1cnz0vZg3JV8on4DgVyv7SfgbxfJpCav4L1HUW063i2Xuk2blGdR/wAtV2YaU4PKsWOACvcVyPwY/aMl0m3g0Xx0s9/aIAkOqx/PNGvYSr1kAH8Y+bjkMTmvTU3OPtKaTfXueBLLqtSShiajS7LRHqw8H69jjTjgf9NU/wAaT/hD9e/6Bx/7+J/jXoPhbxP4f8U2P27w/rFlqUHG4wShihPZl6qfZgDW3XO8wrJ2aNlwxhGrqUvvPJ4PBeuSHDWqRD1eRcfoTWtYfD52Ia+vVAzykS5z/wACPT8q76SRIo2eSRURRksxwAPUmvGfil+0D4T8LwS2fh+aHxFq+CqLbyZtoj6vKODj+6mTxglc5prFYmq+WJUcgwFD3p3fq/8AI9U0fRNO0qMi0tkR2GGc8u31J/l0rVIz9K+OfhXqPxi+KPiuaW08WaxY6aJt1/eRPst7cHny4k+6XxjCjpkFuuT9fWsQt7WK3V5JBGgQPI5Z2wMZYnkn1Nc1eEoS96V2e1heRwtTjyxW3Q8P/bd/5Jjov/Yej/8ASa4r034M/wDJIfBv/YBsf/SdK8y/bd/5Jjov/Yej/wDSa4r034M/8kh8G/8AYBsf/SdKqX8CPqxQ/jy9EeY/tvor/DDRg6hh/b0fBGf+Xa4r074MAD4QeDQBgDQbHj/tgleZftvf8ky0X/sPR/8ApNcV6d8Gf+SQeDf+wFY/+iEol/Aj6scP48vRHmX7bqq/wv0gOoYf27FwRn/l3uK5P4Z/D3xD8WPBmjXXi7W7yx8J6faQ2Wl6XZYX7QsCiMzPuBHJQ8lSTzt2jG7rv22v+SYaT/2HIv8A0nuK9F+CiKvwg8HhVAB0W0PHqYlJ/WrU+XDxa3uzNxU68lLayPD/AIwfs/aH4X8HXfirwlqGpw3mkILl4ppVYMinLMjBQyOo+YHJHy4wM5FP4f3HxC+OOj23h7Udcn0rw5pEQh1S9t8+fqUhJ2ox7nZt3A5GfmYNuUL758a+Pg94w/7Al3/6KauD/Y0iRPhLPIqANLqs7OfUhI1z+SgfhVxrSdBylq09H2E6SVZRjomtUZetfsu+DZNElg0fUdWt9RWM+TNcyxyRs+OPMQIPlJ67cH+VR/sc+LNa1PS9b8K6zcTTnSDC9qZ23SRI5dWiJ/uqUGOuNxHQAD6Ex8tfMn7IX/JTfH31H/pRLUwm6lGfO72tb7xygqdWHIrXvf7j6Tu5vs9rLN5cknlozbI13M2BnAA6k+lfK/gv4a+K/jD4t1TxH8Uf+Eg0i2hI+z2stu0DfOSRHCJVwkaAAEhcsTknOTX0x4y1218MeFtT8QXqu9vp9s87on3n2jIUe5OAPrXzr4M1T43/ABgN5q2leKLXw3okVwYNsKhdrbQxVMKZHIVlyzMoyeO4EYbmUZSTS83+hWI5XKKab8l+p12s/szeALiwljs7vWLCfYdkxmWVVbHBZWXkeoBH1FYn7FfiTU7q31/wte3v2uz00QzWR3l1jDF1dUJ/5Z/KpUdsn1rRT4A69qYMXi34seJNWtnGJLeN5ApHcfvZJF/8d/CuZ/YyS3i8deM4rR/MtkhjWF853IJZApz3yMVvfnozvLmtb5amKXLWhZct7/PQ+pDyPrXxH+0d8MNH+GraXPpF9fXbao11JKLnZhPL8sgDao/56HOc9BX27mvmH9vD/UeE/wDcv/5QVjgJyVZJPR/5G2NgnSbe6O8+FnwF8O+BPFFt4n07V9TubmOB4xHOsQTDrg/dUH9a9iqO2/494v8AdH8qlGMVz1KkpyvJ3Z0UoRjG0VYWiiioNAooooAKKKKACiiigBjdK+L/AAL4R8X2/wC0nBqVx4V16HT18R3MzXcmmzLCIy8pD+YV27Tkc5xzX2jSgc1rSrOmpJLcxqUVUab6AQCMEZFLRRWRsJwRXkfxU+BPhDxvNcanB5mh63JlmvLVQUlb1liOFf3IKse7V67SH61UKkqbvF2M504zVpK58T+IP2ffip4av/tmgrDq3lk+XdabeCCdR6lXKkH2VmrOLftD6cWtMfEUHvhbm4H4ONwH4Gvuiiur67Nr34pnK8HFfDJo+GP+Fa/HTxkVTVdP8QXUJIJOs6jhE99srk/kpr074dfsvQQyR3njrWVu9pz/AGfpzMkZ9nmIDkeyhCP7xr6aFIRUzxs2rR09CoYSCd3r6lDR9L0/RdMg0zSrOCzsbddsMEEYREHXgD3yfcmtGiiuVu517Hjn7VHhLxH4x8DaXp3hrS31K7h1eO4kiWWOMrGIJ1LZdlHV1GM55rvPhhp97pPw48M6VqEBtr2z0m1t7iIsGMciQorLkEg4IIyCRXT0nFU5txUOiIVNKTl1Z47+1R4T8R+MfA2l6d4Z0t9Su4dXjuJIlljjKxiCdS2XZR1dRjOea7v4Yadd6T8N/DOlajA1ve2ek2tvcRFgxjkSFVZcgkHBBHBIrqKbQ5txUOiBU0pOXVnkH7UvhPxF4w8CadpvhrTH1G7h1aO4kiWWOMiMQzKWy7KOrqMZzzXcfC3Tr3SPhv4a0zUrd7e9s9KtoLiIsGMcixKGXKkg4II4JFdRxRmn7RuCj0QlSSm59Wcr8U9NvdY+G/iXStMt2ub280u4gt4gwUvI0bBVyxAGSR1IFcr+zL4Z17wl8Nn0nxFp72F6b+aXymkRzsYLg5RiOx716maToaFUapun0vcbgnNT67CkZU14L+zb4F8WeFvHfi/UvEGjPYWl+3+iyNPE/m/vpG6IxI4YHkDrXvdIOlKM3GLiuoTpqUlJ9DE8a6DD4n8J6r4funMcWoWsluZFGTHuGAwHcg4P4V83eDdK+OXwgnvdM0jwzb67pVxP5v7v97Gz4C702uroSAoIZSPl49T9V8UtXTrunFxsmn3Iq0VUalezXY+elT4+fEhG0vVbWx8EaDP8t1NGv+kyRHhkUF2bJ+kf1PIPOeEfh38Xfhj8RL5/B2jW2paPdSCDz5p4Sr228MpZTIjCRVyDgYyWwCMV9UEcUYyOtWsVJJxSVn0IeGi2m27rqFeHftaeAdc8Y+H9IvfD9m99c6bLMstqjgO8UoXLLnqQY1464Jx0r3Kk4IrKnUdOalHdG1SmpwcX1PD/AINeOvivrniSz0fxT4Lk07TYrdxc38unzwM7qvyY3naCT1wCPTFe5U0D6U6pnNTldKwU4OEbN3CiiikaBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAH//Z"};
const Quote = (()=>{
 function productName(p,staff=false){
  const kind=p.kind||'Klimatyzator Split'
  const brand=p.marka==='Mitsubishi'?'Mitsubishi Electric':p.marka
  const color=p.color?.trim()||''
  let series=p.seria?.trim()||''
  if(color&&series.toLowerCase().endsWith(' '+color.toLowerCase()))series=series.slice(0,-color.length).trim()
  if(/^Stylish (skóra|drewno)$/i.test(series)&&color)series='Stylish'
  const main=[kind,brand,series].filter(Boolean).join(' ')
  const power=String(p.moc_kw||'').replace('.',',')
  const number=staff?(p.specs?.catalog_number||p.kod):''
  const hp=kind==='Pompa ciepła'
  const suffix=hp?(+p.tank>0?'Z wbudowanym zasobnikiem na CWU '+p.tank+' l':''):color
  return [main,power&&power+(kind==='Rekuperator'?' m³/h':' kW'),suffix,number].filter(Boolean).join(' · ')
 }
 function lineName(item){
  return item.named?item.name:[item.brand,item.name].filter(Boolean).join(' ')
 }
 const types=['Split','Multisplit','Klimatyzacja kanałowa','Pompa ciepła','Rekuperacja','Inne']
 const rates=[
  ['Split do 4,5 kW',2100,3,130],['Split 5 kW',2100,3,160],['Split 7 kW',2500,3,200],
  ['Multisplit 2+1',3100,6],['Multisplit 3+1',4100,9],['Multisplit 4+1',5100,12],
  ['Wycena indywidualna',0,0],['Bez montażu',0,0]]
 const mount='Montaż pompy ciepła wraz z niezbędnym osprzętem hydraulicznym, uruchomieniem, przeszkoleniem z obsługi oraz rejestracją gwarancji'
 const extras=[
 ['Dodatkowy metr instalacji freonowej (podstawowy)',130,'m'],
 ['Dodatkowy metr instalacji freonowej – split 5 kW',160,'m'],
 ['Dodatkowy metr instalacji freonowej – split 7 kW',200,'m'],
 ['Dodatkowy metr bruzdy instalacyjnej poza żelbetonem',150,'m'],
 ['Dodatkowy metr instalacji elektrycznej',40,'m'],
 ['Dodatkowy metr korytka instalacyjnego',25,'m'],
 ['Dopłata za przewiert otworu w żelbetonie',250,'szt.'],
 ['Dopłata za kucie bruzdy w żelbetonie – za 1 m',220,'m'],
 ['Instalacja pompki skroplin',600,'szt.'],
 ['Montaż jednostki zewnętrznej z rusztowania',null,'kpl.'],
 ['Montaż jednostki zewnętrznej ze zwyżki',null,'kpl.'],
 ['Dopłata za montaż podzielony na 2 oddzielne dni',400,'kpl.'],
 ['Demontaż klimatyzacji',600,'kpl.']]
 function mountName(rate,name,limit){
  return rate<=2?'Montaż klimatyzatora '+name.replace('Split','split')+' do '+limit+'m instalacji':'Montaż · '+name+' do '+limit+' m'
 }
 const sample=[]
 const cents=x=>Math.round(Number(x)*100)
 const money=n=>(n/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})
 let pumpInstall=6000,ventInstall=0
 function setVentInstall(amount){
  if(amount!=null&&(!validNumber(amount)||!(amount>0)))throw Error('rate')
  ventInstall=Number(amount||0)
 }
 function setPumpInstall(amount){
  if(!validNumber(amount)||!(amount>0))throw Error('rate')
  pumpInstall=Number(amount)
 }
 const system=type=>({type,label:'',rate:type==='Split'?0:type==='Multisplit'?3:6,length:type==='Split'?3:type==='Multisplit'?6:0,install:type==='Pompa ciepła'?pumpInstall:type==='Rekuperacja'?ventInstall:0,extraRate:null,items:[]})
 const variant=(n,scope=[])=>({name:'Wariant '+n,systems:scope.map(system)})
 function rows(s){
  const [name,base,limit,cost]=s.tariff||rates[s.rate]
  const items=s.items.map((i,sourceIndex)=>({...i,sourceIndex,amount:Math.round(cents(i.price)*Math.round(i.qty*100)*(i.vent?10000:10000-cents(i.discount)-cents(i.extra))/1000000)}))
  const result=items.filter(i=>i.device)
  if(s.rate!==7)result.push({name:s.rate===6?(s.type==='Pompa ciepła'?mount:'Montaż i uruchomienie'):mountName(s.rate,name,limit),qty:1,unit:'kpl.',amount:cents(s.rate===6?s.install:base)})
  if(limit&&s.length>limit){
   const qty=Math.round((s.length-limit)*100)/100
   result.push({name:extras[s.rate<=2?s.rate:0][0],qty,unit:'m',amount:Math.round(qty*cents(cost??s.extraRate))})
  }
  return result.concat(items.filter(i=>!i.device))
 }
 function total(v,vat){
  const systems=v.systems.map(s=>{
   const net=rows(s).reduce((a,r)=>a+r.amount,0)
   return {net,gross:net+Math.round(net*vat/100)}
  })
  return {systems,net:systems.reduce((a,s)=>a+s.net,0),gross:systems.reduce((a,s)=>a+s.gross,0)}
 }
 function price(a){
  if(!a?.quote)return a?.amount_cents!=null?money(a.amount_cents):'Bez wyceny'
  const prices=investmentPrices(a)
  if(!prices.length)return 'Sprawdź wariant oferty'
  const lo=Math.min(...prices),hi=Math.max(...prices)
  return lo===hi?money(lo):money(lo)+' – '+money(hi)
 }
 function productUrl(value){
  try{
   const url=new URL(value)
   return url.protocol==='https:'&&!url.username&&!url.password?url.href:''
  }catch{return ''}
 }
 function validNumber(v){
  return v!=null&&v!==''&&Number.isFinite(+v)&&+v>=0&&+v<=9999999&&Math.abs(Number(v)*100-cents(v))<0.000001
 }
 function multiRate(n){return n>=2&&n<=4?n+1:6}
 function acProblem(s){
  if(!['Split','Multisplit'].includes(s.type))return ''
  const devices=s.items.filter(i=>i.device)
  if(devices.some(i=>!Number.isInteger(+i.qty)||+i.qty<1))return 'Liczba urządzeń musi być całkowita i dodatnia.'
  if(devices.some(i=>!(i.price>0)||Math.round(cents(i.price)*i.qty*(10000-cents(i.discount)-cents(i.extra))/10000)===0))return 'Cena urządzenia po rabatach musi być dodatnia.'
  if(s.type==='Split'){
   if(s.rate!==7&&devices.reduce((n,i)=>n+Number(i.qty),0)>1)return 'Jeden montowany Split na system. Dodaj osobny system dla następnego pomieszczenia.'
   return ''
  }
  const set=devices.filter(i=>i.multi)
  if(!set.length)return ''
  const outside=set.filter(i=>i.multi.out),n=set.length-outside.length
  if(set.length!==devices.length||outside.length!==1||!n||set.some(i=>+i.qty!==1))return 'Wybierz jeden agregat i jednostki wewnętrzne przez dobór zestawu.'
  const ports=Number(outside[0].multi.ports)
  if(!Number.isInteger(ports)||ports<1)return 'Brak liczby przyłączy. Sprawdź agregat w katalogu.'
  if(n>ports)return 'Liczba jednostek ('+n+') przekracza liczbę przyłączy ('+ports+'). Zmień zestaw.'
  if(s.rate!==6&&s.rate!==7&&s.rate!==multiRate(n))return 'Dobierz montaż do liczby jednostek lub wybierz wycenę indywidualną.'
  return ''
 }
 function systemIssue(s){
  return s.type==='Rekuperacja'?CrmVent.problem(s):s.type==='Pompa ciepła'?Pumps.problem(s):acProblem(s)
 }
 function breakdown(v,vat){
  const sums=total(v,vat)
  let equipment=0,mounting=0,work=0
  for(const s of v.systems){
   const lines=rows(s)
   for(const row of lines){
    if(row.device||row.component)equipment+=row.amount
    else if(row.sourceIndex==null&&row.unit==='kpl.')mounting+=row.amount
    else work+=row.amount
   }
  }
  return {...sums,equipment,mounting,work}
 }
 // Koszty pozostają poza obiektem oferty i szkicem.
 function profit(v,vat,rates,materials,labor,target){
  const items=[],missing=[],sums=breakdown(v,vat)
  for(const s of v.systems){
   const hp=s.type==='Pompa ciepła'
   if(!hp&&!['Split','Multisplit','Rekuperacja'].includes(s.type)||systemIssue(s)||!s.items.some(t=>t.device||t.component))return null
   for(const row of s.items.filter(t=>t.device||t.component)){
    const p=row.card||row.multi||row.pump||(row.component||row.vent?{marka:row.brand,cena_kat:row.catalogPrice}:null)
    const brand=String(p?.marka||'').trim().toUpperCase()
    const discount=rates.get(row.vent?'vent|'+brand:brand)
    if(!p||!(p.cena_kat>0)||!validNumber(p.cena_kat)||!validNumber(discount)||discount>=100){
     missing.push(row.name);continue
    }
    const cost=Math.round(cents(p.cena_kat)*row.qty*(10000-cents(discount))/10000)
    items.push({name:row.name,qty:row.qty,discount,cost})
   }
  }
  if(missing.length)return {missing}
  const purchase=items.reduce((sum,t)=>sum+t.cost,0)
  const result={items,purchase,net:sums.net}
  if(![materials,labor].every(validNumber)||!(sums.net>0))return result
  const cost=purchase+cents(materials)+cents(labor),profit=sums.net-cost
  const stats={...result,cost,profit,margin:profit/sums.net*100}
  if(validNumber(target)&&Number(target)<100){
   const divisor=10000-cents(target)
   stats.minimum=Math.ceil(cost*10000/divisor)
   stats.room=sums.net-stats.minimum
  }
  return stats
 }
 function validate(q){
  if(![8,23].includes(Number(q?.vat)))return 'Wybierz stawkę VAT 8% lub 23%.'
  if(!offerExpiry(q))return 'Sprawdź datę wystawienia i liczbę dni ważności oferty.'
  if(!q.title?.trim()||!Array.isArray(q.variants)||!q.variants.length||!q.author?.trim())return 'Uzupełnij tytuł, datę, ważność i doradcę.'
  for(const [idx,v] of q.variants.entries()){
   if(!v?.name?.trim()||!v.systems?.length)return 'Wariant '+(idx+1)+' wymaga nazwy i systemu.'
   if(!readableVariant(v))return v.name+' · Sprawdź pozycje i wariant montażu.'
   for(const s of v.systems){
    const pre=v.name+' / '+s.type+' · '
    if(!Number.isInteger(s.rate)||!rates[s.rate])return pre+'Wybierz prawidłowy wariant montażu.'
    const issue=systemIssue(s)
    if(issue)return pre+issue
    if(!s.items.length)return pre+'Dodaj urządzenie lub pozycję ręczną.'
    const [,base,limit,cost]=rates[s.rate]
    if(limit&&!validNumber(s.length))return pre+'Sprawdź długość trasy. Wpisz metry z dokładnością do dwóch miejsc po przecinku.'
    if(limit&&s.length>limit&&cost==null&&!validNumber(s.extraRate))return pre+'Podaj cenę dodatkowego metra.'
    if(s.rate===6&&!validNumber(s.install))return pre+'Sprawdź cenę montażu.'
    if(limit&&s.length>limit&&s.items.some(t=>extras.slice(0,3).some(r=>r[0]===t.name)))return pre+'Dodatkowe metry są już naliczone w długości trasy. Usuń powtórzoną pozycję.'
    if(limit&&s.length>limit&&cost==null&&!(s.extraRate>0))return pre+'Podaj cenę dodatkowego metra.'
    if(s.rate===6&&!(s.install>0))return pre+'Podaj cenę montażu lub wybierz „Bez montażu”.'
    for(const i of s.items){
     if(i.kind&&(!i.marka?.trim()||!i.seria?.trim()||!(+i.moc_kw>0)||(+i.tank<0)||(!['Pompa ciepła','Rekuperator'].includes(i.kind)&&!i.color?.trim())))return pre+'Uzupełnij producenta, serię, moc lub wydajność i kolor klimatyzatora.'
     if(i.url&&!productUrl(i.url))return pre+'Sprawdź link do strony producenta. Wymagany jest adres https://'
     if(i.component&&!(i.price>0))return pre+'Podaj cenę komponentu.'
     if(!i.name.trim()||!i.unit.trim()||![i.qty,i.price,i.discount,i.extra].every(validNumber)||i.qty<=0||cents(i.discount)+cents(i.extra)>10000)return pre+'Sprawdź pozycje i rabaty.'
    }
   }
   if(!Number.isSafeInteger(total(v,q.vat).gross)||total(v,q.vat).gross<=0)return v.name+' · Sprawdź cenę końcową.'
  }
 }
 return {setPumpInstall,setVentInstall,breakdown,profit,multiRate,acProblem,systemIssue,mount,mountName,productName,lineName,productUrl,types,rates,extras,sample,money,system,variant,rows,total,price,validate}
})()
if(typeof module!=='undefined')module.exports=Quote

 function offerName(r){
  if(r.multi)return Quote.lineName(r).replace(/ · ([\d,.]+ kW) · ([^·]+?)(?= · |$)/,' · $2 · $1')
  const p=r.card||(r.kind==='Klimatyzator Split'?r:null)
  if(!p?.seria||!p.marka)return Quote.lineName(r)
  const model=Quote.productName({...p,kind:'Klimatyzator',moc_kw:null}).split(' · ')[0]
  return [model,p.color,p.moc_kw&&String(p.moc_kw).replace('.',',')+' kW'].filter(Boolean).join(' · ')
 }
const vitoclimaService='Min. 2 płatne przeglądy rocznie, co 6 miesięcy'
// Tylko przy przygotowaniu szkicu lub nowej wersji. Zapisane dokumenty zachowują swoje warunki.
function syncAirService(s){
 if(!['Split','Multisplit','Klimatyzacja kanałowa'].includes(s.type))return
 const previous='Jeden płatny przegląd rocznie'
 for(const {card} of s.items){
  if(card?.marka==='Viessmann'&&(!card.service||card.service===previous))card.service=vitoclimaService
 }
 const multi=s.items.find(t=>t.multi?.out)?.multi||s.items.find(t=>t.multi)?.multi
 if(multi&&(multi.marka||s.multiBrand)==='Viessmann'&&s.multiService===previous)s.multiService=vitoclimaService
}
function multiTerms(s,catalog=[]){
 const p=s.items.find(t=>t.multi?.out)?.multi||s.items.find(t=>t.multi)?.multi||{}
 const defaults={
 "Daikin": [
  "36 miesięcy, bezpłatne przedłużenie do 60 miesięcy",
  "Jeden płatny przegląd rocznie"
 ],
 "Haier": [
  "60 miesięcy",
  "Minimum 2 płatne przeglądy rocznie przez APS Haier"
 ],
 "Gree": [
  "84 miesiące",
  "Jeden płatny przegląd rocznie"
 ],
 "Samsung": [
  "60 miesięcy",
  "Dwa płatne przeglądy rocznie"
 ],
 "Toshiba": [
  "36 miesięcy",
  "Dwa płatne przeglądy rocznie"
 ],
 "Mitsubishi": [
  "60 miesięcy",
  "Jeden płatny przegląd rocznie"
 ],
 "LG": [
  "36 miesięcy",
  "Dwa płatne przeglądy rocznie"
 ],
 "Panasonic": [
  "36 miesięcy",
  "Dwa płatne przeglądy rocznie"
 ],
 "Viessmann": [
  "36 miesięcy, bezpłatne przedłużenie do 60 miesięcy",
  vitoclimaService
 ]
}
 const brand=p.marka||s.multiBrand
 const common=key=>{
  const values=new Set(catalog.filter(x=>x.marka===brand).map(x=>x[key]?.trim()).filter(Boolean))
  return values.size===1?[...values][0]:values.size?'':undefined
 }
 const [w='',v='']=Object.hasOwn(defaults,brand)?defaults[brand]:[]
 return {multiWarranty:s.multiWarranty??(p.warranty||common('warranty')||w),multiService:s.multiService??(p.service||common('service')||v)}
}
function guaranteeBox(s,warranty,service){
 return '<div class="qc-guarantee"><b>Gwarancja na urządzenie　·　'+(warranty||'według warunków producenta')+'</b><div><span>'+(service||'Przeglądy zgodnie z kartą gwarancyjną')+'</span>'+(s.rate===7?'':'<b>Montaż 4Climat　·　24 miesiące</b>')+'</div></div>'
}
function pumpWarranty(brand){
 const years={daikin:5,viessmann:3,panasonic:0}[String(brand).trim().toLowerCase()]
 return typeof years==='number'?'5 lat'+(years?' z możliwością odpłatnego przedłużenia o '+(years===5?'5 lat':'3 lata'):''):''
}
// Grupowanie dotyczy tylko prezentacji. Każdy wiersz zachowuje numer z zestawienia,
// swoje pomieszczenie i cenę po uwzględnieniu rabatów.
function multiCardGroups(lines,first){
 const groups=[],seen=new Map()
 const norm=v=>String(v??'').trim().replace(/\s+/g,' ').toUpperCase()
 let rooms=0
 lines.forEach((t,i)=>{
  const p=t.multi
  if(!p)return
  const index=p.out?0:++rooms
  const brand=norm(p.marka||t.brand),code=norm(p.kod),series=norm(p.seria)
  const kw=Number(norm(p.moc_kw).replace(/ *KW$/,'').replace(',','.'))
  const rawType=norm(p.typ),type=rawType==='SCIENNY'?'NASCIENNY':rawType
  const color=norm(p.color)||norm(p.finish)
  const panel=p.panel==='Kolor panelu do wyboru'&&color?'':norm(p.panel)
  // Jeśli starsza pozycja nie określa serii, typu lub koloru, łącz tylko ten sam model.
  const exact=series&&type&&color?null:[code,kw]
  const key=!p.out&&Number(t.qty)===1&&brand&&code&&Number.isFinite(kw)&&kw>0
   ?JSON.stringify([brand,series,type,color,panel,exact]):null
  let group=key&&seen.get(key)
  if(!group){
   group=[]
   groups.push(group)
   if(key)seen.set(key,group)
  }
  group.push({t,index,position:first+i,code,kw})
 })
 return {groups,rooms}
}
function multiRooms(group,esc,price,common){
 const detailed=!!price(group[0].t)
 const head=['Poz.','Pomieszczenie','Model','Moc chłodnicza',...(detailed?['Cena netto']:[])]
 const small=v=>v?'<small>'+esc(v)+'</small>':''
 const rows=group.map(({t,index,position,facts,kw})=>{
  const p=t.multi,room=esc(p.room?.trim()||'Pomieszczenie '+index)
  const model=!common.url&&facts.url?'<a href="'+esc(facts.url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.kod)+'</a>':esc(p.kod)
  const extra=(!common.dim&&facts.dim?small('Szer. × wys. × gł. '+facts.dim):'')+
   (!common.sound&&facts.sound?small(facts.sound):'')
  const data=[String(position),room+extra,model+(!common.gas&&!common.gasAtOutdoor?small(facts.gas):''),
   esc(kw.toLocaleString('pl-PL',{minimumFractionDigits:1,maximumFractionDigits:3})+' kW')+(!common.heat&&facts.heat?small('Grzanie '+facts.heat):'')]
  if(detailed)data.push(esc(price(t)))
  return '<tr>'+data.map((v,i)=>'<td data-label="'+head[i]+'"><span>'+v+'</span></td>').join('')+'</tr>'
 })
 return '<table class="ms-rooms" aria-label="Rozmieszczenie jednostek wewnętrznych"><thead><tr>'+
  head.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'
}
function multiDevice(group,esc,price,systemGas){
 const {t,index}=group[0],shared=group.length>1
 const p=t.multi,room=shared?'Jednostki · '+group.length+' szt.':p.out?'Agregat zewnętrzny':p.room?.trim()||'Jednostka wewnętrzna '+index
 const model=[p.marka||t.brand,p.seria].filter(Boolean).join(' ')
 const unit=(value,suffix)=>{
  const raw=String(value??'').trim().replace(/\s*(mm|dB\(A\)|kW)$/i,'').trim()
  return !raw||/^[-–—]$/.test(raw)?'':raw.replace('.',',')+' '+suffix
 }
 const power=(label,value)=>value?'<span>'+label+' <b>'+esc(value)+'</b>'+(shared?' / szt.':'')+'</span>':''
 const mixed=group.some(r=>r.code!==group[0].code||r.kw!==group[0].kw)
 const entries=group.map(entry=>{
  const m=entry.t.multi
  const sound=unit(m.soundPower||m.noise,'dB(A)').replace(/(\d)\s*[-–]\s*(?=\d)/g,'$1–')
  return {...entry,facts:{
   url:Quote.productUrl(entry.t.url||m.link),
   gas:String(m.gas||'').trim(),heat:unit(m.heat,'kW'),dim:unit(m.dim,'mm'),
   sound:sound?(m.soundPower?'Moc akustyczna ':'Ciśnienie akustyczne ')+sound:''
  }}
 })
 const common={}
 for(const [key,value] of Object.entries(entries[0].facts))common[key]=entries.every(r=>r.facts[key]===value)?value:''
 // Gdy czynnik podano przy agregacie, nie duplikuj go w wybranych wierszach tabeli.
 if(mixed&&systemGas&&entries.every(r=>!r.facts.gas||r.facts.gas===systemGas)){
  common.gas=''
  common.gasAtOutdoor=true
 }
 const {url,gas,heat,dim,sound}=common
 const meta=[p.out?'':Multi.info(p).kind,p.color||p.finish,gas,p.panel==='Kolor panelu do wyboru'&&p.color?'':p.panel].filter(Boolean)
 const photo=Multi.photo(p,esc)||group.slice(1).map(e=>Multi.photo(e.t.multi,esc)).find(Boolean)||''
 const cooling=group.every(r=>r.kw===group[0].kw)?unit(p.moc_kw,'kW'):''
 const code=mixed?'':'<b>'+esc(p.kod)+'</b>'+(meta.length?' · ':'')
 return '<div class="ms-device"><div class="ms-visual">'+photo+
  '<b class="ms-fallback">'+esc(mixed?model:p.kod||model)+'</b>'+
  (url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Karta producenta ↗</a>':'')+
  '</div><div class="ms-copy"><div class="ms-heading"><b class="ms-room">'+esc(room)+'</b><b>'+esc(model)+'</b>'+
  '<div class="ms-output">'+power('Chłodzenie',cooling)+power('Grzanie',heat)+'</div></div>'+
  '<div class="ms-meta"><span>'+code+esc(meta.join(' · '))+'</span>'+(!shared&&price(t)?'<b>'+esc(price(t))+' netto</b>':'')+'</div>'+
  (dim||sound?'<div class="ms-specs">'+(dim?'<span>Szer. × wys. × gł. <b>'+esc(dim)+'</b></span>':'')+
   (sound?'<span>'+(p.soundPower?'Moc akustyczna':'Ciśnienie akustyczne')+' <b>'+esc(unit(p.soundPower||p.noise,'dB(A)'))+'</b></span>':'')+'</div>':'')+
  '</div>'+(shared?multiRooms(entries,esc,price,common):'')+'</div>'
}
function offerPrintCss(){
 return Array.from(document.querySelectorAll('head style,html>style'),s=>s.textContent).join('\n').replace(/@media\s+print\s*\{/g,'@media all {').replace(/@media\s*\(max-width/g,'@media not all and (max-width')
}
// Zmierz w układzie druku, niezależnie od szerokości ekranu. Zdjęcia mają stałe pola,
// więc do pomiaru nie trzeba ponownie pobierać plików ani czekać na dekodowanie.
function multiLayout(top,body,footer){
 const frame=document.createElement('iframe')
 frame.setAttribute('aria-hidden','true')
 frame.style.cssText='position:fixed;left:-5000px;top:0;width:794px;height:1122px;visibility:hidden;border:0;pointer-events:none'
 document.body.append(frame)
 try{
  const doc=frame.contentDocument,style=doc.createElement('style'),template=doc.createElement('template')
  style.textContent=offerPrintCss()+'\nbody{margin:0}.qp section{width:794px!important;min-height:0!important;margin:0!important;box-sizing:border-box}'
  doc.head.append(style)
  template.innerHTML='<div class="qp"><section>'+top+body+footer+'</section></div>'
  for(const image of template.content.querySelectorAll('img'))image.removeAttribute('src')
  doc.body.append(template.content)
  const page=doc.querySelector('.qp>section'),content=page.querySelector('.mu-page')
  const rows=[...content.querySelectorAll('.ms-device,.qp-row')],work=content.querySelector('.ms-works')
  const devices=content.querySelectorAll('.ms-device').length
  const height=el=>el?.getBoundingClientRect().height||0
  // Sprawdzaj całą kartę, także nagłówek, gwarancję, cenę i stopkę.
  // Wydruk z przeglądarki potrzebuje zapasu na inną metrykę pisma niż podgląd.
  const layouts=['',' ms-dense',' ms-dense ms-fit']
  function plan(layout){
   content.className='qc mu-page'+layout
   const sizes=rows.map(height),title=height(work)
   // Margines na różnice metryk czcionek i zaokrąglenia w druku przeglądarki.
   const space=1076-height(page)+sizes.reduce((a,b)=>a+b,0)+title
   // Najpierw najmniej stron. Przy remisie wyrównaj ich wypełnienie
   // i zachowaj montaż razem z pracami, jeśli to możliwe.
   const best=[]
   best[rows.length]={pages:0,loss:0}
   for(let a=rows.length-1;a>=0;a--){
    let used=0
    for(let b=a+1;b<=rows.length;b++){
     used+=sizes[b-1]
     const left=space-used-(b>devices?title:0)
     if(left<0&&b>a+1)break
     const tail=best[b],pages=1+tail.pages
     const loss=tail.loss+(left/Math.max(1,space))**2+(b>devices&&b<rows.length?1:0)+(b<devices?3:0)
     if(!best[a]||pages<best[a].pages||pages===best[a].pages&&loss<best[a].loss)best[a]={pages,loss,end:b}
    }
   }
   const ranges=[]
   for(let a=0;a<rows.length;a=best[a].end)ranges.push([a,best[a].end])
   return {layout,ranges}
  }
  // Zachowaj największy czytelny układ. Przy długiej liście prac zostaw
  // komplet urządzeń na pierwszej stronie, o ile nie zwiększa to liczby stron.
  let best
  for(const layout of layouts){
   const candidate=plan(layout),n=candidate.ranges.length
   if(n===1)return candidate
   if(!best||n<best.ranges.length||n===best.ranges.length&&
    best.ranges[0][1]<devices&&candidate.ranges[0][1]>=devices)best=candidate
  }
  return best
 }finally{frame.remove()}
}
// Sprawdź rzeczywisty układ A4. Tytuły, dane klienta i ceny też mogą zająć kilka wierszy.
function splitCardLayout(top,footer,render,count,paragraphs){
 const frame=document.createElement('iframe')
 frame.setAttribute('aria-hidden','true')
 frame.style.cssText='position:fixed;left:-5000px;top:0;width:794px;height:1122px;visibility:hidden;border:0;pointer-events:none'
 document.body.append(frame)
 try{
  const doc=frame.contentDocument,style=doc.createElement('style'),template=doc.createElement('template')
  style.textContent=offerPrintCss()+'\nbody{margin:0}.qp section{width:794px!important;min-height:0!important;margin:0!important;box-sizing:border-box}'
  doc.head.append(style)
  const fits=(start,end,dense)=>{
   template.innerHTML='<div class="qp"><section>'+top+render(start,end,dense)+footer+'</section></div>'
   for(const img of template.content.querySelectorAll('img'))img.removeAttribute('src')
   doc.body.replaceChildren(template.content)
   const page=doc.querySelector('section')
   return page.getBoundingClientRect().height<=1104&&page.scrollWidth<=796
  }
  if(fits(0,count,false))return [[0,count,false]]
  if(fits(0,count,true))return [[0,count,true]]
  const pages=[]
  for(let start=0;start<count;){
   // Zachowaj całe akapity i wiersze. Zostaw kilka pozycji razem na następnej karcie.
   let lo=start,hi=count
   while(lo<hi){
    const mid=Math.ceil((lo+hi)/2)
    if(fits(start,mid,true))lo=mid
    else hi=mid-1
   }
   let end=Math.max(start+1,lo)
   if(end<count&&end>paragraphs){
    if(start<paragraphs&&fits(paragraphs,count,false)&&count-paragraphs<=10)end=paragraphs
    else if(count-end<3&&end-Math.max(paragraphs,start)>=4)end=count-3
   }
   pages.push([start,end,!fits(start,end,false)])
   start=end
  }
  return pages.length?pages:[[0,0,true]]
 }finally{frame.remove()}
}
function splitDescriptionBlocks(value,esc){
 const blocks=[]
 for(const text of String(value||'').trim().split(/\r?\n+/)){
  let rest=text.trim().replace(/(^|\s)([aiouwz]) +(?=\S)/gi,'$1$2\u00a0')
  // Długi opis ręczny dziel dopiero na granicy zdania lub wyrazu.
  while(rest.length>560){
   let end=rest.lastIndexOf('. ',550)+1
   if(end<150)end=rest.lastIndexOf(' ',550)
   if(end<1)end=550
   blocks.push(esc(rest.slice(0,end)))
   rest=rest.slice(end).trimStart()
  }
  if(rest)blocks.push(esc(rest))
 }
 return blocks
}
function quotePages(q,no,esc,components=[],catalog){
 q=withQuoteDescriptions(q,catalog)
 if(q.demo)no='Wzór · '+no
 const Q=Quote,M=Q.money,client=q.client,days=new Date(q.date+'T12:00:00')
 const issued=days.toLocaleDateString('pl-PL')
 days.setDate(days.getDate()+Number(q.validity))
 const until=days.toLocaleDateString('pl-PL')
 const policy=q.preferences,co=policy?.company,personCard=policy&&q.authorContact?.name===q.author?q.authorContact:null
 const top=`<div class="qc-top"><img referrerpolicy="no-referrer" width="125" src="${quoteAssets['logo.jpg']}"><span><b>${esc(no)}</b><br>Wystawiono ${issued}　 ·　 Ważna do ${until}</span></div>
 <div class="qc-client"><small>OFERTA DLA</small><small>ADRES INWESTYCJI</small><strong>${esc(client.name)}</strong><strong>${esc(client.address)}</strong><div>${esc([client.nip&&'NIP '+client.nip,client.contact,client.phone,client.email].filter(Boolean).join('　·　'))}</div></div>`
 const offerFooter=(i,n)=>`<footer><span><b>${esc(co?.name||'4Climat')}</b>　　　 NIP ${esc(co?.nip||'897-000-12-40')}　　　 www.4climat.pl</span>${i?'<a href="#page-1">Spis treści</a>':""}<b>${String(i+1).padStart(2,"0")}　 /　 ${String(n).padStart(2,"0")}</b></footer>`
 const sheets=[],cards=[],destinations=[]
 const band=(l,r)=>`<div class="qp-band"><b>${esc(l)}</b><strong>${esc(r)}</strong></div>`
 const all=q.variants.flatMap(v=>v.systems)
 const current=q.hpTerms===2||CrmVent.has(q)
 const isPump=s=>s.type==='Pompa ciepła'&&(!current||s.items.some(t=>t.device))
 const categoryName=s=>s.type==='Multisplit'?'Multi Split':s.type==='Pompa ciepła'&&!isPump(s)?'Komponenty i prace':s.type
 const types=[...new Set(all.map(categoryName))]
 const category=types.length>1?'Oferta łączona':types[0]
 const tag='<h3>Oferta handlowa　 /　 '+esc(category)+'</h3>'
 const heading=tag+'<h2>Zestawienie wariantów</h2>'
 let summary=heading,count=0
 q.variants.forEach(v=>{
  const weight=v.systems.reduce((n,s)=>n+1+Q.rows(s).reduce((a,r)=>a+Math.max(1,Math.ceil(offerName(r).length/(q.details?50:75))),0),3)
  if(count&&count+weight>21){sheets.push(summary);summary=heading;count=0}
  const total=Q.total(v,q.vat)
  summary+=band(v.name,M(total.gross)+' brutto')
  let position=1
  v.systems.forEach((s,i)=>{
   const room=(s.label||'').trim(),label=categoryName(s)+(room?' · '+room:''),sum=total.systems[i]
   const lines=Q.rows(s)
   if(lines.some(t=>t.component&&(current?Pumps.partType(t)==='zasobnik_cwu':t.group==='zasobnik_cwu'||/^(zasobnik|zbiornik) CWU/i.test(t.name)))){
    for(const t of lines)if(t.pump)t.name=t.name.replace(/ · Bez zasobnika CWU/i,' · Bez wbudowanego zasobnika CWU')
   }
   const id=cards.length+1
   const lineBlock=(batch,start)=>batch.map((r,j)=>'<div class="qp-row"><span>'+(start+j)+'.　'+esc(offerName(r))+'</span><b>'+r.qty+' '+esc(r.unit)+(q.details?' × '+M(Math.round(r.amount/r.qty))+' netto':'')+'</b></div>').join('')
   if(current&&weight>21){
    if(i>0){sheets.push(summary);summary=heading+band(v.name+' · ciąg dalszy',M(total.gross)+' brutto')}
    let used=0
    for(let n=0;n<lines.length;n++){
     const cost=Math.max(1,Math.ceil(offerName(lines[n]).length/(q.details?42:60)))
     if(used&&used+cost>15){
      sheets.push(summary+'</div>');summary=heading+band(v.name+' · ciąg dalszy',M(total.gross)+' brutto')
      used=0
     }
     if(!used)summary+='<div class="qp-list"><a href="#card-'+id+'">'+esc(label)+' <span>Karta produktu · str. <i data-sheet="'+id+'"></i> →</span></a>'
     summary+=lineBlock([lines[n]],position+n)
     used+=cost
    }
    summary+='</div>'
   }
   const back=sheets.length+2
   if(!current||weight<=21)summary+=`<div class="qp-list"><a href="#card-${id}">${esc(label)} <span>Karta produktu · str. <i data-sheet="${id}"></i> →</span></a>${lineBlock(lines,position)}</div>`
   const product=s.items.find(r=>r.device)||s.items[0],image=linePhotoKey(product)||product.photo
   const spec=product.vent?null:product.card?splitSpec(product.card,esc):quoteSpec(image),title=product.named?product.name:spec?.title||Quote.lineName(product)
   const link=r=>Q.productUrl(r.url)?`<a href="${esc(Q.productUrl(r.url))}" target="_blank" rel="noopener noreferrer">Opis na stronie producenta　›</a>`:''
   const single=v.systems.length===1
   const pump=product.pump&&Pumps.printCard(product.pump,esc,lines,components,current)
   const detail=pump?[]:lines.filter(r=>q.details||!spec||r!==lines[0]&&!(r.name.startsWith('Montaż klimatyzatora split ')&&s.rate<=2))
   const range=lines.length===1?'Pozycja '+position:'Pozycje '+position+'–'+(position+lines.length-1)
   position+=lines.length
   const installation=s.rate<=2?'Montaż podstawowy z instalacją chłodniczą do '+(s.tariff||Q.rates[s.rate])[2]+' m.':s.rate===7?'Bez montażu.':'Montaż zgodnie z zakresem wariantu.'
   if(product.multi){
    const {multiWarranty,multiService}=multiTerms(s)
    const {groups,rooms}=multiCardGroups(lines,position-lines.length)
    const extras=lines.filter(t=>!t.multi)
    const price=t=>q.details?M(Math.round(t.amount/t.qty)):''
    const systemGas=String(lines.find(r=>r.multi?.out)?.multi.gas||'').trim()
    const blocks=groups.map(group=>multiDevice(group,esc,price,systemGas))
    const count='1 agregat + '+rooms+(rooms===1?' jednostka wewnętrzna':rooms<=4?' jednostki wewnętrzne':' jednostek wewnętrznych')
    const jobs=extras.map(t=>'<div class="qp-row"><span>'+esc(t.name)+'</span><b>'+esc(String(t.qty))+' '+esc(t.unit)+(q.details?' × '+price(t)+' netto':'')+'</b></div>')
    const workTitle=jobs.length>1?'<div class="ms-works">'+(s.rate===7?'Pozostałe pozycje':'Montaż i pozostałe pozycje')+'</div>':''
    const title=room||['Multi Split',product.multi.marka||product.brand].filter(Boolean).join(' ')
    const amounts=single?band(v.name,M(total.gross)+' brutto'):band('System · '+M(sum.gross)+' brutto',v.name+' · '+M(total.gross)+' brutto')
    const end='</div><div class="qp-end">'+guaranteeBox(s,esc(multiWarranty),esc(multiService))+amounts+
     '<div class="qc-nav"><a href="#page-'+back+'">‹　Zestawienie kosztów</a>__NEXT_CARD__</div></div>'
    function card(a,b,num,pages,layout){
     const more=jobs.slice(Math.max(0,a-blocks.length),Math.max(0,b-blocks.length))
     return '<div class="qc mu-page'+layout+'"><div class="ms-head"><div><small>System '+(i+1)+' z '+v.systems.length+
      '　·　'+range+(pages>1?'　·　Karta '+num+' z '+pages:'')+'</small><h2>'+esc(title)+'</h2></div>'+
      '<div class="ms-count"><b>'+count+'</b>'+(s.rate===7?'Bez montażu':room?'Multi Split':'')+'</div></div>'+
      blocks.slice(a,b).join('')+(more.length?workTitle+more.join(''):'')+end
    }
    const nextSystem=v.systems[i+1]
    const nav=nextSystem?.label||nextSystem?.type||'Dalsza część systemu'
    const probe=card(0,blocks.length+jobs.length,99,99,'').replace('__NEXT_CARD__',()=>'<a>'+esc(nav)+'　·　str. 99　›</a>')
    const {layout,ranges}=multiLayout(top,probe,offerFooter(1,99))
    ranges.forEach(([a,b],j)=>{
     const next=j+1<ranges.length?{label:b<blocks.length?'Dalsza część systemu':'Pozostałe pozycje'}:nextSystem
     destinations.push({name:title,next})
     cards.push(card(a,b,j+1,ranges.length,layout))
    })
    return
   }

   if(product.card&&spec&&!pump){
    const p=product.card,mainLine=lines.find(r=>s.items[r.sourceIndex]===product)||lines[0]
    const primary=offerName(product).split(' · ')[0].replace(/^Klimatyzator (?:Split )?/i,'')
    const name=p.seria&&p.marka?primary:p.model||title
    const code=p.specs?.catalog_number||p.specs?.kit_code||p.kod
    const properties=[p.color?'Kolor '+p.color:'',p.heat_min!=null&&String(p.heat_min).trim()?'Grzanie do '+String(p.heat_min).replace(/\s*°?C$/i,'').replace(/^-/,'−')+' °C':''].filter(Boolean)
    const photo=image&&Object.hasOwn(quoteAssets,image)&&quoteAssets[image]
    const qty=t=>esc(String(t.qty).replace('.',','))+' '+esc(t.unit)+(q.details?' × '+M(Math.round(t.amount/t.qty))+' netto':'')
    const works=lines.filter(t=>t!==mainLine)
    const mounted=s.rate!==7
    const desc=splitDescriptionBlocks(p.opis,esc)
    const jobs=works.map(t=>{
     const mounting=mounted&&t.sourceIndex==null&&t.unit==='kpl.'
     const caption=mounting&&s.rate<=2?'Montaż klimatyzatora z instalacją do '+(s.tariff||Q.rates[s.rate])[2]+' m':offerName(t)
     return '<div class="sp-line"><span>'+esc(caption)+(t.url?' '+link(t):'')+'</span><b>'+qty(t)+'</b></div>'
    })
    const worksTitle=mounted?(jobs.length>1?'Montaż i prace dodatkowe':'Montaż'):'Pozostałe pozycje'
    const heading=esc([categoryName(s),room].filter(Boolean).join(' · '))
    const head='<div class="sp-head"><strong>'+heading+'</strong><span>'+esc(v.name)+'</span></div>'
    const hero='<div class="sp-hero">'+(photo?'<img class="qp-device" alt="" referrerpolicy="no-referrer" src="'+esc(photo)+'">':'')+
     '<div><h2>'+esc(name)+'</h2>'+(code?'<div class="sp-code">'+esc(code)+'</div>':'')+
     (properties.length?'<div>'+esc(properties.join('　·　'))+'</div>':'')+
     (q.details||mainLine.qty>1?'<div><b>'+qty(mainLine)+'</b></div>':'')+
     (!mounted?'<div>Bez montażu</div>':'')+link(product)+'</div></div>'
    const price=single?band(v.name,M(total.gross)+' brutto'):band('System · '+M(sum.gross)+' brutto',v.name+' · '+M(total.gross)+' brutto')
    const nextSystem=v.systems[i+1],count=desc.length+jobs.length
    const footer=guaranteeBox(s,spec.warranty,spec.service)+price
    function render(start,end,dense,probe=false){
     const copy=desc.slice(start,end)
     const rows=jobs.slice(Math.max(start-desc.length,0),Math.max(end-desc.length,0))
     const tail=end<count?{label:'Dalsza część karty'}:nextSystem
     const forward=probe?(tail?'<a>'+esc(tail.label||tail.type)+'　·　str. 99　›</a>':''):'__NEXT_CARD__'
     return '<div class="qc sp-card'+(dense?' sp-compact':'')+'">'+head+
      (start?'<h2>'+esc(name)+' · ciąg dalszy</h2>':hero+spec.html)+
      (copy.length?'<div class="sp-description"><h3>Opis produktu</h3><div class="qc-desc">'+copy.map(t=>'<p>'+t+'</p>').join('')+'</div></div>':'')+
      (rows.length?'<div class="sp-work"><h3>'+ (start>desc.length?'Dalsze pozycje':worksTitle)+'</h3>'+rows.join('')+'</div>':'')+
      '</div><div class="qp-end">'+footer+'<div class="qc-nav"><a href="#page-'+back+'">‹　Zestawienie kosztów</a>'+forward+'</div></div>'
    }
    const pages=splitCardLayout(top,offerFooter(1,99),(a,b,d)=>render(a,b,d,true),count,desc.length)
    for(const [a,b,d] of pages){
     destinations.push({name:room||s.type,next:b<count?{label:'Dalsza część karty'}:nextSystem})
     cards.push(render(a,b,d))
    }
    return
   }
   const series=title
   const moreParts=[]
   if(product.vent?detail.length>3:lines.some(t=>t.component)&&detail.length>(pump?2:5)){
    while(detail.length)moreParts.push(detail.splice(0,6))
   }
   destinations.push({name:room||s.type,next:moreParts.length?{label:'Zakres dostawy i prac'}:v.systems[i+1]})

   const warranty=isPump(s)?esc(product.pump?.warranty||pumpWarranty(product.pump?.marka||product.brand||product.marka)):spec?.warranty
   const service=isPump(s)?esc(product.pump?.service||'Wymagany jeden przegląd serwisowy w roku'):spec?.service
   cards.push(`<div class="qc${pump?' hp-print'+(detail.length||pump?.compact?' hp-tight':''):''}"><h3>System ${i+1} z ${v.systems.length}　 /　 ${esc(current?categoryName(s):s.type)}</h3><h2>${esc(room||product.vent?.name||pump?.title||(product.card?offerName(product):title))}</h2>
   <div class="qc-note">${range}　 ·　 ${pump&&s.rate===6?Pumps.mount:installation}</div>
   <div class="qp-hero">
   ${image&&quoteAssets[image]&&Object.hasOwn(quoteAssets,image)?'<img referrerpolicy="no-referrer" class="qp-device" alt="" src="'+quoteAssets[image]+'">':''}
   <div><b>${esc(product.vent?[product.brand,room&&product.vent.name,product.code].filter(Boolean).join(' · '):product.component?product.code:pump?(room?pump.title:pump.heading):series)}</b>
   ${pump?pump.hero:spec?'<p>'+spec.model+'</p><p>Moc chłodnicza　·　'+(spec.power||'5,0')+' kW</p>':''}${!product.named&&product.card?.color?'<p>Kolor　·　'+esc(product.card.color)+'</p>':''}${link(product)}</div></div>
   ${product.vent?CrmVent.print(product.vent,esc):pump?pump.body:spec?spec.html:quoteFeatures(image,esc)}
   ${detail.length?'<h3>'+(spec&&!q.details?'Pozostałe pozycje':'Zakres dostawy i prac')+'</h3>':''}${detail.map(r=>`<div class="qp-row"><span>${esc(offerName(r))} ${r!==lines[0]?link(r):''}</span><b>${r.qty} ${esc(r.unit)}${q.details?' × '+M(Math.round(r.amount/r.qty))+' netto':''}</b></div>`).join('')}</div>
   <div class="qp-end">${((current&&s.type==='Pompa ciepła'&&!isPump(s))||(product.vent&&!product.device))?'<div class="qc-guarantee">Warunki gwarancji zgodnie z dokumentacją dostarczonych elementów.</div>':guaranteeBox(s,warranty,service)}
   ${band((room||(current?categoryName(s):s.type))+'　 /　 '+M(sum.gross)+' brutto',v.name+'　 /　 '+M(total.gross)+' brutto')}<div class="qc-nav"><a href="#page-${back}">‹　Zestawienie kosztów</a>__NEXT_CARD__</div></div>`)
   moreParts.forEach((batch,j)=>{
    destinations.push({name:'Zakres dostawy i prac',next:j+1<moreParts.length?{label:'Kolejne pozycje'}:v.systems[i+1]})
    cards.push('<div class="qc hp-print"><h3>'+esc(v.name)+'　 /　 '+esc(label)+'</h3><h2>Zakres dostawy i prac</h2>'+
     batch.map(t=>{
      const name=Q.lineName(t),code=t.code&&!name.includes(t.code)?esc(t.code):''
      const photo=linePhotoKey(t)?'<img alt="" src="'+quoteAssets[linePhotoKey(t)]+'">':''
      return '<div class="part-line"><div>'+photo+'</div><div><strong>'+esc(name)+'</strong><small>'+code+' '+link(t)+'</small></div><b>'+t.qty+' '+esc(t.unit)+(q.details?'<br>× '+M(Math.round(t.amount/t.qty))+' netto':'')+'</b></div>'
     }).join('')+
     '</div><div class="qp-end">'+band('System · '+M(sum.gross)+' brutto',v.name+' · '+M(total.gross)+' brutto')+'<div class="qc-nav"><a href="#card-'+id+'">‹　Karta produktu</a>__NEXT_CARD__</div></div>')
   })
  })
  summary+='<div class="q-tax"><span>Netto <b>'+M(total.net)+'</b></span><span>VAT '+q.vat+'% <b>'+M(total.gross-total.net)+'</b></span></div>'
 count+=weight
 })
 sheets.push(summary)
 const bartek=q.author.trim()==='Bartosz Przybylski'
 sheets.forEach((sheet,i)=>{sheets[i]=sheet.replace(/<i data-sheet="(\d+)"><\/i>/g,(_,n)=>String(1+sheets.length+Number(n)).padStart(2,"0"))})
 const termsPage=2+sheets.length+cards.length
 const art='<svg viewBox="290 158 267 254" aria-hidden="true">'+
 Array.from({length:9},(_,i)=>'<circle cx="456" cy="286" r="'+(85+12*i)+'" fill="none" stroke="#173D59"/>').join('')+
 '<path d="M350 277 L436 213 522 277 M366 265 V354 H505 V265 M474 240 V224 H489 V251" stroke="white" fill="none" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'+
 ['#43C9F0','#49DFD0','#70EEE1'].map((color,j)=>{const y=j*16;return '<path fill="'+color+'" d="M'+(311+j*9)+' '+(317+y)+' C379 '+(259+y)+' 434 '+(333+y)+' '+(539+j*6)+' '+(239+y*1.35)+' C434 '+(347+y)+' 379 '+(269+y)+' '+(311+j*9)+' '+(317+y)+'Z"/>'}).join('')+'</svg>'
 const cover='<div class="q-house">'+art+tag+'<h1 style="font-size:'+(q.title.length>35?28:39)+'px">'+esc(q.title)+'</h1>'+esc(q.subtitle||'')+'<address>'+esc(client.address)+'</address></div>'+
 '<h3>Zakres prac</h3><div>'+esc(q.scope||types.join(' · '))+'</div>'+
 '<div class="qp-end qp-toc"><h2>Spis treści</h2>'+[
 ['Zestawienie wariantów','page-2',2,1+sheets.length],
 ['Karty produktów','card-1',2+sheets.length,termsPage-1],
 ['Ogólne warunki sprzedaży','page-'+termsPage,termsPage,termsPage],
 ['Zamówienie i płatność','page-'+(termsPage+1),termsPage+1,termsPage+1]
 ].map(([name,target,start,end])=>'<a class="qp-row" href="#'+target+'">'+name+'<b>'+[...new Set([start,end])].map(n=>String(n).padStart(2,'0')).join(' – ')+'　 →</b></a>').join('')+
 '<div class="q-author"><strong><small>Opiekun oferty</small>'+esc(q.author)+'</strong><span>'+(personCard?esc(personCard.phone+'　 ·　 '+personCard.email):bartek?'+48 500 191 918　 ·　 b.przybylski@4climat.pl':'kontakt@4climat.pl')+'</span></div></div>'
 const installed=s=>s.rate!==7
 const ac=s=>installed(s)&&['Split','Multisplit'].includes(s.type)
 const hp=s=>installed(s)&&isPump(s)
 const fitting=all.some(installed)
 function block(test,name,body){
  const vs=q.variants.filter(v=>v.systems.some(test))
  if(!vs.length)return ''
  return '<h3>'+esc(name)+(vs.length===q.variants.length?'':'　·　'+vs.map(v=>esc(v.name)).join(', '))+'</h3>'+body
 }
 const extraTypes=[...new Set(all.filter(s=>installed(s)&&!ac(s)&&!hp(s)).map(s=>current?categoryName(s):s.type))]
 const warranty=[...new Set(all.flatMap(s=>s.items.map(r=>{
  if(!r.device)return ''
  if(s.type==='Pompa ciepła'&&!r.component){const brand=r.pump?.marka||r.brand||r.marka;const term=r.pump?.warranty||pumpWarranty(brand);return term?'Pompa ciepła '+brand+' — '+term+'. '+(r.pump?.service||''):''}
  if(r.multi?.out){const t=multiTerms(s);return t.multiWarranty?'Multi Split '+r.multi.marka+' — '+t.multiWarranty+'. '+t.multiService:''}
  if(ac(s)&&r.card?.warranty)return 'Klimatyzacja '+r.brand+' — '+r.card.warranty+'. '+(r.card.service||'')
  if(!q.demo)return ''
  const spec=ac(s)&&quoteSpec(r.photo)
  return spec?spec.title+' — '+spec.warranty+'. '+spec.service+'.':''
 })).filter(Boolean))]
 const terms=`<div class="qe ${all.some(ac)&&all.some(hp)?'mixed':''}"><h3>Oferta handlowa　 /　 ${esc(category)}</h3><h2>Ogólne warunki sprzedaży</h2>
 <h3>Zakres ceny</h3>Cena obejmuje urządzenia, materiały i prace wymienione w wybranym wariancie. Warunki montażu dotyczą wyłącznie systemów z montażem.
 ${block(ac,'Montaż podstawowy klimatyzacji','<ul><li>Do 3 m instalacji chłodniczej na jednostkę wewnętrzną, w korytku lub w bruździe.</li><li>Bruzdowanie do 3 m, również w żelbecie.</li><li>Jeden otwór w ścianie do 25 cm grubości i montaż jednostek do wysokości 3 m.</li><li>Grawitacyjne odprowadzenie skroplin do 6 m do przygotowanego odpływu lub na balkon.</li><li>Podstawy antywibracyjne lub wspornik przy montażu agregatu na elewacji.</li><li>Podłączenie do istniejącej instalacji elektrycznej do 3 m.</li><li>Wykonanie próżni, próba szczelności, uruchomienie i przeszkolenie z obsługi.</li></ul>')}
 ${block(hp,'Montaż pompy ciepła','<ul><li>Ustawienie jednostki zewnętrznej na przygotowanym fundamencie lub konsoli do 3 m wysokości.</li><li>Montaż jednostki wewnętrznej w pomieszczeniu technicznym.</li><li>Połączenie jednostek do '+(current?'6':'5')+' m, podłączenie do istniejącej instalacji CO i CWU, grupa bezpieczeństwa i naczynie przeponowe, jeżeli nie są wbudowane.</li><li>Podłączenie do istniejącej rozdzielnicy do 5 m.</li><li>Konfiguracja sterownika, próba szczelności, uruchomienie i szkolenie.</li></ul><b>Poza zakresem montażu</b> — modernizacja CO i CWU, bufor i zasobnik CWU niewymienione w wariancie, nowy obwód zasilający, prace budowlane i wykończeniowe i wymiana grzejników.')}
 ${extraTypes.map(t=>block(s=>installed(s)&&(current?categoryName(s):s.type)===t,t,'Zakres prac zgodnie z pozycjami na karcie tego systemu.')).join('')}
 ${fitting?'<h3>Prace dodatkowe</h3>Prace i materiały ponad uzgodniony zakres wyceniamy przed wykonaniem. Rozpoczynamy je po akceptacji wyceny.<h3>Po stronie klienta</h3>Dostęp do miejsc montażu, sprawna instalacja elektryczna, wymagane zgody na montaż i zagospodarowanie opakowań oraz odpadów po montażu.':''}
 <h3>Gwarancja</h3>${fitting?'Montaż 4Climat — '+(policy?esc(policy.warranty)+' mies.':'24 miesiące')+'.<br>':''}${warranty.map(w=>esc(w)+'<br>').join('')}${all.some(isPump)?(all.some(s=>s.items.some(t=>t.pump?.service))?'Częstotliwość przeglądów pomp podano przy zestawach.':'Każda pompa ciepła wymaga jednego przeglądu serwisowego w roku.<br>'):''}Warunki gwarancji urządzeń i częstotliwość płatnych przeglądów określa książeczka gwarancyjna producenta.
 <h3>Stawka VAT</h3>W kalkulacji przyjęto stawkę VAT ${q.vat}%.</div>`
 const order=`<div class="qe order"><h3>Oferta ważna do ${until}</h3><h2>Jak zamówić${fitting?' montaż':''}?</h2>
 <div class="q-step"><b>Wybierz wariant</b>Podaj numer oferty i wybrany wariant w wiadomości na ${esc(co?.contact||'kontakt@4climat.pl')} lub odwiedź salon w galerii DOMAR.</div>
 ${fitting?'<div class="q-step"><b>Potwierdź zakres prac</b>Jeśli potrzebna jest wizja lokalna, sprawdzimy miejsce montażu i długość instalacji. Potwierdzimy cenę przed realizacją.</div><div class="q-step"><b>Uzgodnij termin</b>Po wpłacie zaliczki ustalimy termin montażu. Po zakończeniu prac przekażemy protokół odbioru.</div><div class="q-pay"><div><b>50%</b> Zaliczka<br>Po wyborze wariantu, na podstawie faktury zaliczkowej.</div><div><b>50%</b> Pozostała kwota<br>W dniu montażu, na podstawie faktury końcowej.</div></div>':''}Płatność przelewem na rachunek z faktury lub gotówką albo kartą w salonie.
 ${co?.bank?'<p>Rachunek do przelewu · '+esc(co.bank.replace(/^(..)(?=.)/,'$1 ').replace(/(\d{4})(?=\d)/g,'$1 '))+'</p>':''}<h3>Załącznik</h3>Załącznik do oferty stanowią Ogólne Warunki Sprzedaży 4Climat dostępne na stronie 4climat.pl lub w siedzibie firmy.
 <div class="qe-person"><h3>Ofertę przygotował</h3><strong>${esc(q.author)}</strong>
 ${personCard?'<br>'+esc(personCard.role)+'<br><b>'+esc(personCard.phone+'　 ·　 '+personCard.email)+'</b>':bartek?'<br>Doradca techniczno-handlowy<br><b>+48 500 191 918　 ·　 b.przybylski@4climat.pl</b>':''}
 <p>${co?esc([co.name,co.address,co.contact].join('　 ·　 ')):'4Climat　 ·　 ul. Braniborska 14, 53-680 Wrocław　 ·　 kontakt@4climat.pl'}</p></div>
 <div class="qe-links"><a href="https://4climat.pl/realizacja/"><img referrerpolicy="no-referrer" src="${quoteAssets['real.png']}"><span>Nasze realizacje<br>4climat.pl/realizacja</span></a><a href="https://www.facebook.com/4climat"><img referrerpolicy="no-referrer" src="${quoteAssets['fb.png']}"><span>Obserwuj nas na Facebooku<br>facebook.com/4climat</span></a></div>
 <div class="qe-fin">Oferta dostępna w finansowaniu ratalnym<img referrerpolicy="no-referrer" alt="Raty Santander Consumer Bank" src="${quoteAssets['raty.jpg']}"></div></div>`


 cards.forEach((card,k)=>{
  const next=destinations[k].next
  cards[k]=card.replace('__NEXT_CARD__',()=>next?`<a href="#card-${k+2}">${esc(next.label||next.type)}　·　str. ${k+3+sheets.length}　›</a>`:'')
 })
 return '<div class="qp">'+[cover,...sheets,...cards,terms,order].map((body,i,arr)=>`<section id="${i>sheets.length&&i<=sheets.length+cards.length?'card-'+(i-sheets.length):'page-'+(i+1)}" class="${i>arr.length-3?'qp-info':''}">${top}${body}${offerFooter(i,arr.length)}</section>`).join('')+'</div>'
}
function quoteFeatures(photo,esc){
 if(photo==='pump.jpg')return '<h3>Pompa powietrze–woda</h3><p>4 kW przy A7/W35 · zasobnik 180 l · R290 · 230 V</p>'
 return ''
}
function quoteSpec(photo){
 if(!['split.jpg','pana.jpg'].includes(photo))return
 const m=photo==='split.jpg'
 const row=(...values)=>'<div>'+values.map(v=>'<span>'+v+'</span>').join('')+'</div>'
 return {title:m?'Mitsubishi Electric Standard':'Panasonic Etherea',model:m?'MSZ-AY50VGK':'KIT-Z50-CKE',
 warranty:m?'60 miesięcy':'36 miesięcy',service:m?'Jeden płatny przegląd rocznie':'Dwa płatne przeglądy rocznie',
 html:'<div class="qc-grid">'+row('Parametry zestawu','Chłodzenie','Grzanie')+row('Moc nominalna','5,0 kW',m?'5,5 kW':'5,8 kW')+row('Klasa energetyczna',m?'A++':'A+++','A++')+row('Efektywność sezonowa',m?'SEER　7,5':'SEER　8,5',m?'SCOP　4,7':'SCOP　4,8')+'</div><div class="qc-grid">'+row('Jednostka','Szer. × wys. × gł.','Głośność')+row('Wewnętrzna',m?'798 × 299 × 245 mm':'1040 × 295 × 244 mm',m?'28–40 dB(A)':'30–44 dB(A)')+row('Zewnętrzna',m?'800 × 714 × 285 mm':'875 × 695 × 320 mm',m?'52 dB(A)':'47 dB(A)')+'</div><h3>Funkcje i wyposażenie</h3>'+(m?'Tryb nocny, sterowanie przez MELCloud i funkcja samoczyszczenia.':'Generator nanoe X, żaluzje Aerowings 2.0 i obsługa przez Panasonic Comfort Cloud.')}
}

async function offerImageData(url){
  if(/^data:image\/(?:jpeg|png|webp);base64,/i.test(url))return url
  const parsed=new URL(url)
  if(parsed.protocol!=='https:'||![...splitImageHosts,'gree.pl','toshiba-hvac.pl','www.lg.com'].includes(parsed.host)||parsed.username||parsed.password)throw Error()
  const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(4500)})
  if(!res.ok)throw Error()
  const blob=await res.blob()
  if(blob.size>5000000||!/^image\/(?:jpeg|png|webp)$/i.test(blob.type))throw Error()
  return new Promise((ok,fail)=>{
   const r=new FileReader()
   r.onload=()=>ok(r.result)
   r.onerror=fail
   r.readAsDataURL(blob)
  })
}
async function prepareOfferImages(doc,sources=new Map()){
 let missing=0
 await Promise.all(Array.from(doc.images,async img=>{
  const url=img.dataset.pdfSource
  delete img.dataset.pdfSource
  try{
   if(!sources.has(url))sources.set(url,offerImageData(url))
   img.src=await sources.get(url)
   await img.decode()
  }catch{
   img.remove()
   missing++
  }
 }))
 return missing
}
// Zlib dla silników, które nie udostępniają ani JPEG, ani CompressionStream.
// Jeden blok DEFLATE z kodami stałymi (RFC 1951). Na stronach ofert długie
// jednolite tła kodujemy przez powtarzanie poprzedniego piksela RGB.
function offerRgbDeflate(rgb){
 const lengths=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258]
 const out=new Uint8Array(Math.ceil(rgb.length*9/8)+16)
 out[0]=0x78;out[1]=0x01
 let pos=2,bits=0,used=0
 function emit(value,n){
  bits|=value<<used;used+=n
  while(used>=8){out[pos++]=bits&255;bits>>>=8;used-=8}
 }
 const sizes=new Uint8Array(286)
 const codes=Uint16Array.from(sizes,(_,s)=>{
  const width=s<144?8:s<256?9:s<280?7:8
  let value=s<144?48+s:s<256?400+s-144:s<280?s-256:192+s-280,rev=0
  for(let n=0;n<width;n++){rev=(rev<<1)|(value&1);value>>>=1}
  sizes[s]=width
  return rev
 })
 emit(3,3)
 for(let i=0;i<rgb.length;){
  let count=0
  if(i>=3)while(count<258&&i+count<rgb.length&&rgb[i+count]===rgb[i+count-3])count++
  if(count<3){
   const b=rgb[i++];emit(codes[b],sizes[b])
  }else{
   let k=lengths.length-1
   while(lengths[k]>count)k--
   emit(codes[257+k],sizes[257+k])
   if(k>=8&&k<28)emit(count-lengths[k],(k>>2)-1)
   emit(8,5) // Odległość 3 bajty
   i+=count
  }
 }
 emit(0,7)
 if(used)emit(0,8-used)
 // Suma kontrolna Adler-32 strumienia zlib.
 let a=1,b=0
 for(let i=0;i<rgb.length;){
  const end=Math.min(rgb.length,i+5552)
  while(i<end){a+=rgb[i++];b+=a}
  a%=65521;b%=65521
 }
 out[pos++]=b>>>8;out[pos++]=b;out[pos++]=a>>>8;out[pos++]=a
 return out.slice(0,pos)
}
async function offerPageBytes(canvas,ctx){
 // Obraz strony jest już narysowany. Nie wszystkie silniki zapisują go do JPEG.
 try{
  if(typeof canvas.toBlob==='function'){
   const blob=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>resolve(null),6000)
    try{
     canvas.toBlob(value=>{clearTimeout(timer);resolve(value)},'image/jpeg',.91)
    }catch(error){clearTimeout(timer);reject(error)}
   })
   if(blob?.type==='image/jpeg'&&blob.size>=30000){
    const data=new Uint8Array(await blob.arrayBuffer())
    if(data[0]===255&&data[1]===216&&data[data.length-2]===255&&data[data.length-1]===217)return {filter:'DCTDecode',data}
   }
  }
 }catch{ /* W razie braku kodera użyj danych obrazu bezpośrednio. */ }
 const {width,height}=canvas
 const rgb=new Uint8Array(width*height*3)
 // Czytanie pasami ogranicza szczytowe zużycie pamięci przy długiej ofercie.
 for(let y=0,d=0;y<height;y+=128){
  const px=ctx.getImageData(0,y,width,Math.min(128,height-y)).data
  for(let i=0;i<px.length;i+=4){rgb[d++]=px[i];rgb[d++]=px[i+1];rgb[d++]=px[i+2]}
 }
 if(typeof CompressionStream==='function'){
  try{
   const stream=new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))
   const data=new Uint8Array(await new Response(stream).arrayBuffer())
   if(data.length>6)return {filter:'FlateDecode',data}
  }catch{ /* Również starsze wersje WebKit muszą obsłużyć ten sam dokument. */ }
 }
 return {filter:'FlateDecode',data:offerRgbDeflate(rgb)}
}
function offerPageVisible(canvas,probe){
 // Sprawdzaj treść zamiast wnioskować o niej z liczby bajtów JPEG.
 const {width,height}=probe.canvas
 probe.clearRect(0,0,width,height)
 probe.drawImage(canvas,0,0,width,height)
 const px=probe.getImageData(0,0,width,height).data
 let ink=0,paper=0
 for(let i=0;i<px.length;i+=4){
  if(px[i+3]<220)continue
  if(px[i]<190)ink++
  if(px[i]>235&&px[i+1]>235&&px[i+2]>235)paper++
 }
 return ink>20&&paper>100
}
async function automaticOfferPdf(record,esc,components,alive,warn=()=>{},sources=new Map(),catalog){
 if(!quoteAssets['raty.jpg'])await crmPrintArt()
 if(!alive())throw Error('cancelled')
 const frame=document.createElement('iframe')
 frame.style.cssText='position:fixed;left:-5000px;top:0;width:794px;height:1123px;visibility:hidden;border:none'
 document.body.append(frame)
 try{
  const doc=frame.contentDocument
  const css=offerPrintCss()+'\nbody{margin:0}.qp section{width:794px!important;min-height:1122px!important;margin:0!important;box-sizing:border-box}'
  const style=doc.createElement('style')
  style.textContent=css
  doc.head.append(style)
  const template=doc.createElement('template')
  template.innerHTML=quotePages(structuredClone(record.quote),record.title,esc,components,catalog)
  const images=Array.from(template.content.querySelectorAll('img'),img=>{
   const src=img.getAttribute('src')
   img.removeAttribute('src')
   return [img,src]
  })
  doc.body.append(template.content)
  for(const [img,src] of images)img.dataset.pdfSource=src||''
  const pages=Array.from(doc.querySelectorAll('.qp>section'))
  if(!pages.length)throw Error()
  const missing=await prepareOfferImages(doc,sources)
  if(missing)warn(missing)
  if(!alive())throw Error()
  await doc.fonts.ready
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const thumbnail=document.createElement('canvas')
  thumbnail.width=96;thumbnail.height=136
  const probe=thumbnail.getContext('2d',{willReadFrequently:true})
  if(!ctx||!probe)throw Error('canvas')
  const parts=[],offsets=[0],encoder=new TextEncoder()
  let size=0
  function write(value){const bytes=typeof value==='string'?encoder.encode(value):value;size+=bytes.length;parts.push(bytes)}
  function obj(id,body){offsets[id]=size;write(id+' 0 obj\n'+body+'\nendobj\n')}
  const pageId=i=>3+i*3
  const num=n=>n.toFixed(2)
  write('%PDF-1.4\n%âãÏÓ\n')
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
  obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>pageId(i)+' 0 R').join(' ')+'] >>')
  for(const [i,page] of pages.entries()){
   if(!alive())throw Error()
   const bounds=page.getBoundingClientRect(),w=794,h=Math.ceil(bounds.height)
   if(!h||h>2000||page.scrollWidth>w+2)throw Error()
   const scale=Math.min(595.28/w,841.89/h),x=(595.28-scale*w)/2,y=841.89-scale*h
   const links=[]
   for(const a of page.querySelectorAll('a[href]')){
    const href=a.getAttribute('href'),dest=pages.findIndex(p=>'#'+p.id===href)
    const target=dest>=0?'/Dest ['+pageId(dest)+' 0 R /Fit]':/^https?:|^mailto:|^tel:/i.test(href)?'/A << /S /URI /URI <'+Array.from(encoder.encode(href),b=>b.toString(16).padStart(2,'0')).join('')+'> >>':''
    if(!target)continue
    const r=a.getBoundingClientRect()
    const rect=[x+(r.left-bounds.left)*scale,841.89-(r.bottom-bounds.top)*scale,x+(r.right-bounds.left)*scale,841.89-(r.top-bounds.top)*scale]
    links.push('<< /Type /Annot /Subtype /Link /Rect ['+rect.map(num).join(' ')+'] /Border [0 0 0] '+target+' >>')
   }
   const wrap=doc.createElement('div')
   wrap.className='qp'
   wrap.append(style.cloneNode(true),page.cloneNode(true))
   const xml=new XMLSerializer().serializeToString(wrap)
   const image=new Image()
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><foreignObject width="100%" height="100%">'+xml+'</foreignObject></svg>')
   await image.decode()
   canvas.width=w*2;canvas.height=h*2
   for(let attempt=0;attempt<2;attempt++){
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height)
    if(offerPageVisible(canvas,probe))break
    if(attempt)throw Error('blank-page')
    await new Promise(resolve=>setTimeout(resolve,100))
    if(!alive())throw Error()
   }
   const {filter,data}=await offerPageBytes(canvas,ctx)
   if(!alive())throw Error()
   const id=pageId(i),commands='q '+num(scale*w)+' 0 0 '+num(scale*h)+' '+num(x)+' '+num(y)+' cm /Im Do Q\n'
   obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R /Annots ['+links.join(' ')+'] >>')
   obj(id+1,'<< /Length '+commands.length+' >>\nstream\n'+commands+'endstream')
   offsets[id+2]=size
   write((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /'+filter+' /Length '+data.length+' >>\nstream\n')
   write(data);write('\nendstream\nendobj\n')
  }
  canvas.width=canvas.height=0
  const pos=size
  write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF')
  return new File(parts,['Oferta-4Climat-',record.title.replace(/[^\w.-]+/g,'-'),'.pdf'].join(''),{type:'application/pdf'})
 }finally{frame.remove()}
}

// Wizytówka jest powiązana z doradcą podanym w zapisanej wersji oferty.
const mailName=s=>String(s||'').trim().replace(/\s+/g,' ')
const sameMailAuthor=(a,b)=>!!mailName(a)&&mailName(a).toLowerCase()===mailName(b).toLowerCase()
const mailWorkAddress=s=>/^[\w.+-]+@4climat\.pl$/i.test(s||'')
function mailIdentity(advisor,email){
 return {name:advisor&&!advisor.includes('@')?mailName(advisor):'4Climat',email:mailWorkAddress(email)?email:'kontakt@4climat.pl',
  phone:'+48 500 191 918',role:'Doradca techniczno-handlowy'}
}
function mailAuthor(q,advisor='',workEmail=''){
 const author=mailName(q.author)||mailName(advisor),own=sameMailAuthor(author,advisor)
 const saved=sameMailAuthor(q.authorContact?.name,author)?q.authorContact:null
 const address=q.preferences&&mailWorkAddress(saved?.email)?saved.email:own&&mailWorkAddress(workEmail)?workEmail:mailWorkAddress(saved?.email)?saved.email:mailWorkAddress(author)?author:''
 const person=mailIdentity(author,address)
 if(q.preferences&&saved?.phone)person.phone=String(saved.phone)
 if(saved?.role)person.role=String(saved.role).trim()||person.role
 return {...person,own,fallback:!address}
}
function saveMailAuthor(q,db){
 if(q.preferences&&sameMailAuthor(q.authorContact?.name,q.author))return
 const person=mailAuthor(q,db.advisor,db.staffEmail)
 if(person.fallback){delete q.authorContact;return}
 const contact={name:mailName(q.author),email:person.email,role:person.role}
 if(person.own&&db.calendarOwner){
  try{contact.role=localStorage.getItem('4c.mail.role.v2.'+db.calendarOwner)?.trim()||person.role}catch{}
 }
 q.authorContact=contact
}
function mailModel(v,brief=false){
 const types=[...new Set(v.systems.map(s=>s.type==='Multisplit'?'Multi Split':s.type==='Pompa ciepła'&&!s.items.some(t=>t.device)?'Komponenty i prace':s.type))]
 const devices=v.systems.flatMap(s=>s.items.filter(t=>t.device))
 const units=devices.filter(t=>!t.multi?.out)
 const labels=(units.length?units:devices).map(t=>{
  const p=t.card||t.multi||t.pump||t.vent||t
  if(t.vent)return [p.brand,p.name,p.code].filter(Boolean).join(' · ')
  const brand=p.marka||t.brand||''
  const model=p.seria||p.model||p.kod
  const power=p.moc_kw&&p.kind!=='Rekuperator'?String(p.moc_kw).replace('.',',')+' kW':''
  if(t.pump){
   const f=Pumps.equipment(p)
   const sys=v.systems.find(s=>s.items.includes(t))
   const tank=sys.items.find(i=>i.component&&Pumps.partType(i)==='zasobnik_cwu')
   const external=tank?.name.match(/(\d+)\s*l\b/i)?.[1]
   const volume=external?'CWU '+external+' l':f.volume?(p.specs.ech2o?'ECH₂O ':'CWU ')+f.volume:''
   const code=p.kod||p.specs.in
   return [[brand,model,power].filter(Boolean).join(' '),volume,code,f.phase].filter(Boolean).join(' · ')
  }
  return model?[brand,model,power].filter(Boolean).join(' '):String(t.name||'').replace(/^Klimatyzator (Split )?/i,'')
 }).filter(Boolean)
 const detail=[...new Set(labels)].slice(0,2).join(' / ')||v.systems.flatMap(s=>s.items.filter(t=>t.component).map(t=>t.name)).slice(0,2).join(' / ')
 const total=units.reduce((s,t)=>s+Number(t.qty||1),0)
 if(brief){
  const models=new Map()
  const items=units.length?units:devices
  for(const [i,name] of labels.entries()){
   const qty=items.length===labels.length?Number(items[i].qty)||1:1
   models.set(name,(models.get(name)||0)+qty)
  }
  const names=[...models].slice(0,2).map(([name,n])=>(n>1?n+' × ':'')+name)
  const model=names.length?names.join(' / ')+(models.size>2?' i inne':''):detail
  return model.length>105?model.slice(0,102).trim()+'…':model
 }
 const info=[types.join(' + '),total>1&&types.length===1&&['Split','Multi Split'].includes(types[0])?'Liczba jednostek wewnętrznych · '+total:'',detail].filter(Boolean).join(' · ')
 return info.length>105?info.slice(0,102).trim()+'…':info
}
function mailSelection(records){
 // Wspólny numer służy wyłącznie formularzowi. Numer wariantu w każdym PDF pozostaje lokalny.
 return records.flatMap((record,part)=>record.quote.variants.map((v,index)=>({v,record,part,index})))
}
function mailTypes(variants){
 return [...new Set(variants.flatMap(v=>v.systems.map(s=>s.type==='Multisplit'?'Multisplit':mailSystemName(s))))].join(' + ')
}
function mailComparison(records){
 const choices=records.length>1?records.map(r=>mailTypes(r.quote.variants)):records[0].quote.variants.map(v=>mailTypes([v]))
 const types=[...new Set(choices)]
 const ac=types.length===2&&types.includes('Split')&&types.includes('Multisplit')
 return {ac,title:ac?'Klimatyzacja – '+types.join(' czy ')+'?':'Porównanie ofert'}
}
function otherMailOffers(db,primary){
 // Wyłącznie oferty z tej samej karty klienta. Pomiń poprzednie wersje tej samej wyceny.
 const series=primary.quote.series||primary.id
 return offerGroups(db).filter(({a,c,x})=>c.id===primary.client_id&&x.client_id===c.id&&
  a.id!==primary.id&&a.client_id===c.id&&a.quote?.variants?.length&&a.quote.variants.every(readableVariant)&&investmentPrices(a).length&&(a.quote.series||a.id)!==series)
  .map(({a,c,x,expires,status})=>({record:a,differences:offerDifferences(a.quote,c,x),expires,status,
   label:[mailTypes(a.quote.variants),a.title,x.address||x.title,expires?.left<0?'Po terminie ważności':'',status==='closed'?'Zamknięta':''].filter(Boolean).join(' · ')}))
}
// Aktualizujemy treść karty w kopii do prezentacji. Kwoty, model i warunki pozostają z wyceny.
function quoteCatalog(rows=[]){
 return new Map(rows.map(({key,p})=>[key,p]))
}
function withQuoteDescriptions(q,catalog){
 if(!catalog?.size)return q
 const variants=q.variants.map(v=>({...v,systems:v.systems.map(s=>({...s,
  items:s.items.map(t=>catalogOfferItem(t,catalog,{descriptionOnly:true}))
 }))}))
 return {...q,variants}
}
function mailCatalogItem(t,catalog,warnings){
 if(t.vent){
  const p=catalog?.get('vent|'+t.vent.id)
  if(!p||p.code!==t.vent.code||p.brand!==t.vent.brand||p.name!==t.vent.name)return t
  return {...t,vent:{...t.vent,detail:p.detail,desc:p.desc||t.vent.desc,params:p.params||t.vent.params}}
 }
 if(t.component){
  const p=catalog?.get('parts|'+t.component)
  if(p&&p.kod&&p.kod===t.code&&p.marka===t.brand&&!p.archived)return {...t,part:p}
  return t
 }
 return catalogOfferItem(t,catalog,{warnings})
}
function catalogOfferItem(t,catalog,{descriptionOnly=false,warnings}){
 const field=t.card?'card':t.multi?'multi':t.pump?'pump':''
 if(!field)return t
 const old=t[field],type=t.card?'split':t.multi?(old.out?'out':'in'):'hp'
 const norm=v=>String(v||'').trim().toUpperCase().replace(/\s+/g,'')
 const code=p=>norm(p.kod||p.specs?.catalog_number)
 let fresh=catalog?.get(type+'|'+old.id)
 if(!old.id&&catalog&&old.marka&&code(old)){
  const matches=[...catalog].filter(([key,p])=>key.startsWith(type+'|')&&norm(p.marka)===norm(old.marka)&&code(p)===code(old)&&norm(p.color)===norm(old.color))
  if(matches.length===1)fresh=matches[0][1]
 }
 const corrected=fresh&&fresh.marka==='Gree'&&old.id===fresh.id&&fresh.specs?.previous_code&&norm(fresh.specs.previous_code)===code(old)&&code(fresh)!==code(old)&&norm(old.seria)===norm(fresh.seria)&&norm(old.color)===norm(fresh.color)&&Number(old.moc_kw)===Number(fresh.moc_kw)
 const differentFinish=['seria','color'].some(k=>old[k]&&fresh?.[k]&&norm(old[k])!==norm(fresh[k]))
 if(!fresh||(!descriptionOnly&&differentFinish)||norm(fresh.marka)!==norm(old.marka)||(!corrected&&(!code(old)||code(old)!==code(fresh)))){
  if(catalog?.size)warnings?.add('Brak zgodnej karty dla '+(old.kod||t.name)+'. Sprawdź treść z zapisanej oferty.')
  return t
 }
 if(descriptionOnly){
  if(corrected||fresh.archived||fresh.specs?.typ==='Nie oferować'||old.specs?.typ==='Nie oferować')return t
  const body=(t.pump?fresh.specs?.opis:t.card?fresh.opis:fresh.desc)?.trim()
  if(!body||/^Nie oferować/i.test(body))return t
  const product={...old,mailText:fresh.mailText||''}
  if(t.pump)product.specs={...old.specs,opis:body}
  else product[t.card?'opis':'desc']=body
  return {...t,[field]:product}
 }
 if(fresh.specs?.typ==='Nie oferować')warnings.add('Nie wysyłaj tej oferty. Zestaw '+fresh.kod+' wymaga ponownego doboru.')
 if(corrected)warnings.add('Wiadomość zawiera poprawiony kod '+fresh.kod+'. Przed wysyłką zaktualizuj pozycję '+old.kod+' w PDF.')
 if(fresh.archived){warnings.add('Karta produktu '+(old.kod||t.name)+' jest zarchiwizowana. Sprawdź dostępność i opis z oferty.');return t}
 const product={...old,mailText:fresh.mailText||'',link:fresh.link||old.link,doc:fresh.doc||old.doc,specs:{...old.specs}}
  if(t.card||t.multi){
   Object.assign(product.specs,fresh.specs)
   if(t.card)for(const k of ['warranty','service'])if(!String(old[k]??'').trim()&&fresh[k])product[k]=fresh[k]
   for(const k of ['moc_kw','heat','dim','noise','soundPower','ports','typ'])if(fresh[k]!=null&&fresh[k]!=='')product[k]=fresh[k]
  }
 if(t.pump){
  product.specs.opis=fresh.specs?.opis||old.specs?.opis
  if(fresh.specs?.typ==='Nie oferować')product.specs.typ=fresh.specs.typ
 }else if(t.card)product.opis=fresh.opis||old.opis
 else product.desc=fresh.desc||old.desc
 if(corrected){
  product.kod=fresh.kod
  if(t.card)product.specs.catalog_number=fresh.kod
 }
 const photo=catalogPhotoKey(fresh)
 if(photo){product.imageKey=photo;if(t.multi)product.pic=photo}
 const name=corrected&&t.name?String(t.name).replace(old.kod,()=>fresh.kod):t.name
 return {...t,name,url:t.url&&t.url!==old.link?t.url:product.link,photo:photo||t.photo,[field]:product}
}
function mailDescription(t){
 const full=String(t.vent?.desc||t.part?.specs?.opis||t.card?.opis||t.multi?.desc||t.pump?.specs?.opis||t.pump?.opis||'').trim()
 const short=(t.card||t.multi||t.pump)?.mailText?.trim()
 if(t.pump?.specs?.typ==='Nie oferować'||/^Nie oferować/i.test(full||short||''))return ''
 if(full)return full
 if(short)return short
 if(t.pump?.specs){
  const p=t.pump,s=p.specs,f=Pumps.equipment(p)
  if(f.type==='Tylko CWU')return 'Pompa do przygotowania ciepłej wody użytkowej.'+(s.zbiornik_l?' Wbudowany zbiornik ma pojemność '+s.zbiornik_l+' l.':'')
  const type=s.zrodlo_ciepla?'Gruntowa pompa ciepła':'Pompa ciepła powietrze–woda'
  const facts=[type+(s.chlodzenie===true?' z funkcją chłodzenia.':'.')]
  if(f.temperature)facts.push('Temperatura zasilania do '+f.temperature+'.')
  if(s.faza)facts.push('Zasilanie '+s.faza+'-fazowe.')
  return facts.join(' ')
 }
 if(t.multi?.out)return 'Jednostka zewnętrzna systemu Multi Split'+(t.multi.ports?' do obsługi maksymalnie '+t.multi.ports+' jednostek wewnętrznych':'')+'.'
 if(t.multi)return 'Jednostka wewnętrzna systemu Multi Split.'
 return ''
}
// Treść klienta powstaje wyłącznie w kopii prezentacyjnej. Kolejność jest taka jak w PDF.
function mailSegment(v){
 if(/\b(premium|wysoki|standardowy|budżetowy)\b/i.test(v.name))return ''
 const devices=v.systems.flatMap(s=>s.items.filter(t=>t.device&&!t.multi?.out))
 const segments=new Set(devices.map(t=>{
  const p=t.card||t.multi||t.pump||t.vent||{}
  if(p.segment)return p.segment
  if(!t.card&&!t.multi)return ''
  return ({'Daikin|Perfera':'premium','Daikin|Comfora':'standardowy','Gree|Airy':'wysoki'})[p.marka+'|'+p.seria]||''
 }))
 return segments.size===1?[...segments][0]:''
}
function mailBrandText(p,description){
 const brand=p.marka||p.brand
 const origins={Daikin:'japońska',Mitsubishi:'japońska','Mitsubishi Electric':'japońska',Panasonic:'japońska',Toshiba:'japońska',
  Gree:'chińska',Haier:'chińska',Samsung:'południowokoreańska',LG:'południowokoreańska',Viessmann:'niemiecka',Zehnder:'szwajcarska','Thessla Green':'polska'}
 if(!Object.hasOwn(origins,brand)||!description)return description
 const country=origins[brand],name=brand==='Mitsubishi'?'Mitsubishi Electric':brand
 const first=description.split('\n')[0]
 if(/(?:marki|marka|producenta)\s/i.test(first)&&first.includes(country.slice(0,-1)))return description
 const qualified=country.slice(0,-1)+'iej marki '+name
 if(first.includes(' to ')&&first.includes(' '+name+' z serii ')){
  return description.replace(' '+name+' z serii ',()=> ' '+qualified+' z serii ')
 }
 const series=p.seria||''
 if(series&&first.includes(' '+name+' '+series)&&first.includes(' to ')){
  return description.replace(' '+name+' '+series,()=> ' '+qualified+' z serii '+series)
 }
 return name+' to '+country+' marka.\n'+description
}
const mailSplitCards={
 'Daikin|Perfera':{
  codes:['FTXM20A + RXM20A','FTXM25A + RXM25A9','FTXM35A + RXM35A9','FTXM42A + RXM42A','FTXM50A + RXM50A8','FTXM60A + RXM60A','FTXM71A + RXM71A'],
  link:'https://www.daikin.pl/pl_pl/klienci/products-and-advice/product-categories/air-conditioners/perfera-wall-mounted.html',
  doc:'https://chlodnykomfort.pl/wp-content/uploads/klimatyzatory/daikin/daikin-perfera-ftxm-karta.pdf'
 },
 'Daikin|Comfora':{
  codes:['FTXP20N9 + RXP20N9','FTXP25N9 + RXP25N9','FTXP35N9 + RXP35N9'],
  link:'https://www.daikin.pl/pl_pl/klienci/products-and-advice/product-categories/air-conditioners/comfora.html',
  doc:'https://my.daikin.eu/content/dam/Affiliates/DACE/DAPO/document-library/katalogi-2024/04%20Katalog%20DAIKIN%20Klimatyzacja%20typu%20SPLIT%2007.2024_final.pdf/_jcr_content/renditions/original./04%20Katalog%20DAIKIN%20Klimatyzacja%20typu%20SPLIT%2007.2024_final.pdf#page=39'
 },
 'Gree|Airy':{
  codes:['GWH09AVCXB-K6DNA1B','GWH12AVCXD-K6DNA1A','GWH18AVDXE-K6DNA1A','GWH24AVEXF-K6DNA1A'].map(code=>code+'/I + '+code+'/O'),
  link:'https://gree.pl/produkt/klimatyzator-scienny-airy/',
  doc:'https://www.klimatop.pl/files/katalogi-cenniki/gree-katalog-rac-2026.pdf#page=37'
 }
}
function mailResources(t,p){
 // Tylko sprawdzone zestawy Split. Podobna nazwa serii nie potwierdza zgodności karty.
 const family=t.card&&mailSplitCards[p.marka+'|'+p.seria]
 const code=String(p.kod||'').trim().replace(' - ',' + ')
 const known=family&&family.codes.includes(code)?family:null
 const sources=t.vent?.detail?.sources||[]
 const external=sources.find(([label,href])=>!/gwarancj/i.test(label)&&Quote.productUrl(href))
 const link=[t.url!==p.link&&t.url,known?.link,p.link,t.url,external?.[1]].map(Quote.productUrl).find(Boolean)
 const doc=[p.doc,known?.doc].map(Quote.productUrl).find(Boolean)
 return {link,doc}
}
function mailTerms(t,s){
 if(t.multi){
  if(!t.multi.out&&s.items.some(i=>i.multi?.out))return null
  const terms=multiTerms(s)
  return [terms.multiWarranty,terms.multiService]
 }
 if(t.card)return [t.card.warranty,t.card.service]
 if(t.pump)return [t.pump.warranty||pumpWarranty(t.pump.marka),t.pump.service||'Wymagany jeden przegląd serwisowy w roku']
 if(t.vent&&t.device){
  const warranty=t.vent.detail?.specs?.find(row=>row[0]==='Gwarancja')?.[1]?.[1]
  return [warranty||t.vent.warranty,t.vent.service]
 }
 return null
}
function mailGuarantee(t,s,shared,link,esc){
 const terms=mailTerms(t,s)
 if(!terms)return ''
 const [warranty,service]=terms
 const p=t.card||t.pump||t.multi||t.vent
 const brand=p.marka||p.brand,ac=t.card||t.multi
 const info=t.vent?.detail?.sources?.find(([n])=>/gwarancj/i.test(n))
 const href=ac&&brand==='Daikin'?'https://www.daikin.pl/pl_pl/klienci/services/warranty.html':ac&&brand==='Gree'?'https://gree.pl/gwarancja-i-serwis/':Quote.productUrl(info?.[1])
 const title=href?link(href,'Gwarancja'):'<b>Gwarancja</b>'
 let body=warranty?title+' · '+esc(warranty):''
 if(ac&&brand==='Daikin'&&warranty==='36 miesięcy, bezpłatne przedłużenie do 60 miesięcy')
  body=title+' 3 lata lub <b>5 lat</b> po uruchomieniu przez Salon Partnerski Daikin i rejestracji w Stand By Me.'
 if(ac&&brand==='Gree'&&warranty==='84 miesiące')
  body=title+' 5 lat lub <b>7 lat</b>, jeśli autoryzowany instalator zarejestruje e-gwarancję do 14 dni od uruchomienia.'
 if(!body)body=title+' zgodnie z warunkami producenta.'
 return body+(service&&!shared?'<br><b>Serwis</b> · '+esc(service):'')
}
function mailSystemName(s){
 if(s.type==='Multisplit')return 'Multi Split'
 if(!s.items.some(t=>t.device)){
  if(s.type==='Pompa ciepła')return 'Komponenty i prace'
  if(s.type==='Rekuperacja')return 'Osprzęt do rekuperacji'
 }
 return s.type
}
function mailScope(s,q){
 if(s.rate===7)return []
 const device=s.items.find(t=>t.device)
 const end='Zakres i koszt <b>prac dodatkowych</b> uzgadniamy przed ich rozpoczęciem.'
 if(['Split','Multisplit'].includes(s.type)){
  const multi=s.type==='Multisplit',limit=Number((s.tariff||Quote.rates[s.rate])?.[2])
  const indoor=s.items.filter(i=>i.multi&&!i.multi.out).reduce((n,i)=>n+Number(i.qty||1),0)
  const pump=s.items.some(t=>/pomp(k|y|a).*skroplin/i.test(t.name))
  if(!limit)return ['Montaż i uruchomienie klimatyzacji według indywidualnego zakresu w załączonej ofercie PDF.',end]
  return [
   '<b>Zabezpieczenie pomieszczeń</b> przed rozpoczęciem prac.',
   (multi?'Montaż jednostek wewnętrznych i wspólnego agregatu':'Montaż obu jednostek, w tym agregatu')+' na podstawach bitumicznych lub wspornikach.',
   'Jeden przewiert przez ścianę o grubości do 25 cm niezależnie od materiału.',
   '<b>Do '+String(limit).replace('.',',')+' m instalacji chłodniczej</b>'+(multi?' łącznie'+(indoor&&limit===3*indoor?' (po 3 m na jednostkę wewnętrzną)':''):'')+
    ' z izolowanych rur miedzianych Armacell wraz z przewodami. Korytko lub bruzda bez dopłaty. Bruzdę wypełniamy pianą, bez szpachlowania i malowania.',
   pump?'Odprowadzenie skroplin z wykorzystaniem pompki zgodnie z wyceną.':'Grawitacyjny odpływ skroplin (do 6 m) do przygotowanego punktu kanalizacyjnego lub na balkon.',
   'Podłączenie do najbliższego punktu zasilania (do 3 m). Instalacja elektryczna musi być sprawna i dostosowana do urządzenia.',
   'Próbę szczelności azotem, wykonanie próżni, uruchomienie i instruktaż obsługi '+(multi?'systemu.':'pilota.'),
   end
  ]
 }
 if(s.type==='Pompa ciepła'&&device?.pump){
  const p=device.pump,sp=p.specs||{},cwu=/do c\.w\.u\.|tylko cwu/i.test(p.nazwa||'')||/c\.w\.u\./i.test(p.seria||'')
  const outside=!sp.zrodlo_ciepla&&!cwu&&!!sp.out
  const distance=q.hpTerms===2||CrmVent.has(q)?6:5
  return [
   outside?'Montaż jednostki zewnętrznej na stelażu, na przygotowanym fundamencie lub konsoli.':
    cwu?'Montaż pompy do przygotowania ciepłej wody użytkowej.':sp.zrodlo_ciepla?'Montaż gruntowej pompy ciepła w pomieszczeniu technicznym.':'Montaż pompy ciepła według zakresu w ofercie PDF.',
   outside&&sp.in?'Montaż jednostki wewnętrznej i połączenie obu jednostek na odcinku do <b>'+distance+' m</b>.':'',
   'Podłączenie do istniejącej instalacji '+(cwu?'CWU':'grzewczej i, jeśli przewidziano to w wariancie, do instalacji CWU')+'. Montaż armatury hydraulicznej, kształtek i złączek.',
   'Rurociągi po stronie wodnej wykonujemy z <b>polipropylenu (PP)</b>. Rury nie korodują i są odporne na zarastanie kamieniem, co pomaga utrzymać swobodny przepływ wody.',
   'Podłączenie do istniejącej rozdzielnicy na odcinku do 5 m.',
   'Sprawdzenie szczelności, konfigurację sterownika, uruchomienie i instruktaż obsługi.',
   end
  ].filter(Boolean)
 }
 if(s.type==='Rekuperacja'&&device?.vent)return [
  'Montaż i uruchomienie centrali wentylacyjnej w zakresie określonym w ofercie PDF.',
  'Zakres prac przy kanałach nawiewnych i wywiewnych, montaż osprzętu oraz regulację przepływów określają pozycje wybranego wariantu.',
  end]
 return ['Prace w zakresie wskazanym w załączonej wycenie.',end]
}
function mailPictureSource(t){
 if(t.multi)return Multi.picture(t.multi)
 return quoteAssets[linePhotoKey(t)]||t.card?.img||''
}
function mailInline(content){
 const index=new Map()
 const images=[]
 for(const {src} of content.images){
  if(!index.has(src)&&/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(src)){
   const id='picture'+images.length
   index.set(src,id)
   images.push({id,src})
  }
 }
 const html=content.html.replace(/(<img\b[^>]*?\s)src="([^"]*)"/gi,(_,prefix,src)=>{
  if(!index.has(src))throw Error('image')
  return prefix+'src="cid:'+index.get(src)+'@4climat.pl"'
 })
 return {html,images}
}
function mailDesktop(content,attachments){
 const {html,images}=mailInline(content)
 return {html,files:attachments.concat(images.map(({id,src})=>({cid:id+'@4climat.pl',name:id+'.'+src.split(';')[0].split('/')[1],data:src.split(',')[1]})))}
}
// Układ tabelaryczny i obrazy CID dla klasycznego Outlooka. Te same style w podglądzie i obu formatach szkicu.
const offerMailWidth=720
const offerMailStyles='<style type="text/css">'+
 '.mc-letter img{-ms-interpolation-mode:bicubic}.mc-letter td{overflow-wrap:anywhere;word-break:normal}'+
 '@media only screen and (max-width:639px){.mc-letter .mc-features{display:block!important;width:100%!important;box-sizing:border-box!important}}'+
 '@media only screen and (max-width:560px){.mc-letter .mc-unit,.mc-letter .mc-info,.mc-letter .mc-sig{display:block!important;width:100%!important;box-sizing:border-box!important}'+
 '.mc-letter .mc-unit img{margin:0 auto 10px!important;width:141px!important;height:auto!important}.mc-letter .mc-foot{display:none!important}.mc-letter .mc-salon img{width:100%!important;height:auto!important}}'+
 '</style>'
function mailDocument(body){
 return '<!doctype html><html lang="pl" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no">'+
  '<!--[if gte mso 9]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->'+
  offerMailStyles+'</head><body bgcolor="#ffffff" style="margin:0;padding:0;text-align:left;background-color:#fff">'+body+'</body></html>'
}
function crmMailLayout(esc,template,profile){
 const logoMode=template?.mark==='text',images=[],seen=new Set()
 const navy=({teal:'#006e69',blue:'#23588b'})[template?.color]||'#103450'
 const table=(rows,role='presentation')=>'<table role="'+role+'" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;table-layout:fixed;mso-table-lspace:0pt;mso-table-rspace:0pt">'+rows+'</table>'
 const cell=(body,style='',attrs='',align='left',valign='middle')=>'<td valign="'+valign+'" align="'+align+'" '+attrs+' style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:21px;mso-line-height-rule:at-least;color:#183852;text-align:'+align+';padding:0;'+style+'">'+body+'</td>'
 const row=(...cells)=>'<tr>'+cells.join('')+'</tr>'
 const block=(body,style='',attrs='')=>row(cell(body,style,attrs))
 const heading=title=>block('<b>'+title+'</b>','padding:17px 12px 7px;font-size:20px;line-height:26px;color:'+navy+';border-bottom:2px solid #009b98')
 const link=(url,title)=>'<a style="color:#006e69;text-decoration:underline" href="'+esc(url)+'">'+esc(title)+'</a>'
 const val=t=>esc(t).replace(/\r?\n/g,'<br>')
 const list=(items,indent=false)=>table(items.filter(Boolean).map(item=>'<tr role="listitem">'+
  cell(indent?'–':'&#8226;','color:#006e69;font-size:15px;line-height:20px;padding:0 0 5px','width="4%" aria-hidden="true"','center','top')+
  cell(item,'line-height:20px;padding:0 0 5px','width="96%"','left','top')+'</tr>').join(''),'list')
 const bullets=items=>block(list(items),'padding:10px 12px 0 6px')
 function picture(src,width,alt){
  if(!src||!/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(src))return ''
  if(!seen.has(src)){seen.add(src);images.push({id:'picture'+images.length,src})}
  return '<img style="display:block;border:0;background-color:#fff;width:'+width+'px;max-width:100%;height:auto" width="'+width+'" border="0" alt="'+esc(alt)+'" src="'+src+'">'
 }
 const logo=(!logoMode&&picture(quoteAssets['logo.jpg'],150,'4Climat'))||'<b>'+esc(profile?.name||'4Climat')+'</b>'
 const masthead=(title,metadata)=>block(table(row(
  cell(logo,'','width="34%"'),
  cell(metadata,'padding:0 12px 0 0;font-size:12px;line-height:18px;color:#586570;word-wrap:break-word','width="66%"','right')
 )),'','bgcolor="#ffffff" data-section="masthead"')+
  block('<b>'+esc(title)+'</b>','padding:0 12px 12px;font-size:23px;line-height:28px;color:'+navy+';border-bottom:3px solid #009b98;word-wrap:break-word','data-section="title"')
 const frame=body=>'<div class="mc-letter" lang="pl" align="left" style="text-align:left;margin:0"><!--[if mso]><table role="presentation" width="'+offerMailWidth+'" align="left" cellpadding="0" cellspacing="0" border="0" style="margin:0;mso-table-lspace:0pt;mso-table-rspace:0pt"><tr><td align="left"><![endif]--><div style="max-width:'+offerMailWidth+'px;margin:0;text-align:left;box-sizing:border-box;background-color:#fff;border:0">'+table(body)+'</div><!--[if mso]></td></tr></table><![endif]--></div>'
 return {navy,images,table,cell,row,block,heading,link,val,list,bullets,picture,logo,masthead,frame}
}
function offerMail(a,note,esc,contact={},options={}){
 const q=a.quote,expiry=offerExpiry(q)
 const records=options.second?[a,options.second]:[a]
 const pair=records.length===2,selection=mailSelection(records),count=selection.length
 const comparison=mailComparison(records)
 const signature=mailAuthor(q,contact.name,contact.email)
 const prefs=q.preferences,profile=prefs?.company,template=prefs?.mail
 if(contact.role&&(!contact.name||signature.own))signature.role=contact.role
 const warnings=new Set(),pending=new Set(),needs=new Map(),missing={pictures:0,links:0}
 const layout=crmMailLayout(esc,template,profile)
 const {navy,images,table,cell,row,block,heading,link,val,list,bullets,picture,logo}=layout
 const issued=new Date(q.date+'T00:00:00Z')
 const validDay=Number.isFinite(+issued)&&issued.toISOString().slice(0,10)===q.date
 const plDate=value=>value.replace(/^(\d)\./,'0$1.')
 const metadata=pair?records.map(r=>'Nr oferty <b>'+esc(r.title)+'</b>').join('<br>'):[
  a.title&&'Nr oferty <b>'+esc(a.title)+'</b>',
  validDay&&'Wystawiono '+esc(plDate(issued.toLocaleDateString('pl-PL',{timeZone:'UTC'}))),
  validDay&&expiry&&'Ważna do '+esc(plDate(expiry.date))
 ].filter(Boolean).join('<br>')
 const masthead=layout.masthead(pair?comparison.title:q.title?.trim()||'Oferta',metadata)
 function finish(body){
  const phone=signature.phone.replace(/[^\d+]/g,'')
  const card=block(table(row(cell(logo,'','width="29%" class="mc-foot"','center'),
   cell('<b>'+esc(signature.name)+(signature.name==='4Climat'?'':' · '+esc(profile?.name||'4Climat'))+'</b><br>'+esc(signature.role)+'<br>'+
    link('tel:'+phone,signature.phone)+' &nbsp;·&nbsp; '+link('mailto:'+signature.email,signature.email),
    'border-left:3px solid #009b98;line-height:20px;padding:2px 0 2px 12px','width="71%" class="mc-sig"'))),'padding:0 12px 16px','data-section="signature"')
  const html=layout.frame(
   body+
   (options.owsDate?block('W załączniku znajdą Państwo również <b>Ogólne Warunki Sprzedaży 4Climat</b> z '+esc(options.owsDate)+' r.','padding:5px 12px 14px;font-size:13px;line-height:20px;color:#496478','data-section="terms"'):'')+
   (options.sign?block(options.sign,'padding:0 12px 16px','data-section="signature"'):block(esc(template?.closing||'Z pozdrowieniami'),'padding:14px 12px 12px')+card)
  )
  return {html,images,sender:signature.name,missing,pending,needs,warnings}
 }
 // W porównaniu pokazujemy najważniejsze różnice. Pełne karty i zakresy pozostają w PDF.
 function shortComparison(){
  const intro=note?.trim()?block(val(note),'padding:12px 12px 6px;font-size:15px;line-height:22px','data-section="intro"'):''
  const head=pair?block(table(row(cell(logo,'','width="32%"'),
   cell('<b>'+esc(comparison.title)+'</b>','padding-right:12px;font-size:18px;line-height:23px;color:'+navy,'width="68%"','right'))),
   'border-bottom:2px solid #009b98','data-section="masthead"'):masthead
  function installation(v){
   const included=v.systems.filter(s=>s.rate!==7)
   if(!included.length)return 'bez montażu'
   if(included.length!==v.systems.length)return 'montaż częściowy zgodnie z PDF'
   if(included.length===1&&['Split','Multisplit'].includes(included[0].type)){
    const s=included[0],limit=Number((s.tariff||Quote.rates[s.rate])?.[2])
    if(limit>0&&Number(s.length)<=limit)return 'z montażem (do '+String(limit).replace('.',',')+' m instalacji'+(s.type==='Multisplit'?' łącznie':'')+')'
   }
   return 'z montażem'
  }
  function briefVariant({v,record,index},i){
   const tag=record.accepted_variant===index?'Wybór klienta':record.accepted_variant==null&&options.picks?.has(i)?'Rekomendacja 4Climat':''
   const segment=options.segments?.get(i)??mailSegment(v)
   const name=v.name||'Wariant '+(index+1)
   const label=pair&&record.quote.variants.length===1&&/^wariant\s*1$/i.test(name.trim())?'':name
   const type=!pair&&!/\bsplit\b|multisplit/i.test(name)?mailTypes([v]):''
   const caption=[label,type,segment&&!/segment\b/i.test(name)?'Segment '+segment:''].filter(Boolean).join(' · ')
   const badge=tag?'<b style="color:#006e69">'+esc(tag)+'</b>':''
   const title=[caption?'<b>'+esc(caption)+'</b>':'',badge].filter(Boolean).join(' · ')
   if(v.systems.length&&v.systems.every(s=>acRows(s).length&&Quote.rows(s).every(t=>!t.device||AirMail.eligible(s,t)))){
    const info=installation(v)
    return airBand(v,index,tag,segment)+v.systems.map(s=>
     (s.type==='Multisplit'&&s.label?block('<b>'+esc(s.label)+'</b>','padding:8px 12px 0;color:#006e69'):'')+airCards(s,acRows(s))).join('')+
     (info?block(esc(info),'padding:0 12px 12px;font-size:13px;color:#496477'):'')
   }
   const info=[mailModel(v,true),installation(v)].filter(Boolean).join(' · ')
   return block((title?title+'<br>':'')+esc(info),'padding:4px 12px 8px;line-height:20px')
  }
  let details=''
  if(comparison.ac)details+=block('W systemie <b>Multisplit</b> kilka jednostek wewnętrznych korzysta z jednego agregatu. W systemie <b>Split</b> każda ma własny agregat.','padding:1px 12px 12px')
  selection.forEach((entry,i)=>{
   const {part,index,record}=entry
   if(pair&&!index){
    const valid=offerExpiry(record.quote)
    const label='Propozycja '+(part+1)+' · '+mailTypes(record.quote.variants)
    const number=esc(record.title)+(valid?' · ważna do '+esc(plDate(valid.date)):'')
    details+=block('<b>'+esc(label)+'</b><br><span style="font-size:12px;color:#476174">'+number+'</span>',
     'padding:7px 12px 5px;color:'+navy+';font-size:16px;line-height:20px;background-color:#eff7f7','bgcolor="#eff7f7"')
   }
   details+=briefVariant(entry,i)
  })
  const pdf=pair?'Ceny i szczegółowy zakres obu propozycji znajdą Państwo w dwóch załączonych plikach PDF.':'Ceny i szczegółowy zakres wariantów znajdą Państwo w załączonym PDF.'
  const reply=pair?'Która propozycja bardziej Państwu odpowiada?':'Który wariant bardziej Państwu odpowiada?'
  return finish(head+intro+block(table(details),'','data-section="variants"')+
   block(pdf+' '+reply,'padding:10px 12px 0;border-top:1px solid #cfe0e3'))
 }
 if((pair||comparison.ac)&&!options.full)return shortComparison()
 const systems=selection.flatMap(({v,record,part})=>v.systems.map(s=>({s,part,v,record,scope:mailScope(s,record.quote)})))
 const fitted=systems.filter(x=>x.scope.length)
 const install=!!fitted.length,allInstall=fitted.length===systems.length
 const terms=systems.flatMap(({s})=>s.items.filter(t=>t.device&&!AirMail.eligible(s,t)&&(!t.multi||t.multi.out)).map(t=>mailTerms(t,s)||[]))
 const shared=terms.length>1&&terms[0][1]&&terms.every(pair=>pair[1]===terms[0][1])?terms[0][1]:''
 const qty=t=>+t.qty===1&&['szt.','kpl.'].includes(t.unit)?'':esc(String(t.qty).replace('.',','))+' '+esc(t.unit)+' × '
 function media(t,s,p,code,title,width=155){
  const key=JSON.stringify([s.type,p.id||t.component||'',code,p.marka||t.brand||'',p.id?'':title])
  const patch=options.overrides?.get(key)
  const resources=mailResources(t,p)
  const href=resources.link||Quote.productUrl(patch?.link)
  const doc=resources.doc||Quote.productUrl(patch?.doc)
  const source=mailPictureSource(t)
  const remote=/^https:\/\//i.test(source)
  if(remote&&!options.photos?.has(source))pending.add(source)
  const image=patch?.src||(remote?options.photos?.get(source):source)
  if(image&&AirMail.eligible(s,t)&&options.crops&&!options.crops.has(image))options.crops.set(image,null)
  const img=picture(options.crops?.get(image)||image,width,title)
  const addDoc=!doc&&!/\.pdf(?:$|[?#])/i.test(href||'')
  if(!img||!href||addDoc||patch?.src||patch?.link||patch?.doc)
   needs.set(key,{title:code||title,photo:!img||!!patch?.src,link:!href||!!patch?.link,doc:addDoc||!!patch?.doc})
  if(!img&&!pending.has(source))missing.pictures++
  if(!href&&!doc)missing.links++
  const pdfLabel=url=>{
   const page=url?.match(/#page=(\d+)$/i)?.[1]
   return page?'Karta w PDF, s. '+page:'Karta katalogowa PDF'
  }
  const links=[href&&link(href,/\.pdf(?:$|[?#])/i.test(href)?pdfLabel(href):'Szczegóły produktu'),
   doc&&doc!==href&&link(doc,/\.pdf(?:$|[?#])/i.test(doc)?pdfLabel(doc):'Dokumentacja producenta')].filter(Boolean)
  return {img,href,links}
 }
 function acRows(s){
  return Quote.rows(s).filter(t=>t.device&&AirMail.eligible(s,t))
 }
 function airBand(v,index,tag,segment){
  const name=v.name||'Wariant '+(index+1)
  const multi=v.systems.length>1
  const type=multi?mailTypes([v]):AirMail.name(v.systems[0],acRows(v.systems[0]))
  const title=name+(/\bsplit\b|multi\s*split/i.test(name)?'':' · '+type)
  const bg=tag?'#006e69':navy
  const right=segment&&!/segment\b/i.test(name)?'Segment '+segment:''
  return block(table(row(cell((tag?'<b style="font-size:13px;color:#c5fff2">'+esc(tag)+'</b><br>':'')+'<b>'+esc(title)+'</b>','font-size:16px;line-height:21px;color:#fff'),
   right?cell('<b>'+esc(right)+'</b>','color:#e1eff5;font-size:13px;line-height:17px','width="35%"','right'):'')),
   'padding:9px 12px;background-color:'+bg,'bgcolor="'+bg+'"')
 }
 function airCards(s,items){
  return AirMail.render(items.map(t=>mailCatalogItem(t,options.catalog,warnings)),s,{esc,table,row,cell,block,picture,media,
   terms:t=>mailTerms(t,s),warn:message=>warnings.add(message)})
 }
 function product(t,s,shown){
  const p=t.pump||t.card||t.multi||t.vent||t.part||{}
  const room=t.multi?.room?.trim(),rawTitle=offerName(t),suffix=' · '+p.kod
  const summary=mailDescription(t)
  const label=t.pump&&p.kod&&rawTitle.endsWith(suffix)&&summary.startsWith(p.kod.replaceAll(' + ',' / '))?rawTitle.slice(0,-suffix.length):rawTitle
  const title=room&&!label.includes(room)?label+' · '+room:label
  const code=String(t.card?.specs?.catalog_number||p.kod||t.code||[t.pump?.specs?.out,t.pump?.specs?.in].filter(Boolean).join(' + ')).trim()
  const description=t.multi&&shown.has(summary)?'':mailBrandText(p,summary)
  if(t.multi&&summary)shown.add(summary)
  const {img,href,links}=media(t,s,p,code,title)
  const norm=value=>String(value).replace(/\s/g,'').replaceAll('+','/').toUpperCase()
  const showCode=code&&!norm(title).includes(norm(code))&&!norm(description).includes(norm(code))
  const paragraph=body=>body?block(body,'padding:0 0 10px'):''
  const details=block('<b>'+qty(t)+esc(title)+'</b>'+(showCode?'<br><span style="font-size:12px;color:#456079">'+esc(code)+'</span>':''),'padding:0 0 6px')+
   description.split(/\r?\n+/).filter(Boolean).map(line=>paragraph(t.pump?Pumps.formatDescription(p,line,esc):airText(p,line,esc,true))).join('')+
   (t.vent&&t.device?paragraph((p.params||[]).map(esc).join(' · ')):'')+
   paragraph(mailGuarantee(t,s,shared,link,esc))

  const graphic=img?cell((href?'<a href="'+esc(href)+'">'+img+'</a>':img)+(p.specs?.foto_przyblizone?'<span style="font-size:11px">Zdjęcie poglądowe</span>':''),'','width="26%" class="mc-unit"','center'):''
  return block(table(row(graphic,cell(table(details+(links.length?block(links.join(' &nbsp;·&nbsp; ')):'')),img?'padding-left:4px':'','class="mc-info" width="'+(img?'74':'100')+'%"'))),'padding:5px 12px 20px')
 }
 function system(s){
  const rows=Quote.rows(s)
  const devices=rows.filter(t=>t.device)
  const ac=devices.filter(t=>AirMail.eligible(s,t))
  const title=[ac.length?'':mailSystemName(s),ac.length&&s.type==='Split'?'':s.label,!allInstall&&install?(s.rate===7?'bez montażu':'z montażem'):''].filter(Boolean).join(' · ')
  const shown=new Set()
  const cards=devices.length?devices:rows.filter(t=>t.component)
  const rest=rows.filter(t=>!cards.includes(t)&&(t.sourceIndex!=null||t.unit==='m')).map(t=>{
   const href=Quote.productUrl(t.url)
   return qty(t)+(href?link(href,offerName(t)):esc(offerName(t)))
  })
  return (title?block('<b>'+esc(title)+'</b>','padding:9px 12px 4px;color:#006e69'):'')+
   (ac.length?airCards(s,ac):'')+
   cards.filter(t=>!ac.includes(t)).map(t=>product(mailCatalogItem(t,options.catalog,warnings),s,shown)).join('')+
   (rest.length?block('<b>'+(cards.length?'Dodatkowo w tym wariancie':'Pozycje oferty')+'</b>'+list(rest),'padding:0 12px 10px'):'')
 }
 function proposal(record,part){
  const valid=offerExpiry(record.quote)
  const date=record.quote.date?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const dates=[date?'Wystawiono '+date[3]+'.'+date[2]+'.'+date[1]:'',valid?'Ważna do '+plDate(valid.date):''].filter(Boolean)
  const label='Propozycja '+(part+1)+' · '+mailTypes(record.quote.variants)
  return block('<b>'+esc(label)+'</b><br><span style="font-size:13px;font-weight:normal">Nr '+esc(record.title)+(dates.length?' · '+esc(dates.join(' · ')):'')+'</span>',
   'padding:13px 12px 10px;color:'+navy+';font-size:18px;line-height:22px;border-top:2px solid #009b98;background-color:#eff7f7','bgcolor="#eff7f7"')
 }
 const variants=selection.map(({v,record,part,index},i)=>{
  const accepted=record.accepted_variant===index,recommended=record.accepted_variant==null&&options.picks?.has(i)
  const tag=accepted?'Wybór klienta':recommended?'Rekomendacja 4Climat':''
  const name=v.name||'Wariant '+(index+1),segment=options.segments?.get(i)??mailSegment(v)
   if(v.systems.some(s=>acRows(s).length))return (pair&&!index?proposal(record,part):'')+airBand(v,index,tag,segment)+v.systems.map(system).join('')
  const type=!pair&&comparison.ac&&!/\bsplit\b|multisplit/i.test(name)?' · '+esc(mailTypes([v])):''
  const bg=tag?'#006e69':navy
  return (pair&&!index?proposal(record,part):'')+block((tag?'<b style="font-size:13px;color:#c5fff2">'+tag+'</b><br>':'')+'<b>'+esc(name)+type+(segment&&!/segment\b/i.test(name)?' · Segment '+esc(segment):'')+'</b>',
   'padding:10px 12px;color:#fff;font-size:16px;line-height:22px;background-color:'+bg,'bgcolor="'+bg+'"')+v.systems.map(system).join('')
 }).join('')
 const service=shared?block(shared==='Jeden płatny przegląd rocznie'?'Każdy z tych modeli wymaga <b>jednego płatnego przeglądu rocznie</b>.':'<b>Serwis wszystkich modeli</b> · '+esc(shared),'padding:0 12px 6px'):''
 const comparisonText=comparison.ac?'W systemie <b>Multisplit</b> kilka jednostek wewnętrznych korzysta ze wspólnej jednostki zewnętrznej. W systemie <b>Split</b> każda jednostka wewnętrzna ma własną jednostkę zewnętrzną.':''
 const coverage=pair?'Ceny obu propozycji znajdą Państwo w dwóch załączonych plikach PDF. Każdy dokument ma numer podany przy danej propozycji.'+
  (allInstall?' Obie wyceny obejmują montaż.':!install?' Obie wyceny dotyczą dostawy bez montażu.':' Montaż uwzględniono tylko w oznaczonych systemach.'):'Załączona oferta PDF zawiera '+(count>1?'ceny wszystkich wariantów':'cenę proponowanego rozwiązania')+
  (allInstall?' wraz z montażem.':!install?' bez montażu.':'. Montaż uwzględniono tylko w oznaczonych systemach.')
 const groups=new Map()
 for(const {s,v,scope,part,record} of fitted){
  const key=JSON.stringify(scope)
  if(!groups.has(key))groups.set(key,{scope,names:new Set()})
  groups.get(key).names.add([pair?'Propozycja '+(part+1):'',record.quote.variants.length>1?v.name:'',mailSystemName(s),s.label].filter(Boolean).join(' · '))
 }
 const scopeSection=install?[...groups.values()].map(({scope,names})=>
  (groups.size>1||!allInstall?block('<b>'+esc([...names].join(' / '))+'</b>','padding:10px 12px 0;color:#006e69'):'')+bullets(scope)).join(''):
  block('Wycena obejmuje wyłącznie pozycje wymienione w załączonym PDF. Montaż nie jest wliczony w cenę.','padding:10px 12px')
 const has=(...types)=>fitted.some(({s})=>types.includes(s.type))
 const air=has('Split','Multisplit','Klimatyzacja kanałowa')
 const pumps=fitted.filter(({s})=>s.items.some(t=>t.pump))
 const hp=!!pumps.length,vent=fitted.some(({s})=>s.items.some(t=>t.device&&t.vent))
 const single=allInstall&&selection.every(({v})=>v.systems.length===1&&v.systems[0].type==='Split'&&v.systems[0].rate<=2&&
  v.systems[0].items.filter(t=>t.device).reduce((n,t)=>n+Number(t.qty),0)===1&&!v.systems[0].items.some(t=>/oddzielne dni|etap/i.test(t.name)))
 const warranties=[...new Set(fitted.map(({record})=>Number(record.quote.preferences?.warranty)||24))]
 const warranty=warranties[0]
 const about=bullets([
  'Mamy <b>ponad 10 lat doświadczenia</b> w branży i <b>ponad 1000 udanych realizacji</b> za sobą.',
  warranties.length>1?'Okres gwarancji na montaż podajemy osobno w każdej z załączonych ofert.':install?'Na montaż udzielamy Państwu <b>'+warranty+' '+(warranty===1?'miesiąca':'miesięcy')+' gwarancji</b>.':'',
  install?'Po montażu do Państwa dyspozycji pozostaje zespół serwisowy odpowiedzialny za przeglądy konserwacyjne.':'',
  install?'Zapewniamy serwis naszych instalacji. <b>W ciągu 24 godzin od zgłoszenia usterki</b> kontaktujemy się z Państwem i podejmujemy pierwsze działania serwisowe.':''
 ])
 const salon=typeof mailSalon==='undefined'?[]:mailSalon
 const photos=salon.length>=2?block(table(row(
  cell(picture(salon[0],288,'Salon 4Climat'),'padding-right:5px','width="50%" class="mc-salon"','center'),
  cell(picture(salon[1],288,'Ekspozycja urządzeń'),'padding-left:5px','width="50%" class="mc-salon"','center')
 )),'padding:10px 12px'):''
 const showroom=block('<b>Zapraszamy Państwa do naszego salonu sprzedaży</b>, gdzie można zobaczyć i porównać urządzenia na żywo. Na miejscu doradcy techniczno-handlowi pomogą dobrać system i urządzenia zgodne z Państwa preferencjami.','padding:10px 12px')+
  block('Jesteśmy autoryzowanym <b>Salonem Partnerskim Daikin</b>. Posiadamy również autoryzacje takich producentów jak Viessmann, Toshiba, Panasonic, Mitsubishi Electric, Gree'+
   (systems.some(({s})=>s.type==='Rekuperacja')?', LG, Zehnder oraz Thessla Green.':' oraz LG.'),'padding:0 12px 8px')+
  photos+block('<b>Galeria Wnętrz DOMAR, parter</b> · ul. Braniborska 14, Wrocław<br>'+
   [link('https://maps.app.goo.gl/vdTfNAneJfN2zEhB6','Mapy Google'),link('https://www.google.com/maps/search/?api=1&query=4Climat%20Wroc%C5%82aw&query_place_id=ChIJh1xB27_DD0cRWiBOGlwejt8','Opinie w Google'),link('https://4climat.pl/realizacja/','Nasze realizacje')].join(' &nbsp;·&nbsp; '),'padding:5px 12px;text-align:left')
 const timing=air&&(hp||vent)?'Standardowy czas realizacji wynosi <b>do 14 dni dla klimatyzacji</b> i <b>do 30 dni dla '+(hp&&vent?'pomp ciepła i rekuperacji':hp?'pomp ciepła':'rekuperacji')+'</b>.':
  air?'Standardowy czas realizacji wynosi <b>do 14 dni</b>.'+(single?' Sam montaż trwa zwykle <b>6–8 godzin</b>.':''):
  hp||vent?'Standardowy czas realizacji wynosi <b>do 30 dni</b>.':'Termin realizacji ustalimy po potwierdzeniu zakresu zamówienia.'
 const pay=bullets([
  install?timing:'Termin dostawy i warunki płatności potwierdzimy po sprawdzeniu dostępności zamówionych produktów.',
  install?'<b>Płatność w dwóch etapach</b>'+(allInstall?'':' dla zamówień z montażem')+
   list(['<b>50% wartości zamówienia</b> jako zaliczka. Po jej zaksięgowaniu rezerwujemy termin.','<b>Pozostałe 50%</b> jest płatne w dniu montażu.'],true):'',
  'Na życzenie sprawdzimy dostępność <b>rat 0% do 12 miesięcy</b> bez dodatkowych kosztów. Decyzję podejmuje Santander Consumer Bank.',
  !pair&&validDay&&expiry?'Oferta jest ważna do <b>'+esc(plDate(expiry.date))+' r.</b>':''
 ])
 const requests=[]
 if(air)requests.push('rzut mieszkania lub zdjęcia miejsc montażu jednostek')
 if(hp)requests.push(pumps.every(({s})=>s.items.filter(t=>t.pump).every(t=>/c\.w\.u\./i.test(t.pump.nazwa)))?
  'zdjęcia pomieszczenia technicznego i informację o zużyciu ciepłej wody':
  'zdjęcia kotłowni, informacje o ogrzewaniu i zapotrzebowaniu na ciepłą wodę oraz obliczenia obciążenia cieplnego budynku, jeśli są dostępne')
 if(vent)requests.push('rzuty kondygnacji oraz projekt wentylacji, jeśli został wykonany')
 const next=bullets([
  requests.length?'Jeżeli nie mieli Państwo jeszcze okazji przesłać materiałów, prosimy o <b>'+requests.join('</b>, a także o <b>')+'</b>. Pomoże nam to określić zakres prac i przygotować się do montażu. Materiały można przesłać w odpowiedzi na ten e-mail lub przez '+link('https://wa.me/48500191918','WhatsApp (+48 500 191 918)')+'.':'',
  install?'Na Państwa prośbę lub z naszej inicjatywy możemy umówić <b>bezpłatną wizję lokalną</b>. Na miejscu potwierdzimy zakres prac, ustalimy przebieg tras instalacyjnych oraz miejsca montażu urządzeń.':'',
  pair?'W odpowiedzi prosimy o podanie <b>numeru wybranej oferty</b> i nazwy wariantu. Umowę można podpisać zdalnie lub w salonie.':a.accepted_variant!=null?'Prosimy o potwierdzenie danych i zakresu wybranego wariantu w odpowiedzi na tę wiadomość. Umowę można podpisać zdalnie lub w salonie.':
   'Zamówienie przyjmujemy <b>e-mailem lub w salonie</b>'+(count>1?' po wskazaniu wariantu':'')+'. Umowę można podpisać zdalnie lub na miejscu.',
  a.accepted_variant==null?'Jeżeli cena, funkcje urządzeń lub inne warunki oferty nie spełniają Państwa oczekiwań, prosimy o kontakt. Chętnie zaproponujemy <b>alternatywne rozwiązanie</b>.':''
 ])
 return finish(
  masthead+(note?.trim()?block(val(note),'padding:15px 12px 3px;font-size:15px;line-height:22px','data-section="intro"'):'')+
  heading(pair?'1. Porównanie propozycji':count===1?'1. Proponowane rozwiązanie':'1. Proponowane warianty')+
  (comparisonText?block(comparisonText,'padding:10px 12px 0'):'')+
  block(coverage,'padding:9px 12px 12px')+
  block(table(variants),'','data-section="variants"')+service+
  heading(install?'2. Co obejmuje montaż?':'2. Zakres dostawy')+scopeSection+
  heading('3. Dlaczego 4Climat?')+about+showroom+
  heading('4. Termin i płatności')+pay+
  heading('5. Co dalej?')+next
 )
}
function mailFile(to,subject,content,pdf){
 if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(to))throw Error('recipient')
 const token=crypto.randomUUID(),outer='mail'+token,inner='parts'+token
 const b64=text=>btoa(unescape(encodeURIComponent(text)))
 const wrap=s=>s.match(/.{1,76}/g).join('\r\n')
 const docs=typeof pdf==='string'?[{name:'Oferta-4Climat.pdf',data:pdf}]:pdf
 const attachments=docs.map(({name,data})=>{
  const ext=name.split('.').pop().toLowerCase()
  const mime=({pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',txt:'text/plain',csv:'text/csv',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'})[ext]||'application/octet-stream'
  const safe=name.replace(/[^A-Za-z0-9._ -]/g,'_')
  const encoded=encodeURIComponent(name).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16))
  return ['--'+outer,'Content-Type: '+mime+'; name="'+safe+'"',"Content-Disposition: attachment;\r\n filename*=UTF-8''"+encoded,'Content-Transfer-Encoding: base64','',wrap(data)].join('\r\n')
 })
 const {html,images}=mailInline(content)
 const parts=images.map(({id,src})=>{
  return ['--'+inner,'Content-Type: '+src.slice(5,src.indexOf(';')),'Content-ID: <'+id+'@4climat.pl>','Content-Disposition: inline','Content-Transfer-Encoding: base64','',wrap(src.split(',')[1])].join('\r\n')
 })
 const sender=String(content.sender||'4Climat').replace(/[\r\n]+/g,' ').trim()||'4Climat'
 const from='=?UTF-8?B?'+b64(sender)+'?='
 return ['X-Unsent: 1','From: '+from+' <kontakt@4climat.pl>','Reply-To: kontakt@4climat.pl','To: '+to,'Subject: '+Array.from(subject).reduce((a,c,i)=>{if(i%15===0)a.push('');a[a.length-1]+=c;return a},[]).map(t=>'=?UTF-8?B?'+b64(t)+'?=').join('\r\n '),'MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+outer+'"','','--'+outer,'Content-Type: multipart/related; boundary="'+inner+'"','','--'+inner,'Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(b64(html)),...parts,'--'+inner+'--',...attachments,'--'+outer+'--',''].join('\r\n')
}
function composeQuote(dlg,a,esc,components=[],advisor=a.quote.author,differences=[],workEmail='',staffId='',catalogRows=[],mailFormat='desktop',materials=null,extras={}){
 const catalog=quoteCatalog(catalogRows)
 const q=a.quote,person=extras.person||mailAuthor(q,advisor,workEmail),sender=person.name
 const key='4c.mail.role.v2.'+(person.own&&staffId?staffId:person.email+'.'+sender)
 const photos=new Map(),overrides=new Map(),crops=new Map()
 if(!extras.person&&!q.preferences)try{person.role=localStorage.getItem(key)?.trim()||person.role}catch{}
 let second=null,generating=true
 const choices=(extras.offers||[]).filter(o=>o.record.client_id===a.client_id&&o.record.id!==a.id)
 const records=()=>second?[a,second]:[a]
 const tmpl=q.preferences?.mail
 const greeting=tmpl?.intro&&tmpl.intro!=='Dzień dobry,\n\nprzesyłam ofertę {inwestycja}.'&&typeof CrmSettings!=='undefined'?CrmSettings.expand(tmpl.intro,q,a.title):'Dzień dobry,'
 const introText=()=>second?'Dzień dobry,\n\nprzesyłam dwie propozycje do porównania.':greeting||'Dzień dobry,'
 const labels=()=>mailSelection(records()).map(({v,index,record,part},i)=>{
  const segment=segments.get(i)??mailSegment(v)
  const options=['','standardowy','wysoki','premium']
  if(segment&&!options.includes(segment))options.push(segment)
  const select=/\bsegment\b/i.test(v.name)?'':'<label>Segment w tej wiadomości<select data-segment="'+i+'">'+options.map(t=>'<option value="'+esc(t)+'" '+(t===segment?'selected':'')+'>'+esc(t||'Bez oznaczenia')+'</option>').join('')+'</select></label>'
  const checked=record.accepted_variant==null?picks.has(i):record.accepted_variant===index
  const head=!index&&second?'<div class="mc-part">Propozycja '+(part+1)+' · '+esc(record.title)+'</div>':''
  return head+'<div class="mc-choice"><label><input type="checkbox" name="pick" value="'+i+'" '+(checked?'checked ':'')+(record.accepted_variant==null?'':'disabled')+'><span><b>'+esc(v.name||'Wariant '+(index+1))+'</b><br>'+esc(mailModel(v))+'</span></label>'+select+'</div>'
 }).join('')
 dlg.classList.add('mail-dialog')
 dlg.onclose=()=>{dlg.onclose=null;dlg.classList.remove('mail-dialog');if(!dlg.open)dlg.replaceChildren()}
 dlg.innerHTML=`<style>
 .cx .mail-dialog .mc-combine{border:1px solid #c0ddd9;background:#f4faf9;border-radius:10px;padding:12px;margin:12px 0}
 .cx .mail-dialog .mc-combine label{margin:0;font-size:14px;color:#103450}
 .cx .mail-dialog .mc-combine select{width:100%;min-width:0;margin:6px 0;text-overflow:ellipsis}
 .cx .mail-dialog .mc-part{background:#e5f1f3;padding:8px;color:#103450;font-weight:650;font-size:13px;overflow-wrap:anywhere}
 .cx .mail-dialog .mc-combine .mc-length[hidden]{display:none}
 .cx .mail-dialog .mc-combine .mc-length:not([hidden]){display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #c0ddd9;font-size:13px;font-weight:600;line-height:1.4}
 .cx .mail-dialog .mc-length input[type=checkbox]{width:17px;height:17px;min-height:0;flex:none;margin:0;accent-color:#006e69}
 .cx .mail-dialog .mc-combine small{display:block;line-height:1.5;overflow-wrap:anywhere}
 .cx .mail-dialog .mc-combine [data-second-warning]:not([hidden]){margin:7px 0 0;color:#88420a;font-size:13px;overflow-wrap:anywhere}
 .mail-dialog .mc-choice{border-top:1px solid #d5e5ee;padding:9px 8px;overflow-wrap:anywhere}
 .cx .mail-dialog .mc-choice label{margin:0;display:flex;align-items:center;gap:8px;line-height:1.45}
 .cx .mail-dialog .mc-choice label+label{margin:5px 0 0 25px;flex-wrap:wrap;font-size:12px}
 .cx .mail-dialog .mc-choice select{width:auto;min-width:0;flex:1;min-height:32px;padding:4px 8px}
 .cx .mail-dialog .mc-choice input[type=checkbox]{width:17px;height:17px;margin:2px 0 0;flex:none;align-self:flex-start;accent-color:#006e69}
 .cx .mail-dialog .mc-choice:has(input:checked){background-color:#edf8f7;box-shadow:inset 3px 0 #006e69}
 .cx .mail-dialog [data-mail] [data-edit=intro]{outline:1px dashed #7ab7b2;outline-offset:-3px;padding-bottom:12px!important}
 .cx .mail-dialog [data-edit=intro]:empty:before{content:"Wpisz własny wstęp lub pozostaw puste pole";color:#506b7d}
 .cx .mail-dialog [data-mail].mc-small{width:390px;max-width:100%;margin-inline:0}
 .mc-small .mc-unit,.mc-small .mc-info,.mc-small .mc-sig{display:block!important;width:100%!important}
 .mc-small .mc-unit img{margin:0 auto 10px!important;width:141px!important}
 .mc-small .mc-foot{display:none!important}
 </style>${offerMailStyles}<form><div class="cx-row"><h2>Wiadomość z ofertą</h2><button type="button" data-cmd="cancel">Zamknij</button></div>
 <div class="mail-grid"><div class="mail-settings">
 <label>Adres klienta<input name="recipient" type="email" required value="${esc(q.client.email)}"></label>
 <label>Temat<input name="subject" required maxlength="399" value="${esc(tmpl&&typeof CrmSettings!=='undefined'?CrmSettings.expand(tmpl.subject,q,a.title).replace(/[\r\n]/g,' ').slice(0,399):q.title+' · 4Climat · '+a.title)}"></label>
 <div class="mc-combine"><label>Druga oferta tego klienta
 <select data-second disabled><option value="">Tylko bieżąca oferta</option>${choices.map(({record,label})=>'<option value="'+esc(record.id)+'">'+esc(label)+'</option>').join('')}</select></label>
 <small data-pair-info>${choices.length?'Wybierz drugą ofertę, aby porównać obie propozycje i dołączyć dwa osobne pliki PDF.':'Aby dołączyć drugi PDF, zapisz osobną ofertę na tej samej karcie klienta. Dwa warianty jednej wyceny trafiają do jednego PDF.'}</small>
 <label hidden class="mc-length"><input type="checkbox" data-full-mail>Pełna wiadomość z zakresem i warunkami</label>
 <p hidden data-second-warning role="status"></p></div>
 <fieldset><legend>Warianty w wiadomości</legend>
 <p>Zaznacz warianty, które chcesz polecić. W wiadomości pozostaną wszystkie warianty w kolejności z PDF. Wybór zaakceptowany przez klienta jest oznaczony automatycznie.</p>
 <p data-media aria-live="polite" hidden></p>
 <details data-complete hidden><summary>Uzupełnij zdjęcia lub linki do produktów i kart</summary><p>Zmiany dotyczą tylko tej wiadomości. Katalog i PDF pozostaną bez zmian.</p><div data-needs></div></details>
 <div data-variants></div>
 <p>Ceny pozostają w załącznikach PDF.</p></fieldset>
 <details class="mail-person"><summary>Wizytówka · ${esc(sender)}</summary><label>Stanowisko<input name="job" maxlength="95" required value="${esc(person.role)}"></label>
 <small>Zmiany dotyczą tego szkicu. Domyślne stanowisko edytujesz w Ustawieniach.</small>
 <label>Adres autora oferty<input name="authorEmail" type="email" required maxlength="120" value="${esc(person.email)}" ${person.fallback?'':'readonly'}></label>
 <p>${esc(person.phone)}</p></details>
 ${materials?'<fieldset><legend>Karty i broszury</legend><div data-mail-materials></div></fieldset>':''}
 <fieldset><legend>Załączniki</legend><p role="status" data-pdf></p><div data-files aria-live="polite"></div><div role="status" data-terms hidden></div><label>Dodaj kartę produktu lub inny plik<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx,.pptx,.txt,.csv,.webp,.odt,.ods" data-group="Plik"></label></fieldset>
 </div><div class="mail-preview"><h3>Podgląd wiadomości</h3><p data-preview-help></p>
 <div class="cx-buttons"><button type="button" data-format="bold"><b>Pogrub</b></button><button type="button" data-format="italic"><i>Kursywa</i></button><button type="button" data-format="undo">Cofnij</button><button type="button" data-restore>Przywróć wstęp</button><button type="button" aria-pressed="false" data-phone>Widok telefonu</button></div>
 <div data-mail></div></div></div>
 <div class="mail-bottom">${extras.direct?'<label class="crm-quote-sender">Od <select name="mailboxSender" aria-label="Skrzynka nadawcza"><option value="">Łączenie…</option></select><span>Po wysłaniu CRM zapisze wiadomość w aktywności klienta.</span></label>':'<p>Sprawdź dane odbiorcy i załączniki.</p>'}
 <p role="alert"></p><div class="cx-buttons"><button type="submit" data-eml>Pobierz szkic (.eml)</button><button type="submit" class="${extras.direct?'':'cx-main'}" data-desktop>Outlook (.4climat)</button>${extras.openMail?'<button type="submit" data-incrm>Edytuj w Poczcie</button>':''}${extras.direct?'<button type="submit" class="cx-main" data-direct>Wyślij z CRM</button>':''}</div></div></form>`
 const form=dlg.querySelector('form'),fields=form.elements
 let senders=[],mailId=crypto.randomUUID(),inFlight=false
 if(extras.direct){
  const senderField=fields.namedItem('mailboxSender')
  form.addEventListener('input',()=>{if(!inFlight)mailId=crypto.randomUUID()})
  dlg.oncancel=e=>{if(inFlight)e.preventDefault()}
  extras.accounts().then(r=>{
   if(!form.isConnected)return
   senders=r.accounts.filter(a=>a.state==='ready')
   senderField.innerHTML=senders.map(a=>'<option value="'+esc(a.box)+'">'+esc(a.user)+'</option>').join('')||'<option value="">Brak aktywnej skrzynki</option>'
  }).catch(()=>{senderField.innerHTML='<option value="">Sprawdź połączenie z pocztą</option>'})
 }
 if(!extras.direct&&mailFormat==='eml'){form.querySelector('[data-eml]').classList.add('cx-main');form.querySelector('[data-desktop]').classList.remove('cx-main')}
 const job=fields.namedItem('job')
 const picks=new Set(),segments=new Map()
 let content
 const expiry=offerExpiry(q)
 const warnings=[]
 const authorEmail=fields.namedItem('authorEmail')
 if(person.fallback){
  form.querySelector('.mail-person').open=true
  warnings.push('W ofercie brakuje firmowego adresu autora. Sprawdź wizytówkę. Możesz wpisać jego e-mail lub pozostawić adres salonu.')
 }
 if(expiry?.left<0)warnings.push('Ważność tej oferty minęła '+expiry.date+'.')
 if(differences.length)warnings.push('Dane w PDF różnią się od aktualnej karty. Sprawdź dokument przed wysłaniem. '+differences.map(t=>t.label+' · '+t.old+' → '+t.value).join(' / '))
 if(differences.some(t=>t.label==='E-mail')){
  fields.recipient.value=''
  warnings.push('Wpisz potwierdzony adres odbiorcy.')
 }
 if(warnings.length)form.querySelector('.mail-grid').insertAdjacentHTML('beforebegin','<div class="of-warning">'+esc(warnings.join(' '))+'</div>')
 const editor=form.querySelector('[data-mail]'),full=form.querySelector('[data-full-mail]')
 const generate=()=>offerMail(a,introText(),esc,{...person,email:authorEmail.value.trim(),role:job.value.trim()},{photos,overrides,crops,catalog,picks,segments,second,full:full.checked,owsDate:CrmDocuments.terms.stamp,sign:extras.sign?.(job.value.trim())})
 const chooser=form.querySelector('[data-second]'),variants=form.querySelector('[data-variants]')
 const firstSubject=fields.subject.value,info=form.querySelector('[data-pair-info]'),singleHint=info.textContent
 const subjectText=()=>second?(mailComparison(records()).title+' · 4Climat · '+a.title+' / '+second.title).slice(0,399):firstSubject
 let editedIntro=false
 editor.oninput=()=>{editedIntro=true}
 const media=form.querySelector('[data-media]')
 function describeMedia(view){
  const messages=[...view.warnings]
  if(view.pending.size)messages.push('Pobieram zdjęcia z katalogu…')
  if(view.missing.pictures)messages.push('Pozycje bez zdjęcia w mailu – '+view.missing.pictures+'.')
  if(view.missing.links)messages.push('Pozycje bez odnośnika – '+view.missing.links+'.')
  media.hidden=!messages.length
  media.textContent=messages.join(' ')
 }
 function reset(){
  const previous=editedIntro?editor.querySelector('[data-edit=intro]')?.innerHTML:null
  const view=generate()
  variants.innerHTML=labels()
  editor.innerHTML=view.html
  describeMedia(view)
  const intro=editor.querySelector('[data-section=intro]')
  if(previous!=null)intro.innerHTML=previous
  intro.dataset.edit='intro';intro.contentEditable='true';intro.setAttribute('role','textbox');intro.setAttribute('aria-label','Wstęp od doradcy')
  editor.scrollTop=0
  editor.parentElement.scrollTop=0
  return view.pending
 }
 function update(section){
  const tmp=document.createElement('div')
  const view=generate()
  tmp.innerHTML=view.html
  describeMedia(view)
  const selector='[data-section="'+section+'"]'
  editor.querySelector(selector).innerHTML=tmp.querySelector(selector).innerHTML
 }
 authorEmail.oninput=()=>{
  authorEmail.setCustomValidity(mailWorkAddress(authorEmail.value.trim())?'':'Wpisz firmowy adres w domenie 4climat.pl.')
  update('signature')
 }
 authorEmail.oninvalid=()=>form.querySelector('.mail-person').open=true
 variants.onchange=({target:input})=>{
  if(input.name==='pick'){
   if(input.checked)picks.add(+input.value)
   else picks.delete(+input.value)
  }else if(input.hasAttribute('data-segment'))segments.set(+input.dataset.segment,input.value)
  else return
  update('variants')
 }
 form.querySelector('[data-phone]').onclick=e=>{
  const active=editor.classList.toggle('mc-small')
  e.currentTarget.setAttribute('aria-pressed',String(active))
  e.currentTarget.textContent=active?'Widok komputera':'Widok telefonu'
 }
 job.oninput=()=>{job.setCustomValidity(job.value.trim()?'':'Podaj stanowisko.');update('signature')}
 job.oninvalid=()=>form.querySelector('.mail-person').open=true
 editor.ondrop=e=>e.preventDefault()
 editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
 editor.onclick=e=>{if(e.target.closest('a'))e.preventDefault()}
 form.querySelector('[data-restore]').onclick=async()=>{if(await CrmDialog.ask('Przywrócić domyślny wstęp?')){editedIntro=false;update('intro')}}
 form.querySelectorAll('[data-format]').forEach(btn=>btn.onmousedown=e=>{
  e.preventDefault()
  const node=window.getSelection()?.anchorNode
  if(editor.contains(node)&&(node?.parentElement?.closest('[data-edit]')||node?.closest?.('[data-edit]')))document.execCommand(btn.dataset.format)
 })
 function edited(){
  const clone=editor.cloneNode(true),images=[],seen=new Set()
  clone.querySelectorAll('[data-edit]').forEach(el=>{
   if(!el.textContent.trim()){el.closest('tr').remove();return}
   for(const name of ['contenteditable','aria-label','role','data-edit'])el.removeAttribute(name)
  })
  clone.querySelectorAll('[data-section]').forEach(el=>el.removeAttribute('data-section'))
  clone.querySelectorAll('img').forEach(img=>{
   const src=img.getAttribute('src')
   if(!/^data:image\/(jpeg|webp|png);base64,/i.test(src))img.remove()
   else if(!seen.has(src)){seen.add(src);images.push({src,id:'picture'+images.length})}
  })
  return {html:clone.innerHTML,images,sender}
 }
 let refreshDocs
 const files=[]
 const error=form.querySelector('[role=alert]'),list=form.querySelector('[data-files]')
 const limit=15*1024*1024
 const inlineBytes=images=>images.reduce((n,img)=>n+Math.ceil(img.src.split(',')[1].length*0.75),0)
 const pdfStatus=form.querySelector('[data-pdf]')
 const pdfNotes=new Map()
 const terms=CrmDocuments.terms,termsStatus=form.querySelector('[data-terms]')
 let loadingTerms
 const hasTerms=()=>files.some(x=>x.ows)
 function attachTerms(){
  if(hasTerms())return Promise.resolve(true)
  if(loadingTerms)return loadingTerms
  termsStatus.hidden=false
  termsStatus.textContent='Dołączam Ogólne Warunki Sprzedaży…'
  loadingTerms=terms.load(a.client_id).then(file=>{
   if(!alive())return false
   files.push({group:'OWS · '+terms.stamp+' · dołączane automatycznie',file,ows:true})
   termsStatus.hidden=true
   termsStatus.textContent=''
   return true
  }).catch(()=>{
   if(alive()){
    termsStatus.innerHTML='Brakuje wymaganych OWS. Sprawdź połączenie. <button type="button" data-retry-ows>Pobierz ponownie</button>'
    termsStatus.querySelector('button').onclick=async()=>{
     if(form.inert||generating)return
     if(await attachTerms()){error.textContent='';renderFiles()}
    }
   }
   return false
  }).finally(()=>{loadingTerms=null})
  return loadingTerms
 }
 const missingOffers=()=>records().filter(r=>!files.some(x=>x.offer===r))
 function renderFiles(){
  const total=files.reduce((n,x)=>n+x.file.size,0)+inlineBytes(generate().images)
  refreshDocs?.()
  const missing=missingOffers()
  if(!generating){
   const notes=records().map(r=>pdfNotes.get(r)).filter(Boolean)
   pdfStatus.textContent=missing.length?'Brakuje PDF dla '+missing.map(r=>r.title).join(', ')+'. '+notes.join(' ')+' Dodaj właściwy PDF i przypisz go do oferty.':
    (second?'Dołączono obie oferty. Sprawdź oba pliki PDF.':'Oferta dołączona. Przed wysłaniem sprawdź podgląd.')+' '+notes.join(' ')
  }
  list.innerHTML=files.map(({group,file,offer,manual,doc,ows},i)=>{
   const label=offer?(manual?'Oferta PDF · ręcznie':'Oferta PDF')+(second?' · '+offer.title:''):group
   const assign=group==='PDF'&&!offer&&!generating?missing.map(r=>'<button type="button" data-primary="'+i+'" data-for-offer="'+records().indexOf(r)+'">'+(second?'Przypisz do '+esc(r.title):'Ustaw jako ofertę')+'</button>').join(''):''
   return '<div class="mail-file"><div style="flex:1;overflow-wrap:anywhere"><b>'+esc(label)+'</b><br>'+esc(file.name)+' · '+Math.ceil(file.size/1024)+' KB</div>'+assign+
    (ows||doc||offer||group==='PDF'?'<button type="button" data-openpdf="'+i+'">Podgląd PDF</button>':'')+(ows?'':'<button type="button" data-remove="'+i+'">Usuń</button>')+'</div>'
  }).join('')+'<p>Załączniki i zdjęcia w treści · '+(total/1048576).toFixed(2)+' / 15 MB</p>'
  list.querySelectorAll('[data-primary]').forEach(btn=>btn.onclick=async()=>{
   const selected=files[+btn.dataset.primary],record=records()[+btn.dataset.forOffer]
   if(!record||!missingOffers().includes(record)||selected.offer)return
   if(!await CrmDialog.ask('Użyć „'+selected.file.name+'” jako oferty '+record.title+'? Sprawdź numer, wersję i klienta w podglądzie.'))return
   selected.offer=record;selected.manual=true
   pdfNotes.delete(record)
   error.textContent=''
   renderFiles()
  })
  list.querySelectorAll('[data-openpdf]').forEach(btn=>btn.onclick=()=>{
   const url=URL.createObjectURL(files[+btn.dataset.openpdf].file)
   window.open(url,'_blank','noopener,noreferrer')
   setTimeout(()=>URL.revokeObjectURL(url),120000)
  })
  list.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{const removed=files.splice(+btn.dataset.remove,1)[0];if(removed.offer)pdfNotes.delete(removed.offer);error.textContent='';renderFiles()})
 }
 form.querySelectorAll('[data-group]').forEach(input=>input.onchange=()=>{
  const added=Array.from(input.files)
  input.value=''
  error.textContent=''
  if(!added.length)return
  const next=files.slice()
  for(const file of added){
   if(!file.size||!file.name.match(/\.(pdf|jpg|jpeg|png|docx|xlsx|pptx|txt|csv|webp|odt|ods)$/i)||/[\x00-\x1f\u202e]/.test(file.name)){error.textContent='Niedozwolony format lub pusty plik. '+file.name;return}
   if(terms.matches(file.name)){error.textContent='OWS są dołączane automatycznie. Nie dodawaj drugiego egzemplarza.';return}
   if(next.some(x=>x.file.name.toLowerCase()===file.name.toLowerCase())){error.textContent='Plik o tej nazwie jest już na liście. '+file.name;return}
   next.push({group:file.name.split('.').pop().toUpperCase(),file})
  }
  if(next.reduce((n,x)=>n+x.file.size,0)+inlineBytes(generate().images)>limit){error.textContent='Łączny rozmiar wraz ze zdjęciami przekracza 15 MB. Nie dodano wybranych plików.';return}
  files.splice(0,files.length,...next)
  renderFiles()
 })
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form.querySelector('[data-mail-materials][aria-busy=true]')){error.textContent='Poczekaj na pobranie dokumentu.';return}
  if(generating||form.inert||form.querySelector('[data-needs] input:disabled'))return
  if(missingOffers().length){error.textContent=second?'Dołącz osobny plik PDF do każdej oferty.':'Dodaj PDF i wybierz „Ustaw jako ofertę”.';return}
  const desktop=e.submitter===form.querySelector('[data-desktop]')
  const to=fields.recipient.value.trim(),subject=fields.subject.value.trim()
  if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(to)||!subject){error.textContent='Sprawdź adres odbiorcy i temat.';return}
  form.inert=true
  error.textContent=''
  try{
   if(!hasTerms()){
    if(!await attachTerms()){error.textContent='Nie można przygotować oferty bez pliku OWS.';return}
    if(!alive())return
    renderFiles()
   }
   content=edited()
   const snapshot=files.slice(),attachments=[]
   const required=snapshot.find(x=>x.ows)
   if(!required||snapshot.filter(x=>x.ows||terms.matches(x.file.name)).length!==1){error.textContent='Sprawdź, czy oferta zawiera jeden plik OWS.';return}
   for(const x of snapshot)if(x!==required&&await terms.duplicate(required.file,x.file)){
    error.textContent='Plik „'+x.file.name+'” jest kopią OWS. Usuń go i spróbuj ponownie.';return
   }
   const size=snapshot.reduce((n,x)=>n+x.file.size,0)+inlineBytes(content.images)
   if(size>limit){error.textContent='Załączniki i zdjęcia przekraczają łącznie 15 MB. Usuń dodatkowe pliki lub zmniejsz załączony PDF.';return}
   const direct=extras.direct&&e.submitter?.hasAttribute('data-direct'),incrm=extras.openMail&&e.submitter?.hasAttribute('data-incrm')
   for(const {file} of snapshot){
    if(/\.pdf$/i.test(file.name)&&await file.slice(0,5).text()!=='%PDF-'){error.textContent='Nieprawidłowy PDF · '+file.name;return}
    if(direct||incrm)continue
    const data=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=reject
     reader.readAsDataURL(file)
    })
    attachments.push({name:file.name,data})
   }
   if(!dlg.open||!form.isConnected)return
   if(files.length!==snapshot.length||files.some((x,i)=>x!==snapshot[i])){error.textContent='Lista plików zmieniła się. Pobierz szkic ponownie.';return}
   if(!extras.person&&!q.preferences)try{localStorage.setItem(key,job.value.trim())}catch{}
   const anchor=document.createElement('a')
   if(incrm||direct){
    const from=senders.find(t=>t.box===fields.namedItem('mailboxSender')?.value)
    const packet={to,subject,clientId:a.client_id,html:content.html,text:editor.innerText,files:snapshot.map(x=>({name:x.file.name,file:x.file,offer:x.offer?.id,ows:x.ows}))}
    if(incrm){dlg.close();extras.openMail(packet,from?.box);return}
    if(!from){error.textContent='Wybierz aktywną skrzynkę nadawczą.';return}
    const note=['Wysłać ofertę?', 'Od: '+from.user,'Do: '+to,'Klient: '+extras.clientName,
     to.toLowerCase()!==extras.clientEmail?.trim().toLowerCase()?'Uwaga! Adres jest inny niż w karcie klienta.':'',
     'Temat: '+subject,'Pliki: '+packet.files.map(f=>f.name).join(', '),
     from.box==='personal'?'Korespondencja będzie prywatna.':'Wiadomość będzie dostępna dla zespołu.',
     'CRM zapisze wysyłkę i zaktualizuje status oferty.'].filter(Boolean).join('\n')
    if(!await CrmDialog.ask(note))return
    inFlight=true;error.textContent='Wysyłam ofertę…'
    try{
     const status=await extras.direct(packet,from,mailId)
     if(!form.isConnected)return
     dlg.close();CrmDialog.notice(status);extras.refresh()
    }catch(e){error.textContent=CrmMailbox.explain(e?.message&&['client','offer','auth','address','rejected','input','file','sent','login'].includes(e.message)?e:Error('uncertain'))}
    finally{inFlight=false}
    return
   }
   const name=records().map(r=>r.title.replace(/[^a-z0-9]/gi,'-')).join('_')
   if(desktop){
    const packet=mailDesktop(content,attachments)
    const {html,files:desktopFiles}=packet
    if(html.length>=800000||desktopFiles.length>=130||desktopFiles.some(t=>t.name.length>=190||/[<>:"/\\|?*]/.test(t.name)||/^(con|prn|aux|nul|com\d|lpt\d)\s*\./i.test(t.name))){
     error.textContent='Dodatek Outlook nie obsłuży tych plików lub rozmiaru treści. Pobierz szkic .eml.';return
    }
    anchor.href=URL.createObjectURL(new Blob([JSON.stringify({to,subject,...packet})],{type:'application/octet-stream'}))
    anchor.download=name+'.4climat'
   }else{
    anchor.href=URL.createObjectURL(new Blob([mailFile(to,subject,{...content,html:mailDocument(content.html)},attachments)],{type:'message/rfc822'}))
    anchor.download=name+'.eml'
   }
   anchor.click()
   setTimeout(()=>URL.revokeObjectURL(anchor.href),120000)
   error.textContent=(desktop?'Otwórz pobrany plik .4climat w Windows.':'Otwórz pobrany szkic .eml.')+' Sprawdź konto, odbiorcę i załączniki. Po wysłaniu oznacz '+(second?'obie oferty jako wysłane':'ofertę jako wysłaną')+' w CRM.'
  }catch{error.textContent='Sprawdź adres odbiorcy i dostępność załączników.'}
  finally{form.inert=false}
 }
 const alive=()=>dlg.open&&form.isConnected
 dlg.showModal()
 function bindMaterials(){
  if(!materials)return
  const holder=form.querySelector('[data-mail-materials]')
  const target=document.createElement('div')
  target.setAttribute('data-mail-materials','')
  holder.replaceWith(target)
  const has=d=>files.some(x=>x.doc===d.id)
  const allowed=d=>{
   if(generating||!alive()||form.inert||has(d))return false
   if(d.bytes+files.reduce((sum,t)=>sum+t.file.size,0)+inlineBytes(generate().images)>limit){
    error.textContent='Ten dokument przekroczyłby limit 15 MB. Możesz go obejrzeć w katalogu lub wybrać mniejszy załącznik.'
    return false
   }
   error.textContent=''
   return true
  }
  refreshDocs=CrmMaterials.panel(target,materials,esc,{
   offer:second?{variants:records().flatMap(r=>r.quote.variants)}:q,busy:()=>generating,has,allowed,
   attach(d,file){
    if(terms.matches(file.name)){error.textContent='OWS są już dołączane automatycznie.';return}
    if(files.some(x=>x.file.name.toLowerCase()===file.name.toLowerCase())){error.textContent='Plik o tej nazwie jest już na liście.';return}
    files.push({group:CrmMaterials.names[d.kind],doc:d.id,file})
    renderFiles()
   }
  })
 }
 const buttons=form.querySelectorAll('[type=submit]')
 function lock(value){
  generating=value
  buttons.forEach(b=>b.disabled=value)
  full.disabled=value
  chooser.disabled=value||!choices.length
  form.querySelector('[data-complete]').inert=value
 }
 function completeMedia(){
  const view=generate()
  const panel=form.querySelector('[data-complete]'),body=panel.querySelector('[data-needs]')
  body.replaceChildren()
  panel.hidden=!view.needs.size
  if(panel.hidden)return
  for(const [key,need] of view.needs){
   const group=document.createElement('div')
   group.innerHTML='<b>'+esc(need.title)+'</b>'+
    (need.photo?'<label>Zdjęcie do wiadomości<input type="file" accept="image/jpeg,image/png,image/webp"></label><button type="button" hidden>Usuń zdjęcie</button>':'')+
    (need.link?'<label>Strona produktu<input data-url="link" type="url" placeholder="https://…" maxlength="1800"></label>':'')+
    (need.doc?'<label>Karta katalogowa lub dokumentacja<input data-url="doc" type="url" placeholder="https://…" maxlength="1800"></label>':'')
   body.append(group)
   const patch=overrides.get(key)||{}
   overrides.set(key,patch)
   const input=group.querySelector('[type=file]'),clear=group.querySelector('button')
   for(const url of group.querySelectorAll('[data-url]')){
    url.value=patch[url.dataset.url]||''
    url.oninput=()=>{
     const k=url.dataset.url
     patch[k]=Quote.productUrl(url.value.trim())
     url.setCustomValidity(!url.value||patch[k]?'':'Podaj pełny adres HTTPS bez danych logowania.')
     update('variants')
    }
    url.oninvalid=()=>panel.open=true
   }
   if(!input)continue
   clear.hidden=!patch.src
   clear.onclick=()=>{
    delete patch.src
    input.value=''
    clear.hidden=true
    update('variants');renderFiles()
   }
   input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    error.textContent=''
    input.disabled=clear.disabled=chooser.disabled=full.disabled=true
    buttons.forEach(b=>b.disabled=true)
    const src=URL.createObjectURL(file)
    try{
     if(file.size>10000000||!/^image\/(jpeg|png|webp)$/i.test(file.type))throw Error()
     const img=new Image()
     img.src=src
     await img.decode()
     if(!alive())return
     const canvas=document.createElement('canvas'),scale=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight))
     canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
     canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
     const ctx=canvas.getContext('2d')
     ctx.fillStyle='#fff'
     ctx.fillRect(0,0,canvas.width,canvas.height)
     ctx.drawImage(img,0,0,canvas.width,canvas.height)
     patch.src=canvas.toDataURL('image/jpeg',0.86)
     clear.hidden=false
     update('variants');renderFiles()
    }catch{input.value='';error.textContent='Nie dodano zdjęcia. Wybierz plik JPG, PNG lub WebP do 10 MB.'}
    finally{
     URL.revokeObjectURL(src)
     input.disabled=clear.disabled=false
     if(alive()&&!generating&&!panel.querySelector('input:disabled'))lock(false)
    }
   }
  }
 }
 const sources=new Map()
 async function attachOffer(record){
  let missing=0
  try{
   const file=await automaticOfferPdf(record,esc,components,alive,n=>missing=n,sources,catalog)
   if(!alive())return
   if(file.size+files.reduce((n,x)=>n+x.file.size,0)+inlineBytes(generate().images)>limit)throw Error('pdf-limit')
   if(files.some(x=>x.file.name.toLowerCase()===file.name.toLowerCase()))throw Error('pdf-duplicate')
   const pos=files.findIndex(x=>!x.offer)
   files.splice(pos<0?files.length:pos,0,{group:'PDF',file,offer:record})
   if(missing)pdfNotes.set(record,record.title+' · pominięte grafiki – '+missing+'.')
  }catch(e){
   if(!alive())return
   pdfNotes.set(record,e.message==='pdf-limit'?'Przekroczono limit 15 MB.':e.message==='pdf-duplicate'?'Plik o tej nazwie jest już na liście.':'Nie udało się wygenerować PDF. Użyj „Drukuj / Zapisz PDF” w podglądzie oferty.')
  }
 }
 async function prepare(record,formatOnly=false){
  lock(true)
  full.parentElement.hidden=!second&&!mailComparison(records()).ac
  if(full.parentElement.hidden)full.checked=false
  const brief=!full.parentElement.hidden&&!full.checked
  form.querySelector('[data-preview-help]').textContent=brief?
   'Krótka wersja zawiera porównanie i rekomendacje. Ceny i szczegóły pozostają w PDF. Kliknij wstęp, żeby go zmienić.':
   'Kliknij wstęp pod tytułem, żeby go zmienić. Pusty wstęp pomijamy w szkicu. Dane urządzeń pochodzą z katalogu.'
  pdfStatus.textContent=record?'Przygotowuję PDF · '+record.title+'…':'Aktualizuję załączniki…'
  const pending=reset()
  if(!formatOnly)bindMaterials()
  renderFiles()
  const photoTask=Promise.all(Array.from(pending,async url=>{
   try{
    if(!sources.has(url))sources.set(url,offerImageData(url))
    const data=await sources.get(url)
    const image=new Image()
    image.src=data
    await image.decode()
    photos.set(url,data)
   }catch{photos.set(url,'')}
  }))
  await Promise.all([photoTask,record&&attachOffer(record),attachTerms()])
  if(!alive())return
  if(pending.size)generate()
  const imagesToTrim=[...crops].filter(([,v])=>!v).map(([src])=>src)
  await Promise.all(imagesToTrim.map(async src=>crops.set(src,await AirMail.thumbnail(src))))
  if(!alive())return
  if(pending.size||imagesToTrim.length)update('variants')
  lock(false)
  renderFiles()
  completeMedia()
 }
 full.onchange=()=>prepare(null,true)
 chooser.onchange=async()=>{
  const choice=choices.find(o=>String(o.record.id)===chooser.value)
  const next=choice?.record||null
  const previous=second
  if(generating||form.inert||form.querySelector('[data-mail-materials][aria-busy=true],[data-needs] input:disabled')){
   chooser.value=previous?.id||''
   error.textContent='Poczekaj na zakończenie przygotowywania plików.'
   return
  }
  if(previous===next)return
  error.textContent=''
  lock(true)
  try{
   if(next){
    const rows=await extras.loadOther?.(next)
    if(!alive())return
    if(rows)for(const {key,p} of rows)catalog.set(key,p)
   }
  }catch{
   chooser.value=previous?.id||''
   error.textContent='Nie udało się pobrać danych drugiej oferty. Spróbuj ponownie.'
   lock(false)
   return
  }
  const autoSubject=fields.subject.value===subjectText()
  if(previous){
   const old=files.findIndex(f=>f.offer===previous)
   if(old!==-1)files.splice(old,1)
   pdfNotes.delete(previous)
  }
  for(const set of [picks,segments])for(const i of set.keys())if(i>=q.variants.length)set.delete(i)
  second=next
  if(autoSubject)fields.subject.value=subjectText()
  info.textContent=second?choice.label:singleHint
  const note=form.querySelector('[data-second-warning]'),messages=[]
  if(second){
   if(choice.expires?.left<0)messages.push('Ważność drugiej oferty minęła '+choice.expires.date+'.')
   if(choice.status==='closed')messages.push('Druga oferta dotyczy zamkniętej sprawy.')
   if(choice.differences.length)messages.push('Sprawdź dane w drugim PDF. Różnice względem karty klienta – '+choice.differences.map(d=>d.label+' · '+d.old+' → '+d.value).join(' / ')+'.')
   if(choice.differences.some(d=>d.label==='E-mail')||mailName(q.client.email).toLowerCase()!==mailName(second.quote.client.email).toLowerCase()){
    fields.recipient.value=''
    messages.push('Adresy e-mail różnią się. Wpisz potwierdzony adres odbiorcy.')
   }
  }
  note.textContent=messages.join(' ')
  note.hidden=!messages.length
  await prepare(second)
 }
 prepare(a)
}

async function crmPrintArt(){
 await crmScript(crmFiles.extra.print)
 if(!quoteAssets['raty.jpg'])throw Error('print-art')
}
async function quoteEditor(root,db,c,x,record,back,esc,seed,resumed,directory){
 const ventMedia=db.ventPhotos&&(CrmVent.has(record?.quote)||CrmVent.has(resumed?.payload)||seed?.ventProduct)
 if(db.ensurePhotos||ventMedia||!quoteAssets['raty.jpg']){
  root.innerHTML='<div class="cx" role="status">Przygotowuję ofertę…</div>'
  try{await Promise.all([db.ensurePhotos?.(record?.quote||resumed?.payload,seed),ventMedia&&db.ventPhotos([...CrmVent.photos(record?.quote),...CrmVent.photos(resumed?.payload),seed?.ventProduct?.photo]),quoteAssets['raty.jpg']||crmPrintArt()])}catch{
   root.innerHTML='<div class="cx">Nie udało się pobrać materiałów do oferty. <button>Ponów próbę</button> <button>Wróć</button></div>'
   root.querySelector('button').onclick=()=>quoteEditor(root,db,c,x,record,back,esc,seed,resumed,directory)
   root.querySelector('button:last-child').onclick=back
   return
  }
  if(!root.isConnected)return
 }
 root.backLabel=directory?'← Lista ofert':'← Karta klienta'
 if(resumed)return openQuote(root,db,c,x,null,back,esc,seed,resumed)
 if(!db.drafts||record)return openQuote(root,db,c,x,record,back,esc,seed)
 root.innerHTML='<div class="cx">Sprawdzam szkice…</div>'
 try{
  const rows=await db.drafts.list(x.id)
  if(!root.isConnected)return
  if(root.savedView?.series&&!rows.some(d=>d.series===root.savedView.series)){
   root.innerHTML='<div class="cx"><article><h2>Szkic nie jest już dostępny</h2><p>Sprawdź zapisane wersje oferty.</p><button type="button">Wróć do ofert</button></article></div>'
   root.querySelector('button').onclick=back
   return
  }
  if(rows.length){
   if(rows.some(r=>CrmVent.has(r.payload)))await db.ventPhotos?.(rows.flatMap(r=>CrmVent.photos(r.payload)))
   if(!root.isConnected)return
   const saved=rows.find(d=>d.series&&d.series===root.savedView?.series)
   if(saved)return openQuote(root,db,c,x,null,back,esc,null,saved)
   root.innerHTML='<div class="cx"><article><h2>Twoje szkice · '+esc(x.title)+'</h2>'+rows.map((r,i)=>'<p><button data-load="'+i+'">Wznów · '+esc(r.payload.title)+' · '+esc(new Date(r.updated_at).toLocaleString("pl-PL"))+' · warianty '+r.payload.variants.length+'</button></p>').join('')+'<button class="cx-main" data-start>Nowa oferta</button> <button data-close>Wróć</button></article></div>'
   root.querySelector('[data-close]').onclick=back
   root.querySelector('[data-start]').onclick=()=>openQuote(root,db,c,x,null,back,esc,seed)
   root.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>openQuote(root,db,c,x,null,back,esc,seed,rows[b.dataset.load]))
   return
  }
 }catch{
  root.innerHTML='<div class="cx">Nie udało się pobrać szkiców. <button>Ponów próbę</button> <button>Wróć</button></div>'
  root.firstElementChild.children[0].onclick=()=>quoteEditor(root,db,c,x,null,back,esc,seed,null,directory)
  root.firstElementChild.children[1].onclick=back
  return
 }
 openQuote(root,db,c,x,null,back,esc,seed)
}
async function openQuote(root,db,c,x,record,back,esc,seed,resume){


 if(db.catalogStates&&db.catalogDay!==Catalog.date())Catalog.refresh(db)
 const Q=Quote,M=Q.money
 const localDay=()=>{const t=new Date();return new Date(+t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)}
 const newQuote=()=>({demo:!!db.demo,series:crypto.randomUUID(),version:1,title:x.title,subtitle:x.scope.join(' · '),scope:'',author:db.advisor||c.handlerName||c.handler_email||'',date:localDay(),validity:db.settings?.quotes.validity??14,vat:x.scope.includes('Rekuperacja')?8:(db.settings?.quotes.vat??8),details:db.settings?.quotes.details==='items',...(db.settings?CrmSettings.snapshot(db):{}),
  client:offerSnapshot(c,x),variants:[Q.variant(1,x.scope)],discounts:{}})
 let q=record?structuredClone(record.quote):newQuote(),index=0,preview=!!record,locked=!!record,busy=false
 if(resume)q=structuredClone(resume.payload)
 const currentCatalog=quoteCatalog(db.catalogRows)
 if(record||resume)q=withQuoteDescriptions(q,currentCatalog)
 if(!locked&&q.variants.some(v=>v.systems.some(s=>s.type==='Pompa ciepła')))q.hpTerms=2
 if(!record&&!resume){q.variants.forEach(v=>v.caption??='')}
 let token=resume?.token,baseline=JSON.stringify(q),timer,pending,failed=false
 const savedView=root.savedView
 if(savedView&&(locked||resume)){
  index=Math.max(0,Math.min(q.variants.length-1,savedView.index||0))
  preview=locked||!!savedView.preview
 }
 root.savedView=null
 root.quotePosition=()=>({title:locked?record.title:'Szkic oferty',record:locked?record.id:null,series:token?q.series:null,index,preview})
 root.trailTitle?.()
 const status=msg=>{const el=root.querySelector('.q-tools [role=status]');if(el)el.textContent=msg}
 function schedule(){
  if(!db.drafts||locked||busy)return
  clearTimeout(timer)
  if(!pending&&JSON.stringify(q)===baseline){status(token?'Szkic w Supabase':'Nowy szkic');return}
  status('Zapisywanie szkicu…')
  timer=setTimeout(flush,650)
 }
 async function flush(){
  clearTimeout(timer)
  if(!db.drafts||locked)return true
  if(pending){await pending;if(failed)return false;return flush()}
  const content=JSON.stringify(q)
  if(content===baseline){status(token?'Szkic w Supabase':'Nowy szkic');return true}
  const next=crypto.randomUUID()
  pending=db.drafts.write(x.id,JSON.parse(content),token,next).then(()=>{
   failed=false;token=next;baseline=content
   status('Szkic w Supabase · '+new Date().toLocaleTimeString('pl-PL'))
  }).catch(()=>{failed=true;status('Nie zapisano szkicu. Sprawdź połączenie lub inną otwartą kartę.')}).finally(()=>pending=null)
  await pending
  if(failed)return false
  return content===JSON.stringify(q)||flush()
 }


 root.unsaved=()=>busy||!!pending||(!locked&&JSON.stringify(q)!==baseline)
 root.prepareLeave=async()=>{
  if(busy)return false
  if(locked)return true
  if(!db.drafts)return !root.unsaved()||await CrmDialog.ask('Odrzucić niezapisane zmiany w ofercie?')
  if(root.unsaved()&&!await CrmDialog.ask('Zapisać szkic oferty i przejść dalej?'))return false
  const area=root.querySelector('.quote')
  area.inert=true
  try{
   if(await flush())return true
   if(!await CrmDialog.ask('Nie udało się zapisać szkicu. Opuścić kreator i utracić niezapisane zmiany?'))return false
   clearTimeout(timer)
   return true
  }finally{area.inert=false}
 }
 const tariff=p=>+p.moc_kw<=4.5?0:+p.moc_kw<=5?1:+p.moc_kw<=7?2:6
 const pumps=typeof Pumps==='undefined'?[]:Pumps.rows(db)
 const photoFor=p=>db.photoKey?.(p)||catalogPhotoKey(p)||p.imageKey||p.photo_key
 const catalogue=db.catalogue||(db.team?[]:Q.sample).map(row=>db.splits?.length&&row[0]==='Split'?['Demo']:row).concat((db.splits||[]).map(p=>['Split',p.marka,Q.productName(p),+p.cena_kat,tariff(p),photoFor(p),p.link,p])).filter(r=>!pumps.length||r[0]!=='Pompa ciepła').concat(pumps.map(p=>['Pompa ciepła',p.marka,Pumps.name(p),+p.cena_kat,6,photoFor(p),p.link,p]))
 const draftKey='4c-quote-'+c.id+'-'+x.id
 if(!record&&db.demo){
  try{const saved=JSON.parse(localStorage.getItem(draftKey));if(saved&&await CrmDialog.ask('Wczytać zapisany szkic tej inwestycji?'))q=withQuoteDescriptions(saved,currentCatalog)}catch{}
 }
 const selected=()=>q.variants[index]
 const number=()=>record&&locked?record.title:db.drafts?'Szkic · v'+q.version:'WYC-'+q.series.slice(0,8).toUpperCase()+' / v'+q.version
 const btn=(name,action,idx='',cls='')=>`<button type="button" class="${cls}" data-op="${action}" data-i="${idx}">${name}</button>`
 const field=(obj,k,label,type='text',attributes='')=>`<label>${label}<input data-field="${k}" type="${type}" value="${esc(obj[k])}" ${type==='number'?'min="0" max="9999999" step="0.01"':type==='url'?'maxlength="2048"':'maxlength="180"'} ${attributes}></label>`
 const options=(xs,v)=>xs.map(([id,text])=>`<option value="${esc(id)}" ${id===v?'selected':''}>${esc(text)}</option>`).join('')
 function manualFields(it){
  const pump=it.kind==='Pompa ciepła',fan=it.kind==='Rekuperator'
  const kinds=['Klimatyzator Split','Agregat Multi Split','Jednostka ścienna','Jednostka kasetonowa','Jednostka kanałowa','Jednostka przypodłogowa','Jednostka zewnętrzna Split','Klimatyzator kanałowy','Pompa ciepła','Rekuperator']
  return '<label>Typ urządzenia<select data-field="kind">'+options(kinds.map(t=>[t,t]),it.kind)+'</select></label><div class="q-fields">'+field(it,'marka','Producent')+field(it,'seria','Seria / model')+field(it,'moc_kw',fan?'Wydajność (m³/h)':'Moc (kW)','number')+(pump?field(it,'tank','Wbudowany zasobnik CWU (l, opcjonalnie)','number'):fan?'':field(it,'color','Kolor'))+field(it,'kod','Kod tylko dla zespołu')+'</div>'+field(it,'name','Nazwa w ofercie','text','readonly')
 }
 function descriptionView(it){
  const p=it.card||it.multi||it.pump
  const text=(it.card?.opis||it.multi?.desc||it.pump?.specs?.opis||'').trim()
  if(!text||p.specs?.typ==='Nie oferować')return ''
  const content=it.pump?Pumps.formatDescription(p,text,esc):airText(p,text,esc)
  return '<details class="q-description"><summary>Opis w ofercie</summary><div class="qc-desc">'+content+'</div></details>'
 }
 function systemView(s,i){
  const [,,limit,cost]=Q.rates[s.rate]
  const hp=s.type==='Pompa ciepła',hasPump=hp&&s.items.some(t=>t.device)
  const hasSplit=s.type==='Split'&&s.items.some(t=>t.device)&&s.rate!==7
  const indoor=s.items.filter(t=>t.multi&&!t.multi.out).length
  const vent=s.type==='Rekuperacja'
  const available=!vent&&s.type!=='Multisplit'&&catalogue.some(row=>row[0]===s.type)
  const profiles=Q.rates.map(([n,p],j)=>[j,j===6&&s.type==='Pompa ciepła'?'Montaż pompy ciepła':j===6&&s.type==='Rekuperacja'?'Montaż rekuperacji':(j<=2?Q.mountName(j,n,Q.rates[j][2]):n)+(p?' · '+p+' zł':'')]).filter(([j])=>j>=6||(s.type==='Split'&&j<3)||(s.type==='Multisplit'&&j>=3&&j<6&&(!indoor||j===Q.multiRate(indoor)||j===s.rate)))
  return `<article data-system="${i}"><div class="cx-row"><h2>${i+1}. ${esc(s.type)}</h2><div class="cx-buttons">${btn('Kopiuj system','copySys',i)}${btn('Usuń','delSys',i)}</div></div>
  ${s.type==='Multisplit'&&!s.label?'':field(s,'label',hp||vent?'Opis systemu (opcjonalnie)':'Pomieszczenie','text',hp||vent?'placeholder="np. Budynek główny"':'placeholder="np. Salon"')}
  ${hp&&s.rate===6?'<small>Połączenie jednostek do 6 m · podłączenie do rozdzielnicy do 5 m. Komponenty wybierasz ręcznie.</small>':''}

  <h3>Urządzenia i prace</h3>
  ${vent&&db.loadVent?'<div class="cx-buttons">'+btn(s.items.some(t=>t.device)?'Wybierz centralę':'+ Dodaj centralę','vent',i,'cx-main')+btn('+ Dobierz osprzęt','ventParts',i)+'</div><small>Ceny katalogowe netto · bez rabatów sprzedażowych</small>':''}
  ${s.type==='Multisplit'?btn(s.multiBrand?'Zmień zestaw Multi Split':'Dobierz zestaw Multi Split','multi',i,'cx-main')+'<p>'+esc(s.multiBrand?'Producent · '+s.multiBrand:'Wybierz agregat i jednostki do poszczególnych pomieszczeń.')+'</p>':''}
  ${s.items.some(t=>t.multi)?'<details><summary>Gwarancja i serwis · '+esc(s.multiWarranty||'Uzupełnij gwarancję')+' · '+esc(s.multiService||'Uzupełnij przeglądy')+'</summary><div class="q-fields">'+field(s,"multiWarranty","Gwarancja urządzeń Multi Split","text","required")+field(s,"multiService","Wymagane przeglądy w roku","text","required")+'</div></details>':''}
  ${s.items.map((it,j)=>`<div class="q-item" data-item="${j}"><div class="cx-row"><b>${esc(it.component?it.brand+' · '+it.code:it.brand||'Pozycja '+(j+1))}</b>${it.multi?esc(it.multi.kod):btn('Usuń pozycję','delItem',i+':'+j)}</div>
  ${it.device&&available?btn("Zmień model","pickDevice",i+":"+j):""}
  ${it.card?'<div class="cx-row">'+catalogImage(db,it.card,'width="95" alt=""','Bez zdjęcia',it.photo)+'<b>'+esc(it.card.specs.catalog_number)+'</b><small>Karta produktu w ofercie · '+esc(it.card.color||'Uzupełnij kolor w katalogu')+'</small></div>':''}
  ${colorReview(it.card)?'<p class="price-alert">Kolor · '+esc(colorReview(it.card))+'</p>':''}
  ${it.card&&it.card.typ!=='nascienny'&&s.rate<=2?'<p class="price-alert">Sprawdź zakres montażu dla tego typu jednostki. W razie potrzeby wybierz wycenę indywidualną.</p>':''}
  ${it.card&&splitConflict(it.card)?'<p class="price-alert">Netto w źródle · '+M(Math.round(it.card.cena_netto*100))+'. Wycena korzysta z ceny katalogowej i rabatu. Sprawdź różnicę.</p>':''}
  ${it.pump?'<details><summary>'+esc(Pumps.name(it.pump))+' · '+esc(it.pump.kod)+'</summary>'+Pumps.facts(it.pump,esc)+'</details>':''}
  ${it.multi?'<details><summary>Karta urządzenia · '+esc(it.multi.kod)+'</summary>'+Multi.card(it.multi,esc,true,db)+'</details>':''}
  ${it.vent?CrmVent.item(it,esc):descriptionView(it)}
  ${it.kind?manualFields(it):field(it,'name',it.named?'Nazwa w ofercie':'Nazwa urządzenia lub usługi','text',it.named?'readonly':'required')}
  ${it.device?field(it,'url','Strona produktu u producenta (opcjonalnie)','url','placeholder="https://…"'):''}
  <div class="q-fields">${field(it,'qty','Ilość','number',it.multi||hasSplit&&it.device&&+it.qty===1?'readonly':'required')}${field(it,'unit','Jedn.','text',it.vent?'readonly':'required')}${field(it,'price','Netto / jedn. (zł)','number',it.vent?'readonly':'required')}
  ${!vent&&(it.device||it.component)?field(it,'discount','Rabat (%)','number','required')+field(it,'extra','Dodatkowy (pp)','number','required'):''}</div>
  <small data-sub></small></div>`).join('')}

  <div class="cx-buttons quote-actions">${hasPump?btn('+ Kolejna pompa','add',Q.types.indexOf('Pompa ciepła')):hasSplit?btn("+ Kolejne pomieszczenie","nextSplit",i,"cx-main"):available?btn("+ Dodaj urządzenie","pickDevice",i,"cx-main"):""}
  ${btn("+ Prace dodatkowe","services",i)}
  ${s.type==='Pompa ciepła'?btn('+ Komponenty i akcesoria','parts',i):''}${btn('+ Pozycja ręczna','manual',i)}${s.multiBrand||hasSplit||hasPump?'':btn('+ Własne urządzenie','device',i)}</div>
  <h3>Montaż</h3><div class="q-fields"><label>Zakres i cena netto<select data-rate title="${esc(s.rate===6&&s.type==='Pompa ciepła'?Q.mount:'Zakres montażu')}">${options(profiles,s.rate)}</select>${s.type==='Pompa ciepła'&&s.rate===6?'<small>'+esc(Q.mount)+'</small>':''}</label>
  ${s.rate===6?field(s,'install','Montaż netto (zł)','number','required'):''}</div>
  ${limit&&s.length>limit?'<div class="q-fields">'+field(s,'length','Trasa z wcześniejszej wyceny (m)','number','required')+(!cost?field(s,'extraRate','Dopłata netto za 1 m','number'):'')+'</div>':''}
  <p class="price-alert" data-ac-error role="status" hidden></p>
  <div class="cx-row q-result"><small data-route></small><strong data-total></strong></div></article>`
 }
 function rankVariants(){
  if(locked)return
  const active=selected()
  q.variants.sort((a,b)=>Q.total(b,q.vat).gross-Q.total(a,q.vat).gross)
  q.variants.forEach((v,i)=>{
   v.caption??=v.name.replace(/^Wariant\s+\d+\b\s*[-–·:]?\s*/i,'')
   v.name='Wariant '+(i+1)+(v.caption.trim()?' · '+v.caption.trim():'')
  })
  index=q.variants.indexOf(active)
 }
 function recalc(){
  rankVariants()
  schedule()
  const v=selected(),t=Q.total(v,q.vat)
  root.querySelectorAll('[data-system]').forEach((el,i)=>{
   const s=v.systems[i],rows=Q.rows(s).filter(r=>r.sourceIndex!=null).sort((a,b)=>a.sourceIndex-b.sourceIndex),[,base,limit,cost]=Q.rates[s.rate]


   el.querySelectorAll('[data-sub]').forEach((n,j)=>n.textContent='Wartość netto · '+M(rows[j].amount))
   const issue=Q.systemIssue(s)||(s.type==='Pompa ciepła'&&Pumps.warning(s))||'',alert=el.querySelector('[data-ac-error]')
   alert.hidden=!issue;alert.textContent=issue
   el.querySelector('[data-route]').textContent=limit?limit+' m w cenie · '+(s.length>limit?'dodatkowo '+Math.round((s.length-limit)*100)/100+' m × '+(cost||s.extraRate||'…')+' zł netto':'dodatkowe metry dodaj z cennika'):''
   el.querySelector('[data-total]').textContent=M(t.systems[i].gross)+' brutto'
  })
  root.querySelector('[data-bill]').innerHTML=`<small>Razem za wybrany wariant</small><h1>${M(t.gross)}</h1>Brutto · VAT ${q.vat}%<hr>${v.systems.map((s,i)=>`<div class="cx-row"><span>${esc(s.label||s.type)}</span><b>${M(t.systems[i].gross)}</b></div>`).join('')}<hr><div class="cx-row">Netto <b>${M(t.net)}</b></div><div class="cx-row">VAT <b>${M(t.gross-t.net)}</b></div>`
  const expiry=offerExpiry(q)
  const incomplete=q.variants.map(v=>!!Q.validate({...q,variants:[v]}))
  const cheapest=Math.min(...q.variants.map((v,i)=>incomplete[i]?Infinity:Q.total(v,q.vat).gross))
  root.querySelector('[data-compare]').innerHTML=(expiry?'<p class="'+(expiry.left<0?'cx-late':'')+'">'+expiry.description+' · '+expiry.date+'</p>':'')+
   (q.variants.length>1?'<hr><b>Porównanie brutto</b><small>Różnica względem najtańszego wariantu</small>'+q.variants.map((variant,i)=>{
    const gross=Q.total(variant,q.vat).gross
    return '<button type="button" data-op="jump" data-i="'+i+'" aria-pressed="'+(index===i)+'"><span>'+esc(variant.name)+'</span><strong>'+M(gross)+'</strong><small>'+(incomplete[i]?'Do uzupełnienia':gross===cheapest?'Najniższa cena':'+ '+M(gross-cheapest))+'</small></button>'
   }).join(''):'')
  root.querySelectorAll('[data-op=variant]').forEach((el,i)=>{el.classList.toggle('cx-main',i===index);el.setAttribute('aria-pressed',String(i===index));el.title=q.variants[i].systems.map(s=>s.items.find(t=>t.device)?.name||s.type).join(' · ');el.textContent=q.variants[i].name+' · '+M(Q.total(q.variants[i],q.vat).gross)
   const hint=document.createElement('span')
   hint.textContent=el.title.replace(/^Klimatyzator Split /,'')||'Dodaj system'
   el.append(hint)})
 }
 function syncTerms(){
  if(q.variants.some(v=>v.systems.some(s=>s.type==='Pompa ciepła')))q.hpTerms=2
  for(const v of q.variants)for(const sys of v.systems){
   if(sys.items.some(t=>t.multi))Object.assign(sys,multiTerms(sys,db.splits))
   syncAirService(sys)
  }
 }
 function draw(){
  if(!locked)syncTerms()
  rankVariants()
  const diff=offerDifferences(q,c,x)
  const info=diff.length?'<div class="of-warning"><b>Dane w ofercie różnią się od aktualnej karty.</b>'+diff.map(t=>'<div>'+esc(t.label)+' · w ofercie <b>'+esc(t.old)+'</b> · na karcie <b>'+esc(t.value)+'</b></div>').join('')+
   (locked?'<small>Zapisany dokument pozostaje bez zmian. Dane możesz zaktualizować w nowej wersji.</small>':btn('Wstaw aktualne dane do szkicu','refreshClient'))+'</div>':''
  root.innerHTML=`<div class="cx quote"><div class="cx-row q-tools">${btn(root.backLabel||'← Karta klienta','back')}<b>${esc(number())}</b><span role="status">${locked?(db.demo?"Zapisano lokalnie":"Zapisano w CRM"):"Niezapisana wersja"}</span><div class="cx-buttons">
  ${db.drafts&&!locked?btn('Zapisz szkic','sync'):''}
  ${locked?btn('Utwórz nową wersję','revise'):btn(preview?'Edytuj':'Podgląd dla klienta','view')}
  ${preview?btn(locked?'Drukuj / Zapisz PDF':'Wydruk roboczy','print'):''}
  ${locked?'':btn('Zapisz wersję','save')+btn('Zapisz i przejdź do PDF','savePdf','','cx-main')}</div></div>
  <p role="alert"></p>${info}
  ${preview?quotePages(q,number(),esc,Parts.rows(db),currentCatalog):`<form class="q-layout"><div><article><small>${esc(q.client.name)}　 /　 ${esc(q.client.address)}</small><h1>${esc(x.title)}</h1>
   <div class="q-fields">${field(q,'author','Doradca','text','required')}${field(q,'date','Data wystawienia','date','required')}${field(q,'validity','Ważność (dni)','number','required')}<label>VAT<select data-vat>${options([[8,'8%'],[23,'23%']],q.vat)}</select></label></div>
   <details><summary>Treść strony tytułowej</summary>${field(q,'title','Tytuł','text','required')}${field(q,'subtitle','Podtytuł')}${field(q,'scope','Zakres prac')}</details></article>
   <div class="cx-row"><h3>Warianty · od najdroższego</h3><div class="cx-buttons">${btn('Porównaj warianty','compareAll')}${db.readAcRates?btn('Rentowność','margin'):''}</div></div><div class="cx-buttons q-tabs">${q.variants.map((v,i)=>btn('', 'variant',i,i===index?'cx-main':'')).join('')}${btn('+ Nowy wariant','new')}${btn('Kopiuj z pracami','copy')}</div>
   <article><div class="q-fields">${field(selected(),'caption','Dodatkowa nazwa wariantu (opcjonalnie)','text','data-variant placeholder="np. Premium"')}${q.variants.length>1?btn('Usuń wariant','del'):''}</div></article>
   ${selected().systems.map(systemView).join('')}
   <article><h2>Dodaj system</h2><div class="cx-buttons">${Q.types.map((t,i)=>btn('+ '+t,'add',i)).join('')}</div></article></div>
   <aside><div data-bill></div><div data-compare></div><hr><label><input type="checkbox" data-details ${q.details?'checked':''}> Pokaż ceny jednostkowe klientowi</label>
   <p>${db.demo?'Podgląd lokalny. Sprawdź aktualność cen. ':''}Rabaty liczone od ceny katalogowej netto. Sprawdź klasę montażu i VAT przed zapisem.</p>
   ${db.demo?btn('Zapisz szkic lokalnie','draft'):''}<p data-feedback></p></aside></form>`}
  </div>`
  if(preview){
   for(const img of root.querySelectorAll(".mu-page .ms-visual img"))img.addEventListener("error",()=>img.remove(),{once:true})
   schedule()
  }
  if(!preview){db.showPhotos?.(root);root.querySelector('form').onsubmit=e=>e.preventDefault();recalc()}
 }
 function warn(msg){const p=root.querySelector('[role=alert]');p.textContent=msg;p.scrollIntoView({block:'center'})}
 async function valid(){
  for(const [i,v] of q.variants.entries()){
   if(v.systems.some(s=>s.items.some(t=>t.multi)&&(!s.multiWarranty?.trim()||!s.multiService?.trim()))){
    index=i;preview=false;draw()
    root.querySelectorAll('details:has([data-field=multiWarranty])').forEach(el=>el.open=true)
    warn('Uzupełnij gwarancję i przeglądy Multi Split w wariancie '+(i+1)+'.')
    return false
   }
  }
  if(!preview){
   const f=root.querySelector('form')
   for(const el of f.querySelectorAll(':invalid')){const parent=el.closest('details');if(parent)parent.open=true}
   if(!f.reportValidity())return false
  }
  const msg=Q.validate(q)
  if(msg){
   const problem=q.variants.findIndex(v=>Q.validate({...q,variants:[v]}))
   if(problem>=0&&problem!==index&&q.author.trim()&&q.title.trim()&&q.date&&Number.isInteger(+q.validity)&&q.validity>0){
    index=problem;preview=false;draw()
   }
   warn(msg)
  }
  if(!msg){
   const warnings=q.variants.flatMap(v=>v.systems.map((s,i)=>{
    const notice=s.type==='Pompa ciepła'&&Pumps.warning(s)
    return notice?v.name+' · system '+(i+1)+' · '+notice:''
   }).filter(Boolean))
   if(warnings.length&&!await CrmDialog.ask(warnings.join('\n')+'\nCzy dodatkowe elementy są celowe?'))return false
  }
  return !msg
 }
 function attach(s,p){
  if(p.hp){
   Object.assign(s.items.at(-1),{named:true,pump:structuredClone(p),name:Pumps.name(p,true)+' · '+p.kod,discount:p.discount??0})
   return
  }
  const {img,...card}=p
  Object.assign(s.items.at(-1),{named:true,card:structuredClone(card),discount:q.discounts[p.marka]??p.discount})
 }
 function addItem(s,name,price,unit,device=false,brand='',photo='',url=''){
   s.items.push({name,price,unit,qty:1,device,brand,photo,url,discount:q.discounts[brand]||0,extra:0})
 }
 function edit(e){
  const el=e.target,k=el.dataset.field
  if(k){
   const sys=el.closest('[data-system]'),it=el.closest('[data-item]')
   let obj=sys?selected().systems[sys.dataset.system]:el.hasAttribute('data-variant')?selected():q
   if(it)obj=obj.items[it.dataset.item]
   obj[k]=el.type==='number'?Number(el.value):el.value
   if(obj.kind){
    obj.name=Q.productName(obj)
    it.querySelector('[data-field=name]').value=obj.name
   }
   if(k==='discount'&&obj.brand&&!obj.pump&&!obj.component)q.discounts[obj.brand]=obj.discount
   if(k==='name'&&it&&obj.device){
    obj.photo='';delete obj.card;delete obj.pump
    if(obj.url){obj.url='';it.querySelector('[data-field=url]').value=''}
   }
   recalc()
  }
 }
 async function change(e){
  const el=e.target
  if(el.hasAttribute('data-vat')){q.vat=Number(el.value);return recalc()}
  if(el.hasAttribute('data-details')){q.details=el.checked;schedule();return}
  const group=el.closest('[data-system]')
  if(!group||el.tagName!=='SELECT'||el.value==='')return
  const s=selected().systems[group.dataset.system],n=Number(el.value)
  if(el.dataset.field==='kind'){
   const item=s.items[el.closest('[data-item]').dataset.item]
   Object.assign(item,{kind:el.value,color:'',tank:'',moc_kw:''})
   item.name=Q.productName(item)
   return draw()
  }
  if(el.hasAttribute('data-rate')){
   const oldLimit=Q.rates[s.rate][2]
   if(oldLimit&&s.length>oldLimit&&!Q.rates[n][2]&&!await CrmDialog.ask('Zmiana usunie automatyczną dopłatę za trasę. Dodatkowe prace możesz dodać z cennika. Kontynuować?'))return draw()
   if(!oldLimit||s.length<=oldLimit)s.length=Q.rates[n][2]
   s.rate=n
  }
  draw()
 }
 function pickDevice(s,j){
  const dlg=document.createElement('dialog'),swap=j!=null
  dlg.className='device-picker'
  root.querySelector('.quote').append(dlg)
  const hp=s.type==='Pompa ciepła'
  const entries=catalogue.map((row,id)=>({row,id})).filter(x=>x.row[0]===s.type)
  const filters=hp?[['type','Typ modułu'],['mode','Konfiguracja CWU'],['volume','Pojemność'],['phase','Zasilanie'],['gas','Czynnik'],['temperature','Temperatura zasilania']]:[]
  if(hp)for(const e of entries)e.facts=e.row[7]?Pumps.equipment(e.row[7]):{}
  const hpFields=filters.map(([k,label])=>{
   const values=[...new Set(entries.map(e=>e.facts[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pl',{numeric:true}))
   return '<select aria-label="'+label+'" data-hp="'+k+'"><option value="">'+label+'</option>'+options(values.map(n=>[n,n]))+'</select>'
  }).join('')
  const brands=[...new Set(entries.map(x=>x.row[1]).filter(Boolean))].sort()
  const powers=[...new Set(entries.map(x=>Number(x.row[7]?.moc_kw)).filter(Boolean))].sort((a,b)=>a-b)
  const kw=n=>String(n).replace('.',',')+' kW'
  dlg.innerHTML=`<div class="cx-row"><div><small>${esc(s.type)} · ${esc(s.label||selected().name)}</small><h2>${swap?'Zmień model':'Wybierz urządzenie'}</h2></div><button type="button" data-exit>Zamknij</button></div>
  <div class="dp-bar"><input autofocus type="search" aria-label="Szukaj urządzenia" placeholder="${hp?'Model, kod lub funkcja…':'Seria, model lub kod…'}"><select aria-label="Producent"><option value="">Wszystkie marki</option>${options(brands.map(b=>[b,b]))}</select><select aria-label="${hp?'Moc zestawu':'Moc chłodnicza'}" ${powers.length?'':'hidden'}><option value="">Każda moc</option>${options(powers.map(n=>[n,kw(n)]))}</select></div>
  ${hp?'<details class="hp-advanced"><summary>Filtry pomp i dokładny kod</summary><div>'+hpFields+'</div><label><input type="checkbox" data-hp-exact> Dokładny kod zestawu lub jednostki</label></details>':''}
  <div class="cx-row"><span role="status"></span><button type="button" data-clear>Wyczyść filtry</button></div>
  <div class="dp-list"></div><div class="cx-row dp-foot"><button data-prev>← Wstecz</button><span></span><button data-next>Dalej →</button></div>`
  const get=sel=>dlg.querySelector(sel),search=get('input'),[brand,power]=dlg.querySelectorAll('select')
  const hpInputs=filters.map(([k])=>[k,get('[data-hp="'+k+'"]')])
  const exact=hp?get('[data-hp-exact]'):null
  for(const [,el] of hpInputs)el.onchange=()=>show()
  if(exact)exact.onchange=()=>show()
  const series=document.createElement('select')
  series.setAttribute('aria-label','Seria producenta')
  power.before(series)
  function refreshSeries(){
   const names=[...new Set(entries.filter(x=>!brand.value||x.row[1]===brand.value).map(x=>x.row[7]?.seria).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pl'))
   series.innerHTML='<option value="">Wszystkie serie</option>'+options(names.map(t=>[t,t]))
  }
  refreshSeries()
  const list=get('.dp-list'),size=12
  const chosen=new Set()
  dlg.insertAdjacentHTML('beforeend','<div class="dp-batch"><span>Każdy zaznaczony model w osobnym wariancie</span><button type="button" data-reset>Odznacz</button><button type="button" class="cx-main" data-batch disabled>Utwórz warianty (0)</button></div>')
  function sync(){
   const count=chosen.size
   get('[data-batch]').disabled=!count
   get('[data-batch]').textContent=(count>1?'Utwórz warianty':'Zastosuj wybór')+' ('+count+')'
   get('.dp-batch span').textContent=count?'Pierwszy model trafi do bieżącego wariantu. Pozostałe utworzą kopie z tym samym zakresem prac.':'Zaznacz kilka modeli, aby utworzyć osobne warianty.'
   list.querySelectorAll('[data-choice]').forEach(b=>b.disabled=!!count)
  }
  get('[data-reset]').onclick=()=>{chosen.clear();show(page)}
  list.onchange=e=>{
   const el=e.target
   if(el.type!=='checkbox')return
   if(el.checked)chosen.add(el.value);else chosen.delete(el.value)
   sync()
  }
  let page=0
  function show(n=0){
   page=n
   const words=search.value.toLowerCase().trim().replaceAll(',','.').replace(/wi[\s‑-]?fi/g,'wifi').split(/\s+/)
   const code=t=>String(t||'').replace(/\s/g,'').toUpperCase()
   const precise=exact?.checked&&search.value.trim()
   const matches=entries.filter(({row:[,b,name,,,,,p],facts})=>{
    if(hpInputs.some(([k,el])=>el.value&&facts[k]!==el.value))return false
    if(precise&&![p?.kod,p?.specs.out,p?.specs.in].some(v=>code(v)===code(search.value)))return false
    const text=[b,name,p?.specs.in,p?.specs.out,p?.kod,p?.specs.catalog_number,p?.specs?.kit_code,p?.specs?.order_code,p?.seria,p?.color,p?.moc_kw,hp?p?.specs.opis:p?.opis].join(' ').toLowerCase().replaceAll(',','.').replace(/wi[\s‑-]?fi/g,'wifi')
    return (!series.value||series.value===p?.seria)&&(!brand.value||brand.value===b)&&(!power.value||Number(p?.moc_kw)===Number(power.value))&&(precise||words.every(w=>text.includes(w)))
   })
   get('[role=status]').textContent='Wyniki · '+matches.length+' / '+entries.length
   list.innerHTML=matches.slice(n*size,(n+1)*size).map(({id,row:[,b,name,price,,photo,,p]})=>{
    const pct=p?.hp?p.discount??0:q.discounts[b]??p?.discount??0
    const net=M(Math.round(Math.round(price*100)*(10000-Math.round(pct*100))/10000))
    return `<div class="dp-option"><input type="checkbox" aria-label="Wariant · ${esc(name)}" value="${id}" ${chosen.has(String(id))?"checked":""}><button type="button" data-choice="${id}">${catalogImage(db,p||{},'alt=""','<small>Bez zdjęcia</small>',photo)}<span><b>${esc(name)}</b><small>${esc([p?.specs?.kit_code,p?.specs?.order_code,p?.specs?.catalog_number||p?.kod].filter(Boolean).join(' · '))}</small>${acWarning(p)?'<small class="dp-alert">'+esc(acWarning(p))+'</small>':''}${p?.hp&&p.mailText?'<small'+(p.specs.typ==='Nie oferować'?' class="dp-alert"':'')+'>'+esc(p.mailText)+'</small>':''}${p&&!p.hp&&splitConflict(p)?'<small class="dp-alert">Sprawdź różnicę ceny</small>':''}</span><span><b>${net}</b><small>${p?.hp?'netto katalogowo':'netto po rabacie'}</small></span><strong>${swap?'Zamień':'Dodaj'}</strong></button></div>`
   }).join('')||'<p>Brak urządzeń. Zmień moc, markę lub wyszukiwany kod.</p>'
   db.showPhotos?.(list)
   sync();list.scrollTop=0
   get('.dp-foot').hidden=matches.length<=size
   get('.dp-foot span').textContent=(n+1)+' / '+Math.ceil(matches.length/size)
   get('[data-prev]').disabled=!n
   get('[data-next]').disabled=(n+1)*size>=matches.length
  }
  dlg.onclose=()=>dlg.remove()
  get('[data-exit]').onclick=()=>dlg.close()
  get('[data-clear]').onclick=()=>{search.value=brand.value=power.value='';for(const [,el] of hpInputs)el.value='';if(exact)exact.checked=false;refreshSeries();show()}
  get('[data-prev]').onclick=()=>show(page-1)
  get('[data-next]').onclick=()=>show(page+1)
  brand.onchange=()=>{refreshSeries();show()}
  search.oninput=series.onchange=power.onchange=()=>show()
  list.onclick=e=>{
   const choice=e.target.closest('[data-choice]')
   if(!choice)return
   apply([choice.dataset.choice])
  }
  get('[data-batch]').onclick=()=>apply([...chosen])
  async function apply(ids){
   if(!ids.length)return
   const conflict=ids.map(id=>catalogue[id]?.[7]).find(p=>p?.hp&&p.specs?.typ==='Nie oferować')
   if(conflict){CrmDialog.notice(conflict.specs.opis);return}
   const base=selected(),pos=base.systems.indexOf(s),template=structuredClone(base)
   const devices=s.items.flatMap((it,k)=>it.device?[k]:[])
   const replace=swap?j:(hp||ids.length>1)&&['Split','Pompa ciepła'].includes(s.type)&&devices.length===1?devices[0]:null
   if(hp&&s.items.some(t=>t.component)&&!await CrmDialog.ask('Wybrane ręcznie komponenty pozostaną w wycenie. Sprawdź ich zgodność z każdym nowym modelem. Kontynuować?'))return
   if(!swap&&replace!=null&&!await CrmDialog.ask('Zastąpić dotychczasowe urządzenie wybranymi modelami? Pierwszy trafi do bieżącego wariantu.'))return
   if(s.type==='Split'&&s.rate<=2&&s.length>Q.rates[s.rate][2]&&ids.some(id=>catalogue[id][4]===6)&&!await CrmDialog.ask('Model wymaga wyceny indywidualnej. Uwzględnij w niej dopłatę za trasę. Kontynuować?'))return
   const names=new Set(q.variants.map(v=>v.name))
   let serial=q.variants.length+1
   ids.forEach((id,k)=>{
    const variant=k?structuredClone(template):base,target=variant.systems[pos]
    const [,b,name,price,rate,photo,url,p]=catalogue[id]
    if(rate!=null&&(target.rate<=2||target.rate===6&&!target.install&&s.type==='Split')&&(replace!=null||!devices.length))target.rate=rate
    addItem(target,name,price,'szt.',true,b,photo,url)
    if(p)attach(target,p)
    else if(s.type!=="Split")target.items.at(-1).named=true
    if(replace!=null){const item=target.items.pop();item.qty=target.items[replace].qty;target.items[replace]=item}
    if(k){
     while(names.has('Wariant '+serial))serial++
     variant.caption='';variant.name='Wariant '+serial++
     q.variants.push(variant)
    }
   })
   dlg.close();draw()
  }
  show();dlg.showModal()
 }

 function applyMulti(s,selection){
  const n=selection.multiSet.length-1
  const wasDefault=s.length<=Q.rates[s.rate][2]||!s.length
  s.items=[...selection.multiSet,...s.items.filter(t=>!t.device)]
  if(s.multiBrand!==selection.multiBrand){delete s.multiWarranty;delete s.multiService}
  s.multiBrand=selection.multiBrand
  Object.assign(s,multiTerms(s,db.splits))
  if(!s.tariff&&((s.rate>=3&&s.rate<=5)||(s.rate===6&&!s.install))){
   s.rate=Q.multiRate(n)
   if(wasDefault)s.length=Q.rates[s.rate][2]
  }
 }
 function applySets(v,i,first,others=[]){
  const template=others.length?structuredClone(v):null
  applyMulti(v.systems[i],first)
  for(const set of others){
   const next=structuredClone(template)
   next.caption='';next.name='Wariant '+(q.variants.length+1)
   applyMulti(next.systems[i],set)
   q.variants.push(next)
  }
  draw()
 }
 // Dane wewnętrzne są przypisane do obiektu wariantu tylko na czas edycji.
 const estimates=new WeakMap()
 function openComparison(rates){
  const privateView=!!rates
  const dlg=document.createElement('dialog')
  dlg.className='q-compare-dialog'
  const totals=q.variants.map(v=>Q.breakdown(v,q.vat))
  const issues=q.variants.map(v=>Q.validate({...q,variants:[v]}))
  const valid=totals.filter((t,i)=>!issues[i]).map(t=>t.gross)
  const min=valid.length?Math.min(...valid):null
  const label=(title,cents)=>'<span>'+esc(title)+'<b>'+M(cents)+'</b></span>'
  const fieldCost=(key,text,entry)=>'<label>'+text+'<input autocomplete="off" type="number" step="0.01" min="0" max="9999999" placeholder="Podaj kwotę" data-expense="'+key+'" value="'+esc(entry[key]??'')+'"></label>'
  function row(v,i){
   const t=totals[i],error=issues[i]
   const diff=t.gross-min
   const systems=v.systems.map(s=>{
    const names=s.items.filter(p=>p.device||p.component).map(p=>p.multi?[(p.multi.room||'').trim(),p.multi.kod].filter(Boolean).join(' · '):Q.lineName(p))
    return '<div><b>'+esc(s.label||s.type)+'</b> · '+esc(names.join(' / ')||'Brak urządzeń')+'</div>'
   }).join('')
   const jobs=v.systems.flatMap(s=>Q.rows(s).filter(p=>!p.device&&!p.component).map(p=>'<div>'+esc(s.label||s.type)+' · '+esc(p.name)+' · '+p.qty+' '+esc(p.unit)+' · '+M(p.amount)+'</div>'))
   let detail='<div class="q-numbers">'+label('Urządzenia i komponenty netto',t.equipment)+label('Montaż netto',t.mounting)+label('Inne prace netto',t.work)+label('Razem netto',t.net)+'</div>'+
    (jobs.length?'<details><summary>Montaż i prace ('+jobs.length+')</summary>'+jobs.join('')+'</details>':'')
   if(privateView){
    const costs=Q.profit(v,q.vat,rates)
    const noInstall=v.systems.every(s=>s.rate===7)
    const previous=estimates.get(v)
    const entry=previous?.noInstall===noInstall?previous:{materials:previous?.materials??0,labor:noInstall?0:'',noInstall}
    estimates.set(v,entry)
    detail=error?'':!costs?'<p>Do obliczenia rentowności wybierz w katalogu urządzenia lub osprzęt do klimatyzacji, pomp ciepła bądź rekuperacji.</p>':
     costs.missing?'<p>Brak ceny katalogowej lub rabatu dla pozycji · '+esc(costs.missing.join(', '))+'</p>':
     '<div class="q-numbers">'+label('Sprzedaż netto',costs.net)+label('Zakup urządzeń netto',costs.purchase)+'</div>'+
     '<details><summary>Koszty zakupu i rabaty</summary>'+costs.items.map(p=>'<div>'+esc(p.name)+' × '+p.qty+' · rabat '+p.discount+'% · '+M(p.cost)+'</div>').join('')+'</details>'+
     '<div class="q-fields">'+fieldCost('labor','Podwykonawca z materiałami netto (zł)',entry)+fieldCost('materials','Inne koszty 4Climat netto (zł)',{materials:entry.materials??0})+fieldCost('target','Minimalna marża (%) · opcjonalnie',entry)+'</div><div class="q-margin-result" aria-live="polite"></div>'
   }
   return '<article data-row="'+i+'"><div class="cx-row"><h3>'+esc(v.name)+'</h3>'+btn(i===index?'Wróć do edycji':'Edytuj','focusVariant',i)+'</div>'+systems+
    (error?'<p class="price-alert">'+esc(error)+'</p>':'<div class="cx-row q-sum"><strong>'+M(t.gross)+' brutto</strong><span>'+(diff===0?'Najniższa cena':'+'+M(diff)+' względem najtańszego')+'</span></div>')+detail+'</article>'
  }
  dlg.innerHTML='<div class="cx-row"><h2>'+(privateView?'Rentowność wariantów':'Porównanie wariantów')+'</h2><button type="button" data-dismiss>Zamknij</button></div>'+
   (privateView?'<p>Tylko wewnętrznie. Rabaty zakupowe liczymy od cen katalogowych urządzeń i komponentów. Pozycje ręczne spoza katalogu uwzględnij w innych kosztach. Wpisz koszt podwykonawcy razem z materiałami. W pozostałych kosztach uwzględnij wyłącznie dodatkowe wydatki 4Climat. Dane kosztowe znikną po opuszczeniu kreatora.</p>':'<p>Kwoty brutto zawierają VAT '+q.vat+'%. Porównanie pomija niekompletne warianty przy ustalaniu najniższej ceny.</p>')+
   '<div class="q-compare-grid">'+q.variants.map(row).join('')+'</div>'
  function compute(el){
   const v=q.variants[Number(el.dataset.row)],cost=estimates.get(v),out=el.querySelector('.q-margin-result')
   if(!out)return
   const p=Q.profit(v,q.vat,rates,cost.materials,cost.labor,cost.target)
   out.classList.toggle('q-loss',p.profit<0)
   out.innerHTML=p.profit==null?'Uzupełnij obie kwoty z dokładnością do grosza.':'<div class="q-numbers">'+label('Koszt łączny',p.cost)+label('Wynik netto',p.profit)+'<span>Marża od sprzedaży<b>'+p.margin.toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+'%</b></span></div>'
   if(p.profit!=null&&cost.target!=null&&cost.target!==''){
    out.innerHTML+=p.room==null?'<small>Podaj marżę od 0 do 99,99%.</small>':
     '<div class="q-numbers">'+label('Minimalna sprzedaż netto',p.minimum)+label(p.room<0?'Brakuje netto do celu':'Maks. obniżka netto',Math.abs(p.room))+'</div><small>Dotyczy całego wariantu przy stałych kosztach. Ceny oferty pozostają bez zmian.</small>'
   }
  }
  if(privateView)dlg.querySelectorAll('[data-row]').forEach(compute)
  dlg.oninput=e=>{
   e.stopPropagation()
   const key=e.target.dataset.expense
   if(!key)return
   const el=e.target.closest('[data-row]')
   estimates.get(q.variants[Number(el.dataset.row)])[key]=e.target.value
   compute(el)
  }
  dlg.onclick=e=>{
   e.stopPropagation()
   const b=e.target.closest('button')
   if(!b)return
   dlg.close()
   if(b.dataset.op==='focusVariant'){index=Number(b.dataset.i);draw();root.scrollIntoView()}
  }
  dlg.onclose=()=>dlg.remove()
  root.querySelector('.quote').append(dlg)
  dlg.showModal()
 }
 async function click(e){
  const b=e.target.closest('[data-op]')
  if(!b||busy)return
  const op=b.dataset.op,[i,j]=b.dataset.i.split(':').map(Number),v=selected()
  if(op==='compareAll'&&!locked)return openComparison()
  if(op==='margin'&&!locked&&db.readAcRates){
   b.disabled=true
   try{
    const rates=await db.readAcRates()
    if(b.isConnected)openComparison(rates)
   }catch{if(b.isConnected)warn('Nie udało się odczytać prywatnych rabatów. Sprawdź dostęp lub ponów próbę.')}
   finally{b.disabled=false}
   return
  }
  if(op==='refreshClient'&&!locked){q.client=offerSnapshot(c,x);draw();return}
  if((op==='vent'||op==='ventParts')&&!locked&&db.loadVent){
   return CrmVent.picker(db,esc,v.systems[i],op==='ventParts',draw)
  }
  if(op==='multi'){
   const s=v.systems[i]
   if(s.items.some(t=>t.device&&!t.multi)&&!await CrmDialog.ask('Zastosowanie zestawu zastąpi ręcznie wpisane urządzenia. Prace dodatkowe pozostaną.'))return
   return Multi.show(root,db,esc,(first,others)=>applySets(v,i,first,others),s)
  }
  if(op==='services'){
   const s=v.systems[i],dlg=document.createElement('dialog')
   const group=Catalog.workGroup(s.type)
   dlg.className='device-picker work-select'
   dlg.innerHTML='<h2>Prace dodatkowe · '+(Catalog.workGroups[group]||'Wszystkie')+'</h2><p>Podaj ilości dla wybranych prac. Ceny netto.</p><input type="search" aria-label="Szukaj pracy" placeholder="Szukaj w cenniku…"><form><div class="work-rows">'+Q.extras.map(([name,price,u,family],k)=>!Catalog.workFits(family,group)?'':'<label>'+esc(name)+ (price==null?'<input aria-label="Cena netto · '+esc(name)+'" data-price="'+k+'" type="number" min="0.01" step="0.01" placeholder="Do uzgodnienia">':'<span>'+price+' zł / '+esc(u)+'</span>')+'<input type="number" step="0.01" min="0" placeholder="0" data-work="'+k+'" aria-label="Ilość · '+esc(name)+'"></label>').join('')+'</div><div class="cx-buttons"><button type="button">Anuluj</button><button type="submit" class="cx-main">Dodaj do systemu</button></div></form>'
   root.querySelector('.quote').append(dlg)
   dlg.querySelector('button').onclick=()=>dlg.close()
   const searchWork=dlg.querySelector('[type=search]')
   if(searchWork)searchWork.oninput=()=>{
    for(const label of dlg.querySelectorAll('.work-rows label'))label.hidden=!label.textContent.toLowerCase().includes(searchWork.value.trim().toLowerCase())
   }
   dlg.onclose=()=>dlg.remove()
   dlg.querySelector('form').onsubmit=event=>{
    event.preventDefault()
    const chosen=[...dlg.querySelectorAll('[data-work]')].filter(el=>+el.value>0)
    for(const input of chosen){
     const idx=+input.dataset.work
     const priceInput=dlg.querySelector('[data-price="'+idx+'"]')
     if(priceInput&&!+priceInput.value){priceInput.required=true;priceInput.reportValidity();priceInput.oninput=()=>priceInput.required=false;return}
     if(idx<3&&Q.rates[s.rate][2]&&s.length>Q.rates[s.rate][2]){CrmDialog.notice('Dodatkowe metry są już uwzględnione w długości trasy.');return}
    }
    for(const input of chosen){
     const [name,base,u]=Q.extras[input.dataset.work]
     const price=base??Number(dlg.querySelector('[data-price="'+input.dataset.work+'"]').value)
     const row=s.items.find(t=>!t.device&&t.name===name&&+t.price===price&&t.unit===u)
     if(row)row.qty=Math.round((+row.qty+ +input.value)*100)/100
     else{addItem(s,name,price,u);s.items.at(-1).qty=+input.value}
    }
    dlg.close();draw()
   }
   dlg.showModal();return
  }
  if(op==='parts')return Parts.choose(db,v.systems[i],esc,draw)
  if(op==='pickDevice')return pickDevice(v.systems[i],j)
  if(op==='back'){
   if(db.drafts&&!locked){if(await flush())back();return}
   if(!locked&&!await CrmDialog.ask('Wrócić do karty bez zapisywania bieżących zmian?'))return
   return back()
  }
  if(op==='print')return window.print()
  if(op==='sync'){if(!token&&!pending)baseline='';await flush();return}
  if(op==='draft'){
   try{localStorage.setItem(draftKey,JSON.stringify(q));root.querySelector('[data-feedback]').textContent='Zapisano szkic dla tej inwestycji.'}catch{warn('Nie udało się zapisać szkicu.')}
   return
  }
  if(db.ensurePhotos&&(op==='view'&&!preview||op==='savePdf')){
   busy=true;b.disabled=true
   try{await db.ensurePhotos(q)}
   catch{if(b.isConnected)warn('Nie udało się pobrać zdjęć do oferty. Spróbuj ponownie.');return}
   finally{busy=false;b.disabled=false}
   if(!b.isConnected)return
  }
  if(op==='save'||op==='savePdf'){
   if(!await valid())return
   busy=true;b.disabled=true;root.querySelector('.quote').inert=true;root.querySelector('[role=status]').textContent='Zapisywanie…'
   try{
    if(!await flush())throw Error("draft")
    const prices=q.variants.map(v=>Q.total(v,q.vat).gross)
    const snapshot=structuredClone(withQuoteDescriptions(q,currentCatalog))
    if(db.staffEmail||snapshot.authorContact)saveMailAuthor(snapshot,db)
    if(db.drafts){snapshot.format="wyc1";snapshot.draftToken=token||null}
    for(const v of snapshot.variants)for(const s of v.systems)s.tariff=[...Q.rates[s.rate]]
    const savedRow={id:crypto.randomUUID(),kind:'Oferta',client_id:c.id,investment_id:x.id,title:number(),source_key:'quote:'+q.series+':'+q.version,created_at:new Date().toISOString(),amount_cents:prices.length===1?prices[0]:null,quote:snapshot,done:false}
    await db.create('actions',savedRow)
    record=savedRow;token=null;locked=true;root.trailTitle?.();delete q.draftToken
    if(db.demo)try{localStorage.removeItem(draftKey)}catch{}
   }catch{
    root.querySelector('[role=status]').textContent='Nie zapisano'
    warn('Nie zapisano wersji. Sprawdź połączenie lub otwórz najnowszą wersję.');b.disabled=false;return
   }finally{busy=false;root.querySelector('.quote').inert=false}
   if(op==='savePdf'){locked=true;preview=true;draw();window.scrollTo(0,0)}
   else back()
   return
  }
  if(op==='revise'){
    if(db.drafts){
     busy=true;b.disabled=true
     try{
      const latest=(await db.drafts.list(x.id)).find(d=>d.series===q.series)
      if(!root.isConnected)return
      if(latest){
       if(await CrmDialog.ask('Masz już szkic tej oferty. Wznowić go i zachować dotychczasowe zmiany?'))openQuote(root,db,c,x,null,back,esc,null,latest)
       return
      }
     }catch{warn('Nie udało się sprawdzić, czy ta oferta ma już szkic. Spróbuj ponownie.');return}
     finally{busy=false;b.disabled=false}
    }
    for(const v of q.variants)for(const s of v.systems)delete s.tariff
    q.version=1+Math.max(...db.actions.filter(a=>a.quote?.series===q.series).map(a=>a.quote.version))
    delete q.draftToken;baseline="";token=null;q.date=localDay();locked=false;preview=false;root.trailTitle?.()
  }
  if(op==='view'){if(!preview&&!await valid())return;preview=!preview}
  if(op==='jump'||op==='variant')index=i
  if(op==='nextSplit'){
   v.systems.push(Q.system('Split'))
   draw()
   root.querySelector('[data-system="'+(v.systems.length-1)+'"] [data-field=label]').focus()
   return
  }
  if(op==='add')v.systems.push(Q.system(Q.types[i]))
  if(op==='copySys')v.systems.push(structuredClone(v.systems[i]))
  if(op==='new'||op==='copy'){
   const next=op==='new'?Q.variant(q.variants.length+1):structuredClone(v)
   next.caption='';next.name='Wariant '+(q.variants.length+1)
   index=q.variants.push(next)-1
  }
  if(op==='del'&&await CrmDialog.ask('Usunąć ten wariant?')){q.variants.splice(index,1);index=0}
  if(op==='delSys'&&await CrmDialog.ask('Usunąć system z pozycjami?'))v.systems.splice(i,1)
  if(op==='delItem')v.systems[i].items.splice(j,1)
  if(op==='manual'||op==='device'){
   const s=v.systems[i]
   addItem(s,'',0,'szt.',op==='device')
   if(op==='device'&&s.type!=='Inne'){
    const kind=({'Multisplit':'Agregat Multi Split','Rekuperacja':'Rekuperator','Klimatyzacja kanałowa':'Klimatyzator kanałowy','Split':'Klimatyzator Split'})[s.type]||s.type
    Object.assign(s.items.at(-1),{named:true,kind,name:kind,marka:'',seria:'',color:'',moc_kw:'',tank:'',kod:''})
   }
  }
  draw()
  if(['new','copy','view','revise','variant','jump'].includes(op))root.scrollIntoView()
  if(['add','copySys'].includes(op))root.querySelector('[data-system="'+(v.systems.length-1)+'"]').scrollIntoView({block:'center'})
 }
 if(seed?.catalogSet){
  const fresh=!resume&&q.variants.length===1&&!selected().systems.some(t=>t.items.length)
  if(fresh)q.variants=[]
  index=q.variants.length
  for(const p of seed.catalogSet){
   const type=p.hp?'Pompa ciepła':'Split',v=Q.variant(q.variants.length+1,[type]),s=v.systems[0]
   v.caption=''
   s.rate=p.hp?6:tariff(p)
   addItem(s,Q.productName(p),+p.cena_kat,'szt.',true,p.marka,photoFor(p),p.link)
   attach(s,p)
   q.variants.push(v)
   if(fresh)q.subtitle=type
  }
 }else if(seed){
  const v=selected(),s=Q.system(seed.ventProduct?'Rekuperacja':seed.hp||seed.component?'Pompa ciepła':seed.multiSet?'Multisplit':'Split')
  if(!v.systems.some(t=>t.items.length)){
   v.systems=[s];q.subtitle=s.type;q.title=x.title
  }else v.systems.push(s)
  if(seed.ventProduct){
   if(!seed.ventProduct.device){s.rate=7;s.install=0}
   await CrmVent.add(s,seed.ventProduct)
  }
  else if(seed.component){s.rate=7;s.install=0;Parts.add(s,seed)}
  else if(seed.multiSet)applyMulti(s,seed)
  else{
  s.rate=seed.hp?6:tariff(seed)
  addItem(s,Q.productName(seed),+seed.cena_kat,'szt.',true,seed.marka,photoFor(seed),seed.link)
  attach(s,seed)
  }
 }
 root.onclick=click;root.oninput=edit;root.onchange=change
 draw()
}

let crmNavigation
function setupCrmNavigation(){
 const nav=document.querySelector('body>nav')
 const icons={
  'Pulpit':'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
  'Klienci':'M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a3.5 3.5 0 0 1 0 7 M18 14a5 5 0 0 1 3.5 5v1',
  'Inwestycje':'M3 21h18 M5 21V4h10v17 M15 9h5v12 M8 8h1 M11 8h1 M8 12h1 M11 12h1 M9 21v-5h2v5',
  'Umowy i montaż':'M5 3h10l4 4v14H5z M14 3v5h5 M8 11h7 M8 15l2 2 5-4',
  'Lejek sprzedaży':'M2 4h20l-8 9v6l-4 2v-8z',
  'Kalendarz':'M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1z M7 3v4 M17 3v4 M3 10h18 M8 14h1 M12 14h1 M16 14h1 M8 17h1 M12 17h1',
  'Serwis':'M14 6a5 5 0 0 0-5.8 6.2L2.8 17.6a2.6 2.6 0 0 0 3.6 3.6l5.4-5.4A5 5 0 0 0 18 10l-3.5 3.5-4-4L14 6Z M16 3h5v5',
  'Podwykonawcy':'M3 7h18v13H3z M8 7V4h8v3 M3 12q9 4 18 0 M12 13v3',
  'Poczta':'M3 5h18v14H3z M3 6l9 7 9-7',
  'Zadania':'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6',
  'Oferty':'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h4',
  'Ustawienia':'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h11m4 0h3M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  'Katalog produktów':'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 5l9 5'
 }
 const icon=path=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 nav.id='crm-menu';nav.setAttribute('aria-label','Moduły CRM')
 const links=[...nav.querySelectorAll('button')]
 for(const b of links)b.insertAdjacentHTML('afterbegin',icon(icons[b.textContent]))
 if(typeof ClimatUI!=='undefined')ClimatUI.setup(nav,links)
 const mobile=document.createElement('button')
 mobile.className='mobile-nav';mobile.type='button'
 mobile.setAttribute('aria-controls',nav.id)
 mobile.innerHTML=icon('M3 6h18M3 12h18M3 18h18')+'<span>Menu</span><b></b>'
 nav.before(mobile)
 const toggle=open=>{
  mobile.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('expanded',open)
 }
 toggle(false)
 mobile.onclick=()=>toggle(!nav.classList.contains('expanded'))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('expanded')){toggle(false);mobile.focus()}
 })
 document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!mobile.contains(e.target))toggle(false)})
 function select(name){
  const area=document.querySelector('body>main')
  if(typeof ClimatUI!=='undefined')ClimatUI.select(name,area,area?.dataset.view!==name)
  if(area&&area.dataset.view!==name){
   area.dataset.view=name
   if(typeof ClimatUI==='undefined'&&area.animate&&!document.body.classList.contains('pref-still')&&window.matchMedia('(prefers-reduced-motion:no-preference)').matches)area.animate([{opacity:.7},{opacity:1}],{duration:165,easing:'ease-out'})
  }
  const current=name==='Karta inwestycji'?'Inwestycje':name==='Karta'?'Klienci':name
  for(const b of links){
   if(b.textContent===current)b.setAttribute('aria-current','page')
   else b.removeAttribute('aria-current')
  }
  mobile.querySelector('b').textContent=name==='Karta'?'Karta klienta':name
  toggle(false)
 }
 const taskButton=links.find(b=>b.textContent==='Zadania')
 function assigned(n){
  if(!taskButton)return
  if(n)taskButton.dataset.assigned=n>99?'99+':String(n)
  else delete taskButton.dataset.assigned
  taskButton.title=n?'Zadania · przypisane mi ('+n+')':'Zadania'
  taskButton.setAttribute('aria-label',taskButton.title)
 }
 return {select,assigned}
}

/* Jedna karta dla aplikacji i podglądu offline. */
function caseWorkspace(root,db){
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const stages=['Zapytanie','Kontakt','Wycena','Oferta wysłana','Negocjacje','Zaakceptowana','Montaż','Zrealizowana','Utracona']
 const types=['Oferta','Kontakt','Zadanie','Wizja','Montaż','Dokument','Urządzenie','Serwis','Płatność','Notatka']
 const tabs={'Przegląd':[],Inwestycje:[],Oferty:['Oferta'],'Aktywność':types.concat('Etap'),...(db.mailTrail?{Korespondencja:[]}:{}),Kontakty:['Kontakt'],Notatki:['Notatka'],Dokumenty:['Dokument'],'Urządzenia':['Urządzenie'],Serwis:['Serwis'],Rozliczenia:['Płatność'],'Do przypisania':[]}
 const scopes=['Split','Multisplit','Klimatyzacja kanałowa','Pompa ciepła','Rekuperacja','Inne']
 const money=n=>(n/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})
 const date=t=>new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 let catalogSeed=null
 let client,selected='',tab='Przegląd',page='Karta',error='',busy=false
 const directory={query:'',type:'',sort:'name',group:'all',page:1,scroll:0}
 const offerState={q:'',owner:'',sort:'new',group:'all',limit:20}
 const pipeline=salesState(),planner=planState()
 const flow=typeof CrmWorkflow==='undefined'?null:CrmWorkflow.initial()
 const investmentState={stage:'',scope:'',sort:'date',query:'',group:'all',page:1,scroll:0}
 let fromInvestments=false
 const desk=typeof CrmDashboard==='undefined'?null:CrmDashboard.initial(db)
 let dailyFilter='day',dailyLimit=db.settings?.notifications.limit||5,dailyTimer
 // Tylko bieżący widok przechowuje funkcje. W historii pozostają identyfikatory i stan filtrów.
 const screens={'Umowy i montaż':flow,'Klienci':directory,'Inwestycje':investmentState,'Oferty':offerState,'Lejek sprzedaży':pipeline,
  'Kalendarz':planner.calendar,'Zadania':planner.tasks,'Pulpit':desk}
 const trail=typeof CrmTrail!=='undefined'?CrmTrail.attach(root,{scope:db.viewScope,path:routePath,open:restoreView,busy:()=>busy}):null
 root.crmTrail=trail
 function routePath(route,sub){
  const home={label:'Pulpit',to:{page:'Pulpit'}},name=route.page
  if(name==='Karta'||name==='Oferta'){
   const c=db.clients.find(c=>c.id===route.id),x=db.investments.find(x=>x.id===route.job&&x.client_id===route.id)
   const result=[{label:'Klienci',to:{page:'Klienci'}}]
   const card=(job='')=>({page:'Karta',id:route.id,job,tab:'Przegląd'})
   if(c)result.push({label:c.name,to:card()})
   if(x)result.push({label:x.title,to:card(x.id)})
   if(name==='Oferta')result.push({label:sub?.title||'Oferta'})
   else if(route.tab!=='Przegląd')result.push({label:route.tab})
   return result
  }
  if(name==='Pulpit')return [home]
  const top={label:name,to:{page:name}}
  if(name==='Poczta'&&sub){
   const list={...sub,uid:null,validity:null,subject:'',bound:null,wide:false,plain:false}
   const rootBox={box:sub.box,folder:'inbox'}
   const result=[{...top,sub:rootBox},{label:sub.folderLabel||'Odebrane',to:top.to,sub:list}]
   if(sub.uid)result.push({label:sub.subject||'Wiadomość'})
   return result
  }
  if(sub?.caption){
   const result=[{...top,sub:sub.parent||null}]
   result.push({label:sub.caption})
   return result
  }
  return [home,top]
 }
 function rememberPage(target){
  if(!trail)return
  const p=page,route=p==='Karta'?{page:p,id:client?.id,job:selected||'',tab}:{page:p}
  trail.enter(route,()=>({
   filters:screens[p]||null,day:p==='Kalendarz'?db.calendarDay:null,
   focus:p==='Zadania'?root.querySelector('[data-task-focus]')?.taskRef:null,
   fromInvestments:p==='Karta'&&fromInvestments,returnId:p==='Karta'?desk?.returnId:null
  }),!!target)
 }
 function restoreView(item){
  const {route:r,screen:s={},sub}=item
  const c=r.id&&db.clients.find(c=>c.id===r.id&&!c.merged_into)
  const x=c&&r.job&&db.investments.find(x=>x.id===r.job&&x.client_id===c.id)
  const target=screens[r.page]
  if(target&&s.filters){
   if(r.page==='Klienci')delete target.owner
   const weights=pipeline.weights
   Object.assign(target,structuredClone(s.filters))
   if(r.page==='Lejek sprzedaży'&&!item.reloaded)pipeline.weights=weights
  }
  if(s.day)db.calendarDay=s.day
  if(r.page==='Zadania'&&s.focus)planner.tasks.focus=s.focus
  error='';catalogSeed=null
  if(desk)desk.returnId=s.returnId||null
  fromInvestments=!!s.fromInvestments
  if(r.page==='Karta'||r.page==='Oferta'){
   if(!c||r.job&&!x||r.page==='Oferta'&&!x){
    if(c)open(c.id)
    else navigate('Klienci')
    if(typeof notice!=='undefined')notice.textContent='Ta karta nie jest już dostępna.'
    return
   }
   if(r.page==='Oferta'){
    const id=sub?.series?null:sub?.record||r.record
    const a=id&&db.actions.find(a=>a.id===id&&a.client_id===c.id&&a.investment_id===x.id&&a.quote)
    if(!id||a){
     page=r.directory?'Oferty':'Karta'
     return startQuote(x,a||null)
    }
    if(typeof notice!=='undefined')notice.textContent='Ta wersja oferty nie jest już dostępna.'
   }
   return open(c.id,x?.id||'',r.tab||'Oferty')
  }
  if(typeof active!=='undefined')active=r.page
  page=r.page;tab='Przegląd';selected='';client=null
  render(page==='Poczta'&&sub?{...sub,restore:true,mail:!!sub.uid}:undefined)
 }
 function refreshAgenda(agenda,now){
  // Przelicz terminy lokalnie. Odświeżenie nie może zamknąć okna ani kreatora.
  let at=+new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
  for(const a of agenda){
   for(const t of [Date.parse(a.due_at),Date.parse(a.ends_at)])if(t>=now&&t<at)at=t
  }
  const view=root.querySelector(page==='Zadania'?'.ops-view':'#d2,.dash-grid')
  function tick(){
   if(!view.isConnected||!root.contains(view)||!['Pulpit','Zadania'].includes(page))return
   if(busy||document.hidden||root.querySelector('dialog[open]')||root.contains(document.activeElement)){
    dailyTimer=setTimeout(tick,5000)
    return
   }
   render()
  }
  dailyTimer=setTimeout(tick,Math.max(100,at-Date.now()+100))
 }
 const current=()=>db.investments.find(x=>x.id===selected&&x.client_id===client?.id)
 const cases=()=>db.investments.filter(x=>x.client_id===client?.id)
 const actions=()=>db.actions.filter(x=>x.client_id===client?.id&&(!selected||x.investment_id===selected))
 const pending=a=>a.filter(x=>!x.done&&x.due_at).sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at))
 const button=(label,cmd,value='',cls='')=>`<button type="button" class="${cls}" data-cmd="${cmd}" data-key="${esc(value)}">${esc(label)}</button>`
 const empty=t=>'<p class="cx-empty">'+esc(t)+'</p>'
 const opts=(arr,v)=>arr.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')
 const latest=x=>investmentOffer(db.actions.filter(a=>a.investment_id===x.id&&a.client_id===x.client_id))
 function project(x){
  const offer=latest(x)
  return `<button class="cx-project" data-cmd="pick" data-key="${esc(x.id)}"><span class="cx-row"><b>${esc(x.title)}</b><em>${esc(x.stage)}</em></span>
   <span class="cx-sub">${esc(x.address)}</span><span class="cx-row"><span>${x.scope.map(s=>'<i>'+esc(s)+'</i>').join(' ')}</span><strong>${Quote.price(offer)}　›</strong></span></button>`
 }
 // Zakres karty jest wyznaczany przez identyfikatory klienta i inwestycji.
 function linkedRecords(cards){
  const valid=cards.filter(i=>i.client_id===client.id)
  const service=typeof ServiceDesk!=='undefined'&&ServiceDesk.clientView
   ?ServiceDesk.clientView(db,client,valid,button,esc):null
  const warning=service?.warning??'<p role="alert">Nie wczytano serwisu. Odśwież stronę, aby zobaczyć urządzenia i wizyty.</p>'
  const plans=new Map((db.plans||[]).map(p=>[p.id,p]))
  const firms=new Map((db.contractors||[]).map(c=>[c.id,c.name]))
  const jobs=valid.flatMap(i=>{
   const p=plans.get(i.id)
   if(!p||!db.actions.some(a=>a.id===p.offer_id&&a.investment_id===i.id&&a.client_id===client.id&&a.accepted_variant!=null&&a.accepted_variant===p.variant&&a.quote))return []
   const firm=firms.get(p.contractor_id)||p.contractor
   const ref=[p.basis,p.document_ref].filter(Boolean).join(' · ')
   const place=[i.title,i.address].filter(Boolean).join(' · ')
   const view=(label,info)=>'<div class="cx-line case-record"><div><small>'+esc(place)+'</small><b>'+esc(label)+'</b><span>'+esc(info)+'</span></div>'+button('Realizacja','installation',i.id)+'</div>'
   const state=p.finished?'Montaż zakończony':p.confirmed?'Montaż potwierdzony':'Wstępny termin montażu'
   const brief=()=>view(state,[p.scheduled_at&&date(p.scheduled_at),firm].filter(Boolean).join(' · '))
   return [{p,ref,view,brief,investment_id:i.id,client_id:client.id,kind:'Montaż',done:p.finished,created_at:p.scheduled_at}]
  })
  const activity=[...(service?.activity||[]),...jobs.filter(j=>j.created_at)]
  const payments=jobs.filter(j=>j.p.paid_cents>0).map(j=>j.view('Wpłacono na poczet zaliczki · '+money(j.p.paid_cents),j.p.paid_on?.split('-').reverse().join('.')||'')).join('')
  const documents=jobs.filter(j=>j.ref).map(j=>j.view(j.ref,'Podstawa sprzedaży z realizacji')).join('')
  return {activity,warning,service,documents,payments}
 }
 function showService(cmd,key,slot=''){
  const direct=['serviceOpen','serviceVisit'].includes(cmd)
  const system=direct?db.svcSystems?.find(s=>s.id===key):null
  const job=direct?system?.investment_id:key
  const x=db.investments.find(i=>i.id===job)
  if(cmd!=='servicePage'&&(!x||!db.clients.some(c=>c.id===x.client_id)||
   (page==='Karta'&&(client?.id!==x.client_id||selected&&selected!==x.id)))){
   error='Nie znaleziono systemu lub inwestycji na tej karcie. Odśwież dane.'
   render();error='';return
  }
  db.svcTarget=cmd==='servicePage'?{group:key}:{
   job:x.id,system:system?.id,group:cmd==='serviceImport'?'import':'all',
   intent:cmd==='serviceNew'?'new':['serviceVisit','serviceSchedule'].includes(cmd)?'visit':'',slot
  }
  return navigate('Serwis')
 }
 let visibleMail=[]
 const mailSlot=(html='')=>db.mailTrail?'<div data-mail-progress class="crm-mail-scope" role="status" hidden></div><div data-mail-trail>'+html+'<small role="status">Wczytuję korespondencję…</small></div>':html
 function mailLine(m,index){
  const sender=m.both?'Obie skrzynki':m.box==='personal'?'Imienna · tylko Ty':'Zespołowa'
  const offers=(m.offer_ids||[]).map(id=>db.actions.find(a=>a.id===id)?.title).filter(Boolean)
  const kind=offers.length?'Oferta wysłana':m.direction==='sent'?'E-mail wysłany':'E-mail odebrany'
  return '<div class="cx-line crm-mail-event"><div><small>'+esc(kind+' · '+sender)+'</small><b>'+esc(m.subject||'(bez tematu)')+'</b>'+
   (offers.length?'<small>'+esc(offers.join(' · '))+'</small>':'')+'<span>'+esc(date(m.occurred_at))+' · '+(m.origin==='imap'?'Dopasowano po adresie e-mail':(m.automatic?'Nadawca · ':'Powiązanie · ')+esc(m.actor_name))+'</span></div>'+'<div class="cx-buttons">'+button('Otwórz e-mail','mailEvent',String(index))+
   (db.team&&m.direction==='received'&&!client.archived_at&&tab==='Korespondencja'&&cases().length ? button('Przypisz do umowy','mailAgreement',String(index)):'')+'</div></div>'
 }
 async function populateMail(slot,other,refresh=false){
  if(slot.mailBusy)return
  const x=current(),view=tab
  slot.mailBusy=true
  const progress=slot.previousElementSibling
  if(db.importStatus&&progress?.hasAttribute('data-mail-progress')&&!progress.finished&&!progress.loading){
   progress.loading=true
   db.importStatus(client.id).then(rows=>{
    const pending=rows.some(r=>r.state==='pending'),blocked=rows.some(r=>r.state==='blocked')
    progress.textContent=blocked?'Wstrzymano import. Sprawdź adres e-mail i ewentualne duplikaty kart.':pending?'Trwa wyszukiwanie wcześniejszej korespondencji. Możesz zamknąć kartę.':''
    progress.hidden=!pending&&!blocked
    progress.finished=!pending
   }).catch(()=>{}).finally(()=>{progress.loading=false})
  }
  if(!refresh){
   visibleMail=[]
   slot.updateMessages=()=>populateMail(slot,other,true)
  }
  try{
   const messages=await db.mailTrail(client.id,x?.id,view==='Przegląd')
   const unique=new Map()
   for(const m of messages){
    const key=m.message_id?JSON.stringify([m.message_id,m.subject,m.direction]):m.id
    const old=unique.get(key)
    if(!old)unique.set(key,m)
    else if(old.box!==m.box){
     const preferred=old.origin==='crm'?old:m.origin==='crm'?m:old.box==='shared'?old:m
     unique.set(key,{...preferred,both:true})
    }
   }
   const records=Array.from(unique.values())
   if(!slot.isConnected)return
   if(refresh&&slot.loaded&&visibleMail.length===records.length&&records.every((r,i)=>r.id===visibleMail[i]?.id&&r.both===visibleMail[i]?.both))return
   visibleMail=records;slot.loaded=true
   const rows=records.map((m,i)=>({created_at:m.occurred_at,mailIndex:i}))
   const history=view==='Korespondencja'?rows:[...other,...rows].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
   const count=root.querySelector('[data-trail-count]')
   const filters=root.querySelector('[data-mail-direction]')
   if(filters){
    const inbox=records.filter(m=>m.direction==='received').length
    for(const b of filters.querySelectorAll('button')){
     const t=b.dataset.scope
     b.querySelector('span').textContent=t==='sent'?records.length-inbox:t==='received'?inbox:records.length
     b.onclick=()=>{slot.direction=t;slot.depth=60;paint()}
    }
   }
   function paint(){
    const scope=slot.direction||'all'
    const list=scope==='all'?history:rows.filter(r=>records[r.mailIndex].direction===scope)
    if(count)count.textContent=list.length
    if(filters)for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.scope===scope))
    const limit=slot.depth||(view==='Przegląd'?4:60)
    slot.innerHTML=list.slice(0,limit).map(a=>a.mailIndex==null?line(a):mailLine(records[a.mailIndex],a.mailIndex)).join('')||
     empty(view==='Korespondencja'?(x?'Brak wiadomości przypisanych do tej inwestycji. Zobacz całą korespondencję klienta.':scope!=='all'?'Brak wiadomości w tym widoku.':'Brak powiązanych wiadomości. W Poczcie możesz też przypisać wiadomość ręcznie.'):'Brak wcześniejszych wpisów.')
    if(view!=='Przegląd'&&list.length>limit){
     const more=document.createElement('button');more.type='button';more.textContent='Pokaż starsze wpisy'
     more.onclick=()=>{slot.depth=limit+60;paint()};slot.append(more)
    }
   }
   paint()
  }catch{if(slot.isConnected)slot.querySelector('[role=status]')?.replaceChildren('Nie udało się odczytać historii poczty. Otwórz ponownie zakładkę.')}finally{slot.mailBusy=false}
 }
 function line(a){
   if(typeof a.brief==='function')return a.brief()
   if(!a.investment_id&&db.events?.includes(a))return '<div class="cx-line"><div><small>'+esc(a.kind)+(a.assignee_id?' · '+esc(taskAssignment(db,a)):a.is_personal?' · Tylko dla mnie':'')+'</small><b>'+esc(a.title)+'</b><span>'+date(a.due_at)+(a.ends_at?' – '+date(a.ends_at):'')+'</span><small>'+esc(a.location)+'</small></div><div class="cx-buttons">'+button('Edytuj','editEvent',a.id)+button(a.done?'Przywróć':'Wykonano','doneEvent',a.id)+'</div></div>'
   const x=db.investments.find(x=>x.id===a.investment_id)
   if(!x)return ''
   const late=!a.done&&a.due_at&&Date.parse(a.due_at)<Date.now()
   return `<div class="cx-line"><div><small>${esc(a.kind)}　·　${esc(x.title)}</small><b>${esc(a.title)}</b>${a.assignee_id?'<small>'+esc(taskAssignment(db,a))+'</small>':''}${db.share&&page==='Karta'&&a.id?'<small data-credit="' + esc(a.id) + '"></small>':''}
    <span class="${late?'cx-late':''}">${a.contacted_at?'Kontakt wykonany · ':a.done?(a.source_key?.startsWith('follow:')?'Zamknięto · termin ':'Wykonano · termin '):late?'Po terminie · ':''}${date(a.contacted_at||a.due_at||a.created_at)}</span></div>
    ${a.quote?quoteActions(a):a.amount_cents!=null?'<strong>'+money(a.amount_cents)+'</strong>':''}
    ${a.serviceSystem?button('Serwis','serviceOpen',a.serviceSystem):a.installation?button('Realizacja','installation',x.id):a.due_at&&!a.done?button('Wykonano','done',a.id):''}${page!=='Karta'||!selected?button('Otwórz','pick',x.id):''}</div>`
 }
 function schedule(id,kind,day){
  const x=db.investments.find(t=>t.id===id)
  if(kind==='Serwis')return showService('serviceSchedule',id,planDefaultTime(day))
  open(x.client_id,id)
  if(kind==='Montaż'&&installationData(db,x)){
   editInstallation(db,x,root.querySelector('dialog'),esc,render)
   const slot=root.querySelector('[name=slot]')
   if(!slot.value)slot.value=planDefaultTime(day)
  }else{
   form('activity',kind)
   const field=root.querySelector('[name=due_at]')
   if(field)field.value=planDefaultTime(day)
  }
 }
 function workflowGo(key,r,docId){
  if(key==='urgent'){
   active='Umowy i montaż'
   Object.assign(flow,CrmWorkflow.initial(),{mode:r==='debt'?'payments':'docs',filter:r==='debt'?'late':r})
   navigate(active);return
  }
  if(key==='install'){
   if(!r.c.archived_at&&installationData(db,r.x))editInstallation(db,r.x,root.querySelector('dialog'),esc,render)
   return
  }
  const section=({payments:'Rozliczenia',service:'Serwis',documents:'Dokumenty',read:'Dokumenty',proof:'Dokumenty'})[key]||'Przegląd'
  active='Klienci'
  open(r.c.id,r.x.id,section)
  if(docId)root.querySelector('[data-crm-documents]')?.openRecord?.(docId,key==='proof')
 }
 function render(productKey){
  clearTimeout(dailyTimer)
  rememberPage(productKey)
  if(typeof crmNavigation!=='undefined')crmNavigation.assigned(taskCount(db))
  let timedAgenda
  if(typeof crmNavigation!=='undefined')crmNavigation.select(page==='Karta'&&selected?'Karta inwestycji':page)
  if(page==='Umowy i montaż'){
   root.innerHTML='<div class="cx"><div data-operations></div><dialog></dialog></div>'
   const slot=root.querySelector('[data-operations]')
   if(!flow||!db.workflow){slot.textContent='Rejestr wymaga połączenia z bazą CRM. Odśwież dane.';return}
   CrmWorkflow.mount(slot,{db,esc,go:workflowGo},flow,'page')
   return
  }
  if(['Lejek sprzedaży','Kalendarz','Zadania','Podwykonawcy','Serwis'].includes(page)){
   if(page==='Zadania'&&productKey?.task)Object.assign(planner.tasks,planState().tasks,{focus:productKey})
   operationsPage(page,{root,db,esc,button,stages,line,latest,update,render,schedule,pipeline,planner})
   if(page==='Zadania')refreshAgenda(pending([...db.actions,...serviceAgenda(db),...installationAgenda(db),...(db.events||[])]),new Date())
   if(error){const msg=document.createElement('p');msg.setAttribute('role','alert');msg.textContent=error;root.querySelector('.ops-view')?.prepend(msg);error=''}
   return
  }
  if(page==='Poczta'){
   if(typeof CrmMailbox!=='undefined'&&db.mailbox)return CrmMailbox.show(root,db,esc,(id,section,reply)=>{
    if(reply)return assignAgreement(id,reply)
    open(id,'',section)
   },productKey||'',source=>form('newClient',null,false,source))
   root.innerHTML='<div class="cx"><article>Nie wczytano poczty. Odśwież CRM po zapisaniu pracy.</article></div>';return
  }
  if(page==='Ustawienia'){
   if(typeof CrmSettings!=='undefined'&&db.settings)return CrmSettings.show(root,db)
   root.innerHTML='<div class="cx"><article>Nie wczytano panelu. Odśwież CRM po zapisaniu pracy.</article></div>';return
  }
  if(page==='Katalog produktów'&&db.splits)return splitCatalogue(root,db,esc,p=>chooseProject(db.investments,p,true),productKey)
  const x=current(),items=actions().sort((a,b)=>b.created_at.localeCompare(a.created_at)),todo=pending([...items,...serviceAgenda(db).filter(t=>t.client_id===client?.id&&(!x||x.id===t.investment_id)),...installationAgenda(db).filter(t=>t.client_id===client?.id&&(!x||x.id===t.investment_id))])
  const list=db.investments
  let content='',otherEntries=[]
  if(page==='Oferty')return offerDirectory(root,db,esc,button,quoteActions,offerState,(x,r)=>startQuote(x,null,null,r))
  else if(page==='Klienci')content=customerList(esc,button,directory)
  else if(page==='Inwestycje')content=investmentDirectory(stages,scopes,esc,button,investmentState)
  else if(page==='Pulpit'){
    const all=pending([...db.actions,...serviceAgenda(db),...installationAgenda(db),...(db.events||[])])
    const now=new Date()
    timedAgenda={all,now}
    content=desk?'<div id="d2"></div>':(typeof ServiceDesk!=='undefined'?ServiceDesk.summary(db,button):'<p role="alert">Nie wczytano modułu Serwis. Odśwież stronę, aby zobaczyć przeglądy i wizyty.</p>')+dailyDashboard(db,all,stages,esc,button,dailyFilter,dailyLimit,now)
  }else if(client){
    const unlinked=(db.legacy||[]).filter(a=>a.client_id===client.id&&!db.actions.some(e=>e.client_id===client.id&&e.source_key===a.source_key))
    const allCases=cases(),cards=allCases.filter(i=>!selected||i.id===selected)
    const overview=tab==='Przegląd'
    const hasCases=allCases.length>0
    const linked=linkedRecords(cards)
    const timeline=[...items,...linked.activity].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
    const owner=clientOwner(client,db)
    const contact=clientPhone(client,esc),mail=clientEmail(client,esc)
    let details=''
    if(tab==='Korespondencja'&&db.mailTrail){
      details='<div class="cx-row client-section"><h2>Korespondencja <em data-trail-count>…</em></h2><div class="cx-buttons">'+
       (mail?button('Szukaj w poczcie','clientMail'):'')+(!client.archived_at?button('Napisz','mailNew','','cx-main'):'')+'</div></div>'+
       (x?'<div class="crm-mail-scope">Zakres obejmuje tylko tę inwestycję. '+button('Cała korespondencja klienta','allClientMail')+'</div>':'')+
       '<div class="crm-mail-filter" data-mail-direction role="group" aria-label="Kierunek korespondencji">'+
        [['all','Wszystkie'],['received','Odebrane'],['sent','Wysłane']].map(([key,title])=>'<button type="button" data-scope="'+key+'" aria-pressed="'+(key==='all')+'">'+title+' <span>…</span></button>').join('')+'</div>'+mailSlot()
    }else if(!hasCases&&tab==='Aktywność'&&db.mailTrail){
      details='<h2>Aktywność <em data-trail-count>…</em></h2>'+mailSlot()
    }else if(!hasCases&&client.archived_at){
      details=empty('Brak inwestycji na tej karcie.')
    }else if(!hasCases&&tab!=='Do przypisania'){
      details='<div class="first-case"><h2>Dodaj pierwszą inwestycję</h2><p>Wpisz miejsce montażu i zakres prac. Do inwestycji przypiszesz ofertę, rozmowy i terminy.</p>'+button('+ Dodaj inwestycję','newCase','','cx-main')+'</div>'
    }else if(tab==='Kontakty'){
      details=investmentContacts(items,line,button)
    }else if(overview||tab==='Inwestycje'){
      if(x)details=selectedInvestment(x,items,stages,esc,button)+salesLossInfo(x,esc,button)+WorkPlan.panel(x,esc,button,client.archived_at)
      if(overview){
       const visible=todo.slice(0,3)
       details+='<div class="cx-row client-section"><h2>Najbliższe działania <em>'+todo.length+'</em></h2>'+button('+ Zadanie','activity','Zadanie')+'</div>'+
        (visible.map(line).join('')||empty('Brak zaplanowanych działań.'))+
        (todo.length>3?'<details class="other-tasks"><summary>Pozostałe terminy ('+(todo.length-3)+')</summary>'+todo.slice(3).map(line).join('')+'</details>':'')
      }
      if(!x)details+='<div class="cx-row client-section"><h2>Inwestycje ('+cards.length+')</h2>'+(client.archived_at?'':button('+ Inwestycja','newCase'))+'</div>'+cards.map(i=>project(i)+WorkPlan.panel(i,esc,button,client.archived_at,cards.length>1)).join('')
      if(x)details+=offerPanel(items)+installationPanel(db,x,esc,date,button)
      if(overview){
       const history=timeline.filter(a=>(a.done||!a.due_at&&!a.brief)&&(!x||!a.quote)).slice(0,4)
       otherEntries=history
       details+='<div class="cx-row client-section"><h2>Ostatnie wpisy</h2>'+button('Cała aktywność','tab','Aktywność')+'</div>'+mailSlot(history.map(line).join('')||empty('Brak wcześniejszych wpisów.'))
      }
    }else if(tab==='Do przypisania'){
      details=unlinked.map(a=>`<div class="cx-line"><div><small>${esc(a.kind)}</small><b>${esc(a.title)}</b></div>${button('Przypisz','link',a.source_key)}</div>`).join('')||empty('Wszystkie wpisy przypisane.')
    }else if(tab==='Serwis'||tab==='Urządzenia'){
      const old=items.filter(a=>tabs[tab].includes(a.kind))
      details=linked.service?.page(tab)||linked.warning
      if(old.length)details+='<h2>Wcześniejsze wpisy bez przypisania do systemu</h2>'+old.map(line).join('')
    }else{
      const data=(tab==='Aktywność'?timeline:items).filter(a=>tabs[tab].includes(a.kind))
      if(tab==='Aktywność')otherEntries=data
      const shortcut={Notatki:'Notatka',Dokumenty:'Dokument',Rozliczenia:'Płatność'}
      const add=tab==='Rozliczenia'&&db.workflow&&cards.some(i=>installationData(db,i))?null:shortcut[tab]
      const title=tab==='Rozliczenia'?'Ręcznie zarejestrowane wpłaty':tab==='Dokumenty'?'Ręczne wpisy o dokumentach':tab
      const extra=tab==='Rozliczenia'&&db.workflow?'<div data-ledger></div>'+(linked.service?.charges()||''):tab==='Rozliczenia'?
       (linked.payments?'<h2>Zaliczki z realizacji</h2>'+linked.payments+'<p>Wpłaty wpisane ręcznie i zaliczki z realizacji są pokazane osobno. Mogą dotyczyć tej samej płatności.</p>':'')+(linked.service?.charges()||''):
       tab==='Dokumenty'?(linked.service?.documents?.()||'')+(linked.documents?'<h2>Umowy i OWS z realizacji</h2>'+linked.documents:''):''
      details=(['Aktywność','Rozliczenia','Dokumenty'].includes(tab)?linked.warning:'')+extra+
       '<div class="cx-row client-section"><h2>'+title+' <em data-trail-count>'+data.length+'</em></h2>'+(add?button('+ Dodaj wpis','activity',add):tab==='Aktywność'?button('+ Działanie','entry','Kontakt'):'')+'</div>'+
       (tab==='Aktywność'?mailSlot(data.map(line).join('')||empty('Brak wpisów w tym zakresie.')):data.map(line).join('')||empty(tab==='Rozliczenia'?'Brak ręcznie zarejestrowanych wpłat.':tab==='Dokumenty'?'Brak dodatkowych dokumentów.':'Brak wpisów w tym zakresie.'))
    }
    if(hasCases&&overview){
     if(linked.warning)details=linked.warning+details
     else if(x)details=ServiceDesk.panel(db,x,button,esc)+details
    }
    if(db.settle&&x&&['Przegląd','Inwestycje','Rozliczenia'].includes(tab)){
     details='<div class="fin-action">'+button('Wynik inwestycji','jobResult',x.id)+'<small>Koszty i faktury podwykonawców · prywatne</small></div>'+details
    }else if(db.settle&&!x&&tab==='Rozliczenia'&&hasCases)details='<p>Wybierz inwestycję w polu „Zakres”, aby otworzyć jej prywatne koszty.</p>'+details
    if(db.team&&hasCases&&tab==='Dokumenty')details='<section data-crm-documents></section>'+details
    const nav=Object.keys(tabs).filter(t=>t==='Do przypisania'?unlinked.length:hasCases||t==='Przegląd'||db.mailTrail&&['Aktywność','Korespondencja'].includes(t))
    const tools=lifeTools(db,client,button)
    const quick=hasCases?(db.team?button('Umowy i dokumenty','tab','Dokumenty'):'')+button('Zaplanuj kontakt','activity','Kontakt')+button('+ Notatka','activity','Notatka')+button('+ Nowa oferta','quote','','cx-main'):''
    const scope=hasCases?'<div class="inv-context"><label class="cx-filter">Zakres <select data-filter><option value="">Wszystkie inwestycje ('+allCases.length+')</option>'+allCases.map(i=>'<option value="'+esc(i.id)+'" '+(selected===i.id?'selected':'')+'>'+esc(i.title)+(i.address&&!i.title.includes(i.address)?' · '+esc(i.address):'')+'</option>').join('')+'</select></label>'+(x&&!client.archived_at?button('+ Inwestycja','newCase'):'')+'</div>':''
    const sidebar='<aside><h2>'+(client.client_type==='company'?'Dane firmy':'Osoba prywatna')+'</h2>'+
      (client.nip?'<small>NIP</small>'+esc(client.nip):'')+
      '<small>Źródło pozyskania</small>'+esc(client.lead_source||'Nie określono')+
      (client.contact_person?'<small>Osoba kontaktowa</small>'+esc(client.contact_person):'')+
      '<small>Telefon</small>'+(contact||'—')+'<small>E-mail</small>'+(mail||'—')+
      '<small>'+(client.client_type==='company'?'Adres siedziby':'Adres klienta')+'</small>'+(esc(client.address)||'—')+
      (db.mailbox?'<div class="cx-buttons crm-client-mail">'+(!client.archived_at?button('Napisz e-mail','mailNew','','cx-main'):'')+(db.mailTrail?button('Korespondencja','tab','Korespondencja'):mail?button('Pokaż korespondencję','clientMail'):'')+'</div>':'')+
      (client.notes?'<h2>Informacje o kliencie</h2><div class="client-notes">'+esc(client.notes)+'</div>':'')+
      (hasCases?'<h2>Szybkie działania</h2><div class="cx-buttons">'+['Zadanie','Wizja','Montaż','Serwis','Dokument','Urządzenie','Płatność','Notatka'].map(t=>t==='Serwis'||t==='Urządzenie'?button(t==='Serwis'?'Serwis':'Urządzenia','tab',t==='Serwis'?'Serwis':'Urządzenia'):t==='Montaż'&&x&&installationData(db,x)?button(t,'installation',x.id):t==='Dokument'&&db.team?button('Dokumenty','tab','Dokumenty'):button(t,'activity',t)).join('')+'</div>':'')+
      (db.old?button('Poprzednia karta','old'):'')+'</aside>'
    const back=(desk?.returnId===client.id?button('← Pulpit','deskBack'):'')+(x?button('Karta klienta','client',client.id):'')+(fromInvestments?button('← Inwestycje','backInvestments'):button('← Lista klientów','backClients'))
    const more=tools?'<details class="ui-tools"><summary aria-label="Więcej działań na karcie" title="Więcej działań">•••</summary><div>'+tools+'</div></details>':''
    const badge=typeof ClimatUI!=='undefined'?'<div class="ui-client-avatar" aria-hidden="true">'+esc(ClimatUI.initials(client.name))+'</div>':''
    content='<div class="ui-card-top">'+back+'</div>'+
     '<div class="cx-head client-head"><div class="cx-row"><div class="ui-identity">'+badge+'<div><h1>'+esc(client.name)+'</h1><span>'+esc([client.client_type==='company'?'Firma':'Osoba prywatna',owner==='Do przydzielenia'?owner:owner?'Opiekun · '+owner:''].filter(Boolean).join('　·　'))+'</span>'+
     ((contact||mail)?'<div class="client-links">'+[contact,mail].filter(Boolean).map(s=>'<div>'+s+'</div>').join('')+'</div>':'')+'</div></div><div class="ui-client-actions"><div class="cx-buttons">'+quick+'</div>'+more+'</div></div></div>'+ 
     (db.share?CrmCollaboration.bar(db,client,esc,button):'')+
     '<div class="cx-tabs">'+nav.map(t=>button(t+(t==='Do przypisania'?' ('+unlinked.length+')':''),'tab',t,tab===t?'cx-on':'')).join('')+'</div>'+
     '<div class="cx-grid client-grid">'+sidebar+'<article>'+lifeStatus(db,client,button,esc)+scope+details+'</article></div>'
  }
  root.innerHTML=`<div class="cx">${error?'<p role="alert">'+esc(error)+'</p>':''}${content}<dialog></dialog></div>`
  if(page==='Karta'&&db.share&&client)CrmCollaboration.credits(root,db,client)
  const depositSlot=root.querySelector('[data-ip-deposit]')
  if(depositSlot&&page==='Karta'&&client&&current())renderInstallment(depositSlot,db,current(),esc)
  const ledger=root.querySelector('[data-ledger],[data-ip-balance]')
  if(ledger&&flow&&page==='Karta'&&client&&db.workflow)CrmWorkflow.mount(ledger,{db,esc,go:workflowGo},flow,ledger.hasAttribute('data-ledger')?'card':'summary',selected,client.id)
  const docs=root.querySelector('[data-crm-documents]')
  if(docs&&page==='Karta'&&client)CrmDocuments.mount(docs,documentContext(client),current())
  const slot=root.querySelector('[data-mail-trail]')
  if(page==='Karta'&&slot&&db.mailTrail)populateMail(slot,otherEntries)
  if(timedAgenda){
   if(desk)CrmDashboard.mount({root,db,esc,stages,state:desk,...timedAgenda})
   if(flow&&db.workflow){
    const reminder=document.createElement('div')
    const top=root.querySelector('#d2 .d2-top,.dash-head')
    if(top){top.after(reminder);CrmWorkflow.mount(reminder,{db,esc,go:workflowGo},flow,'home')}
   }
   refreshAgenda(timedAgenda.all,timedAgenda.now)
  }
  if(page==='Inwestycje')bindInvestments(root,db,stages,esc,button,investmentState)
  if(page==='Klienci')bindCustomerList(root,db,stages,esc,button,directory)
 }
 const followFor=a=>db.actions.find(t=>!t.done&&t.investment_id===a.investment_id&&t.kind==='Kontakt'&&t.source_key?.startsWith('follow:'+a.id+':'))
 function assignAgreement(id,reply){
  if(reply.client_id!==id||reply.direction!=='received'||!reply.id)return
  active='Klienci';open(id,'','Dokumenty')
  const slot=root.querySelector('[data-crm-documents]')
  if(slot)slot.assignReply?.(reply)
  else CrmDialog.notice('Najpierw dodaj inwestycję i umowę na karcie klienta.')
 }
 function documentContext(customer){
  return {db,client:customer,esc,root,request,alive:()=>workspace===instance&&session?.user?.id===db.calendarOwner,
   readMail:trail=>{active='Poczta';navigate('Poczta',{box:trail.box,trail})},
   mail:(packet,box)=>{active='Poczta';navigate('Poczta',{packet,box})}
  }
 }
 function quoteActions(a){
  const accepted=db.actions.some(b=>b.investment_id===a.investment_id&&b.accepted_variant!=null)
  const owner=db.clients.find(c=>c.id===a.client_id)
  const prices=investmentPrices(a)
  if(!prices.length||!a.quote.variants.every(readableVariant)){
   const canOpen=prices.length&&a.accepted_variant!=null&&db.team&&!owner?.archived_at&&!owner?.merged_into
   return '<strong>'+esc(Quote.price(a))+'</strong><em>Brak pełnych danych jednego z wariantów. Sprawdź ofertę przed wysyłką.</em>'+
    (canOpen?button('Umowa i dokumenty','contractDocs',a.id):'')
  }
  if(owner?.archived_at||owner?.merged_into)return '<strong>'+Quote.price(a)+'</strong><div class="cx-buttons">'+button('Podgląd i wersje','openQuote',a.id)+button('Pobierz PDF','offerPdf',a.id)+'</div><em>Klient w archiwum</em>'
  const contact=followFor(a),chosen=a.quote.variants?.[a.accepted_variant]
  return '<strong>'+Quote.price(a)+'</strong><div class="cx-buttons">'+button('Podgląd i wersje','openQuote',a.id)+button('Pobierz PDF','offerPdf',a.id)+button(db.mailbox?'Wyślij ofertę':'Przygotuj e-mail','compose',a.id,db.mailbox?'cx-main':'')+
   (a.sent_at?'<em>Wysłana · '+date(a.sent_at)+'</em>':'')+
   (chosen&&db.team?button('Umowa i dokumenty','contractDocs',a.id):'')+(chosen?'<em>Zaakceptowano · '+esc(chosen.name)+'</em>':accepted?'':(a.sent_at?button(contact?'Zmień termin kontaktu':'Zaplanuj kontakt','follow',a.id):button('Oznacz jako wysłaną','sent',a.id,'cx-main'))+button('Akceptuj wariant','accept',a.id))+'</div>'
 }
 function offerPanel(items){
  const offers=items.filter(a=>a.quote)
  if(!offers.length)return ''
  const a=offers.find(o=>o.accepted_variant!=null)||offers[0],follow=followFor(a)
  return '<section class="offer-panel"><small>'+(a.accepted_variant!=null?'Zaakceptowana oferta':'Najnowsza oferta')+'</small><div class="cx-row"><h2>'+esc(a.title)+'</h2>'+quoteActions(a)+'</div>'+
   (follow?'<p>Następny kontakt · <b>'+date(follow.due_at)+'</b></p>':'')+
   (offers.length>1?button('Wszystkie oferty ('+offers.length+')','tab','Oferty'):'')+'</section>'
 }


 function startQuote(x,record,seed,resume){
  if(!x)return
  const c=db.clients.find(c=>c.id===x.client_id)
  if(!c||record&&record.client_id!==c.id)return
  clearTimeout(dailyTimer)
  trail?.enter({page:'Oferta',id:c.id,job:x.id,record:record?.id||'',directory:page==='Oferty'},()=>({}))
  client=c;selected=x.id
  if(typeof crmNavigation!=='undefined')crmNavigation.select('Oferty')
  root.innerHTML='<div class="case-editor"></div>'
  const directory=page==='Oferty'
  const editor=root.firstChild
  editor.savedView=trail?.saved
  editor.trailTitle=()=>{if(editor.isConnected)trail?.paint()}
  trail?.part(()=>editor.quotePosition?.()||editor.savedView||{record:record?.id||'',title:record?.title||'Nowa oferta'})
  quoteEditor(root.firstChild,db,c,x,record,()=>{
   if(directory){render();window.scrollTo(0,0);return}
   page='Karta';tab='Oferty';render();window.scrollTo(0,0)
  },esc,seed,resume,directory)
  window.scrollTo(0,0)
 }
 function chooseProject(list,seed,allowNew=false){
  catalogSeed=seed||null
  const active=new Map(db.clients.filter(c=>!c.archived_at&&!c.merged_into).map(c=>[c.id,c]))
  const items=list.filter(x=>active.has(x.client_id)).map(x=>{
   const c=active.get(x.client_id)
   const terms=[c.name,c.phone,c.email,c.nip,c.contact_person,x.title,x.address,...(x.scope||[])]
   return {x,c,index:terms.map(investmentNorm).join(' ')}
  })
  if(!allowNew&&!items.length){
   if(page==='Karta'&&client&&!client.archived_at)return form('newCase')
   return navigate('Klienci')
  }
  if(!allowNew&&items.length===1)return startQuote(items[0].x,null,seed)
  const dlg=root.querySelector('dialog')
  if(dlg.open)dlg.close()
  dlg.innerHTML='<section class="of-start"><h2>Nowa oferta</h2>'+
   (allowNew?button('+ Nowa inwestycja','offerClient','','cx-main'):'')+
   '<label>Przypisz do istniejącej inwestycji<input type="search" placeholder="Klient, telefon, nazwa lub adres…" autofocus></label>'+
   '<div class="of-projects"></div><div class="cx-buttons">'+button('Anuluj','cancel')+'</div></section>'
  const search=dlg.querySelector('input'),panel=dlg.querySelector('.of-projects')
  search.oninput=()=>{
   const words=search.value.split(/\s+/).map(investmentNorm)
   panel.innerHTML=items.map(({x,c,index},i)=>words.every(w=>index.includes(w))?
    '<button type="button" class="cx-project" data-pick="'+i+'"><b>'+esc(c.name)+'</b><span>'+esc(x.title)+'</span><small>'+esc([x.address,x.stage].filter(Boolean).join(' · '))+'</small></button>':'').join('')||
    empty(items.length?'Brak pasujących inwestycji.':allowNew?'Nie masz jeszcze dostępnych inwestycji. Wybierz „+ Nowa inwestycja”.':'Brak dostępnych inwestycji.')
   panel.scrollTop=0
  }
  panel.onclick=e=>{
   const pick=e.target.closest('[data-pick]')
   if(!pick)return
   const item=items[Number(pick.dataset.pick)]
   if(!item||item.c.archived_at||item.c.merged_into||item.x.client_id!==item.c.id)return
   dlg.close()
   startQuote(item.x,null,seed)
  }
  search.oninput()
  dlg.showModal()
 }
 function changeQuote(cmd,id){
  const a=db.actions.find(a=>a.id===id),x=db.investments.find(x=>x.id===a.investment_id)
  const dlg=root.querySelector('dialog'),accept=cmd==='accept',sent=cmd==='sent',previous=followFor(a)
  const local=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
  const next=previous?local(new Date(previous.due_at)):sent&&db.settings?CrmSettings.next(db):''
  const expiry=offerExpiry(a.quote)
  const warnings=[]
  if(expiry?.left<0)warnings.push('Ważność oferty minęła '+expiry.date+'.')
  if(db.actions.some(t=>t.investment_id===a.investment_id&&t.quote?.series===a.quote.series&&t.quote?.version>a.quote.version))warnings.push('Istnieje nowsza wersja tej oferty.')
  if(x.stage==='Utracona'&&accept)warnings.push('Akceptacja zmieni status utraconej inwestycji.')
  const reminder=warnings.length?'<div class="of-warning">'+esc(warnings.join(' '))+' Sprawdź numer i warunki.</div>':''
  dlg.innerHTML=`<form><h2>${accept?'Akceptacja wariantu':sent?'Potwierdź wysłanie':previous?'Zmień termin kontaktu':'Zaplanuj kontakt'}</h2><p>${esc(a.title)} · ${esc(x.title)}</p>${reminder}
  ${accept?'<p>Wskaż wariant zaakceptowany przez klienta. Otwarte przypomnienia o ofertach tej inwestycji zostaną zamknięte.</p>'+a.quote.variants.map((v,i)=>'<label class="offer-choice"><input type="radio" name="choice" required value="'+i+'"><span><b>'+esc(v.name)+' · '+money(Quote.total(v,a.quote.vat).gross)+' brutto</b><small>'+esc(v.systems.map(s=>[s.label||s.type,...s.items.filter(t=>t.device).map(t=>t.name)].join(' · ')).join(' / '))+'</small></span></label>').join(''):
  (sent?'<p>Potwierdź przekazanie oferty klientowi. CRM nie wyśle e-maila.</p>':'')+'<label>Następny kontakt '+(sent?'(opcjonalnie)':'')+'<input name="follow" type="datetime-local" value="'+next+'" '+(sent?'':'required')+'></label><div class="cx-buttons">'+[1,3,7].map(n=>'<button type="button" data-days="'+n+'">'+(n===1?'Jutro':'Za '+n+' dni')+' · '+String(db.settings?.notifications.hour??10).padStart(2,'0')+':00</button>').join('')+'</div>'}
  <p role="alert"></p><div class="cx-buttons">${button('Anuluj','cancel')}<button class="cx-main" type="submit">${accept?'Potwierdź wybór':sent?'Oznacz jako wysłaną':'Zapisz termin'}</button></div></form>`
  dlg.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{const d=new Date();d.setDate(d.getDate()+Number(b.dataset.days));d.setHours(db.settings?.notifications.hour??10,0,0,0);dlg.querySelector('[name=follow]').value=local(d)})
  dlg.querySelector('form').onsubmit=async e=>{
   e.preventDefault();if(busy)return
   const f=new FormData(e.target),due=f.get('follow')?new Date(f.get('follow')):null
   if(due&&(!validPlanTime(f.get('follow'))||!(due>Date.now()))){dlg.querySelector('[role=alert]').textContent='Wybierz przyszły termin kontaktu.';return}
   const choice=accept?Number(f.get('choice')):null,deadline=due?.toISOString()||null
   busy=true
   try{
    if(db.offerStep){
     const result=await db.offerStep({offer_id:id,operation:cmd,deadline,choice})
     Object.assign(a,result.offer);Object.assign(x,result.investment)
     for(const row of result.contacts){
      const existing=db.actions.find(t=>t.id===row.id)
      if(existing)Object.assign(existing,row);else db.actions.unshift(row)
     }
    }else{
     if(accept||sent)await db.update('actions',a,accept?{accepted_variant:choice}:{sent_at:new Date().toISOString()})
     if((accept&&!['Montaż','Zrealizowana'].includes(x.stage))||(sent&&['Zapytanie','Kontakt','Wycena'].includes(x.stage))){
      const stage=accept?'Zaakceptowana':'Oferta wysłana'
      await db.update('investments',x,{stage,won_at:caseWonAt(stage,x.won_at)})
     }
     for(const t of db.actions.filter(t=>t.investment_id===x.id&&!t.done&&t.source_key?.startsWith('follow:')&&(accept||t===previous)))await db.update('actions',t,{done:true})
     if(deadline)await db.create('actions',{id:crypto.randomUUID(),client_id:a.client_id,investment_id:x.id,kind:'Kontakt',source_key:'follow:'+a.id+':'+crypto.randomUUID(),title:'Kontakt po ofercie '+a.title,created_at:new Date().toISOString(),due_at:deadline,done:false})
    }
    error='';dlg.close();render()
   }catch{dlg.querySelector('[role=alert]').textContent='Nie potwierdzono zapisu. Sprawdź połączenie i odśwież kartę przed ponowną próbą.'}finally{busy=false}
  }
  dlg.showModal()
 }


 function form(mode,key,forOffer=false,source=null){
  const customer=forOffer?key:client
  const dlg=source?.dlg||root.querySelector('dialog'),record=mode==='link'?db.legacy?.find(a=>a.source_key===key&&a.client_id===client.id):null
  const input=(title,name,value='',req=true,type='text')=>`<label>${title}<input type="${type}" name="${name}" value="${esc(value)}" maxlength="160" ${req?'required':''}></label>`
  const picker=`<label>Inwestycja<select name="investment_id" required><option value="">Wybierz inwestycję</option>${cases().map(i=>`<option value="${esc(i.id)}" ${selected===i.id||cases().length===1?'selected':''}>${esc(i.title)}${i.title.includes(i.address)?'':' · '+esc(i.address)}</option>`).join('')}</select></label>`
  const actionLabels={
   Kontakt:['Zaplanuj kontakt','Cel rozmowy','np. Omówić warianty klimatyzacji','Kiedy zadzwonić?'],
   Zadanie:['Dodaj zadanie','Co trzeba zrobić?','np. Sprawdzić dostępność urządzenia','Termin wykonania'],
   Wizja:['Umów wizję lokalną','Zakres wizji','np. Pomiar trasy instalacji','Termin wizji'],
   Montaż:['Zaplanuj montaż','Zakres montażu','np. Montaż dwóch jednostek','Termin montażu'],
   Notatka:['Dodaj notatkę','Treść notatki','np. Klient prosi o biały model'],
   Dokument:['Zarejestruj dokument','Nazwa lub numer dokumentu','np. Umowa UM/015/2026'],
   Oferta:['Zarejestruj starszą wycenę','Numer lub nazwa oferty','np. IN/058/12/2026',null,'Cena całego wariantu z VAT (zł)'],
   Płatność:['Zarejestruj wpłatę','Tytuł wpłaty','np. Zaliczka za montaż',null,'Otrzymana kwota (zł)']
  }
  const editing=mode==='editCase'?current():null
  const isClient=mode==='newClient',isCase=mode==='newCase'||!!editing
  dlg.innerHTML=`<form><h2>${source?'Nowy klient z wiadomości':isClient?'Nowy klient':editing?'Edytuj inwestycję':isCase?'Nowa inwestycja':record?'Przypisz wpis':'Nowe działanie'}</h2><p>${source?esc(source.notice):isClient?'':esc(customer.name)}</p>
  ${isClient?`<div class="cx-choice"><label><input type="radio" name="client_type" value="private" checked>Osoba prywatna</label><label><input type="radio" name="client_type" value="company">Firma</label></div>
    ${input('Imię i nazwisko','name')}<div data-company hidden>${input('NIP (opcjonalnie)','nip','',false)}${input('Osoba kontaktowa (opcjonalnie)','contact_person','',false)}</div>
    ${input('Telefon','phone','',false,'tel')}${input('E-mail','email','',false,'email')}${input('Adres klienta','address','',false)}${sourcePicker(esc,source?.channel)}<div data-matches hidden aria-live="polite"></div>`:
    isCase?input('Nazwa inwestycji','title',editing?.title)+input('Adres inwestycji','address',editing?.address??customer.address)+
    '<label>Zakres prac</label><div class="cx-buttons inv-scope">'+scopes.map(s=>'<label><input type="checkbox" name="scope" value="'+s+'" '+(editing?.scope.includes(s)?'checked':'')+'> '+s+'</label>').join('')+'</div>'+
    (editing?'<p>Etap zmienisz na karcie. Zapisane wersje ofert i adres klienta pozostaną bez zmian.</p>':'<label>Etap<select name="stage">'+opts(stages,forOffer?'Wycena':stages[0])+'</select></label><div data-loss hidden>'+lossInputs()+'</div>'):
    record?picker+'<p>'+esc(record.title)+'</p>':picker+'<label>Co chcesz zrobić?<select name="kind">'+Object.entries(actionLabels).map(([id,t])=>`<option value="${id}" ${key===id?'selected':''}>${t[0]}</option>`).join('')+'</select></label><div data-fields></div>'}
  ${forOffer?'<p>'+(isClient?'Zapiszesz kartę klienta i przejdziesz do danych inwestycji.':'Inwestycja zostanie zapisana przed otwarciem kreatora oferty.')+'</p>':''}
  <p role="alert"></p><div class="cx-buttons">${forOffer?button('Wstecz','offerClient'):''}${button('Anuluj','cancel')}<button class="cx-main" type="submit">${source?'Zapisz i powiąż pocztę':forOffer?(isClient?'Zapisz klienta i przejdź dalej':'Zapisz i utwórz ofertę'):'Zapisz'}</button></div></form>`
  const f=dlg.querySelector('form')
  f.oninput=()=>{f.querySelector('[role=alert]').textContent=''}
  if(isCase&&!editing){
   const el=f.elements
   bindLossFields(f)
   el.stage.onchange=()=>{
    const active=el.stage.value==='Utracona'
    f.querySelector('[data-loss]').hidden=!active
    el.reason.disabled=el.lossNote.disabled=!active
   }
   el.stage.onchange()
  }
  let refreshWarning
  if(isClient){
   const update=()=>{
    const company=f.elements.client_type.value==='company'
    f.querySelector('[data-company]').hidden=!company
    f.elements.namedItem('name').parentElement.firstChild.textContent=company?'Pełna nazwa firmy':'Imię i nazwisko'
    f.elements.address.parentElement.firstChild.textContent=company?'Adres siedziby':'Adres klienta'
    f.elements.nip.placeholder='000-000-00-00'
    f.elements.nip.disabled=f.elements.contact_person.disabled=!company
   }
   f.querySelectorAll('[name=client_type]').forEach(x=>x.onchange=update);update()
   const matchButton=(label,cmd,id,cls)=>db.clients.some(c=>c.id===id&&c.archived_at)?'<span>'+esc(label)+'</span>':button(label,'chooseForOffer',id,cls)
   bindSource(f)
   refreshWarning=clientWarning(f,db,forOffer?matchButton:button)
   if(source){
    f.elements.email.maxLength=254
    f.elements.email.value=source.email
    f.elements.phone.value=source.phone||''
    f.elements.email.readOnly=true
    const name=f.elements.namedItem('name')
    name.value=source.name
    name.autofocus=true
    refreshWarning()
    if(matchingClients(db.clients,{email:source.email}).length){
     f.querySelector('[name=separate]')?.parentElement.remove()
     f.querySelector('[type=submit]').disabled=true
     f.querySelector('[role=alert]').textContent='Ten adres ma już kartę. Jeśli jest w archiwum, przywróć ją w module Klienci.'
     for(const field of f.elements)if(field.tagName==='INPUT')field.disabled=true
    }
   }
  }
  if(f.elements.kind){
   const update=()=>{
    const k=f.elements.kind.value
    const [label,title,placeholder,due,amount]=actionLabels[k]
    f.querySelector('h2').textContent=label
    f.querySelector('[data-fields]').innerHTML=input(title,'title')+
      (due?input(due,'due_at','',true,'datetime-local'):'')+
      (amount?'<label>'+amount+'<input type="number" step="0.01" min="0.01" name="amount" required placeholder="0,00"></label>':'')+
      '<p>'+(k==='Oferta'?'Wpis trafi do historii ofert. Aby przypomnieć sobie o rozmowie z klientem, wybierz osobno „Zaplanuj kontakt”.':k==='Płatność'?'Wpłata trafi do rozliczeń inwestycji.':due?'Po zapisaniu zobaczysz ten termin na pulpicie.':'Wpis trafi do historii inwestycji.')+'</p>'
    f.elements.namedItem('title').placeholder=placeholder
   }
   f.elements.kind.onchange=update;update()
  }
  f.onsubmit=async e=>{
   e.preventDefault()
   if(busy)return
   const data=new FormData(f),read=k=>String(data.get(k)||'').trim(),id=source?.id||crypto.randomUUID()
   const fail=t=>f.querySelector('[role=alert]').textContent=t
   if(read('due_at')&&!validPlanTime(read('due_at')))return fail('Podaj prawidłową datę i godzinę. Sprawdź zmianę czasu.')
   if(!record&&!read(isClient?'name':'title'))return fail('Uzupełnij nazwę lub opis.')
   if(isCase&&(!data.getAll('scope').length||!read('address')))return fail('Podaj adres i wybierz zakres prac.')
   busy=true
   const blockEscape=e=>e.preventDefault()
   if(forOffer||source){dlg.addEventListener('cancel',blockEscape);f.inert=true}
   try{
    if(isClient){
     const nip=read('nip').replace(/^PL/i,'').replace(/[\s-]/g,'')
     if(read('nip')&&!/^\d{10}$/.test(nip))return fail('NIP powinien zawierać 10 cyfr.')
     const row={id,client_type:read('client_type'),lead_source:chosenSource(read),nip:nip||null,contact_person:read('contact_person')||null,name:read('name'),phone:read('phone'),email:read('email'),address:read('address')}
     if(matchingClients(db.clients,row).length&&!data.has('separate')){
      refreshWarning()
      return fail('Sprawdź podobną kartę lub potwierdź dodanie osobnego klienta.')
     }
     if(source)return await source.save(row)
     await db.create('clients',row)
     row.created_at||=new Date().toISOString()
     if(db.team){row.owner_id=db.calendarOwner;row.revision=0}
     if(forOffer){dlg.close();return form('newCase',row,true)}
     client=row;selected='';directory.scroll=window.scrollY
    }else if(editing){
     await db.update('investments',editing,{title:read('title'),address:read('address'),scope:data.getAll('scope')})
    }else if(isCase){
     const row={id,client_id:customer.id,title:read('title'),address:read('address'),scope:data.getAll('scope'),stage:read('stage'),won_at:caseWonAt(read('stage')),created_at:new Date().toISOString()}
     if(row.stage==='Utracona'){
      row.loss_reason=read('reason');row.loss_note=read('lossNote')||null
      if(!row.loss_reason||row.loss_reason==='Inny powód'&&!row.loss_note)return fail('Podaj powód utraty.')
     }
     if(db.demo)row.stage_started_at=row.created_at
     await db.create('investments',row)
     if(forOffer){dlg.close();return startQuote(row,null,catalogSeed)}
     selected=id
    }else{
     const investment_id=read('investment_id')
     if(!cases().some(x=>x.id===investment_id))throw Error('Nieprawidłowa inwestycja.')
     const kind=record?.kind||read('kind')
     if(kind==='Płatność'&&db.workflow&&!record&&db.investments.some(i=>i.id===investment_id&&installationData(db,i)))return fail('Otwórz zakładkę Rozliczenia na karcie klienta, aby dodać wpłatę do salda tej inwestycji.')
     if(!record&&!Object.hasOwn(actionLabels,kind))return fail('Dodaj system lub wizytę w zakładce Serwis.')
     const row={id,client_id:client.id,investment_id,kind,title:record?.title||read('title'),amount_cents:record?record.amount_cents??null:['Oferta','Płatność'].includes(kind)?Math.round(Number(read('amount'))*100):null,due_at:record?.due_at||(read('due_at')?new Date(read('due_at')).toISOString():null),created_at:record?.created_at||new Date().toISOString(),done:record?.done||false,source_key:record?.source_key||null}
     await db.create('actions',row);selected=investment_id
    }
    page='Karta';tab='Przegląd';dlg.close();render();window.scrollTo(0,0)
    if(isClient&&key==='fromProject')form('newCase')
    if(editing){
     const note=document.createElement('p');note.setAttribute('role','status');note.className='customer-saved';note.textContent='Zapisano zmiany w inwestycji.'
     root.querySelector('.client-head')?.before(note)
    }
   }catch(err){
    if(editing&&err.message==='investment_conflict')f.querySelector('[type=submit]').disabled=true
    if(source)return fail(err.message==='mail_exists'?'Ten adres jest już przypisany do karty klienta. Sprawdź listę klientów i archiwum lub skontaktuj się z opiekunem.':'Nie potwierdzono zapisu. Sprawdź połączenie i spróbuj ponownie.')
    fail(editing?investmentError(err):'Nie udało się zapisać. Sprawdź połączenie i uprawnienia.')
   }finally{
    if(forOffer||source){dlg.removeEventListener('cancel',blockEscape);f.inert=false}
    busy=false
   }
  }
  dlg.showModal()
 }
 function open(id,caseId='',section='Przegląd'){
  client=db.clients.find(c=>c.id===id);selected=caseId;tab=Object.hasOwn(tabs,section)&&section!=='Do przypisania'&&(cases().length||db.mailTrail&&['Aktywność','Korespondencja'].includes(section))?section:'Przegląd';page=client?'Karta':'Klienci';render();window.scrollTo(0,0)
 }
 async function update(table,row,patch){
  busy=true
  try{await db.update(table,row,patch);error=''}catch(e){error=table==='investments'?investmentError(e):'Zmiana nie została zapisana. Sprawdź połączenie i uprawnienia.'}
  finally{busy=false;render()}
 }
 function openHit(hit){
  if(hit.product){
   navigate('Katalog produktów',hit.product)
   if(window.innerWidth<900)root.querySelector('.sc-card')?.scrollIntoView({block:'start'})
   return
  }
  open(hit.client,hit.job,hit.tab)
  if(hit.system){
   const button=Array.from(root.querySelectorAll('.case-record [data-cmd="serviceOpen"]')).find(b=>b.dataset.key===hit.system)
   button?.focus({preventScroll:true})
   button?.closest('.case-record')?.scrollIntoView({block:'center'})
  }
 }
 function navigate(p,productKey){
  if(desk){desk.returnId=null;if(p==='Pulpit')Object.assign(desk,CrmDashboard.initial(db))}
  if(p==='Klienci'&&db.staffFilter){
   Object.assign(directory,{owner:db.staffFilter,query:'',type:'',sort:'name',group:'all',page:1,scroll:0})
   delete db.staffFilter
  }else if(p==='Klienci')delete directory.owner
  catalogSeed=null;fromInvestments=false;dailyFilter='day';dailyLimit=db.settings?.notifications.limit||5;page=p;tab='Przegląd';selected='';render(productKey);window.scrollTo(0,0)}
 root.onclick=async e=>{
  const b=e.target.closest('[data-cmd]');if(!b||busy)return
  const {cmd,key}=b.dataset
  const tools=b.closest('.ui-tools');if(tools)tools.open=false
  if(cmd==='contractDocs'&&db.team){
   const a=db.actions.find(i=>i.id===key&&i.accepted_variant!=null&&i.quote)
   const customer=a&&db.clients.find(c=>c.id===a.client_id)
   const job=a&&db.investments.find(j=>j.id===a.investment_id&&j.client_id===customer?.id)
   if(!job||!customer)return
   if(page!=='Karta')active='Klienci'
   open(customer.id,job.id,'Dokumenty')
   const docs=root.querySelector('[data-crm-documents]')
   if(docs&&!customer.archived_at)docs.openContract?.(job.id,a.id)
   return
  }
  if(cmd==='workSteps'){
   const job=cases().find(i=>i.id===key&&(!selected||i.id===selected))
   if(page==='Karta'&&job&&!client?.archived_at&&!client?.merged_into)WorkPlan.edit(root,job,db,esc,()=>render())
   return
  }
  if(cmd==='reminders'){
   if(page==='Karta'&&db.share&&!db.manageCrews&&client?.owner_id!==db.calendarOwner)return CrmDialog.notice('Przypomnieniami e-mail tego klienta zarządza opiekun lub kierownictwo.')
   if(typeof ServiceReminders==='undefined')return CrmDialog.notice('Odśwież CRM, aby wczytać przypomnienia.')
   return ServiceReminders.open(root,db,key,page==='Karta'?{id:client.id,jobs:cases().filter(i=>!selected||i.id===selected).map(i=>i.id)}:null)
  }
  let mailRows=db.catalogRows
  if(cmd==='protocol'||cmd==='compose'){
   const protocol=cmd==='protocol'
   const nodes=Array.from(b.childNodes)
   b.disabled=true;b.setAttribute('aria-busy','true');b.textContent='Wczytuję…'
   try{
    if(protocol)await crmScript(crmFiles.extra.fonts)
    else{
     const quote=db.actions.find(a=>a.id===key)?.quote
     const [vent]=await Promise.all([
      CrmVent.has(quote)&&db.loadVent?db.loadVent().catch(()=>[]):[],
      db.ensurePhotos?.(quote),db.ventPhotos?.(CrmVent.photos(quote)),crmScript(crmFiles.extra.salon)
     ])
     if(vent.length)mailRows=(db.catalogRows||[]).concat(vent.map(p=>({p,key:'vent|'+p.id})))
    }
   }catch{
    if(b.isConnected)CrmDialog.notice(protocol?'Nie udało się pobrać czcionek protokołu. Spróbuj ponownie.':'Nie udało się pobrać zdjęć do wiadomości. Spróbuj ponownie.')
    return
   }finally{b.disabled=false;b.removeAttribute('aria-busy');b.replaceChildren(...nodes)}
   if(!b.isConnected)return
  }
  if(cmd==='protocol'){
   if(typeof ServiceProtocol==='undefined')return CrmDialog.notice('Nie wczytano modułu protokołów. Odśwież CRM.')
   const scope=page==='Karta'?cases().filter(i=>!selected||i.id===selected).map(i=>i.id):null
   return ServiceProtocol.open(root,db,key,scope)
  }
  if(desk&&page==='Pulpit'&&cmd==='deskDay'&&/^\d{4}-\d{2}-\d{2}$/.test(key)){
   db.calendarDay=key;return navigate('Kalendarz')
  }
  if(desk&&cmd==='deskBack'&&page==='Karta'&&desk.returnId===client?.id){
   page='Pulpit';desk.returnId=null;selected='';tab='Przegląd';error='';render();window.scrollTo(0,desk.top||0);return
  }
  if(desk&&page==='Pulpit'&&['deskMove','deskCard','deskHistory','dailyCall','openQuote'].includes(cmd)){
   const event=cmd==='deskMove'||cmd==='openQuote'?db.actions.find(a=>a.id===key):null
   if((cmd==='deskMove'||cmd==='openQuote')&&!event)return
   const x=db.investments.find(x=>x.id===(event?event.investment_id:key))
   const c=x&&db.clients.find(c=>c.id===x.client_id&&!c.merged_into)
   if(!c||event&&event.client_id!==c.id)return
   if(cmd==='deskMove')return planMove({root,esc,button,db},event,()=>{if(page==='Pulpit'&&root.querySelector('#d2'))render()})
   desk.top=window.scrollY;desk.returnId=c.id;fromInvestments=false
   if(cmd==='deskCard'||cmd==='deskHistory')return open(c.id,x.id,cmd==='deskHistory'?'Aktywność':'Przegląd')
  }
  if(cmd==='daily'||cmd==='dailyMore'){
   const offset=cmd==='dailyMore'?root.querySelector('.dash-list').scrollTop:0
   if(cmd==='daily'){dailyFilter=key;dailyLimit=db.settings?.notifications.limit||5}else dailyLimit+=10
   render()
   root.querySelector('.dash-list').scrollTop=offset
   if(e.detail===0)root.querySelector(cmd==='daily'?'[data-cmd=daily][aria-pressed=true]':'[data-cmd=dailyMore]')?.focus()
   return
  }
  if(cmd==='dailyCall'){
   const x=db.investments.find(i=>i.id===key)
   open(x.client_id,x.id)
   return form('activity','Kontakt')
  }
  if(cmd==='assignEvent'||cmd==='assignAction'){
   const rows=cmd==='assignEvent'?db.events:db.actions
   return assignTask({root,db,esc,render},rows.find(r=>r.id===key))
  }
  if(cmd==='newTask'||cmd==='editEvent'){
   const now=new Date(),day=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
   const creating=cmd==='newTask',row=creating?null:db.events?.find(t=>t.id===key)
   if(!creating&&!row)return
   return eventForm(root,db,esc,schedule,day,date=>{
    db.calendarDay=date
    if(creating&&page==='Zadania')Object.assign(planner.tasks,planState().tasks)
    render()
   },creating,row)
  }
  if(cmd==='doneEvent'){const t=db.events.find(t=>t.id===key);return update('events',t,{done:!t.done})}
  if(['serviceJob','serviceImport','serviceOpen','servicePage','serviceNew','serviceVisit'].includes(cmd))return showService(cmd,key)
  if(cmd==='jobResult'&&db.settle&&current()?.id===key)return JobResult.open(db,current(),root,esc)
  if(cmd==='installation')return editInstallation(db,db.investments.find(x=>x.id===key),root.querySelector('dialog'),esc,render)
  if(cmd==='start')return chooseProject(db.investments,null,true)
  if(cmd==='offerClient'||cmd==='chooseForOffer'||cmd==='createForOffer'){
   const dlg=root.querySelector('dialog')
   dlg.close()
   if(cmd==='offerClient')return chooseInvestmentClient(dlg,db,esc,button,true)
   if(cmd==='createForOffer')return form('newClient',null,true)
   const customer=db.clients.find(c=>c.id===key&&!c.archived_at&&!c.merged_into)
   if(customer)return form('newCase',customer,true)
   return chooseInvestmentClient(dlg,db,esc,button,true)
  }
  if(cmd==='quote')return current()?startQuote(current()):chooseProject(cases())
  if(cmd==='offerPdf'){
   const a=db.actions.find(t=>t.id===key&&t.quote)
   if(!a)return
   const label=b.textContent
   b.disabled=true;b.textContent='Tworzę PDF…'
   try{
    let missing=0
    if(db.ensurePhotos||CrmVent.has(a.quote)){
     await Promise.all([db.ensurePhotos?.(a.quote),CrmVent.has(a.quote)&&db.ventPhotos?.(CrmVent.photos(a.quote))])
     if(!b.isConnected)return
    }
    const pdf=await automaticOfferPdf(a,esc,Parts.rows(db),()=>b.isConnected,n=>missing=n,undefined,quoteCatalog(db.catalogRows))
    if(!b.isConnected||missing&&!await CrmDialog.ask('Pominięte grafiki · '+missing+'. Pobrać dokument bez tych grafik?'))return
    const link=document.createElement('a')
    link.href=URL.createObjectURL(pdf);link.download=pdf.name;link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   }catch{if(b.isConnected)CrmDialog.notice('Nie udało się utworzyć PDF. Otwórz podgląd i wybierz „Drukuj / Zapisz PDF”.')}
   finally{b.disabled=false;b.textContent=label}
   return
  }
  if(cmd==='compose'){
   const a=db.actions.find(a=>a.id===key),x=db.investments.find(x=>x.id===a.investment_id&&x.client_id===a.client_id),c=db.clients.find(c=>c.id===a.client_id)
   if(!c||!x)return
   const offers=otherMailOffers(db,a)
   async function loadOther(record){
    if(!offers.some(o=>o.record===record)||record.client_id!==c.id)throw Error('wrong-client')
    const quote=record.quote
    const [vent]=await Promise.all([
     CrmVent.has(quote)&&db.loadVent?db.loadVent():[],
     db.ensurePhotos?.(quote),db.ventPhotos?.(CrmVent.photos(quote))
    ])
    return (db.catalogRows||[]).concat(vent.map(p=>({p,key:'vent|'+p.id})))
   }
   return composeQuote(root.querySelector('dialog'),a,esc,Parts.rows(db),db.advisor,offerDifferences(a.quote,c,x),db.staffEmail,db.calendarOwner,mailRows,db.settings?.integrations.format,db.materials,{offers,loadOther,...(db.mailbox?{
     person:{...CrmSettings.contact(db),name:db.advisor,own:true},
     sign:job=>CrmMailbox.sign(db,esc,true,job),
     clientName:c.name,clientEmail:c.email,refresh:()=>render(),
     accounts:()=>db.mailbox({op:'accounts'}),
     direct:(packet,from,id)=>CrmMailbox.sendOffer(db,packet,from,id),
     openMail:(packet,box)=>{active='Poczta';navigate('Poczta',{packet,box})}
    }:{})})
  }
  if(cmd==='openQuote'){
   const a=db.actions.find(a=>a.id===key)
   return startQuote(db.investments.find(x=>x.id===a.investment_id),a)
  }
  if(cmd==='sent'||cmd==='accept'||cmd==='follow')return changeQuote(cmd,key)
  if(cmd==='cancel')return b.closest('dialog').close()
  if(cmd==='page')return navigate(key)
  if(cmd==='old')return db.old(client.id)
  if(cmd==='collaboration'&&db.share&&client)return CrmCollaboration.open(root.querySelector('dialog'),db,client,esc,button,render)
  if(cmd==='allClientMail'&&page==='Karta'&&tab==='Korespondencja'){selected='';return render()}
  if(cmd==='mailAgreement'&&page==='Karta'&&client){
   const row=visibleMail[Number(key)]
   if(row?.client_id===client.id)assignAgreement(client.id,row)
   return
  }
  if(cmd==='mailEvent'&&page==='Karta'){
   const trail=visibleMail[Number(key)]
   if(trail&&trail.client_id===client?.id){active='Poczta';return navigate('Poczta',{box:trail.box,trail})}
   return
  }
  if(cmd==='mailNew'&&client&&db.mailbox&&!client.archived_at){
   active='Poczta';return navigate('Poczta',{packet:{clientId:client.id,investment:current()?.id,to:client.email?.trim()||''}})
  }
  if(cmd==='clientMail'&&client?.email&&db.mailbox){active='Poczta';return navigate('Poczta',client.email.trim())}
  if(cmd==='cardHistory'&&db.history)return cardHistory(root.querySelector('dialog'),db,client,esc,button)
  if(['archive','restore','mergeCards'].includes(cmd)&&db.manageCard)return cardOperation(root.querySelector('dialog'),db,client,cmd,esc,button,open)
  if(cmd==='editClient'||cmd==='assignClient')return clientEditor(root,db,client,cmd==='assignClient',esc,button,render)
  if(cmd==='startInvestment')return chooseInvestmentClient(root.querySelector('dialog'),db,esc,button)
  if(cmd==='chooseForProject'||cmd==='createForProject'){
   fromInvestments=true;investmentState.scroll=window.scrollY
   root.querySelector('dialog').close()
   if(cmd==='createForProject')return form('newClient','fromProject')
   open(key);return form('newCase')
  }
  if(cmd==='backInvestments'){navigate('Inwestycje');window.scrollTo(0,investmentState.scroll);return}
  if(page==='Inwestycje'&&['planInvestment','pick'].includes(cmd)){
   fromInvestments=true;investmentState.scroll=window.scrollY
   const x=db.investments.find(t=>t.id===key)
   open(x.client_id,x.id)
   if(cmd==='planInvestment')form('activity','Kontakt')
   return
  }
  if(cmd==='client'){fromInvestments=false;directory.scroll=window.scrollY;return open(key)}
  if(cmd==='backClients'){navigate('Klienci');window.scrollTo(0,directory.scroll);return}
  if(cmd==='pick')return open(db.investments.find(x=>x.id===key).client_id,key)
  if(cmd==='tab'){const changed=tab!==key;tab=key;render();if(changed)root.querySelector('.client-grid>article')?.classList.add('ui-tab-enter');return}
  if(cmd==='lossReason'){
   const x=db.investments.find(a=>a.id===key)
   if(x?.stage==='Utracona')return switchStage(x,x.stage)
   return
  }
  if(cmd==='done'){
   const a=db.actions.find(a=>a.id===key)
   return update('actions',a,a.kind==='Kontakt'?{done:true,contacted_at:new Date().toISOString()}:{done:true})
  }
  if(['activity','entry','link'].includes(cmd)&&!cases().length){error='Najpierw dodaj inwestycję.';render();error='';return form('newCase')}
  if(cmd==='activity'&&key==='Płatność'&&db.workflow&&(current()?installationData(db,current()):cases().some(i=>installationData(db,i)))){
   tab='Rozliczenia';render();root.querySelector('[data-ledger]')?.scrollIntoView({block:'center'});return
  }
  if(cmd==='activity'&&db.launch&&current()&&!['Płatność','Notatka'].includes(key))return db.launch(key,current())
  if(cmd==='activity'&&key==='Zadanie'&&client){
   return eventForm(root,db,esc,schedule,planDay(new Date()),(day,projectId)=>{
    selected=projectId;tab='Przegląd';render();window.scrollTo(0,0)
   },true,null,{clientId:client.id,projectId:selected})
  }
  form(cmd,key)
 }
 async function switchStage(x,stage){
  if(busy)return
  busy=true
  try{if(await salesTransition(root,db,x,stage,esc,button))error=''}
  finally{busy=false;render()}
 }
 root.onchange=e=>{
  if(e.target.hasAttribute('data-filter')){selected=e.target.value;render()}
  if(e.target.hasAttribute('data-stage')){
   const x=current(),stage=e.target.value,issue=investmentStageIssue(db,x,stage)
   if(busy||issue){e.target.value=x.stage;if(issue)CrmDialog.notice(issue);return}
   e.target.disabled=true
   switchStage(x,stage)
  }
 }
 async function refreshTasks(){
  const idle=()=>!busy&&workspace===instance&&!document.hidden&&!root.querySelector('.case-editor')&&!document.querySelector('dialog[open]')&&
   !(root.contains(document.activeElement)&&document.activeElement?.matches('input,select,textarea,[contenteditable]'))
  if(!await refreshTaskRows(db,idle))return
  crmNavigation.assigned(taskCount(db))
  if(page==='Pulpit'&&root.querySelector('#d2,.dash-grid')||['Zadania','Kalendarz'].includes(page)&&root.querySelector('.plan-filters'))render()
 }
 function refreshMail(){
  if(page!=='Karta'||document.hidden||busy||workspace!==instance||document.querySelector('dialog[open]'))return
  root.querySelector('[data-mail-trail]')?.updateMessages?.()
 }
 const instance={open,navigate,openHit,checkShares:db.checkShares,refreshTasks,refreshMail,resume:()=>trail?.resume()}
 return instance
}

async function followNotification(row){
 let result=false
 await leaveEditor(async()=>{
  if(!session||!workspace)return
  if(!row){
   active='Ustawienia';workspace.navigate(active)
   main.querySelector('[data-section=notifications]')?.click()
   result=true;return
  }
  if(row.task){
   await loadTeam(row)
   if(session&&workspace)result=main.querySelector('[data-task-focus]')?true:'gone'
   return
  }
  if(row.mail){active='Poczta';workspace.navigate(active,row);result=true;return}
  await loadTeam(row)
  if(session&&workspace)result=main.querySelector('.client-head')&&(!row.step||WorkPlan.highlight(main,row))?true:'gone'
 })
 return result
}
async function loadTeam(target=null){
 const user=session.user,role=user.app_metadata.crm_role
 if(!['lead','owner','advisor'].includes(role))throw Error('role')
 async function pages(path){
  const all=[]
  for(;;){
   const page=await request('/rest/v1/'+path+'&limit=500&offset='+all.length)
   all.push(...page)
   if(page.length<500)return all
  }
 }
 const manager=role==='lead'||role==='owner'
 const readCrews=()=>pages('crm_contractors?select=*&order=id')
 const crewPlans=()=>pages('installation_plans?select=*&order=id')
 const [components,db,rows,rates,multi,pumps,shared,contractors,plans,staff]=await Promise.all([
  pages('hp_components?select=product&order=source_id'),loadCaseDatabase(request),
  pages('split_catalog?select=product,revision&order=source_id'),request('/rest/v1/split_sales?select=*'),
  pages('multi_catalog?select=product&order=source_id'),pages('hp_catalog?select=product&order=source_id'),
  request('/rest/v1/rpc/crm_catalog_state','POST',{}),readCrews(),crewPlans(),
  manager?request('/rest/v1/rpc/crm_client_staff','POST',{}).catch(()=>null):null
 ])
 if(!session||session.user.id!==user.id)return
 if(!rows.length||!rates.length)throw Error('data')
 db.components=components.map(x=>x.product)
 db.pumps=pumps.map(x=>x.product)

 db.multi=multi.map(x=>x.product)
 db.drafts={
  all:()=>pages('quote_drafts?select=investment_id,series,updated_at&order=updated_at.desc,series.asc'),
  list:id=>request('/rest/v1/quote_drafts?investment_id=eq.'+encodeURIComponent(id)+'&order=updated_at.desc'),
  async write(id,payload,old,token){
   const suffix=old?'?investment_id=eq.'+encodeURIComponent(id)+'&series=eq.'+encodeURIComponent(payload.series)+'&token=eq.'+encodeURIComponent(old):''
   const rows=await request('/rest/v1/quote_drafts'+suffix,old?'PATCH_STRICT':'POST',{investment_id:id,series:payload.series,payload,token,updated_at:new Date().toISOString()})
   if(rows?.[0]?.token!==token)throw Error('draft conflict')
  }
 }


 db.offerStep=data=>request('/rest/v1/rpc/crm_offer_step','POST',data)
 db.readCrews=readCrews
 db.contractors=contractors
 db.manageCrews=manager
 CrmVent.connect(db,pages,request,manager&&shared.manage===true,keepCatalogImage,()=>!!session&&workspace===owner)
 if(db.manageCrews&&shared.manage===true)db.readAcRates=async()=>{
  const values=await request('/rest/v1/ac_purchase_rates?select=brand,discount_pct')
  if(!values.length)throw Error('rates')
  const all=new Map(values.map(row=>[row.brand,Number(row.discount_pct)]))
  for(const row of await db.ventRates())all.set('vent|'+row.brand.toUpperCase(),Number(row.discount_pct))
  return all
 }
 if(db.manageCrews&&shared.manage===true)db.settle=(p_job,p_mode,p_data={})=>request('/rest/v1/rpc/crm_settle','POST',{p_job,p_mode,p_data})
 db.saveCrew=async(c,row)=>{
  await persistCrew(request,db,c,row)
  notice.textContent='Zapisano w CRM · '+new Date().toLocaleTimeString('pl-PL')
 }
 db.crewPlans=crewPlans
 db.plans=plans
 if(db.manageCrews){
  db.crewAttention=()=>request('/rest/v1/rpc/crm_crew_attention','POST',{})
  db.crewLookup=nip=>request('/functions/v1/crew-registry','POST',{nip})
  db.crewDesk=(p_company,p_action,p_data={})=>request('/rest/v1/rpc/crm_crew_desk','POST',{p_company,p_action,p_data})
 }
 db.savePlan=async(row,changes,revision)=>{
  const path='/rest/v1/installation_plans'+(revision?'?id=eq.'+encodeURIComponent(row.id)+'&revision=eq.'+encodeURIComponent(revision):'')
  const rows=await request(path,revision?'PATCH_STRICT':'POST',revision?changes:row)
  if(rows?.[0]?.revision!==changes.revision)throw Error('conflict')
 }
 db.history=(p_id,p_before)=>request('/rest/v1/rpc/crm_card_history','POST',{p_id,p_before})
 if(role==='owner'||role==='lead')db.manageCard=payload=>request('/rest/v1/rpc/crm_manage_card','POST',payload)
 db.saveClient=payload=>request('/rest/v1/rpc/crm_change_client','POST',payload)
 if(manager){
  if(staff!==null)db.clientStaff=staff
  else db.staffUnavailable=true
 }
 db.workflow=(p_op,p_input={})=>request('/rest/v1/rpc/crm_workflow','POST',{p_op,p_input})
 db.team=true
 db.calendarOwner=user.id
 db.viewScope=JSON.stringify([user.id,role,user.app_metadata.crm_epoch||''])
 if(typeof CrmMailbox!=='undefined'){
  CrmMailbox.connect(db,data=>{
   if(session?.user?.id!==user.id||workspace!==owner)throw Error('auth')
   return request('/functions/v1/crm-mailbox','POST',data)
  })
  db.addFromMail=(id,card)=>request('/rest/v1/rpc/crm_client_from_mail','POST',{p_id:id,p_card:card})
  db.importStatus=id=>request('/rest/v1/crm_mail_imports?select=state&client_id=eq.'+encodeURIComponent(id)+'&state=neq.done')
  const mailMeta='id,client_id,box,folder,message_id,imap_uid,validity,direction,subject,occurred_at,investment_ids'
  db.replyOptions=(id,since)=>pages('crm_mail_activity?select='+mailMeta+'&client_id=eq.'+encodeURIComponent(id)+'&direction=eq.received&occurred_at=gte.'+encodeURIComponent(since)+'&order=occurred_at.desc,id')
  db.mailActivity=(id,link)=>request('/rest/v1/crm_mail_activity?select='+mailMeta+'&client_id=eq.'+encodeURIComponent(id)+'&id=eq.'+encodeURIComponent(link))
  db.mailLinks=(box,folder,ref,mid)=>{
   const key=mid?'id:'+mid:'uid:'+JSON.stringify([folder,ref.validity,ref.uid])
   return request('/rest/v1/crm_mail_activity?select='+mailMeta+'&box=eq.'+encodeURIComponent(box)+'&message_key=eq.'+encodeURIComponent(key))
  }
  db.mailTrail=(id,investment,short)=>{
   const path='crm_mail_activity?select=id,client_id,box,folder,message_id,imap_uid,validity,direction,subject,actor_name,offer_ids,investment_ids,occurred_at,automatic,origin&client_id=eq.'+encodeURIComponent(id)+
    (investment?'&investment_ids=cs.'+encodeURIComponent('{'+investment+'}'):'')+'&order=occurred_at.desc,id'
   return short?request('/rest/v1/'+path+'&limit=8'):pages(path)
  }
 }
 db.taskPeople=client=>request('/rest/v1/rpc/crm_task_people','POST',{p_client:client})
 db.readTasks=()=>Promise.all(['team_events','investment_actions'].map(table=>pages(table+'?kind=eq.Zadanie&select=*&order=id')))
 db.staffEmail=user.email
 db.advisor=user.app_metadata.crm_name||user.email
 db.rates=new Map(rates.map(x=>[x.marka,Number(x.sell_discount)]))
 if(!Array.isArray(shared?.rows))throw Error('catalog')
 if(shared.manage===true&&db.manageCrews){
  db.writeCatalog=p_batch=>request('/rest/v1/rpc/crm_catalog_save','POST',{p_batch})
  db.catalogHistory=p_key=>request('/rest/v1/rpc/crm_catalog_history','POST',{p_key})
 }
 await Promise.all([
  ServiceDesk.connect(db,request,pages),
  CrmCollaboration.connect(db,request),
  db.taskPeople(null).then(people=>{db.taskStaff=people}).catch(()=>{db.taskStaff=[]}),
  CrmSettings.connect(db,request,role)
 ])
 if(!session||session.user.id!==user.id)return
 productPhotoKeys.clear()
 for(const k of Object.keys(quoteAssets))if(storedPhotoKey(k)||k.startsWith('empty-'))delete quoteAssets[k]
 db.splits=loadSplits(rows.map(r=>({...r.product,revision:r.revision})),[],rates,true)
 prepareCatalogPhotos(db,request,()=>!!session&&workspace===owner)
 Catalog.init(db,shared.rows)
 if(!workspace)active=db.settings.look.home
 if(!crmNavigation)crmNavigation=setupCrmNavigation()
 db.materials=CrmMaterials.connect(request,()=>session?.user?.id===user.id&&workspace===owner)
 workspace=caseWorkspace(main,db)
 const owner=workspace
 notice.textContent=''
 if(target?.task){
  active='Zadania';workspace.navigate(active,target)
 }else if(target){
  active='Klienci'
  const job=target.investment&&db.investments.find(x=>x.id===target.investment&&x.client_id===target.client)
  workspace.open(target.client,job?.id||'',target.section)
 }else if(!workspace.resume())workspace.navigate(active)
 if(typeof ClimatUI!=='undefined'){
  ClimatUI.bind(db,hit=>leaveEditor(()=>{
   if(!session||!workspace)return
   active=hit.product?'Katalog produktów':'Klienci';workspace.openHit(hit)
  }))
  notice.textContent=[notice.textContent,db.staffUnavailable?'Nie pobrano listy opiekunów. Odśwież dane.':'',db.shareOffline?'Sprawdź dostęp w panelu współpracy.':'',db.settings?.offline?'Błąd ustawień. Odśwież dane.':''].filter(Boolean).join(' · ')
 }else notice.textContent=db.advisor+' · CRM'+(db.staffUnavailable?' · Nie pobrano listy opiekunów. Odśwież dane.':'')+(db.shareOffline?' · Sprawdź dostęp w panelu współpracy.':'')+(db.settings?.offline?' · Błąd ustawień. Odśwież dane.':'')
 document.body.classList.add('online')
}
