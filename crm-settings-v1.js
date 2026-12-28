/* 4Climat | Ustawienia. Dane prywatne i wspólne są zapisywane oddzielnie. */
const CrmSettings=(()=>{
 const fields={
 "profile": {
  "position": [
   "Stanowisko",
   "text",
   95,
   ""
  ],
  "phone": [
   "Telefon do podpisu",
   "phone",
   26,
   ""
  ],
  "email": [
   "E-mail do podpisu",
   "mail",
   100,
   ""
  ]
 },
 "look": {
  "theme": [
   "Motyw",
   "select",
   [
    "light",
    "dark",
    "auto"
   ],
   "light"
  ],
  "paper": [
   "Tło obszaru roboczego",
   "select",
   [
    "grid",
    "flat"
   ],
   "grid"
  ],
  "motion": [
   "Animacje",
   "select",
   [
    "system",
    "off"
   ],
   "system"
  ],
  "size": [
   "Rozmiar tekstu",
   "select",
   [
    "normal",
    "large"
   ],
   "normal"
  ],
  "home": [
   "Ekran po zalogowaniu",
   "select",
   [
    "Pulpit",
    "Klienci",
    "Inwestycje",
    "Lejek sprzedaży",
    "Kalendarz",
    "Podwykonawcy",
    "Serwis",
    "Zadania",
    "Oferty",
    "Katalog produktów"
   ],
   "Pulpit"
  ]
 },
 "notifications": {
  "alertAccess": ["Udostępnienia i zmiany opiekuna","toggle",null,true],
  "alertClient": ["Dane klienta","toggle",null,true],
  "alertNotes": ["Notatki i dokumenty","toggle",null,true],
  "alertTasks": ["Zmiany kontaktów, zadań i wizji na kartach klientów","toggle",null,true],
  "taskEve": ["Dzień przed terminem","toggle",null,true],
  "taskEveHour": ["Godzina dzień wcześniej","select",[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],16],
  "taskMorning": ["W dniu zadania","toggle",null,true],
  "taskMorningHour": ["Godzina w dniu zadania","select",[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],8],
  "taskAdvance": ["Przed rozpoczęciem","toggle",null,true],
  "taskMinutes": ["Wyprzedzenie","select",[5,10,15,30,60,120],15],
  "taskLate": ["Po terminie","toggle",null,true],
  "taskGrace": ["Opóźnienie","select",[0,15,30,60],0],
  "taskAssigned": ["Gdy ktoś przypisze mi zadanie","toggle",null,true],
  "taskSnooze": ["Pokaż opcję „Odłóż”","toggle",null,true],
  "alertOffers": ["Nowe i wysłane oferty","toggle",null,true],
  "alertAccepted": ["Akceptacja wariantu oferty","toggle",null,true],
  "alertJobs": ["Inwestycje i etapy sprzedaży","toggle",null,true],
  "alertSteps": ["Terminy etapów realizacji i kontaktu","toggle",null,true],
  "alertInstall": ["Montaż i jego terminy","toggle",null,true],
  "alertService": ["Urządzenia i wizyty serwisowe","toggle",null,true],
  "alertPayments": ["Płatności klienta","toggle",null,true],
  "follow": [
   "Zaproponuj kolejny kontakt po wysłaniu oferty",
   "select",
   [
    0,
    1,
    2,
    3,
    5,
    7,
    10,
    14
   ],
   0
  ],
  "hour": [
   "Godzina kontaktu",
   "select",
   [
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18
   ],
   10
  ],
  "limit": [
   "Liczba pozycji na pulpicie",
   "select",
   [
    5,
    10,
    15,
    20
   ],
   5
  ]
 },
 "integrations": {
  "format": [
   "Wyróżniony format szkicu oferty",
   "select",
   [
    "desktop",
    "eml"
   ],
   "desktop"
  ]
 },
 "company": {
  "name": [
   "Nazwa w stopce oferty",
   "text",
   48,
   "4Climat"
  ],
  "address": [
   "Adres salonu",
   "text",
   90,
   "ul. Braniborska 14, 53-680 Wrocław"
  ],
  "nip": [
   "NIP",
   "nip",
   13,
   "897-000-12-40"
  ],
  "contact": [
   "Kontakt do firmy",
   "mail",
   100,
   "kontakt@4climat.pl"
  ],
  "office": [
   "Telefon firmowy",
   "phone",
   26,
   "+48 500 191 918"
  ],
  "bank": [
   "Rachunek na nowych ofertach (26 cyfr)",
   "bank",
   34,
   ""
  ]
 },
 "quotes": {
  "validity": [
   "Ważność nowej oferty (dni)",
   "int",
   [
    1,
    365
   ],
   14
  ],
  "vat": [
   "Domyślna stawka VAT w ofercie",
   "select",
   [
    8,
    23
   ],
   8
  ],
  "warranty": [
   "Gwarancja na montaż (mies.)",
   "int",
   [
    1,
    120
   ],
   24
  ],
  "details": [
   "Widok nowej oferty",
   "select",
   [
    "summary",
    "items"
   ],
   "summary"
  ]
 },
 "letters": {
  "subject": [
   "Temat oferty",
   "text",
   120,
   "{tytul} · 4Climat · {numer}"
  ],
  "intro": [
   "Wstęp do wiadomości z ofertą",
   "area",
   620,
   "Dzień dobry,"
  ],
  "closing": [
   "Pożegnanie",
   "text",
   80,
   "Z pozdrowieniami"
  ],
  "color": [
   "Kolor nagłówków oferty",
   "select",
   [
    "navy",
    "teal",
    "blue"
   ],
   "navy"
  ],
  "mark": [
   "Nagłówek i podpis oferty",
   "select",
   [
    "standard",
    "text"
   ],
   "standard"
  ],
  "reviewSubject": [
   "Temat przypomnienia serwisowego",
   "text",
   140,
   "4Climat | Przypomnienie o przeglądzie okresowym"
  ],
  "reviewReply": [
   "Jak umówić przegląd",
   "text",
   360,
   "Prosimy o odpowiedź na tę wiadomość i podanie dogodnego dnia oraz pory wizyty. Potwierdzimy dostępność serwisanta."
  ]
 },
 "pricing": {
  "split": [
   "Split",
   "money",
   [
    1,
    99999999
   ],
   45500
  ],
  "m2": [
   "Multi Split 2+1",
   "money",
   [
    1,
    99999999
   ],
   85400
  ],
  "m3": [
   "Multi Split 3+1",
   "money",
   [
    1,
    99999999
   ],
   119600
  ],
  "m4": [
   "Multi Split 4+1",
   "money",
   [
    1,
    99999999
   ],
   159400
  ],
  "m5": [
   "Multi Split 5+1",
   "money",
   [
    1,
    99999999
   ],
   199300
  ],
  "pump": [
   "Pompa ciepła",
   "money",
   [
    1,
    99999999
   ],
   60000
  ],
  "duct":["Klimatyzacja kanałowa","money",[1,99999999],null],
  "vent":["Rekuperacja","money",[1,99999999],null]
 },
 "service": {
  "acCycle": [
   "Klimatyzacja (mies.)",
   "int",
   [
    0,
    120
   ],
   0
  ],
  "hpCycle": [
   "Pompa ciepła (mies.)",
   "int",
   [
    0,
    120
   ],
   0
  ],
  "ventCycle": [
   "Rekuperacja (mies.)",
   "int",
   [
    0,
    120
   ],
   0
  ],
  "advance": [
   "Wyprzedzenie nowego przypomnienia",
   "select",
   [
    0,
    7,
    14,
    30
   ],
   0
  ]
 },
 "staff": {
  "access": [
   "Kto może zmieniać ustawienia firmy",
   "select",
   [
    "managers",
    "owner"
   ],
   "managers"
  ]
 }
}

 const sections={
  profile:['Moje konto','Dane do podpisu w nowych ofertach. Imię i nazwisko pochodzą z konta pracownika.','M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M4 21a8 7 0 0 1 16 0'],
  look:['Wygląd','Wybierz motyw i ekran startowy. Zmiany dotyczą tylko Twojego konta.','M3 4h18v13H3z M9 21h6m-3 0v-4 M7 8h5 M7 12h10'],
  notifications:['Powiadomienia','Wybierz przypomnienia i powiadomienia o zmianach na kartach, które prowadzisz lub współdzielisz.','M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0'],
  integrations:['Integracje','Wybierz sposób przygotowania wiadomości i zarządzaj połączeniami.','M9 8V5a3 3 0 0 1 6 0v3M5 8h14v4a7 7 0 0 1-14 0zM12 19v3'],
  company:['Dane firmy','Dane pojawią się w nowych ofertach. Nie zmienią dokumentów zapisanych wcześniej.','M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2'],
  quotes:['Oferty i dokumenty','Domyślne wartości w nowych ofertach i wydrukach PDF.','M5 2h10l4 4v16H5zM14 2v6h5M9 12h6M9 16h6'],
  letters:['Szablony e-mail','Teksty ofert są zapamiętywane z ofertą. Teksty serwisowe obowiązują od następnego wygenerowania wiadomości.','M3 5h18v14H3zM3 6l9 7 9-7'],
  pricing:['Cenniki i rabaty','Ceny przeglądów w złotych brutto za cały system. VAT 23% jest już wliczony.','M3 4h10l9 9-9 9-10-10zM7 8h.1'],
  service:['Serwis','Podpowiedzi dla nowych systemów. Dla każdego urządzenia sprawdź warunki gwarancji producenta.','M14 6a5 5 0 0 0-6 6l-6 6 4 4 6-7a5 5 0 0 0 7-6l-3 3-4-4z'],
  staff:['Zespół i dostęp','Konta pracowników, dostęp do kart klientów i uprawnienia do edycji ustawień firmy.','M9 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21a7 7 0 0 1 14 0M16 5q6 3 0 7M17 15q5 1 5 6'],
  security:['Bezpieczeństwo','Zmień hasło, pobierz kopię konfiguracji lub sprawdź historię zmian.','M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM8 12l3 3 5-6']
 }
 const personal=['profile','look','notifications','integrations']
 const roles={owner:'Właściciel',lead:'Kierownik',advisor:'Doradca'}
 const labels={light:'Jasny',dark:'Ciemny',auto:'Jak w systemie',grid:'Siatka techniczna',flat:'Jednolite',system:'Zgodnie z systemem',off:'Wyłączone',normal:'Standardowy',large:'Powiększony',desktop:'Outlook (.4climat)',eml:'Szkic e-mail (.eml)',summary:'Podsumowanie',items:'Z cenami jednostkowymi',navy:'Granat 4Climat',teal:'Turkus',blue:'Niebieski',standard:'Logo 4Climat',text:'Nazwa firmy',managers:'Właściciel i kierownicy',owner:'Tylko właściciel'}
 const swatches={navy:'#103450',teal:'#006e69',blue:'#23588b'}
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+sections[k][2]+'"/></svg>'
 const rpc='/rest/v1/rpc/crm_preferences'
 const defaults=k=>Object.fromEntries(Object.entries(fields[k]).map(([name,d])=>[name,d[3]]))
 const clean=(k,d={})=>Object.fromEntries(Object.keys(fields[k]).map(n=>[n,d[n]??fields[k][n][3]]))
 const money=n=>(n/100).toFixed(2).replace('.',',')
 const option=(n,v)=>n==='taskGrace'&&!v?'Od razu':['taskMinutes','taskGrace'].includes(n)?v===60?'1 godz.':v===120?'2 godz.':v+' min':['hour','taskEveHour','taskMorningHour'].includes(n)?String(v).padStart(2,'0')+':00':n==='vat'?v+'%':n==='advance'||n==='follow'?v?v===1?'1 dzień':v+' dni':n==='advance'?'Jak w module Serwis':'Bez podpowiedzi':labels[v]||v
 const localRole=db=>{try{return localStorage.getItem('4c.mail.role.v2.'+db.calendarOwner)?.trim()||''}catch{return ''}}
 function appearance(pref){
  const b=document.body
  const dark=pref.theme==='dark'||(pref.theme==='auto'&&window.matchMedia('(prefers-color-scheme: dark)').matches)
  b.classList.toggle('pref-dark',dark)
  b.classList.toggle('pref-flat',pref.paper==='flat')
  b.classList.toggle('pref-still',pref.motion==='off')
  b.classList.toggle('pref-big',pref.size==='large')
 }
 function assign(db,res){
  if(!res||!roles[res.role]||!res.org||!res.me||!Number.isInteger(res.meRev)||!Number.isInteger(res.orgRev))throw Error('load')
  const s=db.settings
  s.state=res
  for(const k in fields)s[k]=clean(k,(personal.includes(k)?res.me:res.org)[k])
  appearance(s.look)
  s.offline=false
 }
 async function connect(db,request,role){
  const s=db.settings={request,offline:true,role}
  for(const k in fields)s[k]=defaults(k)
  try{assign(db,await request(rpc,'POST',{}))}catch{s.offline=true}
  return s
 }
 async function setReviewPrice(db,key,cents,revision){
  const s=db.settings
  if(s?.offline||!s?.state?.edit||!Object.hasOwn(fields.pricing,key))throw Error('access')
  if(s.state.orgRev!==revision)throw Error('stale')
  const [,type,range,initial]=fields.pricing[key]
  if(type!=='money'||(cents===null?initial!==null:!Number.isInteger(cents)||cents<range[0]||cents>range[1]))throw Error('price')
  const res=await s.request(rpc,'POST',{p_section:'pricing',p_values:{[key]:cents},p_revision:revision})
  if(res?.error==='stale')throw Error('stale')
  if(!res?.org?.pricing||res.org.pricing[key]!==cents)throw Error('unconfirmed')
  assign(db,res)
 }
 function contact(db){
  const s=db.settings, p=s?.profile||{}, c=s?.company||{}
  return {role:p.position||localRole(db)||'Doradca techniczno-handlowy',phone:p.phone||c.office||'+48 500 191 918',email:p.email||(/^[\w.+-]+@4climat\.pl$/i.test(db.staffEmail||'')?db.staffEmail:c.contact||'kontakt@4climat.pl')}
 }
 function snapshot(db){
  const s=db.settings
  if(!s||s.offline)return {}
  const {subject,intro,closing,color,mark}=s.letters
  return {preferences:{company:{...s.company},warranty:s.quotes.warranty,mail:{subject,intro,closing,color,mark}},authorContact:{name:db.advisor,...contact(db)}}
 }
 function expand(str,q,number){
  const data={tytul:q.title,numer:number,inwestycja:q.client?.address?'dla inwestycji pod adresem '+q.client.address:'przygotowaną dla Państwa'}
  return String(str).replace(/\{(tytul|numer|inwestycja)\}/g,(_,n)=>data[n]||'')
 }
 function next(db){
  const n=db.settings?.notifications
  if(!n?.follow)return ''
  const d=new Date();d.setDate(d.getDate()+n.follow);d.setHours(n.hour,0,0,0)
  return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
 }
 function parse(k,n,raw){
  const [label,type,rule,df]=fields[k][n]
  const bad=()=>{throw Error('Sprawdź pole „'+label+'”.')}
  if(type==='select'){
   const v=rule.find(v=>String(v)===String(raw))
   if(v===undefined)bad()
   return v
  }
  let t=String(raw??'').trim().replace(/\r\n?/g,'\n')
  if(type==='money'&&df===null&&!t)return null
  if(type==='int'||type==='money'){
   if(!(type==='int'?/^\d+$/:/^\d{1,6}([.,]\d{1,2})?$/).test(t))bad()
   const v=type==='money'?Math.round(Number(t.replace(',','.'))*100):Number(t)
   if(!Number.isInteger(v)||v<rule[0]||v>rule[1])bad()
   return v
  }
  if(!t&&df==='')return ''
  if(!t||t.length>rule||/[\u0000-\u0009\u000b-\u001f]/.test(t)||(type!=='area'&&t.includes('\n')))bad()
  if(type==='phone'&&(!/^[+0-9 ()-]+$/.test(t)||!/^\d{7,15}$/.test(t.replace(/\D/g,''))))bad()
  if(type==='mail'&&!/^[\w.%+-]+@4climat\.pl$/i.test(t))bad()
  if(type==='nip'&&(!/^[\d-]+$/.test(t)||t.replace(/-/g,'').length!==10))bad()
  if(type==='bank'){
   t=t.replace(/\s/g,'')
   if(!/^\d{26}$/.test(t)||BigInt(t.slice(2)+'2521'+t.slice(0,2))%97n!==1n)throw Error('Sprawdź 26 cyfr polskiego rachunku bankowego.')
  }
  return t
 }
 function show(root,db){
  const s=db.settings
  let k='profile',busy=false,dirty=false,mode='offer',stale=false
  const q=sel=>root.querySelector(sel)
  const role=()=>s.state?.role||s.role
  const saved=root.crmTrail?.saved
  if(saved&&Object.hasOwn(sections,saved.k)&&(saved.k!=='staff'||role()!=='advisor')){
   k=saved.k;mode=saved.mode
  }
  root.crmTrail?.part(()=>({k,mode,caption:sections[k][0]}))
  const editable=()=>personal.includes(k)||(k==='staff'?role()==='owner':s.state?.edit)
  const guard=async()=>!busy&&(!dirty||await CrmDialog.ask('Odrzucić niezapisane zmiany?'))
  const leave=async()=>{if(await q('[data-team-host]')?.mayLeave?.()===false||!await guard())return false;appearance(s.look);dirty=false;return true}
  const msg=(t,err=false)=>{const a=q('.st-msg');if(a){a.textContent=t;a.classList.toggle('st-error',err)}}
  const btn=(action,title,cls='')=>'<button type="button" class="'+cls+'" data-st="'+action+'">'+esc(title)+'</button>'
  const row=(title,desc,control='')=>'<div class="st-row"><div><b>'+esc(title)+'</b><small>'+esc(desc)+'</small></div>'+control+'</div>'
  const note=t=>'<p class="st-note">'+esc(t)+'</p>'
  function control(n){
   const [label,type,rule,df]=fields[k][n],v=s[k][n]
   if(type==='toggle')return '<label class="nt-choice"><input type="checkbox" name="'+n+'" '+(v?'checked':'')+'><span>'+esc(label)+'</span></label>'
   const locked=!editable()||n==='bank'&&role()!=='owner'
   const a=' name="'+n+'" '+(locked?'disabled ':'')+(df!=null&&df!==''?'required ':'')
   const hints={duct:'Puste pole oznacza wycenę indywidualną.',vent:'Puste pole oznacza wycenę indywidualną.',email:'Adres w domenie @4climat.pl. Puste pole używa służbowego adresu konta.',phone:'Bez numeru użyjemy telefonu firmy.',position:'Bez wpisu użyjemy dotychczasowego stanowiska.',bank:'Tylko właściciel. Pozostaw puste, aby pominąć rachunek na PDF.',intro:'Pola automatyczne {inwestycja}, {numer} i {tytul}.',subject:'Użyj {numer} i {tytul}, aby odwołać się do zapisanej oferty.',advance:'Tylko przed pierwszym zapisem ustawienia na urządzeniu.'}
   const input=type==='select'?'<select'+a+'>'+rule.map(x=>'<option value="'+esc(x)+'" '+(v===x?'selected':'')+'>'+esc(option(n,x))+'</option>').join('')+'</select>':type==='area'?'<textarea rows="4"'+a+' maxlength="'+rule+'">'+esc(v)+'</textarea>':'<input'+a+(type==='int'?'type="number" step="1" min="'+rule[0]+'" max="'+rule[1]+'"':type==='money'?'type="text" inputmode="decimal" maxlength="9"':'type="'+(type==='mail'?'email':type==='phone'?'tel':'text')+'" maxlength="'+rule+'"')+' value="'+esc(type==='money'&&v!=null?money(v):v)+'">'
   return '<label class="'+(['intro','bank','subject','reviewReply','reviewSubject','home','access','address','email','mark','format','follow'].includes(n)?'st-wide':'')+'">'+esc(label)+(type==='money'?' (zł)':'')+input+(hints[n]?'<small>'+esc(hints[n])+'</small>':'')+'</label>'
  }
  function extras(){
   const rm='<button type="button" data-st="remind">Przypomnienia e-mail</button>'
   if(k==='profile')return '<div class="st-preview"></div>'
   if(k==='look')return note('Podgląd działa od razu. Ustawienie systemowe ograniczające ruch ma pierwszeństwo. Motyw nie wpływa na dokumenty ani wiadomości.')
   if(k==='notifications')return '<label class="ui-pop-choice" data-pop-pref><input type="checkbox"><span>Wyskakujące powiadomienia w CRM<small>Ustawienie dla tego urządzenia zapisuje się od razu. Wyłączenie pozostawia licznik pod dzwonkiem.</small></span></label>'+note('Podpowiedź terminu pojawi się przy oznaczaniu oferty jako wysłanej. Zatwierdzony kontakt trafi na kartę klienta i do kalendarza. Istniejący termin ma pierwszeństwo.')+row('Przypomnienia serwisowe','Wysyłka, terminy i zgody klientów.',rm)
   if(k==='company')return note('Zmiana nazwy lub kontaktu nie zmienia konta pocztowego, z którego wysyłasz wiadomości.')
   if(k==='quotes')return note('Numerację prowadzi wspólny licznik CRM. Zaliczka wynosi 50%. VAT za przeglądy pozostaje na poziomie 23%.')
   if(k==='pricing')return note('Cena indywidualna na karcie urządzenia ma pierwszeństwo. Zmiana cennika obejmie także przyszłe przypomnienia dla istniejących systemów bez własnej ceny.')+row('Montaż, serwis i prace dodatkowe','Cenniki klimatyzacji, pomp ciepła i rekuperacji w katalogu produktów.',btn('work','Otwórz cennik'))+row('Rabaty i promocje','Reguły cen sprzedaży dla produktów.',btn('rules','Reguły cen'))
   if(k==='letters')return '<div class="st-toggle">'+btn('offer','Oferta',mode==='offer'?'cx-main':'')+btn('review','Przegląd',mode==='review'?'cx-main':'')+'</div><div class="st-preview"></div>'+note('Podgląd fragmentu na danych przykładowych. Pełen układ obejmuje też wybrany sprzęt i szczegóły oferty lub przeglądu.')
   if(k==='service')return note('Wpisz 0, jeśli cykl ma być ustalany indywidualnie. Zmiana nie przelicza zapisanych terminów i nie uruchamia wysyłki.')+row('Harmonogram i wysyłka','Sprawdź podgląd, stan wysyłki i ustawienia poszczególnych urządzeń.',rm)
   if(k==='staff')return '<div data-team-host>Wczytywanie zespołu…</div>'
   if(k==='integrations')return note('Oba sposoby pozostają dostępne. Format .4climat wymaga firmowego dodatku do klasycznego Outlooka w Windows.')+row('Kalendarz Google','Połączenie prywatne. Otwórz kalendarz i wybierz opcję Google.',btn('calendar','Otwórz kalendarz'))+row('Poczta serwisowa','Konfiguracja przypomnień i kontrola połączenia.',rm)
   return ''
  }

  function security(){
   const history=(s.state.history||[]).map(r=>row((sections[r.section]?.[0]||'Zmiana')+' · '+r.by,new Date(r.time).toLocaleString('pl-PL')+' · '+r.keys.map(n=>fields[r.section]?.[n]?.[0]||n).join(', '))).join('')
   const pass=(n,title)=>'<label>'+title+'<input autocomplete="'+(n==='current'?'current':'new')+'-password" type="password" maxlength="256" '+(n==='current'?'':'minlength="12"')+' required name="'+n+'"></label>'
   return '<details class="st-more"><summary>Zmiana hasła</summary><form class="st-pass">'+pass('current','Obecne hasło')+pass('newpass','Nowe hasło · min. 12 znaków')+pass('again','Powtórz nowe hasło')+'<button type="submit" class="cx-main">Zmień hasło</button></form></details>'+
    row('Kopia ustawień','Plik JSON zawiera Twoje preferencje'+(s.state.edit?' i ustawienia firmy':'')+'. Nie obejmuje haseł, danych klientów ani dokumentów.',btn('export','Pobierz kopię'))+
    '<h3>Historia ustawień</h3>'+note('Ostatnie zmiany Twoich preferencji'+(role()==='advisor'?'':' i konfiguracji firmy')+'. Historia nie zawiera wpisanych wartości.')+(history||note('Nikt jeszcze nie zmienił tych ustawień.'))
  }
  function preview(){
   const form=q('.st-form')
   if(!form)return
   const data={...s[k],...Object.fromEntries(new FormData(form))}
   if(k==='look')appearance(data)
   const target=q('.st-preview')
   if(!target)return
   const p=contact(db),user=k==='profile'?data:s.profile,brand=s.company,opts=k==='letters'?data:s.letters
   const sample={title:'Klimatyzacja Split',client:{address:'ul. Przykładowa 8, Wrocław'}}
   const sign='<div class="st-sign"><b>'+esc(db.advisor)+'</b><small>'+esc(user.position||'Doradca techniczno-handlowy')+'</small>'+esc(user.phone||brand.office)+' · '+esc(user.email||(/@4climat[.]pl$/i.test(db.staffEmail)?db.staffEmail:brand.contact))+'</div>'
   if(k==='profile'){target.innerHTML='<small>Podgląd podpisu</small>'+sign;return}
   const fill=t=>esc(expand(t,sample,'OF-001')).replaceAll('\n','<br>')
   target.innerHTML=mode==='offer'?'<small>Temat wiadomości</small><b>'+fill(opts.subject)+'</b><h4 style="background:'+(swatches[opts.color]||swatches.navy)+'">'+esc(opts.mark==='text'?brand.name:'4Climat')+' · Oferta</h4><p>'+fill(opts.intro)+'</p><p>'+esc(opts.closing)+'</p>'+sign:
    '<small>Temat wiadomości</small><b>'+esc(opts.reviewSubject)+'</b><h4>4Climat · Serwis</h4><p>Dzień dobry,</p><p>przypominamy, że 15.05.2027 przypada termin okresowego przeglądu pompy ciepła.</p><p>Koszt przeglądu wynosi '+money(s.pricing.pump)+' zł brutto (w tym 23% VAT).<br>Płatność przelewem na konto 4Climat.</p><p>'+esc(opts.reviewReply)+'</p>'
  }
  function draw(message=''){
   const group=(title,keys)=>'<div class="st-group"><small>'+title+'</small>'+keys.map(t=>'<button type="button" data-section="'+t+'" '+(t===k?'aria-current="page"':'')+'>'+icon(t)+sections[t][0]+'</button>').join('')+'</div>'
   const team=['company','quotes','letters','pricing','service']
   if(role()!=='advisor')team.push('staff')
   const nav=group('Moje ustawienia',personal)+group('Firma',team)+group('Konto i dane',['security'])
   const me=personal.includes(k)||k==='security'
   const hdr='<div class="st-top"><div><h1>Ustawienia</h1><p>'+esc(db.advisor)+' · '+esc(roles[role()]||'')+'</p></div><span class="st-chip">'+(me?'Tylko dla mnie':editable()?'Dla całego zespołu':'Tylko do odczytu')+'</span></div>'
   const top='<div class="st-title">'+icon(k)+'<h2>'+esc(sections[k][0])+'</h2></div>'+note(sections[k][1])
   const save=editable()?'<div class="st-save">'+btn('reset','Cofnij zmiany')+'<button type="submit" class="cx-main">Zapisz zmiany</button></div>':''
   const keys=Object.keys(fields[k]||{})
   const other=keys.filter(n=>!n.startsWith('task'))
   const links=k==='notifications'?
    '<section class="st-wide st-task-prefs"><div class="st-task-caption"><b>Przypomnienia o zadaniach</b><small>Dotyczą Twoich zadań osobistych i zadań, za które odpowiadasz. Godziny według czasu polskiego.</small></div>'+
    [['taskEve','taskEveHour'],['taskMorning','taskMorningHour'],['taskAdvance','taskMinutes'],['taskLate','taskGrace']].map(pair=>'<div class="st-task-pair">'+pair.map(control).join('')+'</div>').join('')+
    control('taskAssigned')+control('taskSnooze')+
    '<small>Możesz odłożyć przypomnienie o 15 minut, o godzinę lub do jutra na godzinę ustawioną w sekcji „W dniu zadania”. Termin zadania się nie zmieni. Po otwarciu CRM zobaczysz aktualne przypomnienia.</small></section>'+
    '<div class="st-wide nt-scope"><b>Centrum powiadomień</b><small>O terminach prac i kontaktu przypomnimy dzień wcześniej, w dniu terminu i raz po jego upływie. Powiadomienia widzisz tylko w CRM.</small></div>'+other.filter(n=>fields[k][n][1]==='toggle').map(control).join('')+'<div class="st-wide nt-scope"><b>Plan dnia i kontakty</b></div>'+other.filter(n=>fields[k][n][1]!=='toggle').map(control).join(''):keys.map(control).join('')
   const head=k==='profile'?row(db.advisor,db.staffEmail,'<span class="st-chip">'+esc(roles[role()])+'</span>'):''
   const content=s.offline?'<h2>Brak połączenia z ustawieniami</h2>'+note('Nie udało się odczytać ustawień. Możesz ponowić próbę bez wylogowania.')+btn('reload','Spróbuj ponownie'):
    top+(k==='security'?security():head+'<form class="st-form"><fieldset>'+links+'</fieldset>'+save+'</form>'+extras())
   root.innerHTML='<div class="cx st case-editor">'+hdr+'<div class="st-layout"><aside aria-label="Sekcje ustawień">'+nav+'</aside><article>'+content+'<div class="st-msg" role="status" aria-live="polite"></div><div class="st-resolve"></div></article></div></div>'
   const box=q('.st')
   box.unsaved=()=>dirty||busy||!!q('[data-team-host]')?.changes?.()
   box.prepareLeave=leave
   box.onclick=click
   const popChoice=q('[data-pop-pref]')
   if(popChoice&&typeof CrmNotifications!=='undefined')CrmNotifications.preference?.(popChoice,db.calendarOwner)
   const teamArea=q('[data-team-host]')
   if(teamArea){
    if(typeof CrmTeam==='undefined')teamArea.textContent='Nie wczytano panelu pracowników. Odśwież CRM.'
    else CrmTeam.mount(teamArea,db,s,()=>dirty||busy)
   }
   const form=q('.st-form'),pass=q('.st-pass')
   if(form){
    form.oninput=form.onchange=()=>{dirty=true;msg('Niezapisane zmiany');preview()}
    form.onsubmit=saveSection
    preview()
   }
   if(pass){pass.oninput=()=>dirty=true;pass.onsubmit=changePassword}
   msg(message)
  }
  function lock(flag){
   busy=flag
   const box=q('.st')
   if(!box)return
   box.setAttribute('aria-busy',String(flag))
   for(const el of box.querySelectorAll('button, input, select, textarea')){
    if(flag&&!el.disabled){el.disabled=true;el.dataset.stLocked='1'}
    else if(!flag&&el.dataset.stLocked){el.disabled=false;delete el.dataset.stLocked}
   }
  }
  async function saveSection(event){
   event.preventDefault()
   if(!editable()||busy||stale||s.offline)return
   const changed={}
   try{
    const form=event.currentTarget
    for(const [n,d] of Object.entries(fields[k]))if(d[1]==='toggle'){
     const value=form.elements.namedItem(n).checked
     if(value!==s[k][n])changed[n]=value
    }
    for(const [n,raw] of new FormData(form)){
     if(fields[k][n][1]==='toggle')continue
     const v=parse(k,n,raw)
     if(v!==s[k][n])changed[n]=v
    }
   }catch(e){return msg(e.message,true)}
   if(!Object.keys(changed).length){dirty=false;return msg('Nie wprowadzono zmian.')}
   const mine=personal.includes(k)
   if(!mine&&!await CrmDialog.ask('Zapisać zmiany dla całego zespołu?'+(k==='pricing'||k==='letters'?' Będą używane także w nowych przypomnieniach serwisowych.':'')+('bank' in changed?' Sprawdź numer rachunku przed zatwierdzeniem.':'')))return
   const rev=mine?s.state.meRev:s.state.orgRev
   lock(true);msg('Zapisywanie…')
   try{
    const res=await s.request(rpc,'POST',{p_section:k,p_values:changed,p_revision:rev})
    if(res?.error==='stale')throw Error('stale')
    assign(db,res)
    if(k==='notifications'&&Object.keys(changed).some(n=>n==='alertSteps'||n.startsWith('task')))window.dispatchEvent(new Event('crm-work-changed'))
    if(k==='profile'&&'position' in changed){try{localStorage.removeItem('4c.mail.role.v2.'+db.calendarOwner)}catch{}}
    dirty=false
    draw(mine?'Zapisano Twoje ustawienia.':'Zapisano ustawienia firmy. Pozostałe osoby zobaczą zmiany po odświeżeniu danych.')
   }catch(e){
    stale=e.message==='stale'
    msg(stale?'Ktoś zapisał nowsze dane. Nie nadpisano zmian. Skopiuj swoje poprawki przed ponownym wczytaniem.':'Nie zapisano ustawień. Sprawdź dane, połączenie i uprawnienia.',true)
    q('.st-resolve').innerHTML=btn('reload','Wczytaj aktualne dane')
   }finally{lock(false)}
  }
  async function changePassword(event){
   event.preventDefault()
   if(busy)return
   const form=event.currentTarget,f=form.elements
   if(f.newpass.value!==f.again.value||f.newpass.value===f.current.value)return msg('Wpisz dwukrotnie takie samo nowe hasło, inne niż obecne.',true)
   if(!await CrmDialog.ask('Zmienić hasło do Twojego konta CRM?'))return
   lock(true)
   try{
    await s.request('/auth/v1/user','PUT',{current_password:f.current.value,password:f.newpass.value})
    msg('Hasło zostało zmienione.')
   }catch{msg('Nie udało się zmienić hasła. Sprawdź obecne hasło i wymagania konta. W razie potrzeby zaloguj się ponownie.',true)}
   finally{form.reset();dirty=false;lock(false)}
  }
  async function click(e){
   if(busy)return
   const b=e.target.closest('button[data-section],button[data-st]')
   if(!b)return
   const t=b.dataset.section,a=b.dataset.st
   if(t){
    if(t===k||!await leave())return
    root.crmTrail?.step()
    k=t;stale=false;mode='offer';draw();root.crmTrail?.paint()
    q('[data-section="'+k+'"]').focus({preventScroll:true})
    if(window.innerWidth<=900)q('.st-layout article').scrollIntoView({block:'start'})
    return
   }
   if(a==='reset'){if(stale)return msg('Wczytaj aktualne dane przed ponowną edycją.',true);dirty=false;appearance(s.look);draw();return}
   if(a==='offer'||a==='review'){
    mode=a;for(const el of root.querySelectorAll('.st-toggle button'))el.classList.toggle('cx-main',el.dataset.st===mode)
    preview();return
   }
   if(a==='reload'){
    if(!await leave())return
    lock(true)
    try{
     assign(db,await s.request(rpc,'POST',{}));stale=false
     if(k==='staff'&&role()==='advisor')k='profile'
     draw('Wczytano bieżącą konfigurację.')
    }catch{msg('Błąd odczytu. Sprawdź połączenie.',true)}
    finally{lock(false)}
    return
   }
   if(a==='export'){
    const content=JSON.stringify({version:1,created:new Date().toISOString(),personal:s.state.me,...(s.state.edit?{company:s.state.org}:{})},null,2)
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:'application/json'}))
    link.href=url;link.download='4Climat-ustawienia-'+new Date().toISOString().slice(0,10)+'.json'
    link.click();setTimeout(()=>URL.revokeObjectURL(url),4000);return
   }
   if(dirty)return msg('Najpierw zapisz lub cofnij zmiany.',true)
   if(a==='remind'){
    if(typeof ServiceReminders==='undefined')return msg('Nie wczytano przypomnień.',true)
    return ServiceReminders.open(root,db)
   }
   const name=a==='calendar'?'Kalendarz':'Katalog produktów'
   db.settingsTarget=a
   Array.from(document.querySelectorAll('body>nav button')).find(el=>el.textContent===name)?.click()
  }
  draw()
 }
 return {show,connect,snapshot,contact,next,expand,swatches,setReviewPrice}
})()
