// Wspólna prezentacja produktów. Dane do wyceny pozostają w module ofert.
const CrmProduct=(()=>{
 function image(html,caption=''){
  return `<button type="button" class="vn-enlarge" aria-label="Powiększ zdjęcie" aria-haspopup="dialog">
    ${html}<span class="cp-legend">${caption?'<small>'+caption+'</small>':''}<span class="cp-magnify"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 21 21M7 10h6M10 7v6"/></svg>Powiększ</span></span>
   </button>`
 }
 function zoom(btn,label,sub){
  const photo=btn.querySelector('img')
  if(!photo?.src)return
  const dlg=document.createElement('dialog')
  dlg.className='cx vn-zoom'
  dlg.setAttribute('aria-label','Zdjęcie produktu')
  dlg.innerHTML='<div class="vn-zoom-head"><strong></strong><button type="button" autofocus>Zamknij</button></div><img referrerpolicy="no-referrer"><small></small>'
  dlg.querySelector('strong').textContent=label
  dlg.querySelector('small').textContent=sub
  const img=dlg.querySelector('img')
  img.alt=label
  img.src=photo.src
  dlg.onclick=e=>{if(e.target===dlg||e.target.closest('button'))dlg.close()}
  dlg.onclose=()=>{dlg.remove();if(btn.isConnected)btn.focus({preventScroll:true})}
  document.body.append(dlg);dlg.showModal()
 }
 function switchPane(b){
  const menu=b.parentElement,profile=menu.closest('.vn-profile')
  if(!profile)return
  if(b.hasAttribute('data-water')){
   const group=menu.closest('.cp-performance')
   group.querySelectorAll('[data-water]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   group.querySelectorAll('[data-curve]').forEach(x=>x.hidden=x.dataset.curve!==b.dataset.water)
   return
  }
  profile.querySelectorAll('[data-profile]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  profile.querySelectorAll('[data-content]').forEach(x=>x.hidden=x.dataset.content!==b.dataset.profile)
  const card=profile.closest('.vn-modal article.vn-card')
  if(card&&card.scrollHeight>card.clientHeight&&matchMedia('(min-width:761px)').matches){
   card.scrollTop=Math.max(0,card.scrollTop+menu.getBoundingClientRect().top-card.getBoundingClientRect().top-16)
  }else if(menu.getBoundingClientRect().top<0)menu.scrollIntoView({block:'start'})
 }
 const allowed=new Set(['thesslagreen.com','www.viessmann.pl','www.viessmann-projektant.pl','www.zehnder.pl','zehnder.hu','www.zehnder.ee','zehnder.lt','eprel.ec.europa.eu','www.aircon.panasonic.eu','www.daikin.pl','catalogues.daikin.eu'])
 function fields([title,...rows],esc){
  const entries=rows.filter(v=>Array.isArray(v)&&v[1]!=null&&v[1]!==''&&v[1]!==false)
  if(!entries.length)return ''
  return `<section><h3>${esc(title)}</h3><dl>${entries.map(([k,v])=>`<div><dt>${esc(String(k))}</dt><dd>${esc(String(v))}</dd></div>`).join('')}</dl></section>`
 }
 // W starszych rekordach pole features zawierało niezweryfikowane hasła reklamowe.
 // Nowe listy są przypisane do konkretnych produktów przez katalog.
 function airFunctions(p,kind){return AirMail.features(p,kind)}
 function functionList(values,esc,badges=[]){
  if(!values?.length)return ''
  if(badges.length===values.length&&badges.every((b,i)=>b.label===values[i])){
   const tiles=badges.map(b=>'<div role="listitem" style="display:flex;align-items:flex-start;gap:11px;padding:8px 0;color:#103450;line-height:1.4">'+
    '<img width="48" height="48" style="flex:none;width:48px;height:48px" alt="" src="'+b.src+'">'+
    '<div style="min-width:0;overflow-wrap:anywhere"><strong style="font-size:14px">'+esc(b.label)+'</strong>'+
    '<div style="margin-top:3px;font-size:13px;color:#436073">'+esc(b.detail)+'</div></div></div>')
   return '<section class="cp-functions"><h3>Najważniejsze funkcje</h3><div role="list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(274px,calc((100% - 24px)/2))),1fr));gap:4px 24px">'+tiles.join('')+'</div></section>'
  }
  const items=values.map(value=>{
   const [label,...rest]=value.split(' – ')
   const text=rest.length?'<strong>'+esc(label)+'</strong> – '+esc(rest.join(' – ')):esc(value)
   return '<li>'+text+'</li>'
  })
  return '<section class="cp-functions"><h3>Najważniejsze funkcje</h3><ul>'+items.join('')+'</ul></section>'
 }
 function profile(d,esc,{tags=[],kit='',extra='',heading='Co wyróżnia ten model?'}={}){
  const refs=d.sources.map(([label,href])=>{
   try{
    const u=new URL(href)
    if(u.protocol==='https:'&&allowed.has(u.hostname))return `<a target="_blank" rel="noopener noreferrer" href="${esc(u.href)}">${esc(label)} ↗</a>`
   }catch{}
   return ''
  }).join('')
  const functions=functionList(d.functions,esc,d.badges)
  const features=d.highlights.map(([label,body])=>`<li><strong>${esc(label)}</strong><p>${esc(body)}</p></li>`).join('')
  const groups=d.specs.map(r=>fields(r,esc)).join('')
  return `<div class="vn-profile">
   <div class="vn-profile-menu" role="group" aria-label="Informacje o produkcie">
    <button type="button" data-profile="overview" aria-pressed="true">Opis</button>
    <button type="button" data-profile="specs" aria-pressed="false">Dane techniczne</button>
   </div>
   <div data-content="overview">
    ${tags.length?`<div class="vn-highlights">${tags.map(v=>`<span>${esc(v)}</span>`).join('')}</div>`:''}
    ${functions}
    ${d.description?`<details><summary>Pełny opis produktu</summary><p>${esc(d.description)}</p></details>`:""}
    ${features?'<h3>'+esc(heading)+'</h3><ul>'+features+'</ul>':''}
    ${kit}
    ${d.opts?`<aside><strong>Przy wycenie</strong><p>${esc(d.opts)}</p></aside>`:''}
   </div>
   <div data-content="specs" hidden>${extra}${groups}${functions}</div>
   ${refs?'<div class="vn-references">'+refs+'</div>':''}
  </div>`
 }

 const num=n=>String(n).replace('.',',').replace(/^-/,'−')
 const withUnit=(value,unit)=>value!=null&&value!==''?num(value)+' '+unit:''
 const kw=v=>withUnit(v,'kW'),temp=v=>withUnit(v,'°C')
 const cop=v=>Number(String(v).replace(',','.'))>0?Number(String(v).replace(',','.')).toFixed(2).replace('.',','):''
 const isValid=v=>typeof v==='number'&&Number.isFinite(v)&&v>0
 // Wyłącznie punkty z zapisanej charakterystyki. Nie wyznaczamy mocy z nazwy handlowej.
 function curves(s,esc){
  const c=s.moc_krzywa
  if(!c?.pkt)return ''
  const note=c.uwaga||'',source=c.zrodlo||''
  const approx=/wykresu|wektora/i.test(note),nom=/Qnom/i.test(note),tent=/wstępne/i.test(note),other=/przeniesione/i.test(note)
  const water=[...new Set([...Object.keys(c.pkt),...Object.keys(c.dod||{})])].filter(t=>/^\d{2}$/.test(t)).sort((a,b)=>a-b)
  const panels=[]
  for(const w of water){
   const points={...(c.dod?.[w]||{}),...(c.pkt[w]||{})}
   const calculated=w==='55'&&/W55 moc EN/.test(note)
   const warning=[]
   if(tent)warning.push('Dane wstępne producenta. Potwierdź je przed doborem.')
   if(other)warning.push('Wartości orientacyjne z wariantu KE5. Potwierdź charakterystykę zamawianej wersji.')
   if(/bez sufiksu/i.test(note))warning.push('W tabeli producenta oznaczenie nie zawiera końcówki −1.')
   if(approx)warning.push('Moc maksymalna odczytana z wykresu z dokładnością ok. ±0,15 kW.')
   if(nom)warning.push('W tabeli podano moc maksymalną. COP dotyczy obciążenia częściowego przy mocy Qnom.')
   if(s.kaskada)warning.push('Moc całego układu kaskadowego.')
   if(/interpolowane/i.test(source)&&w==='35')warning.push('Wartości dla 35°C wyznaczono przez interpolację danych producenta.')
   if(calculated)warning.push('Orientacyjna moc z punktów dla innych temperatur wody. COP odnosi się do pomiaru według EN 14511.')
   const rows=[]
   for(const a of Object.keys(points).filter(a=>/^-?\d+$/.test(a)).sort((a,b)=>b-a)){
    if(/A2\/W55 estymowane/i.test(note)&&w==='55'&&a==='2')continue
    const [q,k]=Array.isArray(points[a])?points[a]:[points[a]]
    if(!isValid(q))continue
    rows.push([Number(a),q,isValid(k)?k:null])
   }
   if(!rows.length)continue
   if(rows.some(r=>r[0]===-20)&&/bez grzałki/i.test(note))warning.push('Dla −20°C uwzględniono moc samej pompy, bez grzałki.')
   const hasCop=rows.some(r=>r[2]!==null)
   if(rows.length===1)warning.push('W katalogu dostępny jest jeden punkt pracy dla tej temperatury wody.')
   const content=`<div data-curve="${w}" ${panels.length?'hidden':''}>
    <table aria-label="Ogrzewanie przy zasilaniu ${w}°C">
     <thead><tr><th scope="col">Powietrze</th><th scope="col">${approx||nom?'Moc maks.':'Moc grzewcza'}</th>${hasCop?'<th scope="col">'+(nom?'COP przy Qnom':'COP')+'</th>':''}</tr></thead>
     <tbody>${rows.map(([t,q,k])=>`<tr><th scope="row">${t>0?'+':''}${temp(t)}</th><td>${approx||calculated?'≈ ':''}${kw(q)}</td>${hasCop?'<td>'+(cop(k)||'—')+'</td>':''}</tr>`).join('')}</tbody>
    </table>
    ${warning.length?'<p>'+esc(warning.join(' '))+'</p>':''}
    ${source?'<small>'+esc(source)+'</small>':''}
   </div>`
   panels.push({w,content})
  }
  if(!panels.length)return ''
  return `<section class="cp-performance"><h3>Moc w różnych temperaturach</h3>
   <div class="cp-water"><strong>Temperatura zasilania</strong>
    <div role="group" aria-label="Temperatura zasilania">${panels.map(({w},i)=>`<button type="button" data-water="${w}" aria-pressed="${i===0}">${w}°C</button>`).join('')}</div>
   </div>${panels.map(p=>p.content).join('')}</section>`
 }

 function pump(p,esc){
  const s=p.specs||{},series=String(p.seria||''),code=String(p.kod||''),text=String(s.opis||'')
  const daikin=p.marka==='Daikin',pan=p.marka==='Panasonic',vito=p.marka==='Viessmann'
  const only=/Vitocal 262-A/i.test(series)||/do c\.w\.u\./i.test(p.nazwa)
  const ground=!!s.zrodlo_ciepla||/Vitocal 300-G/i.test(series),slave=/podrzędna/i.test(series)
  const pair=Number(s.kaskada)>1,two=s.dwustrefowy||/\b2C\b/.test(series)
  const tank=withUnit(s.zbiornik_l,'l'),ext=s.zasobnik_zew||'',included=ext&&!/osobno/i.test(ext)?ext:''
  const gas=String(s.czynnik||'').replace(/^R-/i,'R'),heater=kw(s.grzalka_kw)
  const power=kw(p.moc_kw),range=s.punkt_mocy?kw(s.moc_zakres):'',supply=temp(s.t_zasilania),minimum=temp(s.t_min)
  const phase=s.faza?s.faza+'-fazowe':''
  const controller=/^CZ-RTW/.test(s.in),module=/^WH-CME/.test(s.in)
  const kAll=pan&&/^KIT-ADC0[3579]K3E5B?$/.test(code)&&s.in==='WH-ADC0309K3E5'+(code.endsWith('B')?'B':'')&&s.out==='WH-UDZ'+code.slice(7,9)+'KE5'
  const k7=kAll&&code==='KIT-ADC07K3E5'&&Number(s.zbiornik_l)===185&&s.chlodzenie===true
  const mono=!ground&&!only&&(s.monoblok||controller||module||/monoblok/i.test(p.nazwa))
  const technology=only?'Pompa do CWU':ground?'Solanka/woda':mono?'Powietrze/woda · monoblok':daikin&&/Altherma (3|4) H/.test(series)?'Powietrze/woda · Hydrosplit':(daikin&&/Altherma 3 R/.test(series)||pan&&/ K\b/.test(series))?'Powietrze/woda · split':pan||daikin||vito?'Powietrze/woda':'Pompa ciepła'
  const hot=s.ech2o?'Magazyn ciepła ECH₂O':tank?'Wbudowany zasobnik CWU':'Zasobnik CWU'
  const kit=['Skład zestawu',[ground?'Pompa gruntowa':pair?'Jednostki zewnętrzne':'Jednostka zewnętrzna',s.out],
    [controller?'Sterownik':module?'Moduł sterowania':pair?'Jednostki wewnętrzne':'Jednostka wewnętrzna',s.in],
    [hot,tank||included],['Bufor CO',s.bufor_zew?.replace(/^bufor CO\s+/i,'')],['Grzałka elektryczna',s.grzalka_kw?heater:''],
    ['Wersja urządzenia',s.typ],['Wężownica do drugiego źródła',only&&s.typ==='T2H-R290'?'Wbudowana':'']]
  const d={specs:[],highlights:[],sources:[],opts:''}
  const labels=[technology,two?'Dwa obiegi':pair?'Kaskada dwóch pomp':'',range?range+' przy '+s.punkt_mocy:'',s.ech2o?'ECH₂O '+tank:tank?'CWU '+tank:included?'Zasobnik w zestawie':'',gas,s.klasa35?s.klasa35+' przy 35°C':'',phase,supply?'Zasilanie do '+supply:''].filter(Boolean).slice(0,4)
  const advice=[]
  if(only){
   if(s.typ==='T2H-R290')advice.push('Grzałka 1,5 kW jest opcją. Przy jej doborze sprawdź pozycję 7994214.')
   if(s.typ==='T2W-R290')advice.push('Dobierz zasobnik i zestaw pompy obiegowej. Pobór powietrza zewnętrznego wymaga adaptera.')
  }else{
   if(ground){
    if(slave)advice.push('To jednostka podrzędna bez własnego regulatora OneBase. Uwzględnij sterowanie całej kaskady.')
    advice.push('Dobierz hydrauliczny zestaw przyłączeniowy do układu instalacji.')
   }
   if(s.grzalka_kw===0&&/EKLBUHCB6W1/.test(text))advice.push('Uwzględnij osobny zestaw grzałki EKLBUHCB6W1.')
   if(kAll)advice.push('Przy sterowaniu przez Internet sprawdź, czy wycena zawiera opcjonalny adapter sieciowy.')
   if(!ground&&!slave&&!pair)advice.push('Sprawdź obciążenie cieplne budynku w warunkach projektowych i temperaturę zasilania wymaganą przez odbiorniki.')
  }

  const internet=slave?'':pan?'Panasonic Comfort Cloud':daikin?'Daikin Onecta':vito&&/ViCare/.test(text)?'ViCare':''
  if(k7)d.sources.push(['Panasonic · karta zestawu','https://www.aircon.panasonic.eu/PL_pl/model/kit-adc07k3e5-wh-adc0309k3e5-wh-udz07ke5-kit-adc07k6e5-wh-adc0309k6e5-wh-udz07ke5/'])
  if(pan)d.sources.push(['Obsługa Aquarea','https://www.aircon.panasonic.eu/PL_pl/happening/aquarea-smart-cloud/'])
  if(/^https:\/\/catalogues\.daikin\.eu\//.test(s.zrodlo_scop))d.sources.push(['Katalog Daikin',s.zrodlo_scop])
  d.opts=advice.join(' ')
  d.specs.push(['Parametry urządzenia',['Układ',technology],['Moc w oznaczeniu modelu',power],['Zakres mocy'+(s.punkt_mocy?' przy '+s.punkt_mocy:''),range],['Czynnik chłodniczy',gas],['Zasilanie elektryczne',phase],['Grzałka',s.grzalka_kw===0?'Bez wbudowanej grzałki':heater],['Maks. temperatura zasilania',supply],['Min. temperatura zewnętrzna w trybie grzania',minimum],
    ['Chłodzenie',s.chlodzenie_nc?'Naturalne (NC)':s.chlodzenie===true?'Tak':s.chlodzenie===false?'Nie':''],
    ['Obiegi',two?'Dwa obiegi grzewcze':''],['Obsługa zdalna',internet+(kAll?' · adapter opcjonalny':'')]])
  d.specs.push(['Efektywność ogrzewania',['COP przy A7/W35 · katalog',cop(s.cop_a7w35)],['SCOP przy 35°C',cop(s.scop35)],['SCOP przy 55°C',cop(s.scop55)],['Klasa energetyczna przy 35°C',s.klasa35],['Klasa energetyczna przy 55°C',s.klasa55]])
  d.specs.push(kit)
  if(ext&&!included)d.specs.push(['Wyposażenie dodatkowe',['Zasobnik CWU',ext]])
  if(kAll&&!s.dwustrefowy)d.specs.push(['Moduł All in One',['Zbiornik CWU','Stal nierdzewna'],['Izolacja','Panele U-Vacua™'],['Szer. × gł. obudowy','598 × 600 mm'],['Filtr magnetyczny wody','Wbudowany']])
  if(k7)d.specs.push(['Praca i wyposażenie',['Zakres temperatur zewnętrznych · grzanie','−25 do +35°C'],['Zakres temperatur zewnętrznych · chłodzenie','+10 do +43°C'],['Temperatura wody · grzanie','20–60°C'],['Temperatura wody · chłodzenie','5–20°C'],['Moc chłodnicza A35/W7','6,70 kW'],['EER przy A35/W7','3,03'],['Moc chłodnicza A35/W18','6,70 kW'],['EER przy A35/W18','4,72'],['COP dla CWU · klimat umiarkowany','3,50'],['Moc akustyczna jednostki zewnętrznej · grzanie','56 dB(A)'],['Masa jednostki zewnętrznej','55 kg']])
  if(Array.isArray(s.dane))d.specs.push(['Dodatkowe dane producenta',...s.dane])
  const lead=text.trim()?text:p.mailText||'Brak opisu produktu'
  return {lead,html:profile(d,esc,{tags:labels,kit:fields(kit,esc),extra:curves(s,esc)})}
 }

 // Jeden układ dla wszystkich kart w katalogu. Zdarzenia pozostają w module danej kategorii.
 function prices(list,discount,sale,esc){
  return `<div class="cb-money"><span>Katalog netto<b>${esc(list)}</b></span><span>Rabat<b>${esc(discount)}</b></span><span>Sprzedaż netto<b>${esc(sale)}</b></span></div>`
 }
 function sheet({category,brand,title,code,tool='',photo='',intro,formatIntro,links='',price,notice='',actions='',body,footer=''},esc){
  const label=brand&&!String(title).toLowerCase().includes(String(brand).toLowerCase())?[category,brand].join(' · '):category
  const heading=String(title||code||category).replace(/(\d) (l|kW|mm|m³\/h)(?=\s|$|[),])/g,'$1\u00a0$2')
  return `<div class="cb-row cp-head"><small>${esc(label)}</small>${tool}</div>
   <h2>${esc(heading)}</h2>${code?'<span class="cb-code">'+esc(code)+'</span>':''}
   <div class="cb-hero"><div class="cp-photo">${photo||'<span class="cb-empty">Brak zdjęcia</span>'}</div>
    <div>${intro?'<p>'+(formatIntro||esc)(intro)+'</p>':''}${links?'<div class="cp-links">'+links+'</div>':''}</div>
   </div>
   ${notice}${price}
   ${actions?'<div class="cb-actions cp-actions vn-buttons">'+actions+'</div>':''}
   ${body}
   ${footer?'<div class="cp-footer">'+footer+'</div>':''}`
 }
 function productInfo(p,t,tech,esc){
  const s=p.specs||{},values=new Map(tech)
  const get=label=>values.get(label)
  const coded=String(p.kod||'')
  const description=String((t==='parts'?s.opis:t==='split'?p.opis:p.desc)||'').trim()
  const d={specs:[],highlights:[],sources:[],opts:''}
  const tags=[],items=[]
  const tag=(v)=>{if(v&&!tags.includes(v))tags.push(v)}
  const add=(name,body)=>{if(body)d.highlights.push([name,String(body)])}
  const rows=(label,...r)=>d.specs.push([label,...r])
  const meta=[['Producent',p.marka],['Seria',p.seria],['Kod produktu',coded],['Nr katalogowy',s.catalog_number!==coded?s.catalog_number:''],['Kod zamówieniowy',s.order_code]]
  let lead='',notice='',heading='Właściwości urządzenia'
  if(t==='parts'){
   const group=get('Grupa')||'Osprzęt pomp ciepła'
   const internal=p.grupa==='pompa_jedn_wew',external=p.grupa==='pompa_jedn_zew'
   const context=String(s.dotyczy||'').trim()
   const volume=withUnit(s.pojemnosc_l||s.zbiornik_l,'l'),gas=s.czynnik
   const typed=p.grupa==='bufor_co'?'Bufor CO':s.ech2o?'Magazyn ciepła ECH₂O':'Zasobnik CWU'
   const details=Array.isArray(s.dane)?s.dane.filter(v=>Array.isArray(v)&&v.length>=2&&v[1]!=null&&String(v[1]).trim()):[]
   const alt=String(p.mailText||s.zastosowanie||'').trim()
   const brief=description||alt
   const sentence=brief.match(/^.{50,218}?[.!?](?=\s+[A-ZĄĆĘŁŃÓŚŹŻ]|$)/u)?.[0]
   lead=brief.length>245?(sentence||[group,p.seria,coded].filter(Boolean).join(' · ')):(brief||[group,p.seria,coded].filter(Boolean).join(' · '))
   if(context)notice='Do '+context
   heading='Zastosowanie i dobór'
   tag(group)
   tag(get('Moc')&&'Moc '+get('Moc'))
   tag(volume&&typed+' '+volume)
   tag(gas)
   tag(s.grzalka_kw&&'Grzałka '+kw(s.grzalka_kw))
   tag(s.material)
   tag(s.kolor)
   if(!volume&&tags.length<3)for(const [k,v] of details)if(String(k).length+String(v).length<42)tag(k+' · '+v)
   tag(p.seria&&p.seria!==group?p.seria:'')
   if(description&&lead!==description)add('Opis produktu',description)
   if(alt&&alt!==lead&&alt!==description&&!description.startsWith(alt))add('Zastosowanie',alt)
   if(internal||external){
    add('Zakres dostawy','Pozycja obejmuje jednostkę '+(external?'zewnętrzną':'wewnętrzną')+'. Przy kompletowaniu układu porównaj oba kody z zawartością wybranego zestawu.')
   }else if(context){
    add('Dopasowanie do pompy',context)
   }
   if(s.chlodzenie===true)add('Tryb chłodzenia','Moduł obsługuje chłodzenie. Przed wyceną potwierdź zgodność z pozostałymi elementami systemu.')
   const checks={
    sterowanie:'Sprawdź wersję sterownika, rodzaj połączenia i wymagane moduły komunikacyjne.',
    hydraulika:'Porównaj przyłącza i zakres pracy elementu z parametrami projektowanej instalacji.',
    zasobnik_cwu:'Sprawdź wymaganą pojemność, przyłącza i zgodność wymiennika ze źródłem ciepła.',
    bufor_co:'Sprawdź pojemność wymaganą przez projekt, liczbę króćców i dostępną przestrzeń montażową.',
    osprzet_montazowy:'Porównaj model urządzenia, wymiary i sposób montażu z dokumentacją producenta.',
    klimakonwektor:'Porównaj oznaczenie i wielkość klimakonwektora z kodem zamawianego wariantu.',
    solar:'Zweryfikuj typ układu solarnego, przyłącza i zakres dostawy zestawu.'
   }
   const check=checks[p.grupa]||'Porównaj pełny kod i wariant urządzenia z listą wyposażenia producenta.'
   if(!d.highlights.length)add('Przed zamówieniem',check)
   if(!p.cena_kat)d.opts='Cena wymaga potwierdzenia. Dodaj pozycję w kreatorze i wpisz uzgodnioną kwotę netto.'
   rows('Dane produktu',...meta,['Grupa',group],['Zastosowanie',context],['Moc',get('Moc')],['Oznaczenie jednostki',s.out],['Wykończenie',s.kolor])
   rows('Parametry techniczne',
    [typed+' · pojemność',volume],['Bufor CO',withUnit(s.bufor_l,'l')],['Materiał',s.material],['Liczba wężownic',s.wezownice],['Powierzchnia wężownicy',withUnit(s.wezownica_m2??s.powierzchnia_wezownicy_m2,'m²')],
    ['Klasa energetyczna',s.klasa_energetyczna],['Straty postojowe',withUnit(s.straty_postojowe_w,'W')],['Ciśnienie robocze',withUnit(s.ciśnienie_robocze_bar,'bar')],['Temperatura maksymalna',temp(s.temp_max_c)],['Czynnik chłodniczy',gas],
    ['Liczba faz',s.faza],['Grzałka',s.grzalka_kw===0?'Bez grzałki':kw(s.grzalka_kw)],['Chłodzenie',typeof s.chlodzenie==='boolean'?(s.chlodzenie?'Tak':'Nie'):''],['Sterowanie dwustrefowe',s.dwustrefowy?'Tak':''],['Minimalna temperatura pracy',temp(s.t_min)],['Maks. temperatura zasilania',temp(s.t_zasilania)],['COP przy A7/W35',cop(s.cop_a7w35)],['SCOP przy 35°C',cop(s.scop35)],['SCOP przy 55°C',cop(s.scop55)],['Wymiary',s.wymiary],['Wysokość',withUnit(s.wysokosc_m,'m')],['Masa',withUnit(s.waga_kg,'kg')])
   rows('Specyfikacja producenta',...details)
  }else{
   const split=t==='split',out=t==='out'
   const type=out?'Agregat Multi Split':({kaseta:'Jednostka kasetonowa',kanalowy:'Jednostka kanałowa',przypodlogowy:'Jednostka przypodłogowa',podstropowy:'Jednostka podstropowa',nascienny:'Jednostka ścienna',scienny:'Jednostka ścienna'})[p.typ]||'Jednostka wewnętrzna'
   const cool=get('Moc chłodnicza'),heat=get('Moc grzewcza'),gas=get('Czynnik'),ports=Number(p.ports)
   const size=out&&ports>0?'Do '+ports+' jednostek':''
   const mode=split?'Zestaw Split':out?'Agregat Multi Split':'Jednostka wewnętrzna Multi Split'
   const pair=coded.split(/\s+\+\s+/)
   const different=split&&pair.length===2&&s.catalog_number&&s.catalog_number!==coded&&/\s\+\s/.test(s.catalog_number)
   if(different)notice='Kod zestawu i numer katalogowy różnią się. Sprawdź oba oznaczenia w danych technicznych przed zamówieniem.'
   const inside=s.iu_code||s.iu_kod||(pair.length===2?pair[0]:'')
   const outside=s.ou_code||s.ou_kod||(pair.length===2?pair[1]:'')
   const summary=[mode+(cool?' o mocy chłodniczej '+cool:'')+'.',
     split?(heat?'Moc grzewcza wynosi '+heat+'.':''):out?(size?'Obsługuje maksymalnie '+ports+' jednostek wewnętrznych.':'Wymaga doboru jednostek wewnętrznych.'):'Do pracy wymaga zgodnego agregatu zewnętrznego.'].filter(Boolean).join(' ')
   lead=description&&description.length<=234?description:summary
   d.functions=airFunctions(p,t)
   d.badges=AirMail.badges(p,t)
   if(description&&lead!==description){
    if(d.functions.length)d.description=description
    else add('Charakterystyka',description)
   }
   if(!split)add('Dobór zestawu',out?'Wybierz jednostki do poszczególnych pomieszczeń. Porównaj ich moce z tabelą dozwolonych kombinacji dla tego agregatu.':'Dobierz agregat do liczby pomieszczeń i sprawdź oznaczenie jednostki w tabeli kombinacji producenta.')
   if(p.panel)add('Panel',p.panel)
   if(split&&!d.functions.length&&!d.highlights.length)add('Konfiguracja','Zestaw obejmuje jednostkę wewnętrzną i agregat. '+(cool?'Moc chłodnicza zestawu wynosi '+cool+'.':''))
   if(split&&!different&&inside&&outside)items.push(['Jednostka wewnętrzna',inside],['Jednostka zewnętrzna',outside])
   tag(cool&&'Chłodzenie '+cool)
   tag(size)
   tag(heat&&'Grzanie '+heat)
   tag((split||out)&&s.class_cool&&(out?'Klasa katalogowa chłodzenia ':'Klasa chłodzenia ')+s.class_cool)
   tag(gas)
   tag((split||out)&&s.class_heat&&(out?'Klasa katalogowa grzania ':'Klasa grzania ')+s.class_heat)
   tag(p.color||p.finish)
   tag(type)
   if(split){
    rows('Wydajność i efektywność',...tech.filter(([k])=>['Moc chłodnicza','Moc grzewcza','Klasa chłodzenia','Klasa grzania','SEER','SCOP','Zakres mocy'].includes(k)),['Dolna granica grzania',temp(p.heat_min)])
    rows('Wymiary i akustyka',...tech.filter(([k])=>/Wymiary|Hałas|Moc akustyczna/.test(k)))
    rows('Wersja zestawu',...meta,['Kraj pochodzenia marki',AirMail.origin(p)],['Kod zestawu',s.kit_code],...items,['Typ',type],['Kolor',p.color],['Czynnik chłodniczy',gas],['Zasilanie',s.zasilanie],['Grzałka tacy ociekowej',typeof s.grzalka_tacy_ociekowej==='boolean'?(s.grzalka_tacy_ociekowej?'Tak':'Nie'):''])
   }else{
    rows('Parametry jednostki',...tech,['Wykończenie',p.finish&&p.finish!==p.color?p.finish:''],['Panel',p.panel])
    rows('Identyfikacja',...meta,['Typ',type])
   }
  }
  return {lead,notice,html:profile(d,esc,{tags:tags.slice(0,4),heading,kit:items.length?fields(['Skład zestawu',...items],esc):''})}
 }


 function ventilation(p,esc){
  const tags=p.params||[]
  if(p.device&&p.detail?.version===1)return profile(p.detail,esc,{tags:tags.slice(0,4)})
  const name=p.device?'Centrala wentylacyjna':p.section||'Osprzęt'
  const support=p.compat||p.fits?.join(', ')||''
  const highlights=[]
  if(tags.length)highlights.push([p.device?'Parametry urządzenia':'Wariant i wykonanie',tags.join(' · ')])
  if(!p.device)highlights.push(['Zastosowanie',support?'Osprzęt do '+support+'.':'Dobór według projektu instalacji. Zgodność z konkretnym modelem wymaga potwierdzenia.'])
  const specs=[['Dane produktu',['Producent',p.brand],['Grupa',name],['Kod produktu',p.code],['EAN',p.ean]],
    ['Parametry',...tags.map((x,i)=>[tags.length===1?'Wykonanie':'Cecha '+(i+1),x])],
    ['Zgodność',['Modele lub serie',p.compat],['Kody central',p.fits?.join(', ')]]]
  return profile({sources:[],specs,highlights},esc,{tags:[name,p.fits?.length?'Osprzęt dedykowany':p.compat?'Do wskazanej serii':p.device?'':'Dobór według projektu'].filter(Boolean),heading:p.device?'Dane urządzenia':'Dobór elementu'})
 }

 return {pump,productInfo,airFunctions,ventilation,prices,sheet,image,zoom,switchPane}
})()
