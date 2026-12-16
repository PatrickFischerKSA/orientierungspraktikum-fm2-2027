import assert from 'node:assert/strict'
const origin='http://localhost:'+(process.env.TEST_PORT||'49728')
let cookie=''
async function post(path,body,status=200){
 const res=await fetch(origin+'/api/'+path,{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(body)})
 cookie=res.headers.get('set-cookie')?.split(';')[0]??cookie
 const data=await res.json()
 assert.equal(res.status,status,data.error)
 return data
}
const role='STUDENT'
const {id}=await post('login',{role,password:process.env.STUDENT,create:true,name:'Lokaler Test'})
const d=await post('read',{role,id})
await post('codes',{role,id},403)
await post('read',{role,id:'anderes'},403)
const save={role,id,version:0,data:{topic:'OK',feedback:'gesperrt'}}
await post('save',save)
await post('save',save,409)
await post('logout',{})
await post('read',{role,id},401)
await post('login',{role:'TEACHER',password:process.env.TEACHER,code:d.student},401)
await post('login',{role:'TEACHER',password:process.env.TEACHER,code:d.teacher})
const t=await post('read',{role:'TEACHER',id})
assert.equal(t.data.topic,'OK')
assert.equal(t.data.feedback,undefined)
assert.equal(t.student,undefined)
await post('codes',{role:'TEACHER',id},403)
await post('codes',{role:'REVIEW',id},401)
await post('save',{role:'TEACHER',id,version:1,data:{topic:'Nein',feedback:'Ja'}})
await post('login',{role:'REVIEW',password:process.env.REVIEW})
const result=await post('read',{role:'REVIEW',id})
assert.equal(result.data.topic,'OK')
const review={role:'REVIEW',id}
assert.ok(!('student' in result || 'teacher' in result))
assert.ok((await post('list',review)).every(row=>!('student' in row || 'teacher' in row)))
const matches=codes=>assert.ok(codes.student===d.student && codes.teacher===d.teacher)
matches(await post('codes',review))
await post('codes',{...review,id:'missing'},404)
assert.equal(result.data.feedback,'Ja')
await post('save',{...save,role:'REVIEW',version:2},403)
console.log('API OK')

const pages='https://patrickfischerksa.github.io'
const endpoint=origin+'/api/'
const preflight=await fetch(endpoint+'login',{method:'OPTIONS',headers:{
 origin:pages,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,authorization'
}})
assert.equal(preflight.status,204)
assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),pages)
assert.match(preflight.headers.get('Access-Control-Allow-Headers'),/Authorization/i)
const other=await fetch(endpoint+'login',{method:'OPTIONS',headers:{origin:'https://example.org'}})
assert.equal(other.status,403)
assert.equal(other.headers.get('Access-Control-Allow-Origin'),null)
let token
async function viaPages(action,body,status=200){
 const headers={origin:pages,'Content-Type':'application/json',cookie}
 if(token) headers.Authorization='Bearer '+token
 const r=await fetch(endpoint+action,{method:'POST',headers,body:JSON.stringify(body)})
 assert.equal(r.status,status)
 assert.equal(r.headers.get('Access-Control-Allow-Origin'),pages)
 assert.equal(r.headers.get('set-cookie'),null)
 return r.json()
}
await viaPages('list',{role:'REVIEW'},401)
token=(await viaPages('login',{role,password:process.env.STUDENT,code:d.student})).token
assert.ok(token)
const current=await viaPages('read',{role,id})
assert.equal(current.data.feedback,'Ja')
await viaPages('save',{role,id,version:current.version,data:{topic:'Pages'}})
await viaPages('logout',{role})
await viaPages('read',{role,id},401)
assert.equal((await post('read',{role:'REVIEW',id})).data.topic,'Pages')
token=(await viaPages('login',{role:'REVIEW',password:process.env.REVIEW})).token
matches(await viaPages('codes',review))
await viaPages('logout',review)
await viaPages('codes',review,401)
console.log('Pages + Worker OK')

const admin={role:'ADMIN',id}
await viaPages('login',{role:'ADMIN',password:process.env.REVIEW},401)
token=(await viaPages('login',{role:'ADMIN',password:process.env.ADMIN})).token
assert.ok(token)
assert.ok((await viaPages('list',admin)).some(x=>x.id===id))
const entry=await viaPages('read',admin)
assert.equal(entry.data.topic,'Pages')
assert.equal(entry.data.feedback,'Ja')
matches(await viaPages('codes',admin))
await viaPages('save',{...admin,version:entry.version,data:{}},403)
// A second dossier with the same name must survive.
const sibling=await post('login',{role,password:process.env.STUDENT,create:true,name:entry.name})
const otherId=sibling.id
const before=await viaPages('list',admin)
const deletion={...admin,version:entry.version,confirmation:entry.name}
await post('delete',{...deletion,role},403)
await post('delete',{...deletion,role:'ADMIN'},401)
await post('login',{role:'TEACHER',password:process.env.TEACHER,code:d.teacher})
await post('delete',{...deletion,role:'TEACHER'},403)
await post('login',{role:'REVIEW',password:process.env.REVIEW})
await post('delete',{...deletion,role:'REVIEW'},403)
await post('login',{role,password:process.env.STUDENT,code:d.student})
await viaPages('delete',{...deletion,confirmation:''},400)
await viaPages('delete',{...deletion,confirmation:'Anderer Name'},409)
await viaPages('delete',{...deletion,version:entry.version-1},409)
await post('read',{role,id})
assert.ok((await viaPages('delete',deletion)).deleted)
await post('read',{role,id},401)
await viaPages('read',admin,404)
await viaPages('codes',admin,404)
await viaPages('delete',deletion,409)
await post('login',{role,password:process.env.STUDENT,code:d.student},401)
await post('login',{role:'TEACHER',password:process.env.TEACHER,code:d.teacher},401)
const after=await viaPages('list',admin)
assert.equal(after.length,before.length-1)
assert.ok(after.some(x=>x.id===otherId))
console.log('Single deletion OK')
await viaPages('logout',admin)
await viaPages('codes',admin,401)
console.log('Admin OK')
