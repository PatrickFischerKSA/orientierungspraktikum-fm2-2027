import {groups} from './docs/fields.js'
const token = () => crypto.randomUUID().replaceAll('-','')
const hash = async value => {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
const reply = (data,status=200,headers={}) => Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}})
const fail = (error,status=400) => reply({error},status)
const denied = () => fail('Passwort oder Dossiercode stimmt nicht.',401)
const canInspect=role=>role==='REVIEW'||role==='ADMIN'
const pagesOrigin='https://patrickfischerksa.github.io'
export default {
 async fetch(req,env){
  const origin=req.headers.get('Origin')
  if(origin===new URL(req.url).origin) return handle(req,env,false)
  if(origin!==pagesOrigin) return fail('Anfrage abgelehnt.',403)
  const cors={
   'Access-Control-Allow-Origin':pagesOrigin,
   'Access-Control-Allow-Methods':'POST',
   'Access-Control-Allow-Headers':'Content-Type, Authorization',
   'Vary':'Origin'
  }
  if(req.method==='OPTIONS') return new Response(null,{status:204,headers:cors})
  const response=await handle(req,env,true)
  for(const [name,value] of Object.entries(cors)) response.headers.set(name,value)
  return response
 }
}

async function handle(req,env,pages){
  try {
   const url = new URL(req.url)
   if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json') return fail('Anfrage abgelehnt.',403)
   if(+req.headers.get('Content-Length')>300000) return fail('Zu viel Text.')
   const body=await req.json()
   const query=(sql,...args)=>env.DB.prepare(sql).bind(...args)
   const action=url.pathname.slice(5)
   const now=Date.now()
   const cookie=(value,ttl)=>({'Set-Cookie':'op27='+value+'; Path=/api; HttpOnly; SameSite=Strict; Max-Age='+ttl+(url.protocol==='https:'?'; Secure':'')})
   if(action==='login'){
    const {role,password,name,code}=body
    if(!(await env.LOGIN_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success) return fail('Bitte in einer Minute erneut versuchen.',429)
    if(role==='ADMIN' && !(await env.ADMIN_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success) return fail('Bitte in einer Minute erneut versuchen.',429)
    if(!['STUDENT','TEACHER','REVIEW','ADMIN'].includes(role)||!env[role]||typeof password!=='string'||await hash(password)!==await hash(env[role])) return denied()
    let id=null
    if(role==='STUDENT'&&body.create===true){
     if(typeof name!=='string'||!name.trim()||name.length>100) return fail('Bitte Vor- und Nachnamen angeben.')
     id=token()
     await query('INSERT INTO op27_dossiers (id,name,student,teacher) VALUES (?,?,?,?)',id,name.trim(),token().slice(0,16),token().slice(0,16)).run()
    } else if(!canInspect(role)){
     if(typeof code!=='string') return denied()
     const row=await query('SELECT id FROM op27_dossiers WHERE '+(role==='STUDENT'?'student':'teacher')+'=?',code.replace(/[ -]/g,'').toLowerCase()).first()
     if(!row) return denied()
     id=row.id
    }
    const key=token()
    await env.DB.batch([query('DELETE FROM op27_sessions WHERE expires<=?',now),query('INSERT INTO op27_sessions VALUES (?,?,?,?)',await hash(key),role,id,now+28800000)])
    if(pages) return reply({role,id,token:key})
    return reply({role,id},200,cookie(key,28800))
   }
   const credential=pages
    ? req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{32})$/)?.[1]
    : req.headers.get('Cookie')?.match(/(?:^|; *)op27=([^;]+)/)?.[1]
   if(!credential) return fail('Bitte erneut anmelden.',401)
   const key=await hash(credential)
   if(action==='logout'){
    await query('DELETE FROM op27_sessions WHERE token=?',key).run()
    return reply({},200,pages?{}:cookie('',0))
   }
   const session=await query('SELECT * FROM op27_sessions WHERE token=? AND expires>?',key,now).first()
   if(!session||session.role!==body.role) return fail('Bitte erneut anmelden.',401)
   const review=canInspect(session.role)
   if(action==='delete'){
    if(session.role!=='ADMIN') return fail('Kein Zugriff.',403)
    const {id,version,confirmation}=body
    if(typeof id!=='string'||!id||!Number.isInteger(version)||typeof confirmation!=='string'||!confirmation.trim())
     return fail('Bitte das Dossier und den Namen bestätigen.')
    // Only invalidate sessions when the exact confirmed revision still exists.
    const [,removed]=await env.DB.batch([
     query('DELETE FROM op27_sessions WHERE dossier IN (SELECT id FROM op27_dossiers WHERE id=? AND version=? AND name=?)',id,version,confirmation.trim()),
     query('DELETE FROM op27_dossiers WHERE id=? AND version=? AND name=?',id,version,confirmation.trim())
    ])
    if(removed.meta.changes!==1) return fail('Das Dossier wurde geändert oder entfernt oder der Name stimmt nicht. Bitte die Übersicht erneut öffnen.',409)
    return reply({deleted:true})
   }
   if(action==='codes'){
    if(!review) return fail('Kein Zugriff.',403)
    if(typeof body.id!=='string') return fail('Dossier fehlt.')
    const codes=await query('SELECT student,teacher FROM op27_dossiers WHERE id=?',body.id).first()
    return codes?reply(codes):fail('Dossier nicht gefunden.',404)
   }
   if(action==='list'&&review) return reply((await query('SELECT id,name,updated,version FROM op27_dossiers ORDER BY updated DESC').all()).results)
   if(!review&&session.dossier!==body.id) return fail('Falsches Dossier.',403)
   const row=await query('SELECT * FROM op27_dossiers WHERE id=?',body.id).first()
   if(!row) return fail('Dossier nicht gefunden.',404)
   const data=JSON.parse(row.data)
   if(action==='read'){
    const {id,name,version,updated,student,teacher}=row
    return reply({id,name,version,updated,data,...(session.role==='STUDENT'?{student,teacher}:{})})
   }
   if(action==='save'&&!review){
    for(const group of groups) if(group.owner===session.role){
     for(const [k] of group.fields){
      const value=body.data[k]??''
      if(typeof value!=='string'||value.length>6000) return fail('Maximal 6000 Zeichen pro Feld.')
      data[k]=value
     }
    }
    const result=await query('UPDATE op27_dossiers SET data=?,version=version+1,updated=CURRENT_TIMESTAMP WHERE id=? AND version=? AND version=?',JSON.stringify(data),row.id,row.version,body.version).run()
    if(!result.meta.changes) return fail('Das Dossier wurde zwischenzeitlich geändert. Eigene Eingaben kopieren und neu öffnen.',409)
    return reply({version:row.version+1})
   }
   return fail('Kein Zugriff.',403)
  } catch {return fail('Anfrage fehlgeschlagen. Bitte erneut versuchen.',500)}
}
