import {groups} from './fields.js'
const $=s=>document.querySelector(s)
const main=$('main')
if(window.self!==window.top) throw Error('Bitte die Anwendung direkt öffnen.')
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()})
const roles={STUDENT:'Schüler*in',TEACHER:'Praktikumslehrperson',REVIEW:'Begutachtende Lehrperson',ADMIN:'Admin'}
const canInspect=()=>['ADMIN','REVIEW'].includes(role)
const icons=['M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8','M3 4h18v13H10 M13 8h4 M3 21v-2a4 4 0 0 1 8 0v2 M10 11a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M10 16l5-4','M9 5H5v17h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6','M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6']
const icon=d=>`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let role='STUDENT',create=false,dirty=false,doc
const pages=location.origin==='https://patrickfischerksa.github.io'
const backend=pages?'https://orientierungspraktikum-fm2-2027.patrick-fischer.workers.dev':''
let sessionToken
async function api(action,args={}){
 const headers={'Content-Type':'application/json'}
 if(pages && sessionToken) headers.Authorization='Bearer '+sessionToken
 const response=await fetch(backend+'/api/'+action,{
  method:'POST',headers,redirect:'error',credentials:pages?'omit':'same-origin',
  body:JSON.stringify({role,...args})
 })
 const result=await response.json()
 if(!response.ok) throw Error(result.error)
 if(pages && action==='login'){
  sessionToken=result.token
  delete result.token
 }
 if(action==='logout') sessionToken=undefined
 return result
}
function run(button,work){
 button.disabled=true
 $('#message').textContent=''
 work().catch(e=>{ $('#message').textContent=e.message; $('#message').scrollIntoView({block:'nearest'}) }).finally(()=>button.disabled=false)
}
const message='<div id="message" role="alert"></div>'
const contacts=`<div class="contacts">
  <a href="mailto:dorothea.etterlin@ksa.sz.ch">dorothea.etterlin@ksa.sz.ch</a>
  <a href="mailto:patrick.fischer@ksa.sz.ch">patrick.fischer@ksa.sz.ch</a>
 </div>`
const assessmentNote=`<aside class="code-help hint"><strong>Ihre Einschätzung</strong>
 <p>Sie können Ihre Einschätzung hier auf der Plattform oder auf den Ihnen zugestellten Formularen abgeben.</p></aside>`
function codeHelp(){
 if(canInspect()) return ''
 if(role==='TEACHER') return `${assessmentNote}<aside class="code-help" id="code-help">
  <strong>Woher bekomme ich den Lehrpersonencode?</strong>
  <p>Ihre Schülerin oder Ihr Schüler legt zuerst ein Dossier an und gibt Ihnen den <b>Lehrpersonencode</b>. Er steht im Dossier unter «Zugangscodes sichern».</p>
  <p>Der persönliche Code bleibt bei der Schülerin oder dem Schüler.</p>
  <p><b>Lehrpersonencode vergessen?</b> Wenden Sie sich an die begutachtende Lehrperson. Dorothea Etterlin und Patrick Fischer können den Code für Sie nachschlagen. Eine E-Mail an eine der beiden Personen genügt.</p>
  ${contacts}
 </aside>`
 return `<aside class="code-help" id="code-help">
  <strong>${create?'Beim ersten Mal brauchst du noch keinen Code.':'Noch keinen persönlichen Code?'}</strong>
  <p>${create?'':'Wähle oben <b>«Neues Dossier»</b>. '}Gib dein Rollenpasswort und deinen Namen ein und klicke auf «Dossier anlegen». Dann erscheinen automatisch zwei Codes.</p>
  <ul><li>Den <b>persönlichen Code</b> behältst du für deine nächste Anmeldung.</li>
  <li>Nur den <b>Lehrpersonencode</b> gibst du deiner Praktikumslehrperson weiter.</li></ul>
  <p><b>Code vergessen?</b> Wende dich an die begutachtende Lehrperson. Schreib Dorothea Etterlin oder Patrick Fischer. Beide können deine Codes nachschlagen. Du brauchst kein neues Dossier.</p>
  ${contacts}
 </aside>`
}
function login(){
 main.innerHTML=`<section class="hero"><div><small>Fachmittelschule &nbsp; / &nbsp; FM2 2027</small>
 <h1>Orientierungspraktikum</h1><p>Digitale Beobachtungsbögen für die Praktikumswoche</p></div><img src="./book.svg" alt=""></section>
 <section class="panel"><h2>Rolle wählen</h2><div class="roles">${Object.entries(roles).map(([k,v],i)=>`<button data-role="${k}" aria-pressed="${k===role}"><i>${icon(icons[i])}</i>${v}</button>`).join('')}</div>
 <form>${role==='STUDENT'?`<div class="switch"><button type="button" aria-pressed="${!create}">Dossier öffnen</button><button type="button" aria-pressed="${create}">Neues Dossier</button></div>`:''}
 ${codeHelp()}
 <div class="grid"><label>Rollenpasswort<div class="pass"><input name="password" required type="password" autocomplete="current-password" placeholder="Passwort eingeben"><button type="button" aria-label="Passwort anzeigen">${icon('M2 12Q12 -2 22 12Q12 26 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}</button></div></label>
 ${canInspect()?'':create?'<label>Vor- und Nachname<input name="name" required maxlength="100" placeholder="Dein vollständiger Name"></label>':`<label>${role==='STUDENT'?'Persönlicher Code':'Lehrpersonencode'}<input name="code" aria-describedby="code-help" required autocomplete="off" placeholder="xxxx-xxxx-xxxx-xxxx"></label>`}</div>
 <div class="row"><p>${role==='ADMIN'?'Du kannst alle Dossiers einsehen und einzelne Dossiers löschen.':canInspect()?'Du kannst alle Dossiers und Zugangscodes der FM2 einsehen.':role==='TEACHER'?'Geben Sie Ihr Rollenpasswort und den Lehrpersonencode ein.':create?'Bewahre beide Codes sicher auf.':'Schon ein Dossier? Melde dich mit deinem persönlichen Code an.'}</p><button class="primary">${create?'Dossier anlegen':'Anmelden'} &nbsp; →</button></div>${message}</form></section>`
 document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;create=false;login()})
 document.querySelectorAll('.switch button').forEach((b,i)=>b.onclick=()=>{const pw=$('[name=password]').value;create=!!i;login();$('[name=password]').value=pw})
 $('.pass button').onclick=e=>{
  const input=$('.pass input')
  input.type=input.type==='text'?'password':'text'
  e.currentTarget.setAttribute('aria-label',input.type==='text'?'Passwort verbergen':'Passwort anzeigen')
 }
 $('form').onsubmit=e=>{
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.target))
  run(e.submitter,async()=>{
   const result=await api('login',{...values,create})
   role=result.role
   $('#session').innerHTML='<button>Abmelden</button>'
   $('#session button').onclick=()=>{if(!dirty||confirm('Ungespeicherte Änderungen verwerfen?')) run($('#session button'),async()=>{await api('logout');dirty=false;location.reload()})}
   if(canInspect()) await list()
   else await openDoc(result.id)
  })
 }
}
const date=s=>new Date(s.replace(' ','T')+'Z').toLocaleString('de-CH',{dateStyle:'medium',timeStyle:'short'})
async function list(){
 const items=await api('list')
 main.innerHTML=`<small>${role==='ADMIN'?'Admin':'Begutachtung'} · FM2 2027</small><h1>Dossiers (${items.length})</h1>
 <section class="panel"><p class="hint">Code vergessen? Öffne das passende Dossier und wähle «Zugangscodes anzeigen».</p><label>Nach Name suchen<input type="search" placeholder="Vor- oder Nachname"></label>${message}
 <div id="list"></div></section>`
 const render=()=>{
  const filtered=items.filter(x=>x.name.toLowerCase().includes($('input').value.toLowerCase()))
  $('#list').innerHTML=filtered.map(x=>`<button class="row" data-id="${x.id}">${esc(x.name)} <span>${x.version?'Gespeichert':'Angelegt'} · ${date(x.updated)} →</span></button>`).join('')||'<p>Keine Dossiers gefunden.</p>'
  document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>run(b,()=>openDoc(b.dataset.id)))
 }
 $('input').oninput=render
 render()
}
function enableDeletion({id,name,updated,version}){
 const dialog=document.createElement('dialog')
 dialog.id='delete-dialog'
 dialog.setAttribute('aria-labelledby','delete-title')
 dialog.innerHTML=`<h2 id="delete-title">Dossier endgültig löschen?</h2>
 <b>${esc(name)}</b><p>Stand vom ${date(updated)} · Dossier ${id.slice(0,8)}</p>
 <p>Beide Beobachtungsbögen, alle Rückmeldungen und beide Zugangscodes werden gelöscht. Das lässt sich in der Anwendung nicht rückgängig machen.</p>
 <label>Zur Bestätigung den Namen oben eingeben<input autocomplete="off" id="confirm-name"></label>
 <p role="alert"></p>
 <div class="tools"><button id="cancel-delete" autofocus>Abbrechen</button><button id="confirm-delete" disabled>Endgültig löschen</button></div>`
 main.append(dialog)
 const input=$('#confirm-name'),cancel=$('#cancel-delete'),confirm=$('#confirm-delete')
 const error=dialog.querySelector('[role=alert]')
 $('#delete').onclick=()=>{
  input.value=''
  error.textContent=''
  confirm.disabled=true
  dialog.showModal()
 }
 input.oninput=()=>{confirm.disabled=input.value.trim()!==name}
 cancel.onclick=()=>dialog.close()
 dialog.oncancel=e=>{if(cancel.disabled)e.preventDefault()}
 confirm.onclick=async()=>{
  if(input.value.trim()!==name)return
  cancel.disabled=confirm.disabled=input.disabled=true
  try{
   await api('delete',{id,version,confirmation:input.value.trim()})
  }catch(e){
   error.textContent=e.message
   cancel.disabled=confirm.disabled=input.disabled=false
   return
  }
  dialog.close()
  doc=null
  main.innerHTML=`<h2 role="status">Dossier gelöscht.</h2><button id="retry-list">Zur Übersicht</button>${message}`
  $('#retry-list').onclick=()=>run($('#retry-list'),list)
  try{
   await list()
   $('#message').textContent='Das Dossier von '+name+' wurde gelöscht.'
   $('#message').setAttribute('role','status')
   window.scrollTo(0,0)
  }catch(e){$('#message').textContent=e.message}
 }
}
const fmt=s=>s.match(/.{4}/g).join('-')
async function openDoc(id){
 doc=await api('read',{id})
 const editable=!canInspect()
 main.innerHTML=`<small>${roles[role]} · FM2 2027</small><div class="row"><h1>${esc(doc.name)}</h1><div class="tools">${editable?'':'<button id="back">← Übersicht</button>'}<button id="print">Drucken / PDF</button></div></div>
 ${editable?'':`<details id="recovery" class="panel"><summary>Zugangscodes anzeigen</summary>
 <p>Prüfe, ob du das richtige Dossier geöffnet hast. Gib den persönlichen Code nur der Schülerin oder dem Schüler und den Lehrpersonencode nur den Beteiligten weiter.</p>
 <div class="grid" role="status"></div></details>`}
 ${doc.student?`<details class="panel" ${create?'open':''}><summary>Zugangscodes sichern</summary><p>Bewahre deinen persönlichen Code auf. Gib nur den Lehrpersonencode weiter.</p><div class="grid">Persönlicher Code <code>${fmt(doc.student)}</code>Lehrpersonencode <code>${fmt(doc.teacher)}</code></div></details>`:''}
 <p class="hint">Beide Bögen sind für alle Beteiligten sichtbar. Keine Namen von Kindern eintragen. Das Feedback der Praktikumslehrperson steht im Bogen «Schüler*in».</p>
 <nav><button>Schüler*in</button><button>Praktikumslehrperson</button></nav>
 <form>${['Vereinbarung und Beobachtungsbogen für Schüler*innen','Beobachtungsbogen für Praktikumslehrpersonen'].map((title,i)=>`<article><h2>${title}</h2>${role==='TEACHER'&&i===1?assessmentNote:''}${groups.filter(g=>g.form===i).map(g=>`<section class="panel"><h3>${g.title}</h3><p class="hint">${g.owner===role?'Du bearbeitest diesen Abschnitt.':'Ausgefüllt durch · '+roles[g.owner]}</p>
 <div class="grid">${g.fields.map(([key,label,type,hint])=>{
 const v=esc(doc.data[key]??(key==='pupil'?doc.name:''))
 const control=type?`<input type="${type}" name="${key}" value="${v}" maxlength="200" min="1">`:`<textarea name="${key}" rows="4" maxlength="6000">${v}</textarea>`
 return `<label class="${type?'':'wide'}">${label}${hint?'<em>'+hint+'</em>':''}${role===g.owner?control:''}<span class="answer ${role===g.owner?'paper':''}" data-key="${key}">${v||'–'}</span></label>`
 }).join('')}</div></section>`).join('')}</article>`).join('')}
 <div class="bar">${message}<span id="status" role="status">${editable?'Stand · '+date(doc.updated):role==='ADMIN'?'Stand · '+date(doc.updated)+' · Dossier '+id.slice(0,8):'Nur lesen'}</span>${editable?'<button class="primary">Speichern</button>':role==='ADMIN'?'<button type="button" id="delete">Dossier löschen</button>':''}</div></form>`
 if(role==='ADMIN') enableDeletion(doc)
 const tabs=document.querySelectorAll('nav button')
 function show(i){
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  document.querySelectorAll('article').forEach((a,j)=>a.hidden=i!==j)
 }
 tabs.forEach((b,i)=>b.onclick=()=>show(i))
 show(role==='TEACHER'?1:0)
 if(!editable){
  $('#back').onclick=()=>run($('#back'),list)
  const panel=$('#recovery')
  const output=panel.querySelector('.grid')
  let request=0
  panel.ontoggle=async()=>{
   const current=++request
   output.replaceChildren()
   panel.querySelector('summary').textContent=panel.open?'Zugangscodes ausblenden':'Zugangscodes anzeigen'
   if(!panel.open) return
   output.textContent='Codes werden geladen …'
   try{
    const codes=await api('codes',{id})
    if(!panel.open||!panel.isConnected||current!==request) return
    output.replaceChildren()
    for(const [key,label] of [['student','Persönlicher Code'],['teacher','Lehrpersonencode']]){
     const code=document.createElement('code')
     code.textContent=fmt(codes[key])
     output.append(label,code)
    }
   }catch(error){
    if(current===request && panel.open) output.textContent=error.message
   }
  }
 }
 $('#print').onclick=()=>window.print()
 window.onbeforeprint=()=>document.querySelectorAll('.paper').forEach(span=>span.textContent=$('[name="'+span.dataset.key+'"]').value||'–')
 const form=$('form')
 form.oninput=()=>{dirty=true;$('#status').textContent='Ungespeicherte Änderungen'}
 form.onsubmit=e=>{
  e.preventDefault()
  if(!editable)return
  run($('.primary'),async()=>{
   const data=Object.fromEntries(new FormData(form))
   const result=await api('save',{id,version:doc.version,data})
   doc.version=result.version
   dirty=JSON.stringify(data)!==JSON.stringify(Object.fromEntries(new FormData(form)))
   if(!dirty)$('#status').textContent='Gespeichert · '+new Date().toLocaleTimeString('de-CH')
  })
 }
 window.scrollTo(0,0)
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
login()
