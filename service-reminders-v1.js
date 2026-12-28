function serviceLetter(text,logo,protocol='',equipment=null){
 const e=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
 const table=rows=>'<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;table-layout:fixed;mso-table-lspace:0pt;mso-table-rspace:0pt">'+rows+'</table>'
 const cell=(body,style='',attrs='')=>'<td valign="middle" '+attrs+' style="font-family:Arial,sans-serif;font-size:15px;line-height:22px;color:#183852;overflow-wrap:anywhere;word-break:normal;padding:8px 12px;'+style+'">'+body+'</td>'
 const row=(...cells)=>'<tr>'+cells.join('')+'</tr>'
 const block=(...args)=>row(cell(...args))
 const link=(url,title)=>'<a style="color:#006e69;text-decoration:underline" href="'+e(url)+'">'+e(title)+'</a>'
 const img=w=>'<img style="display:block;border:0;background-color:#fff;max-width:100%;height:auto" width="'+w+'" alt="4Climat" src="'+e(logo)+'">'
 const title=protocol?'Protokół serwisowy':'Przypomnienie o przeglądzie'
 const raw=String(text).replace(/\r\n?/g,'\n').trim().replace(/\nZespół serwisu 4Climat\nkontakt@4climat\.pl$/,'')
 const due=!protocol&&raw.match(/\b\d{2}\.\d{2}\.\d{4}\b/)?.[0]
 const meta='Serwis 4Climat'+(protocol?'<br>Nr <b>'+e(protocol)+'</b>':due?'<br>Termin przeglądu <b>'+e(due)+'</b>':'')
 const header=block(table(row(
  cell(img(152),'padding:0 6px 0 0;text-align:left','width="36%" align="left"'),
  cell(meta,'padding:6px 12px 6px 0;text-align:right;font-size:12px;line-height:18px;color:#626b75;word-wrap:break-word','width="64%" align="right"')
 )),'padding:0','bgcolor="#ffffff" data-section="masthead"')+
 block('<b>'+title+'</b>','padding:2px 12px 12px;font-size:23px;line-height:28px;color:#103450;border-bottom:3px solid #009b98;word-wrap:break-word','data-section="title"')
 const center=raw.split(/\n{2,}/).filter(Boolean).map((part,i)=>{
   if(!protocol&&equipment&&part===equipment.plain&&Array.isArray(equipment.items)&&equipment.items.length){
    const small='font-size:12px;line-height:17px;color:#456079;font-weight:700;padding:7px 8px;border-bottom:1px solid #d5e4ed'
    const style='font-size:13px;line-height:18px;padding:8px;word-break:break-word;overflow-wrap:anywhere;border-bottom:1px solid #d5e4ed'
    const field=v=>v?e(v):'<span style="color:#627489">Nie podano</span>'
    const rows=equipment.items.map((u,k)=>{
     const pos='<b>'+(k+1)+'. '+e(u.role||'Jednostka')+'</b>'+(u.room?'<br><span style="color:#456079">'+e(u.room)+'</span>':'')
     return row(cell(pos,style,'width="39%"'),cell(field(u.model),style,'width="29%"'),cell(field(u.serial),style,'width="32%"'))
    }).join('')
    const columns=row(cell('Jednostka',small,'width="39%" bgcolor="#f1f5f9"'),cell('Model',small,'width="29%" bgcolor="#f1f5f9"'),cell('Numer seryjny',small,'width="32%" bgcolor="#f1f5f9"'))
    return block('<b style="color:#103450;font-size:16px">'+e(equipment.name)+'</b>','padding:1px 12px 8px','data-section="equipment-title"')+
     block(table(columns+rows),'padding:0 4px 10px','data-section="equipment"')
   }
   let out=e(part).replace(/\n/g,'<br>')
   if(due)out=out.replace(due,'<b style="color:#006e69">'+due+'</b>')
   if(!protocol&&(part.startsWith('Koszt przeglądu ')||part.startsWith('Przegląd jest bezpłatny.'))){
    const labels=part.split('\n'),amount=labels[0].match(/^Koszt przeglądu wynosi ([\d ,]+ zł brutto) \(w tym 23% VAT\)\.$/)
    const cost=amount?'<b style="font-size:18px;color:#103450">'+e(amount[1]).replace(/(\d)(?=(\d{3})+(?:[, ]|$))/g,'$1 ')+'</b><br><span style="font-size:13px;color:#456079">w tym 23% VAT</span>':e(labels[0])
    const price=cell('<b style="color:#006e69;font-size:13px">'+(equipment?.multi?'Koszt przeglądu całego systemu':'Koszt przeglądu')+'</b><br>'+cost,'padding:10px 12px;line-height:21px','width="44%"')
    const payment=labels[1]?cell('<b style="color:#006e69;font-size:13px">Forma płatności</b><br>'+e(labels[1].replace(/^Płatność przelewem/,'Przelew').replace(/\.$/,'')),'padding:10px 12px;line-height:21px;border-left:2px solid #fff','width="56%"'):''
    return block(table(row(price,payment)),'padding:0;border-bottom:10px solid white','bgcolor="#f1f5f9" data-section="payment"')
   }
   if(!protocol&&part.startsWith('Prosimy o odpowiedź'))return block('<b style="color:#006e69">Jak umówić wizytę?</b><br>'+out,'padding:12px','bgcolor="#e8f6f5"')
   if(!protocol&&part.startsWith('Jeśli przegląd'))return block(out,'padding:12px 12px 6px;font-size:13px;line-height:20px;color:#456079')
   return block(out,i===0?'padding-top:16px':'padding:6px 12px 14px')
 }).join('')
 const signature=block(table(row(cell(img(125),'padding:5px 10px 5px 0','width="27%"'),
  cell('<b style="font-size:17px">Zespół serwisu 4Climat</b><br>'+
   link('tel:+48500191918','+48 500 191 918')+'　'+link('mailto:kontakt@4climat.pl','kontakt@4climat.pl')+'<br>'+
   '4Climat · Galeria Wnętrz DOMAR<br>ul. Braniborska 14, Wrocław · '+link('https://4climat.pl/','4climat.pl'),
   'border-left:3px solid #009b98;font-size:13px;line-height:20px;padding:4px 0 4px 12px'))),'padding-bottom:20px','data-section="signature"')
 const html='<div lang="pl" align="left"><!--[if mso]><table role="presentation" width="640" align="left" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]--><div style="max-width:640px;margin:0;text-align:left">'+table(header+center+signature)+'</div><!--[if mso]></td></tr></table><![endif]--></div>'
 return {html,images:[{id:'picture0',src:logo}],sender:'Serwis 4Climat'}
}
// Przypomnienia cykliczne. Adres, uprawnienia, terminy i treść ustala serwer CRM.
const ServiceReminders=(()=>{
 const e=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
 const date=d=>d?d.slice(0,10).split('-').reverse().join('.'):'Brak terminu'
 const time=d=>d?new Date(d).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'}):'—'
 const btn=(action,text,main=false,disabled=false)=>'<button type="button" class="'+(main?'cx-main':'')+'" data-rm="'+e(action)+'"'+(disabled?' disabled':'')+'>'+e(text)+'</button>'
 const state={
   manual:'Wysłane ręcznie',draft:'Szkic ręczny',off:'Wyłączone',invalid:'Sprawdź e-mail na karcie klienta',changed:'Potwierdź ponownie odbiorcę',archive:'Archiwum',
   no_date:'Uzupełnij datę przeglądu',booked:'Przegląd już umówiony',past:'Termin minął lub przypada dziś',
   ready:'W okresie wysyłki',waiting:'Czeka na termin',queued:'W kolejce',processing:'W trakcie',
   accepted:'Przyjęte przez serwer pocztowy',verified:'Połączenie SMTP działa',failed:'Niepowodzenie',
   missing:'Brakuje ustawień SMTP',auth:'Błąd logowania do poczty',unknown:'Wynik niepewny. Sprawdź pocztę',skipped:'Pominięte',offline:'Brak połączenia z usługą wysyłki'
 }
 const badge=k=>'<span class="rm-badge '+(['verified','accepted','ready','on'].includes(k)?'rm-good':['invalid','changed','failed','missing','auth','unknown','offline'].includes(k)?'rm-warn':'')+'">'+e(state[k]||k)+'</span>'
 function styles(){
  if(document.getElementById('rm-style'))return
  const css=document.createElement('style');css.id='rm-style'
  css.textContent='.cx dialog.rm-dialog{padding:0;width:min(820px,96vw);max-width:96vw;max-height:92dvh;overflow:auto;background:#f5f8fb;color:#15354e;border:0;border-radius:18px;box-shadow:0 24px 80px #0f30464d;font-size:14px;line-height:1.5}.cx .rm-dialog::backdrop{background:#102e4673}.cx .rm-dialog *{box-sizing:border-box;overflow-wrap:anywhere}.cx .rm-bar,.cx .rm-flex{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between}.cx .rm-bar{position:sticky;z-index:2;top:0;padding:16px 21px;background:white;border-bottom:1px solid #dfe8ef}.cx .rm-dialog h2,.cx .rm-dialog h3{margin:0;color:#15354e;font-weight:720;letter-spacing:-.02em}.cx .rm-dialog h2{font-size:20px}.cx .rm-dialog h3{font-size:16px}.cx .rm-dialog small,.cx .rm-dialog p{display:block;color:#50697c;font-size:13px;margin:5px 0}.cx .rm-dialog button{height:auto;min-height:36px;white-space:normal}.cx .rm-dialog button:disabled{opacity:.52;cursor:default}.cx .rm-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.cx .rm-box{margin:14px 18px;padding:17px 18px;border:1px solid #dae5ed;background:white;border-radius:14px}.cx .rm-dialog .rm-actions{margin-top:12px}.cx .rm-bar .rm-actions{margin:0}.cx .rm-badge{display:inline-block;background:#e9eff4;color:#425d72;padding:4px 10px;border-radius:18px;font-size:12px;font-weight:670}.cx .rm-good{background:#ddf6ee;color:#066951}.cx .rm-warn{background:#fff1dc;color:#874007}.cx .rm-line{border-top:1px solid #e3ebf2;padding:13px 0;gap:8px}.cx .rm-line:last-child{padding-bottom:0}.cx .rm-info{flex:1 1 220px;min-width:0}.cx .rm-box details{margin-top:12px}.cx .rm-box summary{cursor:pointer;font-weight:650;color:#135f92}.cx .rm-dialog .rm-copy{background:white;padding:10px 0;margin-top:8px;border-radius:10px;font-size:14px;overflow:auto}.cx .rm-dialog .rm-field{display:flex;flex-direction:column;gap:4px;font-size:12px;flex:1;min-width:145px}.cx .rm-field select,.cx .rm-dialog .rm-search{width:100%;height:40px;border:1px solid #c9d9e3;border-radius:9px;padding:8px 10px;background:white;color:#15354e;font-size:14px}.cx .rm-grid{display:flex;flex-wrap:wrap;gap:14px;background:#f4f8fb;padding:12px;border-radius:10px;margin:12px 0}.cx .rm-grid b{font-size:14px}.cx .rm-dialog [role=status]:not(:empty){margin:12px 18px;padding:11px 15px;border-radius:10px;background:#e2eefb;color:#19466a}.cx .rm-dialog .rm-search{margin:12px 0}.cx .rm-dialog .rm-tiny{font-size:12px}.cx .rm-dialog .rm-alert{color:#874007;font-weight:600}.cx .rm-dialog .rm-hint{margin:12px 18px}.cx .rm-dialog [hidden]{display:none!important}@media(max-width:600px){.cx .rm-bar,.cx .rm-box{padding:12px}.cx .rm-box{margin:10px}.cx .rm-dialog h2{font-size:17px}.cx .rm-grid{gap:9px}.cx .rm-dialog .rm-grid>*{min-width:100%}.cx .rm-dialog{border-radius:12px}}'
  document.head.append(css)
 }
 async function open(root,db,key='',scope=null){
  const host=root.querySelector('.cx')
  if(!host||host.querySelector('dialog[open]'))return
  styles()
  const dlg=document.createElement('dialog')
  dlg.className='rm-dialog'
  dlg.setAttribute('aria-labelledby','rm-title')
  dlg.innerHTML='<header class="rm-bar"><h2 id="rm-title">Przypomnienia e-mail</h2><div class="rm-actions">'+btn('reload','Odśwież')+btn('close','Zamknij')+'</div></header><div role="status" aria-live="polite"></div><div class="rm-body"></div>'
  host.append(dlg)
  const q=sel=>dlg.querySelector(sel),body=q('.rm-body'),note=q('[role=status]')
  const fixed=key.startsWith('system:')?key.slice(7):'',job=key.startsWith('job:')?key.slice(4):''
  let selected=fixed,desk,rows=[],busy=false,search=''
  const current=()=>rows.find(d=>d.id===selected)
  const setup=()=>!selected&&!job&&!scope
  const pending=()=>['queued','processing'].includes(desk?.probe?.state)
  const examples=()=>desk?.examples?.length?desk.examples:[desk.sample]
  let exampleIndex=0
  function examplePanel(){
   const list=examples()
   if(!list[exampleIndex])exampleIndex=0
   const picker=list.length>1?'<label class="rm-field">Przykładowy system<select name="rm-example">'+list.map((m,i)=>'<option value="'+i+'" '+(i===exampleIndex?'selected':'')+'>'+e(m.equipment?.name||'Split')+'</option>').join('')+'</select></label>':''
   return '<details><summary>Przykładowe przypomnienie</summary><p>Przykładowe jednostki i numery seryjne. Pobranie wzoru nie uruchamia wysyłki.</p>'+picker+'<div class="rm-example">'+letter(list[exampleIndex])+'</div><div class="rm-actions">'+btn('sample','Pobierz wzór (.eml)')+btn('msample','Wzór do Outlooka (.4climat)')+'</div></details>'
  }
  function globalSettings(){
   const p=desk.probe
   const tested=desk.can_enable
   const global='<div class="rm-flex"><h3>Wysyłka do klientów</h3><span class="rm-badge '+(desk.enabled?'rm-good':'')+'">'+(desk.enabled?'Włączona':'Wstrzymana')+'</span></div>'
   const info='<p>Raz na system i termin przeglądu. Kolejka powstaje codziennie od 9:00 czasu polskiego. Umówienie przeglądu w CRM zatrzymuje przypomnienie.</p>'
   let controls=''
   if(desk.manager&&setup()){
    controls='<div class="rm-flex rm-line"><div class="rm-info"><b>kontakt@4climat.pl</b><small>'+(p?(p.kind==='test'?'Test wewnętrzny':'Kontrola połączenia')+' · '+e(time(p.at)):'Połączenie niesprawdzone')+'</small></div>'+(p?badge(p.state):'')+'</div>'
    if(p?.state==='missing')controls+='<p class="rm-alert">Uzupełnij CRM_SMTP_HOST i CRM_SMTP_PASSWORD w ustawieniach Supabase. Następnie sprawdź połączenie.</p>'
    if(pending())controls+='<p>Odśwież status za minutę.</p>'
    if(!tested&&!desk.enabled)controls+='<p>Przed uruchomieniem wyślij test na adres firmowy i sprawdź, czy dotarł. Wynik testu jest ważny 7 dni.</p>'
    if(desk.tested_at)controls+='<small>Ostatni test przyjęty przez serwer · '+e(time(desk.tested_at))+'</small>'
    controls+='<div class="rm-actions">'+btn('verify','Sprawdź połączenie',false,pending())+btn('test','Wyślij test do 4Climat',false,pending()||['missing','auth','offline'].includes(p?.state))+(desk.enabled?btn('pause','Wstrzymaj wysyłkę'):btn('enable','Włącz wysyłkę',true,!tested))+'</div>'
    controls+='<p class="rm-tiny">Ostatnia kontrola harmonogramu · '+e(time(desk.last_tick))+'</p>'
   }else if(!desk.enabled)controls='<p>Można zapisać ustawienia systemu. Wysyłkę uruchamia osoba zarządzająca w module Serwis.</p>'
   if(setup()&&desk.sample)controls+=examplePanel()
   return '<section class="rm-box">'+global+info+controls+'</section>'
  }
  function status(d){return d.attempt||d.status}
  function results(){
   const phrase=search.trim().toLocaleLowerCase('pl')
   const filtered=rows.filter(d=>[d.name,d.title,d.email,d.system,state[status(d)]].join(' ').toLocaleLowerCase('pl').includes(phrase))
   q('.rm-results').innerHTML=filtered.map(d=>'<div class="rm-line rm-flex"><div class="rm-info"><b>'+e(d.name)+'</b><small>'+e([d.title,d.system].filter(Boolean).join(' · '))+'</small><small>Przegląd · '+e(date(d.due))+'</small></div>'+badge(status(d))+btn('item:'+d.id,'Szczegóły')+'</div>').join('')||'<p>Brak pasujących systemów.</p>'
  }
  function letter(msg){
   const content=serviceLetter(msg.body,quoteAssets['logo.jpg'],'',msg.equipment)
   return '<div class="rm-copy"><small>Temat · '+e(msg.subject)+'</small>'+content.html+'</div>'
  }
  function amount(d){
   return d.gross_cents==null?'Do uzgodnienia':d.gross_cents===0?'Bezpłatnie':(d.gross_cents/100).toLocaleString('pl-PL',{minimumFractionDigits:d.gross_cents%100?2:0})+' zł brutto'
  }
  function pricing(d){
   if(!d.due||d.status==='archive')return ''
   const custom=!!d.price_revision
   const locked=d.attempt&&d.attempt!=='queued'
   const from=custom?'Cena indywidualna dla tego terminu':d.catalog_cents==null?'Brak ceny w cenniku. Ustal kwotę przed wizytą.':'Cennik · '+(d.category==='Multisplit'?'Multi Split '+d.units_in+'+1':e(d.category))
   const label=d.gross_cents===0?'':(d.gross_cents!=null?' · VAT 23%':'')+' · Przelew na konto'
   const initial=d.gross_cents==null?'':(d.gross_cents/100).toFixed(2).replace('.',',')
   return '<div class="rm-line"><div class="rm-flex"><div><b>'+e(amount(d))+'</b><small>'+from+label+'</small></div></div>'+
     (locked?'':'<details class="rm-fee"><summary>'+(d.gross_cents==null?'Ustal cenę':'Zmień cenę')+'</summary><p>Cena dotyczy tylko przeglądu z terminem '+e(date(d.due))+'. Przy kolejnym terminie CRM ponownie sprawdzi cennik.</p>'+
      '<div class="rm-flex"><label class="rm-field">Cena brutto w zł (z VAT 23%)<input class="rm-search" type="text" inputmode="decimal" name="rm-price" maxlength="9" value="'+e(initial)+'" placeholder="np. 455,00"></label><div class="rm-actions">'+btn('price','Zapisz cenę',true)+(custom?btn('reset',d.catalog_cents!=null?'Przywróć cennik':'Usuń cenę'):'')+'</div></div><small>Wpisz 0 tylko dla przeglądu bezpłatnego.</small></details>')+'</div>'
  }
  function detail(d){
   if(!d)return '<div class="rm-box">Dane systemu są niedostępne. Odśwież kartę klienta.</div>'
   const active=d.active&&d.matches&&d.valid&&d.status!=='archive'
   const canEnable=d.valid&&d.status!=='archive'
   const advance=!d.revision&&!active&&db.settings?.service.advance||d.days
   const options=[7,14,30].map(n=>'<option value="'+n+'" '+(n===advance?'selected':'')+'>'+n+' dni przed terminem</option>').join('')
   const canDraft=canEnable&&d.due&&d.target&&!d.booked&&(!d.attempt||d.my_draft)
   const draft=d.attempt==='draft'
   const paused=draft?'<p class="rm-alert">'+(d.my_draft?'Szkic ręczny. Wysyłka automatyczna dla tego terminu jest zablokowana. Po wysłaniu potwierdź to poniżej.':'Inny pracownik przygotowuje tę wiadomość. Wysyłka automatyczna jest zablokowana.')+'</p>':''
   const history=(d.history||[]).map(h=>'<div class="rm-flex rm-line"><div><b>Przegląd · '+e(date(h.due))+'</b><small>'+e(time(h.at))+'</small></div>'+badge(h.state)+'</div>').join('')
   return '<section class="rm-box"><div class="rm-flex"><div class="rm-info"><h3>'+e(d.name)+'</h3><p>'+e([d.title,d.system].filter(Boolean).join(' · '))+'</p></div>'+badge(d.status)+'</div>'+
    '<div class="rm-grid"><div class="rm-field">Adres z karty klienta<b>'+e(d.email||'Brak adresu')+'</b></div><div class="rm-field">Termin przeglądu<b>'+e(date(d.due))+'</b></div><div class="rm-field">Automatycznie dla systemu<b>'+(active?'Włączone':'Wyłączone')+'</b></div></div>'+
    pricing(d)+
    (d.booked?'<p>Przegląd jest już umówiony. Po zamknięciu wizyty CRM wyliczy kolejny termin.</p>':'')+
    (d.status==='changed'?'<p class="rm-alert">Zmienił się adres lub powiązanie z kartą. Przed ponownym włączeniem sprawdź odbiorcę.</p>':'')+
    (d.attempt&&!draft?'<p>Ten termin · '+badge(d.attempt)+'</p>':'')+
    (d.attempt&&['failed','unknown','missing','auth','offline'].includes(d.attempt)?'<p class="rm-alert">Sprawdź ten termin ręcznie. System nie ponowi automatycznie próby.</p>':'')+
    (canEnable?'<div class="rm-flex"><label class="rm-field">Wyprzedzenie<select name="rm-days">'+options+'</select></label><div class="rm-actions">'+btn('save',active?'Zapisz ustawienia':'Włącz dla systemu',true)+(d.active?btn('off','Wyłącz dla systemu'):'')+'</div></div>':d.active?btn('off','Wyłącz dla systemu'):'')+
    (active&&!d.attempt&&desk.enabled&&!d.booked&&d.target?'<small>'+(d.status==='ready'?'Przypomnienie zostanie sprawdzone przy najbliższym porannym uruchomieniu przed terminem przeglądu.':'Planowana wysyłka · '+e(date(d.target)))+'</small>':'')+
    (!scope?'<div class="rm-actions"><button type="button" data-cmd="client" data-key="'+e(d.client_id)+'">Karta klienta</button></div>':'')+'</section>'+
    '<section class="rm-box"><h3>Wiadomość do klienta</h3>'+paused+
    (canDraft?'<div class="rm-actions">'+btn('eml','Pobierz szkic (.eml)',true)+btn('desktop','Otwórz w Outlooku (.4climat)')+'</div><p>Otwórz pobrany plik. Format .4climat wymaga firmowego dodatku do klasycznego Outlooka w Windows. Pobranie szkicu blokuje automatyczną wysyłkę dla tego terminu.</p>':'')+
    (draft&&(d.my_draft||desk.manager)?'<div class="rm-actions">'+btn('manual','Oznacz jako wysłane',true)+btn('release','Anuluj szkic w CRM')+'</div>':'')+
    (d.preview?'<details><summary>Podgląd wiadomości</summary>'+letter(d.preview)+'</details>':'<p>Uzupełnij termin w karcie systemu, aby przygotować wiadomość.</p>')+'</section>'+
    (history?'<section class="rm-box"><h3>Ostatnie zdarzenia</h3>'+history+'</section>':'')
  }
  function render(){
   const list='<section class="rm-box"><h3>Systemy · '+rows.length+'</h3>'+
    (rows.length?'<input type="search" class="rm-search" aria-label="Wyszukaj system" placeholder="Klient, inwestycja, urządzenie lub status" value="'+e(search)+'"><div class="rm-results"></div>':'<p>Nie ma jeszcze systemów. Dodaj urządzenia do inwestycji na karcie klienta, a następnie ustaw termin przeglądu.</p>')+'</section>'
   body.innerHTML=(selected&&!fixed?'<div class="rm-hint">'+btn('back','← Wszystkie systemy')+'</div>':'')+globalSettings()+(selected?detail(current()):list)
   const picker=q('[name=rm-example]')
   if(picker)picker.onchange=()=>{
    exampleIndex=Number(picker.value)
    q('.rm-example').innerHTML=letter(examples()[exampleIndex])
    note.textContent=''
   }
   if(!selected&&rows.length){results();q('.rm-search').oninput=ev=>{search=ev.target.value;results()}}
   dlg.scrollTop=0
  }
  function download(d,desktop){
   const content=serviceLetter(d.preview.body,quoteAssets['logo.jpg'],'',d.preview.equipment)
   const to=d.email,subject=d.preview.subject
   const raw=desktop?JSON.stringify({to,subject,...mailDesktop(content,[])}):mailFile(to,subject,content,[])
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:desktop?'application/octet-stream':'message/rfc822'}))
   a.href=url;a.download='4Climat-Przeglad-'+d.due+(desktop?'.4climat':'.eml')
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)
  }
  async function load(action='list',id=null,data={},success='',file=''){
   if(busy)return
   busy=true;body.inert=true;note.textContent=action==='list'?'Pobieranie ustawień…':'Zapisywanie…'
   try{
    const reply=await db.reviewDesk(action,id,data)
    if(!dlg.open||!dlg.isConnected)return
    if(!Array.isArray(reply?.systems))throw Error('response')
    desk=reply
    rows=desk.systems.filter(d=>(!fixed||d.id===fixed)&&(!job||d.investment_id===job)&&(!scope||d.client_id===scope.id&&scope.jobs.includes(d.investment_id)))
    render()
    if(file){
     const d=current()
     if(!d?.my_draft||d.id!==id||d.email!==data.email||d.due!==data.due||d.booked||!d.valid||!d.preview)throw Error('review_stale')
     download(d,file==='desktop')
    }
    note.textContent=success
   }catch(err){
    const errors={review_price:'Sprawdź kwotę brutto.',review_stale:'Dane zmieniły się. Odśwież i sprawdź adres oraz termin.',review_denied:'Brak uprawnień do tej operacji.',review_test:'Sprawdź połączenie i wykonaj test na skrzynkę firmową.',review_wait:'Odczekaj minutę od poprzedniej próby i odśwież status.',review_settings:'Sprawdź termin, adres klienta i ustawienia systemu.',review_reserved:'Ten termin jest już obsługiwany. Odśwież historię.'}
    note.textContent=errors[err.message]||(file?'Nie udało się pobrać szkicu. Odśwież i sprawdź jego status przed ponowną próbą.':'Operacja nie została potwierdzona. Odśwież i sprawdź połączenie z CRM.')
    dlg.scrollTop=0
   }finally{body.inert=false;busy=false}
  }
  dlg.onclick=async ev=>{
   const el=ev.target.closest('[data-rm]')
   if(!el||busy||el.disabled)return
   const cmd=el.dataset.rm
   note.textContent=''
   if(cmd==='close')return dlg.close()
   if(cmd==='reload')return load()
   if(!desk)return
   if(['sample','msample'].includes(cmd)&&setup()&&desk.sample){
    try{
     const sample=examples()[exampleIndex]
     download({email:'kontakt@4climat.pl',due:exampleIndex?'Multi-Split-'+(exampleIndex+1)+'plus1-WZOR':'WZOR',preview:{...sample,subject:'[WZÓR] '+sample.subject}},cmd==='msample')
     note.textContent='Pobrano wzór. Nie wysłano wiadomości.'
    }catch{note.textContent='Nie udało się przygotować wzoru. Odśwież CRM.'}
    return
   }
   if(cmd==='back'||cmd.startsWith('item:')){
    selected=cmd==='back'?'':cmd.slice(5);render();return
   }
   if(['enable','pause','verify','test'].includes(cmd)){
    if(!desk.manager||!setup())return
    const data={revision:desk.revision}
    if(cmd==='test'){
     if(!await CrmDialog.ask('Wysłać jedną przykładową wiadomość na kontakt@4climat.pl? Żaden klient jej nie otrzyma.'))return
     data.confirm_to='kontakt@4climat.pl'
    }
    if(cmd==='enable'){
     const n=rows.filter(d=>d.status==='ready'&&!d.attempt).length
     if(!desk.can_enable||!await CrmDialog.ask('Czy test dotarł do firmowej skrzynki i włączasz wysyłkę do klientów dla wszystkich zatwierdzonych systemów? Liczba obecnie gotowych przypomnień wynosi '+n+'.'))return
     data.confirmed=true
    }
    return load(cmd,null,data,({enable:'Wysyłka dla firmy włączona.',pause:'Wysyłka dla firmy wstrzymana.',verify:'Zlecono kontrolę bez wysyłania e-maila. Odśwież za minutę.',test:'Test na skrzynkę firmową czeka w kolejce. Odśwież za minutę.'})[cmd])
   }
   const d=current();if(!d)return
   const data={revision:d.revision,client_id:d.client_id,investment_id:d.investment_id,email:d.email,due:d.due}
   if(cmd==='price'||cmd==='reset'){
    const raw=q('[name=rm-price]').value.trim().replace(',','.')
    const [whole,fraction='']=raw.split('.')
    if(cmd==='price'&&!/^\d{1,6}(?:\.\d{1,2})?$/.test(raw)){
     note.textContent='Wpisz cenę brutto w złotych, maksymalnie z dwoma miejscami po przecinku.'
     dlg.scrollTop=0;return
    }
    const gross=cmd==='price'?Number(whole)*100+Number(fraction.padEnd(2,'0')):d.catalog_cents
    if(!await CrmDialog.ask('Zapisać dla terminu '+date(d.due)+' kwotę „'+amount({gross_cents:gross})+'”? Zmiana obejmie również automatyczne przypomnienie.'))return
    return load('price',d.id,{...data,gross,reset:cmd==='reset',price_revision:d.price_revision,category:d.category,units_in:d.units_in,units_out:d.units_out},'Zaktualizowano cenę i treść wiadomości.')
   }
   if((cmd==='eml'||cmd==='desktop'||cmd==='save')&&q('[name=rm-price]')&&q('[name=rm-price]').value!==q('[name=rm-price]').getAttribute('value')){
    note.textContent='Najpierw zapisz zmienioną cenę lub odśwież formularz.';dlg.scrollTop=0;return
   }
   if(cmd==='save'||cmd==='off'){
    data.active=cmd==='save'
    data.days=data.active?Number(q('[name=rm-days]').value):d.days
    if(data.active){
     if(!await CrmDialog.ask('Potwierdzasz adres '+d.email+' i zgodę klienta na przypomnienia dla systemu '+d.system+'? Koszt przeglądu · '+amount(d)+'. Wyprzedzenie wynosi '+data.days+' dni.'))return
     data.confirmed=true
    }
    return load('save',d.id,data,data.active?'Zapisano ustawienia systemu.'+(desk.enabled?'':' Wysyłka dla firmy pozostaje wstrzymana.'):'Wyłączono automatyczne przypomnienia dla systemu.')
   }
   if(cmd==='eml'||cmd==='desktop'){
    if(!d.my_draft&&!await CrmDialog.ask('Przygotować ręczny szkic do '+d.email+'? Koszt przeglądu · '+amount(d)+'. CRM zablokuje automatyczną wysyłkę dla terminu '+date(d.due)+'.'))return
    data.confirmed=true;data.expected_gross=d.gross_cents
    return load('draft',d.id,data,'Otwórz pobrany plik. Po wysłaniu wiadomości oznacz ją jako wysłaną.',cmd)
   }
   if(cmd==='manual'&&await CrmDialog.ask('Potwierdzasz, że wiadomość na ten termin została już wysłana ręcznie?'))return load(cmd,d.id,data,'Odnotowano ręczną wysyłkę.')
   if(cmd==='release'&&await CrmDialog.ask('Anulować szkic w CRM? Usuń również pobrany plik. Przypomnienie ponownie będzie podlegać automatycznym ustawieniom systemu.'))return load(cmd,d.id,data,'Anulowano szkic w CRM.')
  }
  dlg.oncancel=ev=>{if(busy)ev.preventDefault()}
  dlg.onclose=()=>dlg.remove()
  dlg.showModal()
  await load()
 }
 return {open}
})()
