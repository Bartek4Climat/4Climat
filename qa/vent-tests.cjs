const fs=require('node:fs'),{execFileSync}=require('node:child_process'),assert=require('node:assert')
const read=path=>fs.readFileSync(path.split('?')[0],'utf8')
const html=read('index.html'),files=JSON.parse(html.match(/const crmFiles=(.*)/)[1])
const css=(name,media='all')=>'<style media="'+media+'">'+read(name)+'</style>'
const js=name=>'<script>'+read(name)+'</script>'
const local=html.slice(0,html.indexOf('<script>'))
 .replace('<meta charset="UTF-8">','<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; frame-src \'self\' about:; connect-src \'none\'">')
 .replace('<style id="crm-base"></style>',()=>css(files.base))
 .replace('<body>',()=>files.styles.map(([f,m])=>css(f,m)).join('')+'<body class="online ui-ready pref-still">')
 +files.scripts.concat([files.core,files.extra.print]).map(js).join('')
async function test(print){
 const ok=(x,msg)=>{if(!x)throw Error(msg)}
 const root=document.querySelector('main')
 const esc=v=>String(v||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;')
 root.innerHTML='<div class="cx"><dialog></dialog></div>'
 const dialog=root.querySelector('dialog'),saved=[]
 const db={investments:[],clients:[],create:async(k,r)=>saved.push(r)}
 eventForm(root,db,esc,null,'2028-02-25',()=>{})
 const form=dialog.querySelector('form'),el=form.elements
 const dt=s=>document.querySelector('.crm-dt[open] '+s), click=s=>dt(s).click()
 el.namedItem('title').value='Test'
 el.start.click()
 const box=document.querySelector('.crm-dt[open]')
 ok(box&&box.scrollWidth<=box.clientWidth+1&&box.offsetWidth<=innerWidth,'picker')
 click('[data-day="2028-02-29"]');click('[data-hour="14"]');click('[data-step="15"]');click('[type=submit]')
 ok(el.start.value==='2028-02-29T14:15'&&dialog.open,'leap')
 el.end.click();click('[type=submit]')
 ok(el.end.value==='2028-02-29T15:15','suggestion')
 el.start.click();click('[data-next]');click('[data-day="2028-03-03"]');click('[data-cancel]')
 ok(el.start.value==='2028-02-29T14:15','cancel')
 await form.onsubmit({preventDefault(){}})
 ok(saved[0].due_at===new Date('2028-02-29T14:15').toISOString(),'timestamp')
 root.innerHTML='<div class="cx quote"><label>Data<input type="date" max="2028-02-28" value="2028-02-27"></label><label>Godzina<input type="time" value="13:14"></label></div>'
 const [d,t]=root.querySelectorAll('input')
 d.click();ok(dt('[data-day="2028-02-29"]').disabled,'limit');click('[data-day="2028-02-28"]');click('[type=submit]')
 t.click();click('[data-step="-15"]');click('[type=submit]')
 ok(d.value==='2028-02-28'&&t.value==='12:59','date and time')
 root.innerHTML='<div class="case-editor"><div class="cx quote"></div></div>'
 const pane=root.querySelector('.quote')
 let cards=0
 const pixel='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
 quoteAssets['test']=pixel
 for(const n of [2,3,4,5])for(const extra of [0,4])for(const details of [true,false]){
  const item=i=>{const p={kod:'XY-'+i,marka:'Marka',seria:i?'Seria '+i:'',typ:'nascienny',room:i?'Pokój '+i:'',pic:'test',moc_kw:i?2.5:7,noise:'19-39',dim:'772 × 290 × 207',color:'biały',gas:'R32',out:!i,desc:'OPIS PRODUKTU '.repeat(60),link:'https://example.com/karta'}
   return {name:'Model '+p.kod,multi:p,qty:1,device:true,named:true,unit:'szt.',price:2300,extra:0,discount:0,url:p.link}}
  const items=Array.from({length:n+1},(_,i)=>item(i))
  for(let i=0;i<extra;i++)items.push({name:'Praca dodatkowa '+i,named:true,price:150,unit:'m',qty:3,discount:0,extra:0})
  const rate=n<5?n+1:6
  const q={author:'Tester',client:{name:'Klient przykładowy',address:'Wrocław, ul. Przykładowa 22',phone:'000 000 000',email:'test@example.com'},title:'System Multi Split',date:'2026-12-25',validity:14,vat:8,hpTerms:2,details,variants:[{name:'Wariant 1',systems:[{...Quote.system('Multisplit'),rate,items,install:2000}]}]}
  const tmp=document.createElement('template')
  tmp.innerHTML=quotePages(q,'TEST',esc)
  const pages=tmp.content.querySelectorAll('section:has(.mu-page)')
  ok(pages.length===1&&pages[0].querySelectorAll('.ms-device').length===n+1,'card '+n+' '+extra+' '+pages.length)
  ok(!pages[0].textContent.includes('OPIS PRODUKTU')&&pages[0].querySelectorAll('.qp-row').length===extra+1,'data')
  if(!pane.firstChild)pane.innerHTML='<div class="qp"></div>'
  pages[0].id='test-'+(++cards)
  pane.firstChild.append(pages[0])
 }
 const demo={id:'a',code:'DEV',name:'Centrala testowa',brand:'Test',device:true,price:2000,params:['300 m³/h przy 100 Pa','Wersja prawa','Filtry','Wi-Fi','Bypass','Odzysk wilgoci','Wymiary 1000 × 1000 × 1000 mm','Automatyczna regulacja'],pages:[1],desc:'Opis centrali do sprawdzenia formatowania. '.repeat(4),photo:'test',note:'DANE WEWNĘTRZNE'}
 demo.detail={version:1,humidity:true,highlights:[['Montaż','Przykład']],faq:[['Co wybrać?','Opis funkcji']],specs:[['Dane',['Przepływ','310 m³/h'],['Obudowa','48 kg']]],sources:[['Karta','https://thesslagreen.com/'],['Blokada','javascript:alert(1)']],opts:'Tylko w katalogu'}
 const part={id:'b',code:'PART',name:'Panel',brand:'Test',photo:'test',price:100,fits:['DEV'],compat:'Centrala testowa',section:'Sterowanie',desc:'Sterownik',params:['Test'],pages:[2]}
 const split={team:true,splits:[],components:[],pumps:[],multi:[],catalogRows:[],catalogue:[],advisor:'Tester'}
 CrmVent.connect(split,async url=>url.startsWith('vent_images')?[]:[demo,part,{...demo,id:'old',name:'NIEAKTYWNY',validTo:'2000-12-01'}].map(product=>({product})),null,false,keepCatalogImage,()=>true)
 const holder=document.createElement('div')
 document.body.append(holder)
 const ac={id:'c',kod:'AC-1',marka:'Marka A',seria:'Komfort',typ:'nascienny',moc_kw:3.5,cena_kat:4500,specs:{seer:7,scop:4},opis:'Jednostka ścienna',model:'Komfort'}
 const hp={id:'h',kod:'HYD-1',marka:'Marka P',seria:'Pompa testowa',nazwa:'Pompa 8',moc_kw:8,cena_kat:27000,hp:true,specs:{opis:'Pompa ciepła o mocy 8 kW',faza:1,zbiornik_l:180,czynnik:'R32',out:'OUT-1',in:'IN-1'}}
 const buf={id:'f',kod:'BUF-1',marka:'Marka B',nazwa:'Bufor 100 l',cena_kat:1250,component:true,grupa:'bufor_co',specs:{opis:'Zbiornik buforowy'}}

 hp.imageKey='test'
 hp.specs.opis='Pompa testowa HYD-1, 8 kW, R32. Klasa A+++.\nSterowanie <panel> & moduł.'
 hp.specs.moc_krzywa={pkt:{35:{7:[8,4.7],'-7':[6.4,2.9]},55:{'-7':[5.95,2.1]}},dod:{45:{'-20':4.2}}}
 function checkTabs(card){
  const btns=Array.from(card.querySelectorAll('[data-profile]'))
  ok(btns.map(b=>b.textContent).join('|')==='Opis|Dane techniczne','two tabs')
  ok(btns[0].offsetWidth>0&&Math.abs(btns[0].offsetWidth-btns[1].offsetWidth)<=1,'tab widths')
  ok(!card.querySelector('[data-profile=answers],[data-content=answers]')&&!card.textContent.includes('Co wybrać?'),'no FAQ')
  ok(card.querySelectorAll('[data-content]').length===2,'two panels')
 }
 function cardGeometry(){
  checkTabs(find('.cp-card'))
  const pos=s=>find(s).getBoundingClientRect()
  const image=pos('.vn-enlarge img'),bar=pos('.cp-legend'),buttons=pos('.cp-actions'),tabs=pos('.vn-profile-menu')
  ok(!find('.vn-enlarge').title&&bar.top-image.bottom>=5&&buttons.top>=bar.bottom-1&&tabs.top-buttons.bottom>=12,'controls overlap '+[image.bottom,bar.top,bar.bottom,buttons.top,buttons.bottom,tabs.top].join(' '))
  ok(getComputedStyle(find('.vn-profile-menu')).boxShadow==='none','tab overlay')
  ok([...holder.querySelectorAll('.vn-profile-menu button,.vn-buttons button,.cp-pump .cb-actions button')].every(b=>b.scrollWidth<=b.clientWidth+1),'clipped labels')
 }
 ac.specs.features=['Nawiew 3D – ruch żaluzji','Sterowanie <aplikacją>','Nawiew 3D – ruch żaluzji']
 ac.opis='Charakterystyka jednostki. '.repeat(11)
 ac.photo_key='test';ac.specs.class_cool='A++';buf.imageKey='test';buf.specs.dane=[['Przyłącze','DN 20']];buf.specs.dotyczy='Seria 8'
 const mOut={id:'mo',kod:'TEST-O',out:true,typ:'multi',ports:3,pic:'test',seria:'Test',marka:'Marka A',moc_kw:6,cena_kat:4500,desc:'Agregat'}
 const mIn={...mOut,id:'mi',kod:'TEST-I',out:false,typ:'nascienny',ports:0,desc:'Ścienna',specs:{features:['I Feel','Tryb Turbo']}}
 const testDb={...split,pumps:[hp],splits:[ac],components:[buf],multi:[mOut,mIn]}
 let used
 splitCatalogue(holder,testDb,esc,x=>used=x)
 const find=s=>holder.querySelector(s),go=s=>find(s).click()
 ok(find('[data-type=split]')&&!find('[data-type=hp]')&&!find('[data-type=parts]')&&find('[data-count]').textContent.endsWith('3 / 3'),'AC only')
 function checkCard(word){
  const card=find('.cp-card')
  ok(card&&card.querySelectorAll('.cb-money span b').length===3,'price tabs '+word)
  cardGeometry()
  go('.cp-card .vn-enlarge')
  ok(document.querySelector('.vn-zoom[open] img'),'zoom '+word)
  document.querySelector('.vn-zoom[open] button').click()
  go('[data-profile=specs]')
  ok(!find('[data-content=specs]').hidden&&find('[data-content=specs]').textContent.includes(word),'spec '+word+' / '+find('[data-content=specs]').textContent.slice(0,120))
  go('[data-profile=overview]')
  ok(!find('[data-content=overview]').hidden,'overview '+word)
 }
 go('[data-type=split]')
 checkCard('A++')
 const points=k=>[...holder.querySelectorAll('[data-content='+k+'] .cp-functions li')].map(x=>x.textContent).join('|')
 ok(points('specs')===points('overview')&&points('overview')==='Nawiew 3D – ruch żaluzji|Sterowanie <aplikacją>','points')
 go('[data-content=overview] details summary')
 ok(find('[data-content=overview] details[open] p').textContent===ac.opis.trim(),'description')
 ok(Catalog.filter(testDb.catalogRows,{q:'I Feel'}).length===1,'filter')
 ok(!CrmProduct.airFunctions({specs:{features:'Cicha praca, czyste powietrze'}}).length,'old content')
 go('[data-use]');ok(used.kod==='AC-1','split seed')
 go('[data-type=out]');checkCard('Przyłącza');ok(!find('.cp-functions'),'outdoor')
 ok(find('.cp-actions [data-use]').textContent==='Dobierz jednostki','out action')
 go('[data-type=in]');checkCard('TEST-I');ok(points('overview')==='I Feel|Tryb Turbo','indoor features')
 ok(find('.cp-actions [data-use]').textContent==='Dobierz agregat','in action')
 go('[data-type=split]')
 go('[data-tab=hp]')
 ok(find('[data-type=hp][aria-pressed=true]')&&!find('[data-type=split]')&&find('[data-multi]').hidden&&find('[data-f=tank]')&&find('[data-f=phase]')&&find('.cb-code').textContent.includes('HYD-1'),'heat pump tab')
 ok(!find('[data-f=brand]').textContent.includes('Marka A'),'brand leak')
 cardGeometry()
 go('.cp-pump .vn-enlarge');ok(document.querySelector('.vn-zoom[open] img'),'hp zoom');document.querySelector('.vn-zoom[open] button').click()
 go('[data-profile=specs]')
 ok(find('[data-curve="35"]').textContent.includes('6,4 kW')&&!find('[data-curve="35"]').hidden,'heat performance')
 go('[data-water="55"]')
 ok(find('[data-curve="35"]').hidden&&!find('[data-curve="55"]').hidden&&find('[data-curve="55"]').textContent.includes('5,95 kW'),'heat 55')
 go('[data-water="45"]')
 ok(find('[data-curve="45"]').textContent.includes('4,2 kW')&&!find('[data-curve="45"]').textContent.includes('COP'),'heat 45')
 ok(find('.cb-hero p').textContent===hp.specs.opis&&!find('.cb-hero panel'),'original text')
 ok([...holder.querySelectorAll('.cb-hero strong')].some(x=>x.textContent==='8 kW'),'power highlighted')
 ok(!find('.cp-pump .vn-profile').textContent.includes(hp.specs.opis),'no duplicate')
 go('[data-profile=overview]');ok(find('[data-content=overview]').textContent.includes('OUT-1'),'heat kit')
 go('[data-use]');ok(used.hp&&!used.detail,'seed')
 go('[data-ca=compare]');go('[data-tab=compare]');go('[data-ca=back]')
 ok(find('[data-tab=hp][aria-pressed=true]'),'comparison back')
 go('[data-type=parts]');go('[data-reset-filters]')
 ok(find('[data-f=group]')&&find('.cb-code').textContent.includes('BUF-1'),'part tab')
 checkCard('DN 20')
 ok(find('.cp-card .vn-fit').textContent.includes('Seria 8'),'compatibility')
 go('[data-tab=quality]');go('[data-scope=hp]')
 ok(find('[data-tab=hp][aria-pressed=true]')&&find('.cb-code').textContent.includes('HYD-1'),'hp audit')
 go('[data-tab=list]')
 ok(!find('[data-multi]').hidden&&find('.cb-code').textContent.includes('AC-1'),'back ac')
 const direct=document.createElement('div')
 document.body.append(direct);splitCatalogue(direct,testDb,esc,()=>{},'parts|f')
 ok(direct.querySelector('[data-tab=hp][aria-pressed=true]')&&direct.querySelector('[data-type=parts][aria-pressed=true]'),'deep link')
 direct.remove()
 holder.querySelector('[data-tab=vent]').click()
 await new Promise(resolve=>setTimeout(resolve,30))
 ok(!holder.querySelector('.vn-rates')&&holder.querySelector('.vn [data-use]'),'visibility')
 ok(!holder.textContent.includes('NIEAKTYWNY'),'date')
 cardGeometry()
 go('[data-profile=specs]')
 ok(!find('[data-content=specs]').hidden&&find('.vn-profile dd').textContent==='310 m³/h'&&find('.vn-profile').querySelectorAll('a').length===1,'specs')
 go('[data-profile=overview]');ok(find('[data-content=overview]').textContent.includes('Tylko w katalogu'),'sales tips')
 go('.vn-enlarge')
 ok(document.querySelector('.vn-zoom[open] img'),'zoom')
 document.querySelector('.vn-zoom[open] button').click()
 holder.querySelector('[data-related]').click()
 ok(holder.querySelector('.vn [data-product]').dataset.product==='b','filters')
 checkCard('PART')
 ok(find('.cp-card .vn-fit').textContent.includes('Centrala testowa'),'vent compatibility')
 const system=Quote.system('Rekuperacja')
 system.install=500
 ok(!CrmVent.add(system,demo)&&!CrmVent.add(system,part),'adding')
 ok(CrmVent.add(system,{...part,brand:'Other'})&&CrmVent.add(system,{...part,validTo:'2000-01-01'}),'blocked')
 ok(!system.items[0].vent.detail,'private notes')
 const variant={name:'Wariant 1',systems:[system]}
 ok(Quote.total(variant,8).net===260000,'total')
 ok(Quote.profit(variant,8,new Map([['vent|TEST',20]])).purchase===168000,'costs')
 const ventQuote={author:'Tester',client:{name:'Klient przykładowy',address:'Wrocław, ul. Przykładowa 22',phone:'000 000 000',email:'test@example.com'},title:'System rekuperacji',date:'2026-12-25',validity:14,vat:8,details:true,variants:[variant]}
 const img=document.createElement('canvas');img.width=img.height=200;quoteAssets.test=img.toDataURL()
 for(const n of [1,22]){
  if(n>1)for(let k=1;k<n;k++)CrmVent.add(system,{...part,id:'part'+k,code:'PART'+k,name:'Moduł zewnętrzny do wentylacji nawiewno-wywiewnej'})
  const tmp=document.createElement('template')
  tmp.innerHTML=quotePages(ventQuote,'TEST',esc)
  ok(!tmp.content.textContent.includes('DANE WEWNĘTRZNE')&&tmp.content.textContent.includes(demo.desc.trim()),'description')
  const sections=[...tmp.content.querySelectorAll('section:has(.qc)')]
  ok(sections.length===(n===1?1:5),'vent pages '+sections.length)
  for(const section of sections)pane.firstChild.append(section)
  if(n>1)ok(tmp.content.querySelectorAll('section:has(.qp-list)').length>=2,'summary pages')
 }
 openQuote(holder,split,{name:'Osoba testowa',id:1,phone:'000',address:'Test',handlerName:'Test'},{title:'Rekuperacja',scope:['Rekuperacja'],address:'Test',id:1},null,()=>{},esc,{ventProduct:demo})
 ok(!holder.querySelector('[data-field=discount]')&&holder.querySelector('[data-field=price]').readOnly,'price lock')
 holder.querySelector('[data-op=ventParts]').click()
 await new Promise(resolve=>setTimeout(resolve,30))
 ok(document.querySelector('.vn-modal[open] [data-fit] select').value==='a','preselection')
 const modal=document.querySelector('.vn-modal[open] .cp-card')
 checkTabs(modal)
 for(const tab of ['specs','overview']){
  modal.querySelector('[data-profile='+tab+']').click()
  ok(!modal.querySelector('[data-content='+tab+']').hidden,'modal '+tab)
 }
 document.querySelector('.vn-modal [data-use]').click()
 ok(holder.querySelectorAll('[data-item]').length===2,'rows')
 holder.remove()
 if(!print)document.body.textContent='DATES_OK_'+cards
}
const base=['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--disable-dev-shm-usage','--virtual-time-budget=5000']
function run(width,print=false){
 fs.writeFileSync('trial.html',local+'<script>('+test.toString()+')('+print+').catch(e=>{document.body.textContent="ERROR: "+e.message+" "+e.stack})</script></body></html>')
 return execFileSync('google-chrome',[...base,'--window-size='+width+',900',...(print?['--print-to-pdf='+process.cwd()+'/print.pdf','--no-pdf-header-footer']:['--dump-dom']),'file://'+process.cwd()+'/trial.html'],{timeout:40000,maxBuffer:16000000,stdio:['ignore','pipe','ignore']}).toString()
}
for(const width of [320,390,950,1280]){
 const page=run(width)
 const body=page.slice(page.lastIndexOf('<body'),page.lastIndexOf('</body>'))
 assert(body.endsWith('>DATES_OK_16'),body.slice(0,300))
 console.log(width,'original heat descriptions, two tabs, curves, function lists, search, all catalog types, picker, form and 22 Multi + Vent layouts OK')
}
run(1280,true)
const pdf=fs.readFileSync('print.pdf').toString('latin1')
const count=(pdf.match(/\/Type\s*\/Page\b/g)||[]).length
console.log('22 cards, printed pages:',count)
assert.equal(count,22)
