// Wspólny wybór terminów. Formularz zachowuje oryginalne pola, walidację i lokalną strefę czasu.
;(()=>{
 if(!window.HTMLDialogElement?.prototype.showModal)return
 const fields='input[type=date]:not(:disabled):not([readonly]),input[type=datetime-local]:not(:disabled):not([readonly]),input[type=time]:not(:disabled):not([readonly])'
 const pad=n=>String(n).padStart(2,'0')
 const day=d=>String(d.getFullYear()).padStart(4,'0')+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
 const noon=s=>new Date(s+'T12:00')
 const move=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)
 const month=(d,n=0)=>new Date(d.getFullYear(),d.getMonth()+n,1,12)
 const caption=d=>d.toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
 const months=Array.from({length:12},(_,i)=>new Date(2026,i,1).toLocaleDateString('pl-PL',{month:'long'}))
 const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'
 const calendar=icon('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>')
 const clock=icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')
 const daysUI=`<div class="dt-date">
  <div class="dt-month"><button type="button" data-prev aria-label="Poprzedni miesiąc">${icon('<path d="m15 6-6 6 6 6"/>')}</button>
   <div><select aria-label="Miesiąc">${months.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select>
   <input aria-label="Rok" data-year type="text" inputmode="numeric" maxlength="4" autocomplete="off"></div>
   <button type="button" data-next aria-label="Następny miesiąc">${icon('<path d="m9 6 6 6-6 6"/>')}</button></div>
  <div class="dt-week" aria-hidden="true">${['Pn','Wt','Śr','Cz','Pt','So','Nd'].map(s=>'<span>'+s+'</span>').join('')}</div>
  <div class="dt-days" role="group" aria-label="Dni miesiąca"></div>
  <div class="dt-quick"><button type="button" data-add="0">Dzisiaj</button><button type="button" data-add="1">Jutro</button><button type="button" data-add="7">Za tydzień</button></div>
 </div>`
 const timeUI=`<div class="dt-time">
  <div class="dt-label">${clock}Godzina</div>
  <div class="dt-adjust">
   <div class="dt-clock"><input aria-label="Godzina" data-h type="text" inputmode="numeric" autocomplete="off" maxlength="2"><span>:</span><input aria-label="Minuty" data-m type="text" inputmode="numeric" autocomplete="off" maxlength="2"></div>
   <div class="dt-steps"><button type="button" data-step="-15" aria-label="Odejmij 15 minut">−15 min</button><button type="button" data-step="15" aria-label="Dodaj 15 minut">+15 min</button></div>
  </div>
  <div class="dt-preset" role="group" aria-label="Szybki wybór godziny">${[8,10,12,14,16,18].map(h=>'<button type="button" data-hour="'+h+'">'+pad(h)+':00</button>').join('')}</div>
 </div>`
 function open(field){
  const kind=field.getAttribute('type').toLowerCase()
  const hasDay=kind!=='time',hasClock=kind!=='date',both=hasDay&&hasClock
  const now=new Date(),today=day(now),value=field.value
  const lower=hasDay&&field.min?field.min.slice(0,10):'1000-01-01'
  const upper=hasDay&&field.max?field.max.slice(0,10):'9999-12-31'
  const allowed=s=>s>=lower&&s<=upper
  const clamp=s=>s<lower?lower:s>upper?upper:s
  const start=both&&field.name==='end'&&field.form?.elements.namedItem('start')?.value
  // Dla pustego końca spotkania podpowiedz godzinę po rozpoczęciu.
  const end=start?new Date(new Date(start).getTime()+3600000):null
  const initial=value||(end&&Number.isFinite(+end)?day(end)+'T'+end.toTimeString().slice(0,5):'')
  let selected=hasDay?clamp(initial.slice(0,10)||today):today,view=month(noon(selected))
  let edited=!!initial
  const dialog=document.createElement('dialog')
  dialog.className='crm-dt '+(both?'dt-both':hasClock?'dt-clock-only':'dt-date-only')
  dialog.setAttribute('aria-labelledby','dt-title')
  const title=both?'Wybierz termin':hasDay?'Wybierz datę':'Wybierz godzinę'
  dialog.innerHTML=`<form novalidate>
   <div class="dt-head"><span class="dt-badge">${hasDay?calendar:clock}</span>
    <div><h2 id="dt-title">${title}</h2><div class="dt-summary" aria-live="polite"></div></div>
    <button type="button" data-cancel aria-label="Zamknij">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div>
   <div class="dt-body">${hasDay?daysUI:''}${hasClock?timeUI:''}</div>
   <div class="dt-error" role="alert"></div>
   <div class="dt-actions"><button type="button" data-clear ${!value?'hidden':''}>Wyczyść</button><button type="button" data-cancel>Anuluj</button>
    <button type="submit">${both?'Ustaw termin':hasDay?'Ustaw datę':'Ustaw godzinę'}</button></div>
  </form>`
  const get=s=>dialog.querySelector(s),all=s=>dialog.querySelectorAll(s)
  const hh=get('[data-h]'),mm=get('[data-m]'),error=get('.dt-error')
  const year=get('[data-year]'),list=get('.dt-days')
  const validTime=()=>/^\d{1,2}$/.test(hh.value)&&+hh.value<24&&/^\d{1,2}$/.test(mm.value)&&+mm.value<60
  const time=()=>pad(+hh.value)+':'+pad(+mm.value)
  function show(){
   error.textContent=''
   const t=hasClock&&validTime()?time():''
   get('.dt-summary').textContent=[hasDay?caption(noon(selected)):'',t].filter(Boolean).join(' · ')
   for(const b of all('[data-hour]'))b.setAttribute('aria-pressed',String(t===b.textContent))
  }
  function setTime(total){
   total=(total+1440)%1440
   hh.value=pad(Math.floor(total/60));mm.value=pad(total%60)
   show()
  }
  function defaultTime(){
   let minutes=selected===today?Math.min(1439,Math.ceil((now.getHours()*60+now.getMinutes()+1)/15)*15):540
   if(both&&selected===field.max.slice(0,10))minutes=Math.min(minutes,+field.max.slice(11,13)*60 + Number(field.max.slice(14,16)))
   if(both&&selected===field.min.slice(0,10))minutes=Math.max(minutes,+field.min.slice(11,13)*60 + Number(field.min.slice(14,16)))
   setTime(minutes)
  }
  function render(focus){
   const start=move(view,-((view.getDay()+6)%7)),key=day(view).slice(0,7)
   year.value=view.getFullYear()
   get('select').value=view.getMonth()
   get('[data-prev]').disabled=key<=lower.slice(0,7)
   get('[data-next]').disabled=key>=upper.slice(0,7)
   list.setAttribute('aria-label',months[view.getMonth()]+' '+view.getFullYear())
   const active=focus||((selected.startsWith(key))?selected:clamp(day(view)))
   list.replaceChildren()
   for(let i=0;i<42;i++){
    const d=move(start,i),s=day(d),b=document.createElement('button')
    b.type='button';b.dataset.day=s;b.textContent=d.getDate()
    b.disabled=!allowed(s)||d.getFullYear()>9999
    b.tabIndex=s===active?0:-1
    b.setAttribute('aria-label',caption(d))
    b.setAttribute('aria-pressed',String(s===selected))
    if(s===today)b.setAttribute('aria-current','date')
    if(!s.startsWith(key))b.className='dt-muted'
    list.append(b)
   }
   for(const b of all('[data-add]'))b.disabled=!allowed(day(move(now,+b.dataset.add)))
   show()
   if(focus)get('[tabindex="0"]')?.focus({preventScroll:true})
  }
  function choose(s,focus=false){
   if(!allowed(s))return
   selected=s;view=month(noon(s))
   if(hasClock&&!edited)defaultTime()
   render(focus?s:null)
  }
  function commit(next){
   if(!field.isConnected||field.matches(':disabled,[readonly]')){dialog.close();return}
   dialog.close()
   field.focus({preventScroll:true})
   if(field.value===next)return
   field.value=next
   field.dispatchEvent(new Event('input',{bubbles:true}))
   field.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function shift(n){
   if(!validTime()){error.textContent='Wpisz poprawną godzinę i minuty.';return}
   const total=+hh.value*60+Number(mm.value)+n
   if(hasDay&&(total<0||total>=1440)){
    const s=day(move(noon(selected),Math.sign(n)))
    if(!allowed(s)){error.textContent='Termin poza dostępnym zakresem.';return}
    selected=s;view=month(noon(s));render()
   }
   edited=true;setTime(total)
  }
  if(hasDay){
   get('select').onchange=e=>{view=month(noon(clamp(day(month(view,+e.target.value-view.getMonth())))));render()}
   year.onfocus=()=>year.select()
   year.oninput=()=>{
    if(/^[1-9]\d{3}$/.test(year.value)){
     view=month(noon(clamp(year.value+day(view).slice(4))));render()
    }
   }
   year.onblur=()=>year.value=view.getFullYear()
   year.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();get('[tabindex="0"]')?.focus()}
   }
   list.onkeydown=e=>{
    const from=noon(e.target.dataset.day),offset=(from.getDay()+6)%7
    const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-offset,End:6-offset}
    const jump=e.key==='PageUp'?-1:e.key==='PageDown'?1:0
    if(!jump&&!Object.hasOwn(shifts,e.key))return
    e.preventDefault()
    const d=jump?month(from,jump):move(from,shifts[e.key])
    if(jump)d.setDate(Math.min(from.getDate(),move(month(d,1),-1).getDate()))
    if(!allowed(day(d))||d.getFullYear()>9999)return
    view=month(d);render(day(d))
   }
   render()
  }
  if(hasClock){
   if(initial){
    const t=initial.slice(both?11:0)
    setTime(+t.slice(0,2)*60+Number(t.slice(3,5)))
   }else defaultTime()
   for(const part of [hh,mm]){
    part.onfocus=()=>part.select()
    part.oninput=()=>{edited=true;part.value=part.value.replace(/\D/g,'');show()}
    part.onblur=()=>{if(part.value)part.value=pad(part.value)}
    part.onkeydown=e=>{
     if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();shift((e.key==='ArrowUp'?1:-1)*(part===hh?60:1))
     }
    }
   }
  }
  dialog.onclick=e=>{
   if(e.target===dialog){dialog.close();return}
   const b=e.target.closest('button')
   if(!b||b.type==='submit')return
   const x=b.dataset
   if('cancel' in x)dialog.close()
   else if('clear' in x)commit('')
   else if(x.day)choose(x.day,true)
   else if('add' in x)choose(day(move(now,+x.add)))
   else if('prev' in x||'next' in x){view=month(view,'prev' in x?-1:1);render()}
   else if('hour' in x){edited=true;setTime(+x.hour*60)}
   else if('step' in x)shift(+x.step)
  }
  get('form').onsubmit=e=>{
   e.preventDefault()
   if(hasClock&&!validTime()){error.textContent='Podaj godzinę od 00 do 23 i minuty od 00 do 59.';return}
   const next=(hasDay?selected:'')+(both?'T':'')+(hasClock?time():'')
   const check=field.cloneNode(false)
   check.value=next
   if(both){
    const date=new Date(next)
    if(day(date)!==selected||date.toTimeString().slice(0,5)!==time()){
     error.textContent='Ta godzina nie występuje w wybranym dniu. Wybierz inną.';return
    }
   }
   const outside=both&&(field.min&&next<field.min.slice(0,16)||field.max&&next>field.max.slice(0,16))
   if(!check.value||!check.validity.valid||(hasDay&&!allowed(selected))||outside){
    error.textContent=check.validationMessage||'Wybierz termin w dostępnym zakresie.';return
   }
   commit(next)
  }
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  ;(hasDay?get('[tabindex="0"]'):hh)?.focus({preventScroll:true})
 }
 function target(e){
  return e.target instanceof HTMLInputElement&&e.target.matches(fields)&&!e.target.closest('[inert]')&&!document.querySelector('.crm-dt[open]')
 }
 document.documentElement.classList.add('crm-has-dates')
 document.addEventListener('mousedown',e=>{if(e.button===0&&target(e))e.preventDefault()},true)
 document.addEventListener('click',e=>{
  if(!target(e))return
  e.preventDefault()
  open(e.target)
 },true)
 document.addEventListener('keydown',e=>{
  if(!target(e)||e.repeat||!(e.key===' '||e.key==='Enter'||e.key==='F4'||e.altKey&&e.key==='ArrowDown'))return
  e.preventDefault();open(e.target)
 },true)
})()
