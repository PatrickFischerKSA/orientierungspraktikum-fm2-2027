import assert from 'node:assert/strict'
const origin='http://localhost:49728'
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
await post('save',{role:'TEACHER',id,version:1,data:{topic:'Nein',feedback:'Ja'}})
await post('login',{role:'REVIEW',password:process.env.REVIEW})
const result=await post('read',{role:'REVIEW',id})
assert.equal(result.data.topic,'OK')
assert.equal(result.data.feedback,'Ja')
await post('save',{...save,role:'REVIEW',version:2},403)
console.log('API OK')
