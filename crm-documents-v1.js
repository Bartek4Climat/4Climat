// Documents on the customer card. All templates and records are retrieved through the staff RPC.
const CrmDocuments=(()=>{
 'use strict'
 const names=['Oświadczenie RODO','Protokół zakończenia etapu','Protokół zakończenia prac','Umowa montażowa','Umowa serwisowa','Aneks do umowy','Ogólne warunki sprzedaży']
 const slugs=['RODO','Etap','Zakonczenie','Umowa','Serwis','Aneks','OWS']
 const order=[3,5,1,2,4,0,6],methods={paper:'Podpis na papierze',email:'Zgoda e-mailem',scan:'Podpisany skan'}
 const errors={doc_reply:'Nie można powiązać tej wiadomości. Sprawdź klienta, kierunek korespondencji, inwestycję oraz dostęp do skrzynki.',doc_timing:'Wiadomość otrzymano przed wysłaniem tej wersji umowy. Sprawdź daty.',doc_thread:'Ta odpowiedź dotyczy innej wysyłki lub wersji umowy. Sprawdź wybrany dokument.',doc_recipient:'Sprawdź adres odbiorcy i przypisanie do klienta z umowy.',doc_attachment:'Sprawdź załącznik. Wyślij oryginalny PDF jednej umowy z jej karty.',doc_ows:'Nie udało się pobrać pliku OWS. Sprawdź połączenie i spróbuj ponownie. Wiadomość nie została przekazana.',doc_account:'Brak aktywnej skrzynki. Sprawdź połączenie z pocztą CRM lub pobierz szkic .eml.',doc_editor:'Edytor poczty jest niedostępny. Odśwież CRM lub pobierz szkic .eml.',doc_mail:'Uzupełnij temat, wstęp i dalsze kroki w wiadomości.',doc_deposit:'Sprawdź kwotę zaliczki i wartość oferty.',doc_access:'Brak dostępu do tej karty lub dokumentu.',doc_archived:'Przywróć klienta przed zapisem.',doc_offer:'Oferta nie ma aktualnego zaakceptowanego wariantu. Odśwież kartę klienta.',doc_stale:'Dane karty lub inwestycji zmieniły się. Odśwież CRM i sprawdź dokument.',doc_locked:'Dokument ma potwierdzenie, kolejną wersję lub dokument zależny. Sprawdź rejestr.',doc_duplicate:'Dokument został już zapisany. Otwórz rejestr klienta, aby pobrać aktualną wersję.',doc_date:'Zmieniono dzień wystawienia. Otwórz dokument ponownie.',doc_parent:'Sprawdź numer i wersję umowy źródłowej.',doc_initials:'Uzupełnij imię i nazwisko doradcy w ustawieniach konta.',doc_proof:'Sprawdź daty, termin i rodzaj potwierdzenia umowy.',doc_template:'Nie można odczytać wzoru.',doc_invalid:'Brak danych lub zbyt obszerny dokument.',recipient:'Sprawdź adres e-mail na karcie klienta.'}
 const explain=e=>errors[e.message]||(e.message.startsWith('glyph:')?'Czcionka PDF nie obsługuje znaku „'+e.message.slice(6)+'”. Zmień ten znak.':'Nie udało się dokończyć operacji. Sprawdź połączenie i odśwież rejestr przed ponowieniem zapisu.')
 const date=s=>s?String(s).slice(0,10).split('-').reverse().join('.'):''
 const money=n=>(n/100).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')
 const check=x=>x?'[X]':'[  ]',dash='—',blank='………………………',mark='[numer po zapisie]'
 const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.subarray(i,i+16000));return btoa(s)}
 function download(byte,name,mime){
  const u=URL.createObjectURL(new Blob([byte],{type:mime})),a=document.createElement('a')
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),40000)
 }
 function fill(str,v,escape=String){
  return str.replace(/{{(\w+)}}/g,(_,k)=>{if(v[k]==null)throw Error('doc_invalid');return escape(v[k])})
 }
 function content(template,payload){
  return template.blocks.map(([kind,value])=>[kind,kind==='table'?payload.rows:fill(value,payload.v)]).filter(row=>row[1]!=='')
 }
 function escapeXML(v){if(v===undefined)throw Error('Brak wartości w szablonie');return String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">')}
const utf=new TextEncoder(),u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)];
const table=Uint32Array.from({length:256},(_,c)=>{for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function zip(files){
 let data=[],dir=[],offset=0,size=0;const keys=Object.keys(files);
 for(let k of keys){
  let name=utf.encode(k),bytes=typeof files[k]==='string'?utf.encode(files[k]):files[k],crc=-1;
  for(let b of bytes)crc=table[(crc^b)&255]^(crc>>>8);
  let head=[20,0,0,8,0,0,0,0,...u16(0x5c21),...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0];
  let h=[80,75,3,4,...head,...name],c=[80,75,1,2,20,0,...head,0,0,0,0,0,0,0,0,0,0,...u32(offset),...name];
  data.push(h,bytes);dir.push(c);size+=c.length;offset+=h.length+bytes.length;
 }
 let result=new Uint8Array(offset+size+22),j=0;
 for(let a of [...data,...dir,[80,75,5,6,0,0,0,0,...u16(keys.length),...u16(keys.length),...u32(size),...u32(offset),0,0]]){result.set(a,j);j+=a.length}
 return result;
}

 function brandWord(files,m){
  const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const drawing='http://schemas.openxmlformats.org/drawingml/2006/'
  const types='application/vnd.openxmlformats-officedocument.wordprocessingml.'
  const doc='word/document.xml',rels='word/_rels/document.xml.rels'
  const margins=files[doc].match(/<w:pgMar [^>]+>/)?.[0]
  if(!margins||!files[rels]||!files['word/footer1.xml']||!files[doc].includes('<w:sectPr>'))return
  const side=k=>Number(margins.match(new RegExp('w:'+k+'="(\\d+)"'))?.[1]||1130)
  const width=11906-side('left')-side('right')
  files[doc]=files[doc].replace('<w:sectPr>','<w:sectPr><w:headerReference w:type="default" r:id="rIdBrand"/>')
   .replace(margins,margins.replace(/w:top="\d+"/,'w:top="1470"').replace(/w:header="\d+"/,'w:header="175"'))
   .replace(/w:val="(?:116E70|0D6669)"/g,'w:val="007C78"').replace(/w:val="(?:182D43|1C2C41|152C42|193047)"/g,'w:val="12334A"')
  files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>','<Override PartName="/word/header1.xml" ContentType="'+types+'header+xml"/><Override PartName="/word/media/brand.jpg" ContentType="image/jpeg"/></Types>')
  files[rels]=files[rels].replace('</Relationships>','<Relationship Id="rIdBrand" Type="'+rel+'/header" Target="header1.xml"/></Relationships>')
  files['word/_rels/header1.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLogo" Type="'+rel+'/image" Target="media/brand.jpg"/></Relationships>'
  files['word/media/brand.jpg']=bin(quoteAssets['logo.jpg'].split(',')[1])
  const run=(s,size,color)=>'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+escapeXML(s)+'</w:t></w:r>'
  const p=(s,right=false)=>'<w:p><w:pPr><w:spacing w:before="0" w:after="0"/>'+(right?'<w:jc w:val="right"/>':'')+'</w:pPr>'+s+'</w:p>'
  const cell=(n,s)=>'<w:tc><w:tcPr><w:tcW w:w="'+n+'" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+s+'</w:tc>'
  const logo='<w:r><w:drawing><wp:inline><wp:extent cx="1104900" cy="618744"/><wp:docPr id="952" name="4Climat"/><a:graphic><a:graphicData uri="'+drawing+'picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="brand.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1104900" cy="618744"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
  const info=p(run(names[m.kind],25,'112E46'),true)+p(run((m.number||date(m.issued))+'   /   wersja '+m.revision,18,'007C78'),true)
  files['word/header1.xml']='<w:hdr xmlns:w="'+w+'" xmlns:r="'+rel+'" xmlns:wp="'+drawing+'wordprocessingDrawing" xmlns:a="'+drawing+'main" xmlns:pic="'+drawing+'picture">'+
   '<w:tbl><w:tblPr><w:tblW w:w="'+width+'" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="18" w:color="007C78"/><w:bottom w:val="single" w:sz="6" w:color="D4E1E9"/></w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>'+
   '<w:tblGrid><w:gridCol w:w="2200"/><w:gridCol w:w="'+(width-2200)+'"/></w:tblGrid><w:tr>'+cell(2200,p(logo))+cell(width-2200,info)+'</w:tr></w:tbl>'+
   '<w:p><w:pPr><w:spacing w:after="0" w:line="30" w:lineRule="exact"/></w:pPr></w:p></w:hdr>'
  const foot=s=>run(s,16,'496478')
  const field=s=>'<w:fldSimple w:instr="'+s+'">'+foot('1')+'</w:fldSimple>'
  files['word/footer1.xml']='<w:ftr xmlns:w="'+w+'"><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:space="6" w:color="D4E1E9"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="'+width+'"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>'+
   foot('4Climat    /    kontakt@4climat.pl    /    www.4climat.pl')+'<w:r><w:tab/></w:r>'+foot('Strona ')+field('PAGE')+foot(' z ')+field('NUMPAGES')+'</w:p></w:ftr>'
 }
 async function word(template,m){
  const data=new Blob([bin(template.word)]).stream().pipeThrough(new DecompressionStream('gzip'))
  const files=await new Response(data).json(),key='word/document.xml'
  const {v,rows}=m.payload
  files[key]=files[key].replace(/<!--BEGIN_ROWS-->([\s\S]*?)<!--END_ROWS-->|{{(\w+)}}/g,(_,row,k)=>row?rows.map(r=>fill(row,r,escapeXML)).join(''):escapeXML(v[k]))
  brandWord(files,m)
  return zip(files)
 }
 function makePdf(blocks,m,logo){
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
   box(0,0,W,3,accent)
   add('q 93 0 0 52.08 '+f(L)+' '+f(H-61)+' cm /Logo Do Q')
   text(names[m.kind],R,18,13,1,dark,'right')
   text(m.draft?'PODGLĄD   /   PRZED ZAPISEM':(m.number||date(m.issued))+'   /   wersja '+m.revision,R,37,9,1,accent,'right')
   box(L,61,A,.8,line);y=74
  }
  function need(n){if(y+n>B){page();return true}return false}
  function head(){
   box(L,y,A,20,dark)
   ;['Lp.','Zakres dostawy i prac','Ilość','J.m.'].forEach((a,i)=>text(a,[L+7,L+36,R-103,R-47][i],y+6,8.7,1,white))
   y+=20
  }
  page()
  for(let i=0;i<blocks.length;i++){
   const [kind,value]=blocks[i]
   if(kind==='table'){
    need(58);head()
    for(const r of value){
     const rows=[r.idx,r.name,r.qty,r.unit].map((s,j)=>wrap(s,[24,A-152,50,42][j],9.2))
     const h=Math.max(...rows.map(a=>a.length))
     if(need(Math.min(680,10+h*12)))head()
     for(let q=0;q<h;q++){
      if(need(20))head()
      rows.forEach((a,j)=>text(a[q]||'',[L+7,L+36,R-103,R-47][j],y+4,9.2))
      y+=12
     }
     y+=7;box(L,y-1,A,.6,line)
    }
    y+=9;continue
   }
   if(kind==='sign'){
    need(64);y+=43
    value.split('|').forEach((s,j)=>{const x=L+j*(A/2+15);box(x,y,A/2-15,.7,muted);text(s,x,y+8,8.5,1,muted)})
    y+=18;continue
   }
   const title=kind==='title',h=kind==='head',detail=kind==='detail',sub=kind==='sub'
   const b=title||h?1:0,sz=title?14:h?11.2:detail?10.3:m.kind===0?9.25:9.75,left=sub?17:0,step=sz+(m.kind===0?2.15:3.1)
   const label=detail&&value.match(/^([^:\n]{1,125}:)\s+/)
   const lines=wrap(label?value.slice(label[0].length):value,A-left,sz,b),height=step*lines.length+(label?15:0)
   if(label){
    const labels=wrap(label[1],A,10.3,1)
    need(labels.length*14+Math.min(height,94)+(blocks[i+1]?.[0]==='sign'&&height<105?72:0))
    for(const line of labels){text(line,L,y,10.3,1,accent);y+=14}
    y+=1
   }
   if(title||h){need(height+53);if(y>80)y+=5}
   if(height<105)need(height-(label?15:0)+(blocks[i+1]?.[0]==='sign'?72:0))
   else need(step*2)
   for(let j=0;j<lines.length;j++){
    need(step*(j===lines.length-2?2:1))
    text(lines[j],L+left,y,sz,b,h?accent:ink);y+=step
   }
   y+=detail?9:title?10:h?6:m.kind===0?2.6:3.8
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

 function selected(db,c,x){
  return db.actions.filter(a=>a.client_id===c.id&&a.investment_id===x.id&&Number.isInteger(a.accepted_variant)&&a.quote?.variants?.[a.accepted_variant]&&!a.quote.demo&&
   (typeof readableVariant!=='function'||readableVariant(a.quote.variants[a.accepted_variant])))
 }
 function lineDescription(base,code,location){
  const tidy=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ')
  const norm=s=>tidy(s).toLocaleLowerCase('pl-PL')
  const room=tidy(location),model=tidy(code)
  const parts=String(base||'').split(/[·•]/).map(tidy).filter(Boolean)
  const result=parts.filter(s=>!room||norm(s)!==norm(room))
  if(model&&!norm(result.join(' · ')).includes(norm(model))&&norm(model)!==norm(room))result.push(model)
  if(room)result.push(room)
  return result.join(' · ')
 }
 const decimal=n=>String(n/100).replace('.',',')
 function installments(gross,f){
  const amount=f.depositMode==='amount'
  const raw=String(f.depositValue??'50').trim()
  const pattern=/^(\d{1,12}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,3})(?:[,.](\d{1,2}))?$/
  const match=raw.match(pattern)
  if(!Number.isSafeInteger(gross)||gross<=0)return {error:'Wybierz zaakceptowaną ofertę.'}
  if(!match)return {error:'Podaj zaliczkę z dokładnością do dwóch miejsc po przecinku.'}
  const value=Number(match[1].replace(/\s/g,'')+(match[2]||'').padEnd(2,'0'))
  if(value>(amount?gross:10000))return {error:amount?'Zaliczka nie może przekraczać ceny brutto.':'Podaj procent od 0 do 100.'}
  const cents=amount?value:Number((BigInt(gross)*BigInt(value)+5000n)/10000n)
  if(!amount&&value>0&&value<10000&&(cents===0||cents===gross))return {error:'Podaj dokładną kwotę zaliczki w złotych.'}
  return {cents,balance:gross-cents,pct:amount?'':decimal(value),restPct:amount?'':decimal(10000-value),type:cents===0?'none':cents===gross?'full':amount?'amount':'percent'}
 }
 function editedRows(src,f){
  return src.rows.map((r,i)=>{
   const changes=f.rowEdits?.[i]
   return changes?{idx:r.idx,name:changes.name??r.name,qty:changes.qty??r.qty,unit:changes.unit??r.unit}:r
  })
 }
 function documentTerms(template,v,fields,pay){
  for(const [key,original] of Object.entries(template.editable))v[key]=fields.edits?.[key]??original
  if(!pay)return
  v.advance=pay.error?dash:money(pay.cents)
  v.balance=pay.error?dash:money(pay.balance)
  const [p3,p4]=template.payments[pay.type||'invalid']
  const values={...v,pct:pay.pct,restPct:pay.restPct}
  v.payment3=fill(p3,values)
  v.payment4=fill(p4,values)
 }
 function fromOffer(a){
  if(!a)return {rows:[],gross:0,types:[],variant:'',devices:'',service:''}
  const variant=a.quote.variants[a.accepted_variant],total=Quote.total(variant,a.quote.vat)
  const rows=[],devices=[],service=[],travel=[]
  for(const s of variant.systems){
   const multiService=s.multiService??s.items.find(t=>t.multi?.out)?.multi?.service
   if(multiService?.trim())service.push(multiService.trim())
   for(const r of Quote.rows(s)){
    const base=Quote.lineName(r),code=r.multi?.kod||r.pump?.kod||r.vent?.code||r.code||r.card?.specs?.kit_code||r.card?.kod
    const name=lineDescription(base,code,r.multi?.room||s.label)
    const qty=String(r.qty).replace('.',','),unit=r.unit||'szt.'
    if(!base||!Number.isFinite(r.amount)||!Number.isFinite(+r.qty))throw Error('doc_offer')
    rows.push({idx:String(rows.length+1),name,qty,unit})
    if(r.device||r.component)devices.push(name+' · '+qty+' '+unit)
    const term=r.card?.service||r.pump?.service
    if(term?.trim())service.push(term.trim())
    if(/(^|\s)(dojazd|przejazd)\w*/i.test(name)&&r.amount)travel.push(name+' — '+money(r.amount+Math.round(r.amount*a.quote.vat/100))+' zł brutto w cenie łącznej')
   }
  }
  return {rows,gross:total.gross,variant:variant.name||'Wariant '+(a.accepted_variant+1),types:variant.systems.map(s=>s.type),devices:devices.join('\n'),service:[...new Set(service)].join('\n'),travel:travel.join('\n')}
 }
 function paperLine(kind,html){
  if(kind==='detail')html=html.replace(/^([^:<\n]{1,125}:)(?=\s)/,'<strong>$1</strong>')
  return '<div class="ctdoc-'+kind+'">'+html+'</div>'
 }
 function renderPaper(blocks,esc){
  return blocks.map(([kind,s])=>{
   if(kind==='table')return '<table><thead><tr><th>Lp.</th><th>Zakres dostawy i prac</th><th>Ilość</th><th>J.m.</th></tr></thead><tbody>'+s.map(r=>'<tr>'+[r.idx,r.name,r.qty,r.unit].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
   if(kind==='sign')return '<div class="ctdoc-sign">'+s.split('|').map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>'
   return paperLine(kind,esc(s))
  }).join('')
 }
 // A document's editor edition does not identify the OWS file sent with it.
 // The edition identifies the private PDF layout. The issue date identifies the terms.
 const ows={kind:6,edition:2,issued:'2026-12-09',file:'4Climat-OWS-2026-12-09.pdf'}
 const terms={
  name:ows.file,stamp:date(ows.issued),
  matches:name=>/(?:^|[\s._(-])(?:ows|og[oó]lne[\s._-]+warunki[\s._-]+sprzeda[zż]y)(?=[\s._)-]|$).*\.pdf$/i.test(name),
  offer:name=>/^Oferta-4Climat-.+\.pdf$/i.test(name),
  bytes(data){
   const pdf=bin(data.pdf)
   if(pdf.length!==80360||String.fromCharCode(...pdf.slice(0,5))!=='%PDF-'||!String.fromCharCode(...pdf.slice(-20)).includes('%%EOF'))throw Error('doc_ows')
   return pdf
  },
  async load(id){
   if(!id)throw Error('doc_ows')
   const data=await request('/rest/v1/rpc/crm_client_documents','POST',{p_op:'template',p_client:id,p_input:{kind:ows.kind,edition:ows.edition}})
   return new File([terms.bytes(data)],ows.file,{type:'application/pdf'})
  },
  async duplicate(file,other){
   if(!file||!other||file.size!==other.size)return false
   const a=new Uint8Array(await file.arrayBuffer()),b=new Uint8Array(await other.arrayBuffer())
   return a.every((v,i)=>v===b[i])
  }
 }

 function letter(m,withOws){
  const {kind:k,payload:{v},number:n}=m
  const contract=k===3||k===4,stamp=date(m.issued)
  const title=k===0?'Informacja o przetwarzaniu danych osobowych':names[k]
  const number=n?'nr '+n:k===5?'nr '+v.anr+' do umowy '+v.nr:''
  const subject=('4Climat | '+names[k]+(number?' '+number:' • '+stamp)).replace(/[\r\n]/g,' ')
  const documents=[title+(number?' '+number:'')]
  if(contract&&withOws)documents.push('Ogólne Warunki Sprzedaży 4Climat z '+date(ows.issued)+' r.')
  let intro,next,example='',step='Co dalej?'
  if(contract){
   const paper=m.payload.channel==='paper',days=k===3?14:3
   intro='przesyłam '+(k===3?'umowę montażową':'umowę serwisową')+' do weryfikacji. Proszę o sprawdzenie danych, zakresu prac i warunków płatności.'
   if(paper){
    step='Jak podpisać umowę?'
    next='Proszę o podpisanie dwóch egzemplarzy umowy. Termin i miejsce przekazania dokumentów możemy ustalić telefonicznie lub w odpowiedzi na tę wiadomość.'
   }else{
    step='Jak potwierdzić umowę?'
    next='Jeżeli akceptują Państwo warunki umowy, proszę o odpowiedź w ciągu '+days+' dni od wysłania tej wiadomości. W odpowiedzi można potwierdzić zgodę lub załączyć skan podpisanej umowy.'
    example='„Akceptuję postanowienia umowy nr '+n+' z dnia '+stamp+' w załączonej wersji.”'
   }
  }else if(k===2){
   intro='przesyłam protokół zakończenia prac w obiekcie przy '+v.site+'.'
   next='W ciągu 7 dni od doręczenia protokołu mogą Państwo zgłosić e-mailem lub pisemnie uzasadnione zastrzeżenia co do stanu prac. Brak zastrzeżeń w tym terminie oznacza przyjęcie protokołu. Przyjęcie protokołu nie pozbawia Państwa uprawnień z tytułu rękojmi i gwarancji ani z tytułu wad ukrytych.'
  }else if(k===1){
   intro='przesyłam protokół zakończenia etapu „'+v.phase+'”.'
   next='Proszę o sprawdzenie wykonanego zakresu, wykazu pozostałych prac i przekazanie ewentualnych uwag w odpowiedzi.'
  }else if(k===5){
   intro='przesyłam aneks do umowy nr '+v.nr+'.'
   next='Proszę o sprawdzenie opisanych zmian oraz kontakt w celu uzgodnienia podpisania aneksu.'
  }else if(k===0){
   intro='przesyłam klauzulę informacyjną dotyczącą przetwarzania danych osobowych.'
   next='Proszę o zapoznanie się z dokumentem i zaznaczenie swojej decyzji w sprawie przekazania danych kontaktowych wskazanym podmiotom.'
  }else{
   intro='przesyłam Ogólne Warunki Sprzedaży 4Climat z dnia '+stamp+' r.'
   next='Proszę o zapoznanie się z dokumentem. W razie pytań pozostaję do dyspozycji.'
  }
  intro='Dzień dobry,\n\n'+intro
  return {subject,title,number,stamp,documents,intro,next,step,example,text:[intro,documents.join('\n'),next,example].filter(Boolean).join('\n\n')}
 }
 function documentMail(m,withOws,fields,db,esc,edit=false){
  const msg=letter(m,withOws)
  const {images,block,heading,bullets,table,masthead,frame,val}=crmMailLayout(esc,db.settings?.letters,db.settings?.company)
  const metadata=[msg.number&&(m.number?'Nr umowy <b>'+esc(m.number)+'</b>':'<b>'+esc(msg.number)+'</b>'),(m.kind===6?'Wersja z ':'Data dokumentu ')+esc(msg.stamp)].filter(Boolean).join('<br>')
  const part=(key,label)=>edit?'<div role="textbox" aria-multiline="true" aria-label="'+esc(label)+'" contenteditable="plaintext-only" data-part="'+key+'">'+esc(fields[key])+'</div>':val(fields[key].trim())
  const example=msg.example&&(edit||fields.example.trim())?block(table(
   block('<b>Przykładowa treść odpowiedzi</b>','padding:12px 14px 4px;color:#006e69;font-size:13px;border-left:3px solid #009b98;background-color:#eff8f7')+
   block(part('example','Treść odpowiedzi'),'padding:0 14px 13px;border-left:3px solid #009b98;background-color:#eff8f7')
  ),'padding:12px 12px 0'):''
  const html=frame(
   masthead(msg.title,metadata)+
   block(part('intro','Wstęp wiadomości'),'padding:15px 12px 0;font-size:15px;line-height:22px')+
   heading(msg.documents.length>1?'1. Załączone dokumenty':'1. Załączony dokument')+
   bullets(msg.documents.map(name=>esc(name).replace(/ r\.$/,'&nbsp;r.')+'&nbsp;<span style="font-size:12px;color:#586570">(PDF)</span>'))+
   heading('2. '+esc(msg.step))+
   block(part('next','Dalsze kroki'),'padding:10px 12px 0')+
   example+block(CrmMailbox.sign(db,esc),'padding:6px 12px 16px','data-section="signature"')
  )
  return {html,images,sender:db.advisor}
 }
 function model(c,x,a,src,k,fields,issued,parent,template){
  const now=date(issued),ref=parent?.number||fields.external||'',refDate=date(parent?.issued||fields.externalDate)
  const useOffer=fields.base==='offer',linked=k===4&&fields.serviceBase==='linked',once=fields.mode==='once'
  const fee=String(fields.fee||'').trim().replace(',','.')
  const party=c.contact_person?'Osoba kontaktowa: '+c.contact_person:''
  const v={client:c.name,address:c.address,site:x.address,contactLine:party,tel:c.phone||dash,mail:c.email||dash,
   post:fields.post||c.address,nip:c.nip||dash,regon:fields.regon||dash,tax:c.nip||blank,city:fields.city||blank,
   data:k===3?now:refDate,docDate:now,nr:k===3?mark:ref,serviceNr:mark,serviceDate:now,
   building:fields.building||blank,offer:a?.title||'',offerDate:date(a?.quote.date),variant:src.variant,
   gross:money(src.gross),special:[src.travel,fields.special].filter(Boolean).join('\n')||blank,
   pc:check(src.types.includes('Pompa ciepła')),ac:check(src.types.some(t=>/Split|Multisplit|Klimatyzacja/i.test(t))),
   vent:check(src.types.includes('Rekuperacja')),other:check(src.types.includes('Inne')),
   basis:useOffer?'Oferta nr '+(a?.title||'')+' z dnia '+date(a?.quote.date):'Umowa nr '+ref+' z dnia '+refDate,
   end:date(fields.end),phase:fields.phase||'',done:fields.done||'',room:fields.room||'',next:fields.next||'',devices:fields.devices||'',
   receipt:fields.receipt||blank,remarks:fields.remarks||blank,startup:fields.startup||blank,scope:fields.scope||'',maintenance:fields.maintenance||blank,
   representative:fields.representative||'',linked:check(linked),custom:check(!linked),refNr:linked?ref:dash,refDate:linked?refDate:dash,
   serviceSite:linked?dash:fields.serviceSite||'',regular:check(!once),once:check(once),feeOne:once&&+fee?money(Math.round(+fee*100)):dash,
   feeMany:!once&&+fee?money(Math.round(+fee*100)):dash,months:once?dash:fields.months||'',anr:fields.anr||'',change:fields.change||'',
   yes:check(false),no:check(false)}
  for(let i=0;i<5;i++)v['partner'+i]=fields['partner'+i]||blank
  const label=k===3?[v.offer,v.variant,v.gross+' zł brutto'].join(' • '):k===5?'Aneks '+v.anr+' • '+ref:k===1?v.phase:k===2?v.basis:k===4?(once?'Jednorazowa':'Okresowa')+' • '+fee+' zł netto':date(issued)
  const pay=k===3?installments(src.gross,fields):null
  documentTerms(template,v,fields,pay)
  return {v,rows:k===3?editedRows(src,fields):[],gross:k===3?src.gross:0,depositCents:pay?.cents,label,fields,channel:fields.channel||'email'}
 }
 function validate(c,x,a,src,k,f,issued,parent){
  const errors=[],has=(...keys)=>keys.every(k=>String(f[k]||'').trim())
  if(!c.name?.trim()||k!==0&&!c.address?.trim())errors.push('Uzupełnij dane i adres zamawiającego na karcie klienta.')
  if(k!==0&&!x.address?.trim())errors.push('Uzupełnij adres inwestycji.')
  if(Object.values(f.edits||{}).some(s=>!s.trim()||s.length>8000))errors.push('Uzupełnij pusty akapit lub skróć go do 8000 znaków.')
  if(!issued)errors.push('Wpisz datę dokumentu.')
  if([1,2,4,5].includes(k)&&!has('city'))errors.push('Wpisz miejscowość.')
  if(k===3){
   if(!a||!src.rows.length||!Number.isSafeInteger(src.gross)||src.gross<=0)errors.push('Potrzebna jest zaakceptowana oferta z wyceną.')
   const pay=installments(src.gross,f)
   if(a&&pay.error)errors.push(pay.error)
   if(editedRows(src,f).some(r=>!r.name.trim()||r.name.length>600||!r.unit.trim()||r.unit.length>30||!/^\d{1,8}([.,]\d{1,6})?$/.test(r.qty)||!(Number(r.qty.replace(',','.'))>0)))errors.push('Sprawdź nazwę, dodatnią ilość i jednostkę w tabeli zakresu prac.')
   if(!has('building'))errors.push('Uzupełnij opis budynku.')
   if(!c.email?.trim()&&f.channel==='email')errors.push('Uzupełnij e-mail klienta lub wybierz papier.')
  }
  if(k===4){
   if(!has('representative')||!/^(\d{1,8})([.,]\d{1,2})?$/.test(f.fee)||!(+f.fee.replace(',','.')>0)||f.mode!=='once'&&!/^[1-9]\d{0,2}$/.test(f.months))errors.push('Sprawdź przedstawiciela, cenę i okres serwisu.')
   if(f.serviceBase==='custom'&&!has('serviceSite'))errors.push('Opisz instalację i jej lokalizację.')
   if(!c.email?.trim()&&f.channel==='email')errors.push('Uzupełnij e-mail klienta lub wybierz papier.')
  }
  if(k===5&&!has('anr','change'))errors.push('Uzupełnij numer aneksu i treść zmiany.')
  if([1,2].includes(k)){
   if(f.base==='offer'&&!a)errors.push('Brakuje zaakceptowanego wariantu. Wskaż umowę lub zaakceptuj ofertę.')
   if(!f.end||f.end>issued)errors.push('Sprawdź datę zakończenia i datę sporządzenia.')
   if(k===1&&!has('phase','done','room','next'))errors.push('Opisz etap, wykonane i pozostałe prace oraz stan pomieszczeń.')
   if(k===2&&!has('devices','scope','startup','receipt'))errors.push('Uzupełnij urządzenia, zakres, uruchomienie i przebieg odbioru.')
  }
  if(k===5||k===4&&f.serviceBase==='linked'||[1,2].includes(k)&&f.base!=='offer'){
   if(!parent&&!has('external','externalDate'))errors.push('Wybierz umowę lub wpisz numer i datę wcześniejszej umowy.')
   if((parent?.issued||f.externalDate)>(f.end||issued))errors.push('Data umowy jest późniejsza niż data prac lub dokumentu.')
  }
  if([1,2].includes(k)&&a&&f.base==='offer'&&f.end&&f.end<a.quote.date)errors.push('Data prac poprzedza ofertę.')
  return errors
 }
 const dayInPoland=stamp=>stamp?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(stamp)):''
 const when=stamp=>stamp?new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(stamp)):''
 const agreementFile=name=>/^4Climat-(Umowa|Serwis)-\d{2,}-\d{2}-\d{4}-[a-z-]+-.{6}-v\d+\.pdf$/i.test(name)
 function fileName(r){
  return '4Climat-'+slugs[r.kind]+'-'+String(r.number||r.issued).replace(/[^a-z0-9._-]/gi,'-')+(r.id?'-'+r.id.slice(0,6)+'-v'+r.revision:'')
 }
 // Link only the exact registered document. A saved mailbox draft no longer has the original packet.
 async function prepareDelivery(db,packet,files,targets,to,box,delivery){
  const tracked=packet?.contract
  const attached=files.filter(f=>agreementFile(f.name)||tracked&&f.name===tracked.name)
  if(!attached.length&&!tracked)return null
  const norm=s=>String(s||'').trim().toLowerCase()
  const t=targets[0],client=t&&db.clients.find(c=>c.id===t.id)
  if(!client||targets.length!==1||!norm(client.email)||norm(t.recipient)!==norm(client.email)||!to.some(a=>norm(a)===norm(client.email))||
    (tracked&&packet.clientId!==client.id))throw Error('doc_recipient')
  const call=(op,input={})=>request('/rest/v1/rpc/crm_client_documents','POST',{p_op:op,p_client:t.id,p_input:input})
  if(attached.length!==1)throw Error('doc_attachment')
  const file=attached[0]
  let ref=tracked
  if(!ref){
   const list=await call('list')
   ref=list.records.find(r=>[3,4].includes(r.kind)&&!r.superseded&&fileName(r)+'.pdf'===file.name)
   if(!ref)throw Error('doc_attachment')
  }
  const doc=await call('get',{id:ref.id})
  if(![3,4].includes(doc.kind)||doc.superseded||doc.revision!==ref.revision||fileName(doc)+'.pdf'!==file.name||
    (tracked&&packet.investment!==doc.job))throw Error('doc_locked')
  if(!tracked||!packet.files.some(f=>f.file===file.blob&&f.name===file.name)){
   const [template]=await Promise.all([call('template',{kind:doc.kind,edition:doc.edition}),crmScript(crmFiles.extra.fonts)])
   const bytes=makePdf(content(template,doc.payload),doc,quoteAssets['logo.jpg'])
   if(b64(bytes)!==file.data)throw Error('doc_attachment')
  }
  t.investment=doc.job
  const info={id:doc.id,revision:doc.revision,job:doc.job,box,delivery,recipient:t.recipient}
  const out=await call('prepare_mail',info)
  if(!out?.ok)throw Error('doc_locked')
  return {number:doc.number,recipient:norm(t.recipient),existing:out.existing,check:async()=>(await call('check_mail',info)).sent}
 }
 function mount(slot,ctx,job){
  const {db,client:c,esc,root}=ctx,archived=!!c.archived_at
  const jobs=db.investments.filter(x=>x.client_id===c.id&&(!job||x.id===job.id))
  const live=()=>slot.isConnected&&ctx.alive()
  const call=async(op,input={})=>{
   if(!live())throw Error('doc_access')
   const res=await ctx.request('/rest/v1/rpc/crm_client_documents','POST',{p_op:op,p_client:c.id,p_input:input})
   if(!live())throw Error('doc_access')
   return res
  }
  let all=[],today='',loading,epoch=0
  const cache=new Map()
  function tpl(kind,edition=1){
   const key=kind+'-'+edition
   if(!cache.has(key))cache.set(key,call('template',{kind,edition}).catch(e=>{cache.delete(key);throw e}))
   return cache.get(key)
  }
  const action=(act,label,value='',primary=false)=>'<button type="button" class="ctdoc-btn'+(primary?' ctdoc-main':'')+'" data-doc="'+act+'" data-value="'+esc(value)+'">'+esc(label)+'</button>'
  const opt=(items,value)=>items.map(([v,label])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(label)+'</option>').join('')
  const status=r=>r.superseded?'Poprzednia wersja':r.method?'Zawarta • '+methods[r.method]+' • '+date(r.received):[3,4].includes(r.kind)?(r.sent?'Wysłana • '+when(r.sent):'Przygotowana'):'Zapisano'
  function render(){
   const list=all.filter(r=>jobs.some(x=>x.id===r.job))
   slot.innerHTML='<div class="ctdoc-top"><div><h2>Umowy i dokumenty</h2><p>'+esc(c.name)+' • '+(job?esc(job.title):'Wszystkie inwestycje')+'</p></div><div class="ctdoc-buttons">'+action('reload','Odśwież')+(archived?'':action('add','+ Nowy dokument','',true))+'</div></div>'+
    (list.length?list.map(r=>'<div class="ctdoc-record"><div><b>'+esc(names[r.kind]+' '+(r.number||''))+'</b><small>'+esc([date(r.issued),'Wersja '+r.revision,!job&&jobs.find(x=>x.id===r.job)?.title,r.label].filter(Boolean).join(' • '))+'</small><small class="'+(r.method?'ctdoc-good':r.sent?'ctdoc-sent':'')+'">'+esc(status(r))+'</small></div>'+action('read','Podgląd',r.id)+'</div>').join(''):'<p class="ctdoc-empty">Tu znajdziesz umowy, aneksy, protokoły i oświadczenia powiązane z tą kartą.</p>')+
    '<div class="ctdoc-buttons">'+action('ows','OWS • '+date(ows.issued))+'</div>'
  }
  async function load(){
   const token=++epoch
   slot.innerHTML='<p>Wczytuję dokumenty klienta…</p>'
   try{const data=await call('list');if(token!==epoch)return
    all=data.records;today=data.today;render()
   }catch(e){if(live())slot.innerHTML='<p role="alert">'+esc(explain(e))+'</p>'+action('reload','Ponów');throw e}
  }
  function reload(){loading=load();loading.catch(()=>{})}
  async function open(id,kind,jobId,offerId,incoming){
   try{
    await loading
    if(!live()||root.querySelector('dialog[open]'))return
    const saved=id?await call('get',{id}):null
    if(!live()||root.querySelector('dialog[open]'))return
    const dlg=document.createElement('dialog')
    dlg.className='ctdoc-dialog';dlg.setAttribute('aria-label','Dokumenty klienta')
    root.querySelector('.cx').append(dlg)
    const valid=()=>live()&&dlg.isConnected&&dlg.open
    const q=s=>dlg.querySelector(s)
    let k=saved?.kind??kind,jobKey=saved?.job||jobId||job?.id||(jobs.length===1?jobs[0].id:''),offerKey=offerId||'',x,a,src,f,template,record=saved,prior=null,parent=null,preview=null,blocks=[],pdfUrl='',pdfData,token=0,dirty=false,locked=false,mode='form',intent=crypto.randomUUID()
    const cleanPdf=()=>{if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl='';pdfData=null}
    function close(){cleanPdf();dlg.close();dlg.remove()}
    function flag(){dirty=true;dlg.dataset.trDirty='1'}
    function reset(){dirty=false;delete dlg.dataset.trDirty}
    const exit=async()=>{if(!locked&&(!dirty||await CrmDialog.ask('Zamknąć formularz i pominąć niezapisane zmiany?')))close()}
    dlg.addEventListener('cancel',e=>{e.preventDefault();exit()})
    dlg.addEventListener('close',()=>{cleanPdf();dlg.remove()},{once:true})
    dlg.innerHTML='<div class="ctdoc-shell"><header><div><small></small><h2></h2></div>'+action('close','Zamknij')+'</header><div class="ctdoc-body"><div class="ctdoc-form"></div><div class="ctdoc-view"></div></div><footer><div role="status" class="ctdoc-alert"></div><div class="ctdoc-buttons"></div></footer></div>'
    dlg.showModal()
    const panel=q('.ctdoc-form'),view=q('.ctdoc-view'),actions=q('footer .ctdoc-buttons'),warn=q('.ctdoc-alert')
    const field=(key,label,type='text',ph='')=>'<label>'+esc(label)+(type==='area'?'<textarea rows="3" maxlength="4000" data-f="'+key+'" placeholder="'+esc(ph)+'">'+esc(f[key]||'')+'</textarea>':'<input type="'+type+'" maxlength="250" data-f="'+key+'" placeholder="'+esc(ph)+'" value="'+esc(f[key]||'')+'">')+'</label>'
    const select=(key,label,items,val=f?.[key])=>'<label>'+esc(label)+'<select data-f="'+key+'">'+opt(items,val)+'</select></label>'
    const hint=s=>'<p class="ctdoc-hint">'+esc(s)+'</p>'
    const area=(key,label,ph='')=>field(key,label,'area',ph)
    const chooseJob=()=>select('_job','Inwestycja',jobs.length>1?[['','Wybierz inwestycję'],...jobs.map(x=>[x.id,[x.title,x.address].filter(Boolean).join(' • ')])]:jobs.map(x=>[x.id,x.title]),jobKey)
    const parents=()=>all.filter(r=>r.job===jobKey&&r.kind===3&&!r.superseded)
    const getParent=()=>[5].includes(k)||k===4&&f.serviceBase==='linked'||[1,2].includes(k)&&f.base==='contract'?parents().find(p=>p.id===f.parent)||null:null
    const useQuote=()=>k===3||[1,2].includes(k)&&f.base==='offer'
    function defaults(){
     const accepted=selected(db,c,x),match=accepted.find(i=>i.id===offerKey)
     a=match||(accepted.length===1?accepted[0]:null)
     offerKey=a?.id||''
     src=fromOffer(a)
     const systems=(db.svcSystems||[]).filter(s=>!s.archived&&s.investment_id===x.id)
     const devices=systems.flatMap(s=>(s.units||[]).map(u=>[u.role,u.model,u.serial&&'SN '+u.serial,u.room].filter(Boolean).join(' · '))).join('\n')
     const contracts=parents(),p=contracts.find(p=>p.offer===a?.id)||(contracts.length===1?contracts[0]:null)
     const plan=db.plans?.find(z=>z.id===x.id&&z.basis==='Umowa')
     const contract=!!(p||plan?.document_ref)
     const installed=[...new Set(systems.map(s=>s.installed_on).filter(Boolean))]
     const count=all.filter(r=>r.job===x.id&&r.kind===5&&!r.superseded&&r.parent===(p?.id||null)).length
     return {issued:today,depositMode:'percent',depositValue:'50',edits:{},rowEdits:{},city:'Wrocław',base:contract||!a?'contract':'offer',external:plan?.document_ref||'',externalDate:'',parent:p?.id||'',
       channel:'email',serviceBase:contract?'linked':'custom',serviceSite:[x.address,devices||src.devices].filter(Boolean).join('\n'),
       representative:db.advisor,mode:'regular',fee:'',months:'',anr:String(count+1),devices:devices||src.devices,
       end:k===2&&installed.length===1?installed[0]:'',scope:src.rows.map(r=>r.name+' • '+r.qty+' '+r.unit).join('\n'),maintenance:src.service||''}
    }
    function scopeNotice(){
     if(k!==3||!a)return ''
     const systems=a.quote.variants[a.accepted_variant].systems
     if(!systems.some(s=>s.rate===7))return ''
     return systems.every(s=>s.rate===7)?
      'Oferta obejmuje wyłącznie dostawę bez montażu. Przed zapisem sprawdź, czy umowa montażowa jest właściwa.':
      'Część systemów wyceniono bez montażu. Sprawdź, czy treść umowy określa zakres prac dla każdego systemu.'
    }
    function sourceFields(){
     const available=selected(db,c,x)
     let html=''
     if(available.length>1&&[1,2,3].includes(k))html+=select('_offer','Zaakceptowana oferta',[['','Wybierz ofertę'],...available.map(a=>[a.id,a.title])],offerKey)
     if(a&&[1,2,3].includes(k)){
      html+=hint(a.title+' • '+src.variant+' • '+money(src.gross)+' zł brutto')
      if(scopeNotice())html+='<div class="ctdoc-warn">'+esc(scopeNotice())+'</div>'
      const diff=offerDifferences(a.quote,c,x)
      if(diff.length)html+='<div class="ctdoc-warn">Od wystawienia oferty zmieniły się dane. Sprawdź pola przed zapisem. '+esc(diff.map(d=>d.label).join(', '))+'</div>'
     }
     if(!c.address?.trim()&&k!==0)html+='<div class="ctdoc-warn">Uzupełnij adres zamawiającego w danych klienta na karcie.</div>'
     if(k===3&&!a)html+='<div class="ctdoc-warn">Najpierw wybierz zaakceptowany wariant w zakładce Oferty.</div>'
     html+='<div class="ctdoc-info"><b>'+esc(c.name)+'</b>'+esc([c.address,c.nip&&'NIP '+c.nip,c.phone,c.email].filter(Boolean).join(' • '))+'<br>Montaż • '+esc(x.address)+'</div>'
     return html
    }
    function refFields(){
     return select('parent','Umowa montażowa',[...parents().map(p=>[p.id,p.number+' • '+date(p.issued)]),['','Wcześniejsza umowa spoza rejestru']])+
       (!parent?field('external','Numer wcześniejszej umowy')+field('externalDate','Data umowy','date'):'')
    }
    function inputs(){
     parent=getParent()
     let h=prior?hint('Korekta • wersja '+(prior.revision+1)):select('_type','Rodzaj dokumentu',order.map(i=>[i,names[i]]),k)+chooseJob()
     if(k===6)return h+hint('OWS z '+terms.stamp+' r. Ten PDF jest automatycznie dołączany do każdej oferty.')
     if(!x)return h+hint('Wybierz inwestycję przypisaną do tej karty.')
     h+=sourceFields()
     if(k===3||k===4)h+=hint('Data umowy • '+date(f.issued)+'  /  '+(prior?'Numer zostaje bez zmian.':'Numer z inicjałami doradcy zostanie nadany przy zapisie.'))+select('channel','Potwierdzenie',[['email','E-mail ze zgodą lub skanem'],['paper','Podpis na papierze']])
     else h+=field('issued','Data dokumentu','date')
     if([1,2,4,5].includes(k))h+=field('city','Miejscowość sporządzenia')
     if([4,5].includes(k))h+=field('post','Adres do korespondencji','text',c.address||'')
     if(k===3){
      if(c.client_type==='company')h+=field('regon','REGON')
      if(a)h+=depositControl(false)
      h+=area('building','Opis budynku','Rodzaj obiektu, metraż, liczba kondygnacji')+area('special','Postanowienia szczegółowe','Opcjonalnie')
      if(a?.quote.date<ows.issued)h+='<div class="ctdoc-warn">Oferta jest wcześniejsza od OWS. Sprawdź wersję przed wysyłką.</div>'
     }
     if(k===1||k===2){
      h+=select('base','Dokument odniesienia',[['contract','Umowa'],['offer','Zaakceptowana oferta']])+(f.base==='contract'?refFields():'')+field('end',k===1?'Zakończenie etapu':'Zakończenie prac','date')
      if(k===1)h+=field('phase','Etap')+area('done','Wykonane prace')+area('room','Stan pomieszczeń')+area('next','Pozostałe prace')
      else h+=area('devices','Urządzenia i numery seryjne')+area('scope','Zakres wykonanych prac')+area('startup','Uruchomienie i instruktaż')+area('receipt','Przebieg odbioru')+area('maintenance','Zalecane przeglądy')
      h+=area('remarks','Zastrzeżenia i uzgodniony termin usunięcia usterek')
     }
     if(k===5)h+=refFields()+field('anr','Numer aneksu')+area('change','Treść zmiany w § 1')
     if(k===4)h+=field('representative','Przedstawiciel 4Climat')+select('serviceBase','Instalacja',[['linked','Wg umowy montażowej'],['custom','Opis instalacji']])+(f.serviceBase==='linked'?refFields():area('serviceSite','Opis i adres instalacji'))+select('mode','Usługa',[['regular','Okresowa'],['once','Jednorazowa']])+field('fee','Cena netto za usługę (zł)')+(f.mode==='regular'?field('months','Liczba miesięcy'):'')
     if(k===0)h+=hint('Oba pola decyzji pozostają do zaznaczenia przez klienta.')+[0,1,2,3,4].map(i=>field('partner'+i,'Podmiot '+(i+1))).join('')
     return h
    }
    function heading(){
     q('header h2').textContent=names[k]+(record?.number?' '+record.number:'')
     q('header small').textContent=c.name+'   /   '+(x?.title||'Dokumenty')
    }
    function previewDoc(){
     cleanPdf();warn.textContent=''
     if((k!==6&&!x)||!template){preview=null;view.innerHTML=hint('Wybierz inwestycję, aby zobaczyć dokument.');actions.innerHTML='';return}
     if(k===6){
      preview={kind:ows.kind,issued:ows.issued,edition:ows.edition,revision:1,payload:{v:{}}}
      pdfData=terms.bytes(template);buttons();showPdf();return
     }
     refreshData()
     buttons();showPaper()
    }
    function refreshData(){
     cleanPdf();warn.textContent=''
     if(record)preview=record
     else{
      const payload=model(c,x,a,src,k,f,f.issued,parent,template)
      if(prior?.number)payload.v[k===3?'nr':'serviceNr']=prior.number
      preview={kind:k,revision:(prior?.revision||0)+1,issued:f.issued,payload,draft:true,number:prior?.number}
     }
     blocks=content(template,preview.payload)
    }
    function depositControl(inline){
     const amount=f.depositMode==='amount'
     return '<div class="ctdoc-payment'+(inline?' ctdoc-inpage':'')+'"><div class="ctdoc-payline"><label>Zaliczka<input type="text" inputmode="decimal" data-advance maxlength="19" autocomplete="off" aria-label="Zaliczka '+(amount?'w złotych':'w procentach')+'" value="'+esc(f.depositValue)+'"></label><div role="group" aria-label="Sposób ustalenia zaliczki">'+
      ['percent','amount'].map((m,i)=>'<button type="button" aria-label="'+(i?'Kwota w złotych':'Procent ceny brutto')+'" data-unit="'+m+'" aria-pressed="'+(f.depositMode===m)+'">'+(i?'zł':'%')+'</button>').join('')+'</div></div><div data-payment-summary aria-live="'+(inline?'off':'polite')+'"></div></div>'
    }
    function syncDeposit(){
     if(record||k!==3||!a)return
     const pay=installments(src.gross,f),amount=f.depositMode==='amount'
     for(const el of dlg.querySelectorAll('[data-advance]')){
      if(el!==document.activeElement&&el.value!==f.depositValue)el.value=f.depositValue
      el.setAttribute('aria-label','Zaliczka '+(amount?'w złotych':'w procentach'))
      el.setAttribute('aria-invalid',String(!!pay.error))
     }
     for(const b of dlg.querySelectorAll('[data-unit]'))b.setAttribute('aria-pressed',String(b.dataset.unit===f.depositMode))
     for(const box of dlg.querySelectorAll('[data-payment-summary]')){
      box.classList.toggle('ctdoc-bad',!!pay.error)
      box.innerHTML=pay.error?esc(pay.error):'<span>Zaliczka <b>'+money(pay.cents)+' zł</b></span><span>Po montażu <b>'+money(pay.balance)+' zł</b></span>'
      if(!pay.error&&pay.cents!==Math.round(src.gross/2)&&panel.contains(box))box.innerHTML+='<small>Sprawdź, czy klient uzgodnił zmianę standardowej zaliczki 50% z oferty.</small>'
     }
     for(const b of view.querySelectorAll('[data-payment]'))b.textContent=preview.payload.v[b.dataset.payment]
     for(const b of actions.querySelectorAll('[data-doc="save"],[data-doc="pdf"]'))b.disabled=!!pay.error
    }
    function changeDeposit(el){
     if(!a||record||k!==3||locked)return
     let exact=true
     if(el.dataset.unit){
      if(el.dataset.unit===f.depositMode)return
      const old=installments(src.gross,f)
      f.depositMode=el.dataset.unit
      f.depositValue=old.error?'':f.depositMode==='amount'?decimal(old.cents):decimal(Math.round(old.cents*10000/src.gross))
      if(f.depositMode==='percent'&&!old.error&&installments(src.gross,f).cents!==old.cents){
       exact=false;f.depositValue=''
      }
      const input=el.closest('.ctdoc-payment').querySelector('[data-advance]')
      input.value=f.depositValue;input.focus();input.select()
     }else f.depositValue=el.value
     flag()
     const pdf=!!view.querySelector('iframe')
     refreshData()
     if(pdf)showPaper()
     syncDeposit()
     if(!exact)warn.textContent='Kwoty nie da się dokładnie przeliczyć na procent z dwoma miejscami po przecinku. Wpisz nowy procent.'
    }
    function inlineText(key,text,label,limit=4000,extra=''){
     return '<span role="textbox" aria-label="'+esc(label)+'" contenteditable="plaintext-only" data-inline="'+esc(key)+'" data-limit="'+limit+'" data-empty="'+esc(label)+'" '+extra+'>'+esc(text)+'</span>'
    }
    function tableEditor(rows){
     return '<table class="ctdoc-live-table"><thead><tr><th>Lp.</th><th>Zakres dostawy i prac</th><th>Ilość</th><th>J.m.</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+esc(r.idx)+'</td>'+['name','qty','unit'].map((key,j)=>'<td>'+inlineText(key,r[key],['Opis','Ilość','J.m.'][j]+' • '+r.idx,[600,16,30][j],'data-row="'+i+'"'+(j===1?' inputmode="decimal"':''))+'</td>').join('')+'</tr>').join('')+'</tbody></table><aside class="ctdoc-note">Zmiany w tabeli dotyczą tylko dokumentu. Cena brutto pozostaje zgodna z ofertą.</aside>'
    }
    function editablePaper(){
     const {v,rows}=preview.payload
     const fragment=key=>{
      const s=v[key]
      if(key==='payment3'||key==='payment4')return '<span data-payment="'+key+'">'+esc(s)+'</span>'
      if(Object.hasOwn(template.editable,key))return inlineText(key,s,'Treść akapitu',8000,'data-clause')
      const input=panel.querySelector('[data-f="'+key+'"]')
      if(!input||!input.matches('textarea,input[type=text]'))return esc(s)
      const label=input.parentElement.firstChild.textContent
      const before=key==='special'&&src.travel?esc(src.travel)+'<br>':''
      const value=key==='post'?v.post:f[key]||''
      return before+inlineText(key,value,label,input.maxLength)
     }
     return template.blocks.map(([kind,str])=>{
      if(kind==='table')return tableEditor(rows)
      if(kind==='sign')return renderPaper([[kind,str]],esc)
      const html=str.split(/{{(\w+)}}/g).map((part,i)=>i%2?fragment(part):esc(part)).join('')
      if(!html)return ''
      const payment=a&&k===3&&str.includes('{{payment3}}')?depositControl(true):''
      return payment+paperLine(kind,html)
     }).join('')
    }
    function showPaper(){
     const top=record?'WERSJA '+record.revision:'EDYCJA NA ŻYWO'
     const note=record?'':'<div class="ctdoc-tools"><span>'+(k===3?'Kliknij pole, pozycję w tabeli lub akapit, żeby zmienić treść.':'Kliknij wyróżnione pole lub akapit, żeby zmienić treść.')+'</span>'+(k===3||Object.keys(template.editable).length?action('resetText','Przywróć treść'):'')+'</div>'
     const meta=[preview.number||date(preview.issued),top].filter(Boolean).join('   /   ')
     const brand='<div class="ctdoc-cap"><img alt="4Climat" src="'+quoteAssets['logo.jpg']+'"><div><strong>'+esc(names[k])+'</strong><span>'+esc(meta)+'</span></div></div>'
     view.innerHTML='<div class="ctdoc-sheet">'+brand+note+(record?renderPaper(blocks,esc):editablePaper())+
      '<div class="ctdoc-sheet-foot">4Climat &nbsp; / &nbsp; kontakt@4climat.pl &nbsp; / &nbsp; www.4climat.pl</div></div>'
     syncDeposit()
    }
    function editText(el){
     if(record||!view.contains(el))return
     const key=el.dataset.inline,i=el.dataset.row
     let value=el.innerText.replace(/\r/g,'').replace(/\u00a0/g,' ')
     const left=panel.querySelector('[data-f="'+key+'"]')
     if(i!==undefined||left?.tagName==='INPUT')value=value.replace(/\n+/g,' ')
     const limit=Number(el.dataset.limit)
     if(value.length>limit){value=value.slice(0,limit);el.textContent=value}
     value=value.trim()
     if(i!==undefined){
      if(!['name','qty','unit'].includes(key)||!src.rows[i])return
      f.rowEdits[i]={...f.rowEdits[i],[key]:value}
     }else if(el.hasAttribute('data-clause'))f.edits[key]=value
     else if(left){
      left.value=value;f[key]=value
      for(const field of view.querySelectorAll('[data-inline="'+key+'"]'))if(field!==el)field.textContent=value
     }else return
     flag();refreshData()
     if(!value&&(i!==undefined||el.hasAttribute('data-clause')))warn.textContent='Wpisz treść lub przywróć pierwotny zapis.'
     if(value.length>=limit)warn.textContent='Limit tego pola wynosi '+limit+' znaków.'
    }
    function bytes(){return pdfData||(pdfData=makePdf(blocks,preview,quoteAssets['logo.jpg']))}
    function showPdf(){
     if(!record&&k===3&&installments(src.gross,f).error){warn.textContent=installments(src.gross,f).error;return}
     if(!pdfUrl)pdfUrl=URL.createObjectURL(new Blob([bytes()],{type:'application/pdf'}))
     view.innerHTML='<iframe title="Podgląd PDF" src="'+esc(pdfUrl)+'"></iframe>'
    }
    function buttons(){
     const ok=!!record||k===6,enabled=!archived&&!record?.superseded,contract=[3,4].includes(k)
     const lockedVersion=record&&(record.proof||all.some(r=>r.parent===record.id))
     actions.innerHTML=(k===6?'':action('text',record?'Treść':'Edytuj treść')+action('pdf','Podgląd PDF'))+
      (ok?action('get','Pobierz PDF')+(k!==6&&typeof DecompressionStream!=='undefined'?action('word','Word'):'')+
       (enabled&&record&&!lockedVersion?action('edit','Edytuj jako nową wersję'):'')+(enabled&&record&&contract&&!record.proof?action('proof','Potwierdzenie'):'')+
       (enabled?action('mail','Przygotuj e-mail','',true):'')
      :action('save',prior?'Zapisz wersję':contract?'Zapisz i nadaj numer':'Zapisz dokument','',true))
    }
    function savedPanel(){
     mode='saved';reset();heading()
     panel.innerHTML='<h3>'+esc(names[k])+'</h3>'+hint(x.title)+hint([date(record.issued),'Wersja '+record.revision,record.payload.label].join(' • '))+
      '<div class="ctdoc-info"><b>'+esc(status({...record,...record.proof}))+'</b>'+esc(record.proof?.reference||'')+'</div>'+
      (k===3&&Number.isSafeInteger(record.payload.depositCents)?hint('Zaliczka '+record.payload.v.advance+' zł • po montażu '+record.payload.v.balance+' zł'):'')+
      (record.sent?hint('Ostatnia wysyłka • '+when(record.sent)):'')+
      (db.mailActivity&&record.deliveries?.[0]?.activity?action('viewReply','Otwórz wysłaną umowę',record.deliveries[0].activity):'')+
      (db.mailActivity&&record.proof?.activity?action('viewReply','Otwórz potwierdzenie',record.proof.activity,true):'')+
      (record.superseded?hint('To poprzednia wersja. Otwórz aktualny dokument w rejestrze.'):'')+
      (record.proof?hint('Potwierdzenie dotyczy tej treści. Zmiany umowy montażowej udokumentuj aneksem.'):'')+
      (record.payload.v.client!==c.name||record.payload.v.site!==x.address||record.payload.v.mail!==(c.email||dash)?'<div class="ctdoc-warn">Dane na karcie różnią się od zapisanego dokumentu. Przed przekazaniem sprawdź odbiorcę, adres i treść.</div>':'')+
      hint('PDF i wiadomość korzystają z zapisanej wersji. Zmiany w wyeksportowanym pliku Word pozostaną poza CRM.')
     previewDoc()
    }
    function formPanel(){
     mode='form';heading();panel.innerHTML=inputs();previewDoc()
    }
    async function init(keep=false){
     const n=++token;cleanPdf()
     panel.innerHTML=hint('Wczytuję wzór…');actions.innerHTML='';warn.textContent='';view.innerHTML=''
     x=jobs.find(j=>j.id===jobKey)
     if(!x&&k===6&&jobs.length===1){x=jobs[0];jobKey=x.id}
     const [t]=await Promise.all([tpl(k,k===ows.kind?ows.edition:record?.edition||2),crmScript(crmFiles.extra.fonts)])
     if(!valid()||n!==token)return
     template=t
     if(record){savedPanel();return}
     if(!keep)f=x&&k!==6?defaults():{}
     formPanel()
    }
    async function save(){
     const fail=validate(c,x,a,src,k,f,f.issued,parent)
     if(fail.length){warn.textContent=fail.join(' ');return}
     bytes()
     const contract=[3,4].includes(k)
     const changed=k===3&&Object.keys(f.rowEdits||{}).length
     const remind=(scopeNotice()?scopeNotice()+' ':'')+(changed?'Zmiany w tabeli nie zmieniają ceny z oferty. ':'')
     if(!await CrmDialog.ask(remind+(prior?'Zapisać nową wersję? Poprzednia pozostanie w rejestrze.':contract?'Zapisać umowę i nadać kolejny numer w tym miesiącu? Sprawdź dane, zakres i kwoty przed zatwierdzeniem.':'Zapisać ten dokument na karcie klienta?'))||!valid())return
     const linked=useQuote()?a:null
     const input={id:intent,kind:k,edition:2,job:x.id,clientRevision:c.revision,jobRevision:x.revision,issued:f.issued,
      prior:prior?.id,parent:parent?.id,offer:linked?.id,variant:linked?.accepted_variant,
      selection:linked?.quote.variants[linked.accepted_variant],vat:linked?.quote.vat,payload:preview.payload}
     const d=await call('create',input)
     if(!valid())return
     if(!d?.id||!d.payload)throw Error('doc_network')
     record=d;prior=null;reset();savedPanel();reload()
     warn.textContent='Zapisano na karcie klienta.'
    }
    let replies=[],linkedReply=null
    function proofPanel(incoming=null){
     if(!record||record.proof||record.superseded)throw Error('doc_locked')
     mode='proof';warn.textContent=''
     const recent=record.deliveries||[]
     const method=incoming||recent.length?'email':record.payload.channel==='paper'?'paper':'email'
     panel.innerHTML='<h3>Potwierdzenie zawarcia umowy</h3>'+hint(record.number+' • wersja '+record.revision+' • '+x.title)+
      '<label>Forma<select data-proof="method">'+opt(Object.entries(methods),method)+'</select></label>'+
      '<div data-reply-section><label>Odpowiedź klienta<select data-reply></select></label><div data-mail-detail></div></div>'+
      '<label data-dispatch>Data wysyłki<input type="date" data-proof="dispatched" max="'+today+'" min="'+record.issued+'"></label>'+
      '<label>Data otrzymania<input type="date" data-proof="received" min="'+record.issued+'" max="'+today+'"></label>'+
      '<label data-ref>Oznaczenie dowodu<input maxlength="300" data-proof="reference"></label>'+
      hint('Termin odpowiedzi według wzoru wynosi '+(k===3?'14':'3')+' dni. Oryginał zachowaj w skrzynce lub archiwum.')
     const choice=q('[data-reply]'),methodsEl=q('[data-proof=method]'),out=q('[data-proof=dispatched]'),received=q('[data-proof=received]'),detail=q('[data-mail-detail]')
     const matchJob=row=>row.client_id===c.id&&row.direction==='received'&&(!row.investment_ids?.length||row.investment_ids.includes(x.id))
     const display=r=>when(r.occurred_at)+' • '+(r.subject||'(bez tematu)')
     const renderOptions=key=>{
      choice.innerHTML=opt([['','Wpis ręczny'],...replies.map(r=>[r.id,display(r)])],key)
      choice.value=key
     }
     const manual={email:{},paper:{}}
     let previous=''
     function adjust(){
      if(previous&&!linkedReply)manual[previous]={received:received.value,out:out.value}
      const paper=methodsEl.value==='paper'
      previous=paper?'paper':'email'
      linkedReply=paper?null:replies.find(r=>r.id===choice.value)||null
      q('[data-dispatch]').hidden=paper;q('[data-reply-section]').hidden=paper
      q('[data-ref]').hidden=!!linkedReply;received.readOnly=!!linkedReply
      out.readOnly=!!linkedReply&&recent.length>0
      warn.textContent=''
      const last=linkedReply?recent.find(t=>t.mid&&t.mid===linkedReply.thread)||recent.find(t=>Date.parse(t.at)<=Date.parse(linkedReply.occurred_at)):recent[0]
      out.value=linkedReply?(last?.day||''):(manual[previous].out??last?.day??'')
      received.value=linkedReply?dayInPoland(linkedReply.occurred_at):(manual[previous].received??today)
      detail.innerHTML=linkedReply?'<div class="ctdoc-info"><b>'+esc(linkedReply.subject||'(bez tematu)')+'</b>'+esc(when(linkedReply.occurred_at)+' • '+(linkedReply.box==='personal'?'Skrzynka imienna':'Skrzynka zespołowa'))+'</div>'+
       action('viewReply','Otwórz wiadomość',linkedReply.id)+hint('Sprawdź, czy odpowiedź zawiera zgodę na tę wersję umowy lub podpisany skan.')+
       (recent.length?'':hint('Brak zarejestrowanej wysyłki tej wersji. Podaj datę wysłania umowy.')):
       hint(replies.length?'Wybierz wiadomość lub opisz dowód ręcznie.':'Jeśli brakuje odpowiedzi, powiąż ją z klientem w Poczcie.')
      if(linkedReply&&recent.length&&!last)warn.textContent=errors.doc_timing
     }
     replies=incoming&&matchJob(incoming)?[incoming]:[]
     if(incoming&&!replies.length)throw Error('doc_reply')
     renderOptions(incoming?.id||'');adjust()
     choice.onchange=adjust;methodsEl.onchange=adjust
     if(db.replyOptions){
      const since=new Date(Date.parse(record.issued)-86400000).toISOString()
      db.replyOptions(c.id,since).then(rows=>{
       if(!valid()||!choice.isConnected)return
       const keep=choice.value
       replies=Array.from(new Map([...rows.filter(r=>matchJob(r)&&dayInPoland(r.occurred_at)>=record.issued),...replies].map(r=>[r.id,r])).values())
       renderOptions(keep)
       if(!keep&&replies.length)detail.innerHTML=hint('Wybierz odpowiedź klienta lub opisz dowód ręcznie.')
      }).catch(()=>{if(valid()&&choice.isConnected&&!incoming)detail.innerHTML=hint('Nie udało się odczytać korespondencji. Otwórz ponownie potwierdzenie lub wpisz dowód ręcznie.')})
     }
     actions.innerHTML=action('back','Wróć')+action('confirm','Potwierdź zawarcie','',true)
     showPaper();panel.scrollTop=0;view.scrollTop=0;q('.ctdoc-body').scrollTop=0
    }
    async function confirmProof(){
     const p=Object.fromEntries(Array.from(dlg.querySelectorAll('[data-proof]'),el=>[el.dataset.proof,el.value.trim()]))
     if(linkedReply){p.activity=linkedReply.id;p.thread=linkedReply.thread||'';delete p.reference}
     if(!p.activity&&!p.reference||!p.received||p.received>today||p.received<record.issued||p.method!=='paper'&&(!p.dispatched||p.dispatched<record.issued||p.dispatched>p.received||Date.parse(p.received)-Date.parse(p.dispatched)>(k===3?14:3)*86400000))throw Error('doc_proof')
     const summary=[c.name,names[k]+' nr '+record.number+' • wersja '+record.revision,methods[p.method]+' • '+date(p.received),linkedReply?.subject].filter(Boolean).join('\n')
     if(!await CrmDialog.ask('Potwierdzasz zawarcie umowy na podstawie tego dowodu?\n\n'+summary+'\n\nPo zatwierdzeniu treść umowy zostanie zablokowana.')||!valid())return
     await call('proof',{id:record.id,...p})
     record=await call('get',{id:record.id});if(!valid())return
     savedPanel();reload()
     warn.textContent='Zapisano potwierdzenie zawarcia umowy.'
    }
    async function readEvidence(id){
     const rows=await db.mailActivity(c.id,id)
     if(!valid())return
     const row=rows.find(m=>m.id===id&&m.client_id===c.id)
     if(!row)throw Error('doc_reply')
     close();ctx.readMail(row)
    }
    let packetFiles,mailFields,senders
    const hasOws=()=>!!q('[data-ows]')?.checked
    function mailPreview(){
     const scroll=view.scrollTop
     const {html}=documentMail(preview,hasOws(),mailFields,db,esc,true)
     view.innerHTML='<div class="ctdoc-letter"></div>'
     const paper=q('.ctdoc-letter').attachShadow({mode:'open'})
     paper.innerHTML=offerMailStyles+'<style>:host{display:block;color:#183852;text-align:left} [data-part]{cursor:text;outline:none;border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere} [data-part]:hover{background:#edf9f7;box-shadow:0 0 0 4px #edf9f7} [data-part]:focus{box-shadow:0 0 0 2px #007b75;outline:3px solid #e8f5f2;outline-offset:2px} [data-part]:empty:before{content:attr(aria-label);color:#527474} a{cursor:default}</style>'+html
     paper.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})
     paper.addEventListener('input',e=>{
      const el=e.target.closest('[data-part]')
      if(!el||locked)return
      mailFields[el.dataset.part]=el.innerText.replace(/\r/g,'')
      warn.textContent='';flag()
     })
     view.scrollTop=scroll
     q('[data-pdfs]').innerHTML=[packetFiles[0].name,...(hasOws()?[ows.file]:[])].map(name=>'<div><b>PDF</b><span>'+esc(name)+'</span></div>').join('')
    }
    function loadSenders(){
     const picker=q('[data-from]')
     if(!picker)return
     return Promise.resolve().then(()=>db.mailbox({op:'accounts'})).then(res=>{
      if(!valid()||!picker.isConnected)return
      const ready=res.accounts.filter(a=>a.state==='ready')
      picker.innerHTML=opt(ready.map(a=>[a.box,a.user]),ready.some(a=>a.box==='shared')?'shared':ready[0]?.box)||'<option value="">Brak aktywnej skrzynki</option>'
     }).catch(()=>{if(picker.isConnected)picker.innerHTML='<option value="">Sprawdź połączenie z pocztą</option>'})
    }
    async function mailPanel(){
     if(record){
      const current=await call('get',{id:record.id})
      if(current.superseded)throw Error('doc_locked')
     }
     if(!valid())return
     const mayOws=[3,4].includes(k)
     const willOws=mayOws&&!(k===3&&preview.payload.v.offerDate?.split('.').reverse().join('-')<ows.issued)
     packetFiles=[{name:fileName(preview)+'.pdf',file:new Blob([bytes()],{type:'application/pdf'})}]
     mode='mail';warn.textContent=''
     mailFields=letter(preview,willOws)
     panel.innerHTML='<h3>Wiadomość do klienta</h3>'+hint('Do • '+(c.email||'Uzupełnij adres na karcie klienta'))+
      (db.mailbox?'<label>Skrzynka nadawcza w CRM<select data-from><option value="">Wczytuję skrzynki…</option></select></label>':'')+
      '<label>Temat<textarea rows="2" data-subject maxlength="230">'+esc(mailFields.subject)+'</textarea></label>'+
      '<div class="ctdoc-info"><b>Edycja wiadomości</b>Kliknij akapit w podglądzie, żeby zmienić jego treść. Lista załączników aktualizuje się automatycznie.</div>'+
      '<div class="ctdoc-buttons">'+action('focusMail','Edytuj treść')+action('resetMail','Przywróć wzór')+'</div>'+
      '<h4 class="ctdoc-filetitle">Załączniki</h4><div class="ctdoc-files" data-pdfs></div>'+
      (mayOws?'<label class="ctdoc-check"><input type="checkbox" data-ows '+(willOws?'checked':'')+'>Dołącz OWS z '+date(ows.issued)+'</label>'+hint('Sprawdź, czy wersja OWS jest zgodna z przekazaną ofertą.'):'')+
      hint('Przed wysłaniem sprawdź adres, treść i załączniki w edytorze poczty.')
     q('[data-subject]').oninput=()=>flag()
     if(mayOws)q('[data-ows]').onchange=()=>{flag();warn.textContent='';mailPreview()}
     actions.innerHTML=action('back','Wróć')+action('eml','Pobierz szkic .eml')+(db.mailbox?action('compose','Otwórz w poczcie CRM','',true):'')
     mailPreview()
     panel.scrollTop=0;view.scrollTop=0;q('.ctdoc-body').scrollTop=0
     senders=loadSenders()
    }
    async function owsAttachment(){
     try{
      const data=await tpl(ows.kind,ows.edition)
      const pdf=terms.bytes(data)
      return {name:ows.file,file:new Blob([pdf],{type:'application/pdf'})}
     }catch(e){
      if(e.message==='doc_access')throw e
      cache.delete(ows.kind+'-'+ows.edition)
      throw Error('doc_ows')
     }
    }
    async function compose(eml){
     const to=c.email?.trim()||'',subject=q('[data-subject]').value.trim(),includeOws=hasOws()
     if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(to))throw Error('recipient')
     if(!subject||/[\r\n]/.test(subject)||!mailFields.intro.trim()||!mailFields.next.trim())throw Error('doc_mail')
     if(!eml){
      await senders
      if(!valid())return
      if(!q('[data-from]').value){senders=loadSenders();await senders}
      if(!valid())return
      if(!q('[data-from]').value)throw Error('doc_account')
      if(!window.DOMPurify?.isSupported)throw Error('doc_editor')
     }
     const files=[...packetFiles]
     if(includeOws)files.push(await owsAttachment())
     if(!valid())return
     const content=documentMail(preview,includeOws,mailFields,db,esc)
     if(eml){
      const docs=await Promise.all(files.map(async z=>({name:z.name,data:b64(new Uint8Array(await z.file.arrayBuffer()))})))
      if(!valid())return
      const msg=mailFile(to,subject,{...content,html:mailDocument(content.html)},docs)
      download(msg,fileName(preview)+'.eml','message/rfc822')
     }else{
      const packet={clientId:c.id,investment:x?.id,to,subject,html:content.html,files}
      if([3,4].includes(k))packet.contract={id:record.id,number:record.number,revision:record.revision,name:files[0].name}
      const box=q('[data-from]').value
      reset();close();ctx.mail(packet,box)
     }
    }
    async function dispatch(cmd,value){
     if(cmd==='close'){await exit();return}
     if(locked)return
     locked=true;warn.textContent='';dlg.setAttribute('aria-busy','true');panel.inert=true;view.inert=true
     try{
      if(cmd==='save')await save()
      if(cmd==='resetText'&&!record&&await CrmDialog.ask('Przywrócić oryginalne akapity i pozycje z oferty? Pola formularza i zaliczka pozostaną bez zmian.')){
       f.edits={};f.rowEdits={};flag();previewDoc()
      }
      if(cmd==='text'){if(!view.querySelector('.ctdoc-sheet'))showPaper();if(innerWidth<=800)view.scrollIntoView({block:'start'})}
      if(cmd==='pdf'){showPdf();if(innerWidth<=800)view.scrollIntoView({block:'start'})}
      if(cmd==='get')download(bytes(),fileName(preview)+'.pdf','application/pdf')
      if(cmd==='word'){
       const doc=await word(template,record)
       if(valid())download(doc,fileName(record)+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')
      }
      if(cmd==='edit'){
       const editor=record.edition===2?template:await tpl(k,2)
       if(!valid())return
       prior=record;record=null;template=editor;intent=crypto.randomUUID();offerKey=prior.offer||''
       f={...defaults(),...JSON.parse(JSON.stringify(prior.payload.fields||{})),issued:prior.issued}
       if(prior.parent)f.parent=prior.parent
       flag();formPanel()
      }
      if(cmd==='proof'){proofPanel();q('.ctdoc-body').scrollTop=0;panel.scrollTop=0}
      if(cmd==='confirm')await confirmProof()
      if(cmd==='viewReply')await readEvidence(value)
      if(cmd==='mail'){await mailPanel();if(valid()){q('.ctdoc-body').scrollTop=0;panel.scrollTop=0}}
      if(cmd==='focusMail'){
       const el=q('.ctdoc-letter').shadowRoot.querySelector('[data-part="intro"]')
       view.inert=false;el.focus();el.scrollIntoView({block:'center'})
      }
      if(cmd==='resetMail'&&(!dirty||await CrmDialog.ask('Przywrócić domyślną treść i temat wiadomości?'))){
       mailFields=letter(preview,hasOws());q('[data-subject]').value=mailFields.subject;mailPreview();reset()
      }
      if(cmd==='compose'||cmd==='eml')await compose(cmd==='eml')
      if(cmd==='back'&&mode==='proof'&&dirty&&!await CrmDialog.ask('Wrócić do dokumentu i pominąć niezapisane potwierdzenie?'))return
      if(cmd==='back'&&mode==='mail'&&dirty&&!await CrmDialog.ask('Wrócić do dokumentu i pominąć zmiany w wiadomości?'))return
      if(cmd==='back'){reset();if(record)savedPanel();else formPanel()}
     }catch(e){if(valid())warn.textContent=explain(e)}
     finally{locked=false;panel.inert=false;view.inert=false;dlg.removeAttribute('aria-busy')}
    }
    dlg.onclick=e=>{
     const unit=e.target.closest('button[data-unit]')
     if(unit){changeDeposit(unit);return}
     const b=e.target.closest('button[data-doc]');if(b)dispatch(b.dataset.doc,b.dataset.value)
    }
    view.addEventListener('keydown',e=>{
     const el=e.target.closest('[data-inline]')
     if(!el)return
     if(e.key==='Enter'&&(el.dataset.row!==undefined||panel.querySelector('input[data-f="'+el.dataset.inline+'"]'))){e.preventDefault();el.blur()}
    })
    view.addEventListener('focusout',e=>{
     const el=e.target.closest('[data-inline]')
     if(!el||record)return
     const key=el.dataset.inline
     if(el.dataset.row!==undefined)el.textContent=preview.payload.rows[el.dataset.row][key]
     else if(el.hasAttribute('data-clause')||key==='post')el.textContent=preview.payload.v[key]
     else el.textContent=f[key]||''
    })

    dlg.oninput=e=>{
     const el=e.target,key=el.dataset.f
     if(mode==='proof'&&!locked&&el.matches('[data-proof],[data-reply]'))flag()
     if(locked||record)return
     if(el.dataset.inline){editText(el);return}
     if(el.hasAttribute('data-advance')){changeDeposit(el);return}
     if(!key||el.tagName==='SELECT')return
     f[key]=el.value.trim();flag()
     const scroll=view.scrollTop
     try{previewDoc();view.scrollTop=scroll}catch(e){warn.textContent=explain(e);actions.innerHTML=''}
    }
    dlg.onchange=async e=>{
     const el=e.target,key=el.dataset.f
     if(mode==='proof'&&!locked&&el.matches('[data-proof],[data-reply]'))flag()
     if(el.dataset.proof==='method')q('[data-dispatch]').hidden=el.value==='paper'
     if(!key||el.tagName!=='SELECT'||locked)return
     try{
      if(key.startsWith('_')){
       if(dirty&&!await CrmDialog.ask('Zmienić dokument lub inwestycję? Niezapisane pola zostaną wyczyszczone.')){formPanel();return}
       if(key==='_type')k=Number(el.value)
       if(key==='_job'){jobKey=el.value;offerKey=''}
       if(key==='_offer')offerKey=el.value
       reset();intent=crypto.randomUUID();await init()
      }else{f[key]=el.value;flag();formPanel()}
     }catch(err){warn.textContent=explain(err)}
    }
    try{await init();if(incoming&&valid())proofPanel(incoming)}catch(e){if(valid())warn.textContent=explain(e)}
   }catch(e){if(live())CrmDialog.notice(explain(e))}
  }
  slot.onclick=e=>{
   const b=e.target.closest('[data-doc]');if(!b)return
   if(b.dataset.doc==='reload')reload()
   if(b.dataset.doc==='add')open(null,3)
   if(b.dataset.doc==='read')open(b.dataset.value)
   if(b.dataset.doc==='ows')open(null,6,jobs.length===1?jobs[0].id:'')
  }
  slot.assignReply=async row=>{
   try{
    await loading
    if(!live()||archived||row.client_id!==c.id||row.direction!=='received'||!row.id)return
    const eligible=all.filter(r=>[3,4].includes(r.kind)&&!r.superseded&&!r.method&&jobs.some(x=>x.id===r.job)&&
     (!row.investment_ids?.length||row.investment_ids.includes(r.job))&&r.issued<=dayInPoland(row.occurred_at))
    if(!eligible.length){CrmDialog.notice('Brak niepotwierdzonej umowy z datą odpowiednią dla tej wiadomości. Sprawdź klienta, inwestycję i daty.');return}
    const show=r=>open(r.id,r.kind,r.job,r.offer,row)
    if(eligible.length===1)return show(eligible[0])
    const picker=document.createElement('dialog')
    picker.className='ctdoc-assign';picker.setAttribute('aria-label','Przypisz odpowiedź do umowy')
    picker.innerHTML='<h2>Wybierz umowę</h2><p>'+esc(c.name+' • '+when(row.occurred_at))+'</p><strong>'+esc(row.subject||'(bez tematu)')+'</strong>'+
     eligible.map(r=>'<button type="button" data-contract="'+esc(r.id)+'"><b>'+esc(names[r.kind]+' nr '+r.number)+'</b><small>'+esc([jobs.find(x=>x.id===r.job)?.title,'Wersja '+r.revision,status(r)].join(' • '))+'</small></button>').join('')+'<button type="button">Anuluj</button>'
    root.querySelector('.cx').append(picker)
    picker.onclose=()=>picker.remove()
    picker.onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const selected=eligible.find(r=>r.id===b.dataset.contract)
     picker.close();picker.remove()
     if(selected)show(selected)
    }
    picker.showModal()
   }catch(e){if(live())CrmDialog.notice(explain(e))}
  }
  slot.openRecord=async(id,proof=false)=>{
   try{
    await loading
    if(!live())return
    const row=all.find(r=>r.id===id&&jobs.some(j=>j.id===r.job))
    if(!row||row.superseded)return CrmDialog.notice('Wersja umowy zmieniła się. Wybierz aktualny dokument z karty klienta.')
    await open(row.id)
    if(proof&&live()&&!archived&&!row.method)root.querySelector('.ctdoc-dialog [data-doc="proof"]')?.click()
   }catch{if(live())CrmDialog.notice('Nie udało się otworzyć dokumentu. Odśwież kartę klienta.')}
  }
  slot.openContract=async(jobId,offerId)=>{
   try{await loading;if(!live())return
    const existing=all.find(r=>!r.superseded&&r.kind===3&&r.job===jobId&&r.offer===offerId&&r.variant===db.actions.find(a=>a.id===offerId)?.accepted_variant)
    open(existing?.id,3,jobId,offerId)
   }catch{}
  }
  reload()
 }
 const deliveryError=e=>errors[e.message]||'Nie udało się sprawdzić umowy. Wiadomość nie została wysłana. Sprawdź połączenie i spróbuj ponownie.'
 return {mount,agreementFile,prepareDelivery,deliveryError,terms}
})()
