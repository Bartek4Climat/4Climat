// Wspólne potwierdzenia, komunikaty i wstawianie linku w edytorze.
const CrmDialog=(()=>{
 'use strict'
 const rules=[
  [/^Porzucić niezapisane zmiany w wiadomości/,'Porzucić zmiany?','Porzuć zmiany',true,'Niezapisane zmiany w wiadomości zostaną utracone.'],
  [/^Porzucić dane/,'Porzucić dane klienta?','Porzuć dane',true,'Dane wpisane w formularzu nie zostaną zapisane.'],
  [/^(Odrzucić|Zamknąć .*bez zapis|Wrócić do karty bez|Nie udało się zapisać szkicu)/,'Niezapisane zmiany','Odrzuć zmiany',true],
  [/^Wysłać/,'Wysyłka wiadomości','Wyślij'],
  [/^Powiązać/,'Powiązanie z klientem','Powiąż'],
  [/^Przenieść wiadomość .* do folderu „Kosz”\?/i,'Przenieść do kosza?','Do kosza',true],
  [/^Usunąć/i,'Usuwanie','Usuń',true],
  [/^Anulować (fakturę|szkic)/,'Potwierdzenie anulowania','Potwierdź',true],
  [/^Przywrócić/,'Przywracanie','Przywróć'],
  [/^Przenieść/,'Przenoszenie','Przenieś'],
  [/^Pobrać zmiany/,'Odświeżenie danych','Odśwież',true],
  [/^Wczytać/,'Zapisany szkic','Wczytaj'],
  [/^Masz już szkic/,'Zapisany szkic','Wznów'],
  [/^Zapisać/,'Zapis zmian','Zapisz'],
  [/^Zmienić uprawnienia/,'Uprawnienia pracownika','Zmień uprawnienia'],
  [/^Zmienić hasło/,'Zmiana hasła','Zmień hasło'],
  [/^Zastąpić/,'Zmiana urządzenia','Zastąp']
 ]
 const paths={
  notice:'M12 11v5m0-9v.1 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  ask:'M9 9a3 3 0 1 1 4 2.85c-1 .4-1 1-1 2M12 17v.1 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  warn:'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3z M12 9v4m0 4v.1',
  link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'
 }
 const icon=path=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 let serial=0
 function open(kind,message=''){
  return new Promise(resolve=>{
   const d=document.createElement('dialog'),id='crm-prompt-'+(++serial)
   const [,title,action,danger,body]=kind==='link'?[null,'Wstaw link','Wstaw link']:kind==='notice'?[null,'Informacja','Rozumiem']:
    rules.find(([re])=>re.test(message))||[null,'Potwierdź działanie','Potwierdź']
   const link=kind==='link',info=kind==='notice'
   d.className='crm-prompt'+(danger?' is-danger':'')
   d.setAttribute('role',link?'dialog':'alertdialog')
   d.setAttribute('aria-labelledby',id)
   if(!link)d.setAttribute('aria-describedby',id+'-text')
   d.innerHTML='<form novalidate><div class="cp-head"><span>'+icon(paths[danger?'warn':kind])+'</span><h2 id="'+id+'"></h2>'+
    '<button type="button" class="cp-x" aria-label="Zamknij" data-cp-cancel>'+icon('M6 6l12 12M18 6 6 18')+'</button></div>'+
    (link?'<label>Adres strony<input type="url" autocomplete="off" placeholder="https://" required autofocus aria-describedby="'+id+'-err"></label><small id="'+id+'-err" role="alert"></small>':'<p id="'+id+'-text"></p>')+
    '<div class="cp-foot">'+(info?'':'<button type="button" data-cp-cancel '+(link?'':'autofocus')+'>'+(danger&&/zmiany|dane klienta/i.test(title)?'Wróć do edycji':'Anuluj')+'</button>')+
    '<button type="submit" data-cp-ok '+(info?'autofocus':'')+'></button></div></form>'
   d.querySelector('h2').textContent=title
   d.querySelector('[data-cp-ok]').textContent=action
   if(!link)d.querySelector('p').textContent=body||String(message)
   const input=d.querySelector('input'),previous=document.activeElement
   let result=link?null:false
   d.onclose=()=>{
    d.remove()
    if(previous?.isConnected&&document.activeElement===document.body)previous.focus({preventScroll:true})
    resolve(result)
   }
   d.querySelectorAll('[data-cp-cancel]').forEach(b=>b.onclick=()=>d.close())
   d.oncancel=e=>{e.preventDefault();d.close()}
   d.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    if(link){
     const value=input.value.trim()
     try{
      if(!/^https?:\/\/\S+$/i.test(value)||!new URL(value).hostname)throw Error()
      result=value
     }catch{
      d.querySelector('small').textContent='Wpisz pełny adres zaczynający się od https:// lub http://.'
      input.setAttribute('aria-invalid','true');input.focus();return
     }
    }else result=true
    d.close()
   }
   document.body.append(d)
   d.showModal()
  })
 }
 return {ask:message=>open('ask',message),notice:message=>open('notice',message),link:()=>open('link')}
})()
