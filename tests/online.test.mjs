import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createApi} from '../server/api.mjs'
import {bank} from '../questions/duels.ts'
import {sequence,route} from '../src/subjects/route.ts'
import {newAcademy} from '../src/subjects/academy.ts'
import {chapters,levels} from '../src/subjects/chapters.ts'
import {experiments} from '../src/simulations/chapterLabs.ts'

test('Linear order preserves existing grades and lists every challenge and duel',()=>{
  let total=0
  for(const [i,s] of route.entries()){
    const catalog=readFileSync('questions/'+(i+1)+'-'+s+'.md','utf8')
    for(const [q] of bank[s])assert.ok(catalog.includes(q))
    for(const c of chapters){
      const a=newAcademy()
      const rows=levels(s,c)
      total+=rows.length
      assert.equal(sequence(s,c,false,a).filter(r=>!r.locked).length,1)
      for(const row of rows){
        assert.ok(catalog.includes('### '+(c+1)+'.'+row.number+' · '))
        if(row.id===1)continue
        assert.equal(sequence(s,c,true,a).find(r=>!r.passed).id,row.id)
        a.marks[s+'-'+c+'-'+row.id]=90
      }
      assert.ok(sequence(s,c,true,a).every(r=>r.passed&&!r.locked))
    }
  }
  assert.equal(total,135)
})
test('Flight faults and repaired systems use the actual lab models',()=>{
  for(const [s,fault,repair] of [['network',[1,100],[0,100]],['analog',[105,1,1],[50,1,1]],['control',[0,1],[1,1]]]){
    assert.equal(experiments[s][2].measure(fault).pass,false)
    assert.equal(experiments[s][2].measure(repair).pass,true)
  }
})
test('Independent pilot sessions, backups, head-to-head round, timeout and replay protection',async t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  let now=10**10
  const sql=(q,...args)=>db.prepare(q).all(...args)
  const api=createApi(sql,run=>run(),()=>now)
  const origin='https://academy.test'
  async function call(op,body={},cookie='',expected=200,site=origin){
    const r=await api(new Request(origin+'/api/'+op,{method:'POST',headers:{origin:site,'content-type':'application/json',cookie},body:JSON.stringify(body)}))
    const data=await r.json()
    assert.equal(r.status,expected,op+' '+data.error)
    return {...data,cookie:r.headers.get('set-cookie')?.split(';')[0]}
  }
  const [a,b,c]=await Promise.all(['TestA','TestB','TestC'].map(name=>call('register',{name})))
  assert.ok(a.cookie.startsWith('__Host-pilot='))
  await call('register',{name:'testa'},'',400)
  await call('login',{name:a.name,secret:b.secret},'',400)
  await call('me',{},a.cookie,400,'https://other.test')
  const auth=await call('login',{name:a.name,secret:a.secret})
  assert.equal((await call('me',{},auth.cookie)).user.name,a.name)
  const save=JSON.stringify({version:3,progress:{completed:[]}})
  await call('upload',{name:a.name,save,revision:0},a.cookie)
  await call('upload',{name:a.name,save,revision:0},a.cookie,400)
  await call('download',{name:a.name},b.cookie,401)
  assert.equal((await call('download',{name:a.name},auth.cookie)).backup,save)
  const run=(p,op,extra={},status)=>call(op,{name:p.name,...extra},p.cookie,status)
  for(const subject of [...route,'random']){
    const {code}=await run(a,'create',{subject})
    const act=(p,op,params,status)=>run(p,op,{code,...params},status)
    assert.equal((await act(a,'poll')).prompt,undefined)
    const start=await act(b,'join')
    assert.ok(route.includes(start.subject))
    if(subject!=='random')assert.equal(start.subject,subject)
    await act(c,'join',{},400)
    await act(c,'poll',{},400)
    await act(a,'answer',{index:0,value:1},400)
    now+=5000
    if(subject==='random'){
      now+=90000
      await act(a,'answer',{index:0,value:1},400)
      assert.deepEqual((await act(a,'poll')).scores,[0,0])
    }else{
      const prompts=new Set()
      for(let index=0;index<5;index++){
        const r=await act(a,'poll')
        assert.equal(r.prompt,(await act(b,'poll')).prompt)
        assert.equal(r.review,undefined)
        prompts.add(r.prompt)
        const value=bank[subject].find(([q])=>q===r.prompt)[1]
        await act(a,'answer',{index,value})
        await act(a,'answer',{index,value},400)
        await act(b,'answer',{index,value:value+1})
      }
      assert.equal(prompts.size,5)
      assert.deepEqual((await act(a,'poll')).scores,[5,0])
      assert.equal((await act(b,'poll')).review.length,5)
    }
    now+=17*60000
    await act(a,'poll',{},400)
  }
  const result=await call('me',{},a.cookie)
  assert.equal(result.user.wins,4)
  assert.equal(result.user.played,5)
  assert.equal(result.leaders[0].name,a.name)
  await call('logout',{},a.cookie)
  assert.equal((await call('me',{},a.cookie)).user,null)
  now+=8*86400000
  assert.equal((await call('me',{},b.cookie)).user,null)
})
