// Protokół serwisowy 4Climat. Dane są renderowane w przeglądarce bez wysyłania pliku na serwer.
const ServiceProtocol=(()=>{
 'use strict'
 const states=['Bez wpisu','Wykonano','Nie wykonano','Nie dotyczy']
 function checksFor(category){
  if(category==='Pompa ciepła')return ['Stan urządzeń','Filtry i osadniki','Parametry pracy','Obieg grzewczy','Automatyka i nastawy','Próba działania']
  if(category==='Rekuperacja')return ['Stan centrali','Filtry powietrza','Wymiennik ciepła','Odpływ skroplin','Wentylatory','Próba działania']
  if(category==='Inne')return ['Oględziny','Czyszczenie','Elementy robocze','Parametry pracy','Sterowanie','Próba działania']
  return ['Stan jednostek','Filtry powietrza','Wymienniki ciepła','Odpływ skroplin','Parametry pracy','Próba działania']
 }
 const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 function fields(v,category){
  styles()
  const p=v?.protocol||{}
  return '<fieldset class="pr-checks"><legend>Protokół serwisowy</legend><p>Zaznacz czynności zgodnie z przebiegiem wizyty. Niewypełnione pozycje pozostaną oznaczone jako „Bez wpisu”.</p>'+
   '<div class="pr-check-grid">'+checksFor(category).map((label,i)=>'<label>'+label+'<select name="pr'+i+'">'+states.map((t,j)=>'<option value="'+j+'" '+((p.checks?.[i]??0)===j?'selected':'')+'>'+t+'</option>').join('')+'</select></label>').join('')+'</div>'+
   '<label>Stwierdzone nieprawidłowości<textarea rows="2" name="findings" maxlength="1500" placeholder="Opcjonalnie. Brak wpisu nie oznacza braku usterek.">'+esc(p.findings)+'</textarea></label>'+
   '<label>Zalecenia dla klienta<textarea rows="2" name="recommendations" maxlength="1500">'+esc(p.recommendations)+'</textarea></label>'+
   '<small>Po zapisie protokół będzie dostępny na karcie systemu i w dokumentach klienta. '+(v?.status==='done'?'Edycja zastąpi bieżącą wersję i odświeży dane z kart. Przed zmianą pobierz potrzebny wydruk.':'Sprawdź zakres i treść. Dane z formularza będą widoczne na wydruku.')+'</small></fieldset>'
 }
 function read(a){
  const checks=Array.from({length:6},(_,i)=>Number(a['pr'+i].value))
  if(checks.some(n=>!Number.isInteger(n)||n<0||n>3))throw Error('checklist')
  return {checks,findings:a.findings.value.trim(),recommendations:a.recommendations.value.trim()}
 }
 const day=d=>d?String(d).split('-').reverse().join('.'):'Nie ustalono'
 function report(db,id){
  const v=db.svcVisits?.find(v=>v.id===id)
  const s=db.svcSystems?.find(s=>s.id===v?.system_id)
  const x=db.investments.find(x=>x.id===s?.investment_id)
  const c=db.clients.find(c=>c.id===x?.client_id)
  if(!c||!x||!s||!v||v.status!=='done'||!v.completed_at||db.svcError)throw Error('unavailable')
  const p=v.protocol, snap=p?.snapshot
  if(!snap||p.schema!==1||snap.job_id!==x.id||snap.system_id!==s.id||!Array.isArray(snap.units)||p.checks?.length!==6)throw Error('snapshot')
  const d=new Date(v.completed_at)
  const iso=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d)
  const no='PS/'+iso.slice(0,4)+'/'+v.id.replaceAll('-','').slice(0,12).toUpperCase()
  const changed=c.id!==snap.client_id||c.name!==snap.client||x.address!==snap.address
  return {v,p,snap,no,changed,email:changed?'':c.email||'',stamp:day(iso)+'  ·  '+time,
   file:'4Climat-'+no.replaceAll('/','-')+'-v'+p.edition,
   total:v.amount_cents==null?'Nie podano':(Number(v.amount_cents)/100).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+' zł'}
 }
 // Osadzone fonty TrueType i mapa ToUnicode pozwalają wyszukiwać tekst oraz kopiować polskie nazwy.
 function bytes64(data){
  let s=''
  for(let i=0;i<data.length;i+=16384)s+=String.fromCharCode(...data.subarray(i,i+16384))
  return btoa(s)
 }
 function pdf(data,logo){
  const {v,p,snap:m,no,stamp,total}=data
  const fonts=ServiceFonts,used=[new Map(),new Map()],pages=[]
  const W=595.28,H=841.89,L=36,R=W-L,B=789,A=R-L
  const ink='12334A',dark='112E46',muted='496478',accent='007C78',line='D4E1E9',paper='EFF5F8',white='FFFFFF',soft='E6F5F2'
  const f=n=>String(Math.round(n*100)/100)
  const rgb=color=>color.match(/../g).map(s=>f(parseInt(s,16)/255)).join(' ')
  const hex=n=>n.toString(16).padStart(4,'0').toUpperCase()
  const clean=s=>String(s??'').normalize('NFC').replaceAll('℃','°C').replace(/[✓✔]/g,'[x]').replace(/[₀-₉]/g,n=>String(n.charCodeAt(0)-8320)).replace(/\ufe0f/g,'').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u00a0\u202f]/g,' ').replace(/[\u200b\u200e\u200f\ufeff]/g,'')
  function glyph(ch,b){
   const code=ch.codePointAt(0),table=fonts[b].lookup
   const pair=table[code]
   if(!pair)throw Error('glyph:'+ch)
   return pair
  }
  function width(s,size,b=0){
   let w=0
   for(const c of clean(s))w+=glyph(c,b)[1]
   return w*size/1000
  }
  let y=0,commands
  const add=cmd=>commands.push(cmd)
  const box=(x,top,w,h,color)=>add(rgb(color)+' rg '+[x,H-top-h,w,h].map(f).join(' ')+' re f')
  function text(s,x,top,size=10,b=0,color=ink,align='left'){
   s=clean(s)
   if(!s)return
   if(align==='right')x-=width(s,size,b)
   let codes=''
   for(const ch of s){const [gid,advance]=glyph(ch,b);used[b].set(gid,[ch.codePointAt(0),advance]);codes+=hex(gid)}
   add('BT /F'+b+' '+size+' Tf '+rgb(color)+' rg 1 0 0 1 '+f(x)+' '+f(H-top-size*.83)+' Tm <'+codes+'> Tj ET')
  }
  function wrap(s,max,size=10,b=0){
   const result=[]
   for(const part of clean(s).trim().split('\n')){
    let row=''
    for(const word of part.trim().split(/\s+/)){
     if(row&&width(row+' '+word,size,b)>max){result.push(row);row=''}
     if(width(word,size,b)<=max)row+=(row?' ':'')+word
     else{
      let len=0
      for(const ch of word){
       const w=glyph(ch,b)[1]*size/1000
       if(len+w>max){result.push(row);row='';len=0}
       row+=ch;len+=w
      }
     }
    }
    result.push(row)
   }
   return result
  }
  function page(){
   commands=[];pages.push(commands)
   box(0,0,W,4,accent)
   add('q 124 0 0 69.44 '+L+' '+f(H-79)+' cm /Logo Do Q')
   text('Protokół serwisowy',R,23,21,1,dark,'right')
   text(no+'    /    wersja '+p.edition,R,51,9,1,muted,'right')
   box(L,83,A,28,dark)
   text(v.kind,L+12,91,10.5,1,white)
   text('Wykonano   '+stamp,R-12,91,10,1,white,'right')
   y=126
  }
  function need(n){if(y+n>B){page();return true}return false}
  function section(title,reserve=18){
   need(27+reserve)
   box(L,y+1,3,12,accent);text(title,L+10,y,12,1,dark);y+=21
  }
  function paragraph(title,value,max=A,size=10,b=0){
   let lines=wrap(value||'Brak wpisu',max,size,b)
   const step=size+3
   need(14+Math.min(lines.length,2)*step)
   const label=more=>{text(title+(more?'  /  cd.':''),L,y,8.5,1,muted);y+=12}
   label(false)
   for(let i=0;i<lines.length;i++){
    if(y+step>B){page();label(true)}
    text(lines[i],L,y,size,b);y+=step
   }
   y+=8
  }
  page()
  const names=[m.client,m.nip?'NIP '+m.nip:''].filter(Boolean).join('\n')
  const place=[m.address,m.job&&m.job!==m.address?m.job:''].filter(Boolean).join('\n')
  const col=(A-22)/2
  function pair(a,b){
   const aa=wrap(a,col,10.5,1),bb=wrap(b,col,10.5,1),n=Math.max(aa.length,bb.length)
   const title=()=>{text('KLIENT',L,y,8.4,1,muted);text('MIEJSCE SERWISU',L+col+22,y,8.4,1,muted);y+=13}
   title()
   for(let i=0;i<n;i++){
    if(need(14))title()
    text(aa[i]||'',L,y,10.5,1);text(bb[i]||'',L+col+22,y,10.5,1);y+=14
   }
   y+=8
  }
  pair(names,place)
  const team=[v.technician,m.contractor].filter(Boolean).join('  ·  ')
  paragraph('SERWISANT / WYKONAWCA',team||'Nie podano')
  section('Urządzenia',50)
  const sys=[m.category,m.brand,m.label].filter(Boolean).join('  ·  ')
  const unit=u=>[u.role,u.model,u.serial&&'SN '+u.serial,u.room].filter(Boolean).join(' · ')
  const units=v.unit_label?m.units.filter(u=>unit(u)===v.unit_label):m.units
  for(const s of wrap(sys,A,10,1)){need(14);text(s,L,y,10,1);y+=14}
  y+=3
  if(!units.length)paragraph('ZAKRES WIZYTY',v.unit_label||'Cały system')
  else{
   const xs=[L+8,L+102,L+250,L+388],ww=[85,139,129,A-397]
   const header=()=>{
    box(L,y,A,19,paper)
    ;['Jednostka','Model','Nr seryjny','Lokalizacja'].forEach((name,i)=>text(name,xs[i],y+5,8.5,1,muted))
    y+=19
   }
   if(need(44))section('Urządzenia  /  cd.')
   header()
   for(const u of units){
    const lines=[u.role,u.model,u.serial||'Nie podano',u.room||'–'].map((val,i)=>wrap(val,ww[i],9.5,i===1?1:0))
    const n=Math.max(...lines.map(a=>a.length)),height=n*12+9
    if(need(height)){section('Urządzenia  /  cd.');header()}
    lines.forEach((ls,i)=>ls.forEach((s,j)=>text(s,xs[i],y+4+j*12,9.5,i===1?1:0)))
    y+=height;box(L,y-0.7,A,.7,line)
   }
   y+=11
  }
  paragraph('ZAKRES PRAC / ZGŁOSZENIE',v.description)
  section('Lista czynności',68)
  const checks=checksFor(m.category)
  for(let i=0;i<6;i++){
   const x=L+(i<3?0:col+22),yy=y+(i%3)*20,state=p.checks[i]
   text(checks[i],x,yy+3,9.5)
   text(states[state],x+col,yy+3,9,1,state===1?accent:state===2?'9B462C':muted,'right')
   box(x,yy+18,col,.5,line)
  }
  y+=70
  section('Przebieg wizyty',40)
  paragraph('WYKONANE PRACE',v.outcome)
  paragraph('STWIERDZONE NIEPRAWIDŁOWOŚCI',p.findings)
  paragraph('ZALECENIA DLA KLIENTA',p.recommendations)
  need(123)
  y=Math.max(y+3,659)
  box(L,y,A,46,soft)
  text('WARTOŚĆ USŁUGI BRUTTO',L+12,y+7,8,1,accent)
  text(total,L+12,y+21,13,1,dark)
  text('KOLEJNY PRZEGLĄD',L+col+34,y+7,8,1,accent)
  text(day(m.due),L+col+34,y+21,13,1,dark)
  y+=96
  for(const [x,label] of [[L,'Podpis serwisanta'],[L+col+22,'Podpis klienta']]){
   box(x,y,col,.8,muted);text(label,x,y+6,8.7,0,muted)
  }
  pages.forEach((ops,i)=>{
   commands=ops
   box(L,798,A,.8,line)
   text('4Climat    /    kontakt@4climat.pl    /    www.4climat.pl',L,807,8.5,1,muted)
   text('Strona '+(i+1)+' z '+pages.length,R,807,8.5,1,muted,'right')
  })
  const obj=[null,null,null]
  const put=body=>{obj.push(body);return (obj.length-1)+' 0 R'}
  const stream=(params,body)=>'<< '+params+' /Length '+body.length+' >>\nstream\n'+body+'\nendstream'
  const img=atob(logo.split(',')[1])
  const logoRef=put(stream('/Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /Width 300 /Height 168 /BitsPerComponent 8 /Filter /DCTDecode',img))
  const refs=fonts.map((font,b)=>{
   const file=put(stream('/Filter /FlateDecode /Length1 '+font.size,atob(font.data)))
   const name='/'+font.name
   const desc=put('<< /Type /FontDescriptor /FontName '+name+' /FontBBox ['+font.box.join(' ')+'] /Flags 32 /ItalicAngle 0 /Ascent '+font.asc+' /Descent '+font.desc+' /CapHeight '+font.cap+' /StemV '+font.stem+' /FontFile2 '+file+' >>')
   const glyphs=Array.from(used[b]).sort(([a],[c])=>a-c)
   const sizes=glyphs.map(([id,[,w]])=>id+' ['+w+']').join(' ')
   const cid=put('<< /Type /Font /Subtype /CIDFontType2 /BaseFont '+name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+desc+' /CIDToGIDMap /Identity /W ['+sizes+'] >>')
   let map='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'
   for(let j=0;j<glyphs.length;j+=90){
    const chunk=glyphs.slice(j,j+90)
    map+=chunk.length+' beginbfchar\n'+chunk.map(([gid,[code]])=>'<'+hex(gid)+'> <'+hex(code)+'>').join('\n')+'\nendbfchar\n'
   }
   map+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend'
   return put('<< /Type /Font /Subtype /Type0 /BaseFont '+name+' /Encoding /Identity-H /DescendantFonts ['+cid+'] /ToUnicode '+put(stream('',map))+' >>')
  })
  const kids=pages.map(ops=>{
   const body=put(stream('',ops.join('\n')))
   return put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F0 '+refs[0]+' /F1 '+refs[1]+' >> /XObject << /Logo '+logoRef+' >> >> /Contents '+body+' >>')
  })
  obj[1]='<< /Type /Catalog /Pages 2 0 R /Lang (pl-PL) >>'
  obj[2]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>'
  let out='%PDF-1.7\n%\xE2\xE3\xCF\xD3\n',xref='0000000000 65535 f \n'
  for(let i=1;i<obj.length;i++){
   xref+=String(out.length).padStart(10,'0')+' 00000 n \n'
   out+=i+' 0 obj\n'+obj[i]+'\nendobj\n'
  }
  out+='xref\n0 '+obj.length+'\n'+xref+'trailer\n<< /Size '+obj.length+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n'
  return Uint8Array.from(out,c=>c.charCodeAt(0))
 }
 function styles(){
  if(document.getElementById('pr-styles'))return
  const css=document.createElement('style');css.id='pr-styles'
  css.textContent='.cx .pr-checks{border:1px solid #d5e4ed;padding:12px 14px;border-radius:12px;min-width:0;margin:16px 0}.cx .pr-checks legend{font-weight:700;color:#12334a;padding:0 6px}.cx .pr-checks p{font-size:13px;margin:0 0 10px}.pr-check-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px}.cx dialog.pr-dialog{padding:0;width:min(940px,96vw);max-width:96vw;max-height:94dvh;border-radius:16px;overflow:auto;background:white}.pr-dialog .pr-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:white;padding:16px 20px;position:sticky;top:0;z-index:1;border-bottom:1px solid #d8e6ec}.pr-dialog .pr-bar h2{margin:0 0 3px}.pr-dialog iframe{display:block;width:100%;height:69dvh;border:0;background:#eff5f8}.pr-dialog .pr-mail{padding:14px 20px;background:#f3f8fa}.pr-dialog .pr-mail[hidden]{display:none}.pr-dialog .pr-mail label{display:block;margin:0 0 12px}.pr-dialog .pr-mail input,.pr-dialog .pr-mail textarea{display:block;width:100%;margin:4px 0;font:inherit}.pr-dialog .pr-status{padding:12px 20px;font-size:13px}.pr-dialog .pr-status:empty{display:none}.cx .pr-dialog .pr-mail textarea{min-height:110px}.cx .pr-dialog .pr-mail p{margin:8px 0;font-size:13px}.cx .pr-mail .pr-issue{color:#993923;font-weight:600}.cx .pr-dialog button{white-space:normal}@media(max-width:570px){.pr-check-grid{grid-template-columns:1fr}.pr-dialog .pr-bar{padding:12px}.pr-dialog .pr-bar button{padding:8px}.pr-dialog iframe{height:56dvh}}'
  document.head.append(css)
 }
 function download(content,mime,name){
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:mime}))
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),120000)
 }
 function draft(data,bytes,to,subject,body,desktop){
  to=to.trim();subject=subject.trim();body=body.trim()
  if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(to)||to.length>254||to.includes('..'))throw Error('recipient')
  if(!subject||/[\r\n]/.test(subject)||!body)throw Error('fields')
  const content=typeof serviceLetter==='function'?serviceLetter(body,quoteAssets['logo.jpg'],data.no):{images:[],sender:'Serwis 4Climat',html:'<div style="font:15px/1.6 Arial,sans-serif;color:#12334a">'+esc(body).replace(/\r?\n/g,'<br>')+'</div>'}
  const files=[{name:data.file+'.pdf',data:bytes64(bytes)}]
  if(desktop)return JSON.stringify({to,subject,...mailDesktop(content,files)})
  return mailFile(to,subject,content,files)
 }
 async function open(root,db,id,scope){
  styles()
  const host=root.querySelector('.cx')
  if(!host||host.querySelector('dialog[open]'))return
  const dlg=document.createElement('dialog')
  dlg.className='pr-dialog';dlg.setAttribute('aria-label','Protokół serwisowy')
  dlg.innerHTML='<div class="pr-bar"><div><h2>Protokół serwisowy</h2><small></small></div><div class="cx-buttons"><button type="button" class="cx-main" data-pr-pdf disabled>Pobierz PDF</button><button type="button" data-pr-email aria-expanded="false" disabled>Przygotuj e-mail</button><button type="button" data-pr-close>Zamknij</button></div></div><div class="pr-status" role="status">Przygotowywanie dokumentu…</div>'
  host.append(dlg)
  const q=sel=>dlg.querySelector(sel),status=q('.pr-status')
  let url
  q('[data-pr-close]').onclick=()=>dlg.close()
  dlg.onclose=()=>{if(url)URL.revokeObjectURL(url);dlg.remove()}
  dlg.showModal()
  try{
   const data=report(db,id)
   if(scope&&!scope.includes(data.snap.job_id))throw Error('unavailable')
   if(db.verifyProtocol){
    const c=await db.verifyProtocol(data)
    if(!dlg.open||!dlg.isConnected)return
    if(!c||data.changed||c.id!==data.snap.client_id||c.name!==data.snap.client){
     data.changed=true;data.email=''
    }else data.email=c.email||''
   }
   const bytes=pdf(data,quoteAssets['logo.jpg'])
   url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   const message='Dzień dobry,\n\nw załączeniu przesyłamy protokół z wizyty serwisowej z dnia '+data.stamp.slice(0,10)+' r.'+
    (data.snap.due?'\nKolejny przegląd przypada na '+day(data.snap.due)+' r. Prosimy o kontakt w celu uzgodnienia terminu wizyty.':'')+
    '\n\nW razie pytań pozostajemy do dyspozycji.\n\nPozdrawiamy\nZespół serwisu 4Climat\nkontakt@4climat.pl'
   q('.pr-bar small').textContent=data.no+' · wersja '+data.p.edition
   status.textContent=''
   const form=document.createElement('form')
   form.className='pr-mail';form.hidden=true
   form.innerHTML=(data.changed?'<p class="pr-issue">Dane na karcie różnią się od protokołu. Sprawdź dokument i wpisz właściwego odbiorcę.</p>':'')+
    '<label>Adres e-mail klienta<input name="recipient" type="email" required maxlength="254" autocomplete="off"></label>'+
    '<label>Temat<input name="subject" required maxlength="180"></label><label>Wiadomość<textarea name="message" rows="6" required maxlength="6000"></textarea></label>'+
    '<small></small><p>Sprawdź odbiorcę i załącznik. Szkic wyślesz samodzielnie z konta kontakt@4climat.pl.</p>'+
    '<div class="cx-buttons"><button type="submit" class="cx-main">Pobierz szkic (.eml)</button><button type="submit" data-pr-outlook>Pobierz dla dodatku Outlook (.4climat)</button></div><p role="status"></p>'
   form.elements.recipient.value=data.email
   form.elements.subject.value='4Climat | Protokół serwisowy '+data.no
   form.elements.message.value=message
   form.querySelector('small').textContent='Załącznik · '+data.file+'.pdf'
   form.onsubmit=ev=>{
    ev.preventDefault()
    const out=form.querySelector('[role=status]'),desktop=!!ev.submitter?.hasAttribute('data-pr-outlook')
    try{
     const a=form.elements,file=draft(data,bytes,a.recipient.value,a.subject.value,a.message.value,desktop)
     download(file,desktop?'application/octet-stream':'message/rfc822',data.file+(desktop?'.4climat':'.eml'))
     out.textContent='Szkic gotowy. Otwórz pobrany plik i sprawdź wiadomość przed wysłaniem.'
    }catch(err){
     out.textContent=err.message==='recipient'?'Podaj jeden poprawny adres e-mail.':err.message==='fields'?'Uzupełnij temat i wiadomość.':'Nie udało się utworzyć szkicu. Pobierz PDF i załącz go ręcznie.'
    }
   }
   const frame=document.createElement('iframe')
   frame.title='Podgląd protokołu PDF';frame.src=url+'#view=FitH&toolbar=0'
   dlg.append(form,frame)
   const save=q('[data-pr-pdf]'),mail=q('[data-pr-email]')
   save.disabled=mail.disabled=false
   save.onclick=()=>download(bytes,'application/pdf',data.file+'.pdf')
   mail.onclick=()=>{
    form.hidden=!form.hidden;mail.setAttribute('aria-expanded',String(!form.hidden))
    mail.textContent=form.hidden?'Przygotuj e-mail':'Ukryj e-mail'
    if(!form.hidden)form.elements.recipient.focus()
   }
  }catch(err){
   status.setAttribute('role','alert')
   status.textContent=err.message==='snapshot'?'Brak zapisanych danych protokołu. Sprawdź i zapisz wykonaną wizytę w serwisie.':
    err.message?.startsWith('glyph:')?'Czcionka nie obsługuje znaku „'+err.message.slice(6)+'”. Zmień ten znak w opisie przed utworzeniem dokumentu.':
    err.message==='stale'?'Dane wizyty zmieniły się. Odśwież CRM i ponownie otwórz protokół.':'Nie udało się potwierdzić danych lub przygotować PDF. Sprawdź połączenie i odśwież CRM.'
  }
 }
 return {report,pdf,fields,read,checksFor,open,draft}
})()
