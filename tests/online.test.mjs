import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createApi} from '../server/api.mjs'
import {bank,advanced} from '../questions/duels.ts'
import {sequence,route} from '../src/subjects/route.ts'
import {newAcademy} from '../src/subjects/academy.ts'
import {chapters,levels} from '../src/subjects/chapters.ts'
import {experiments} from '../src/simulations/chapterLabs.ts'

test('Linear order preserves existing grades and lists every challenge and duel',()=>{
  let total=0
  for(const [i,s] of route.entries()){
    const catalog=readFileSync('questions/'+(i+1)+'-'+s+'.md','utf8')
    for(const [q] of [...bank[s],...advanced[s]])assert.ok(catalog.includes(q))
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
  const [a,b,c]=await Promise.all(['TestA','TestB','TestC'].map(name=>call('register',{name,password:name+' longer password'})))
  assert.ok(a.cookie.startsWith('__Host-pilot='))
  await call('register',{name:'testa'},'',400)
  await call('login',{name:a.name,password:b.name+' longer password'},'',400)
  await call('me',{},a.cookie,400,'https://other.test')
  const auth=await call('login',{name:a.name,password:a.name+' longer password'})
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
    assert.equal(start.tier,'Core')
    assert.ok(route.includes(start.subject))
    if(subject!=='random')assert.equal(start.subject,subject)
    await act(c,'join',{},400)
    await act(c,'poll',{},400)
    await act(a,'answer',{index:0,value:1},400)
    now+=5000
    if(subject==='random'){
      now+=300000
      await act(a,'answer',{index:0,value:1},400)
      assert.deepEqual((await act(a,'poll')).scores,[0,0])
    }else{
      const prompts=new Set()
      for(let index=0;index<4;index++){
        const r=await act(a,'poll')
        assert.equal(r.prompt,(await act(b,'poll')).prompt)
        assert.equal(r.review,undefined)
        prompts.add(r.prompt)
        const value=bank[subject].find(([q])=>q===r.prompt)[1]
        await act(a,'answer',{index,value})
        await act(a,'answer',{index,value},400)
        await act(b,'answer',{index,value:value+1})
      }
      assert.equal(prompts.size,4)
      assert.equal((await act(a,'poll')).project,0)
      await act(a,'answer',{index:4,value:1},400)
      await act(a,'answer',{index:4,parts:[]},400)
      await act(a,'answer',{index:4,parts:solution(subject,0)})
      now+=300000
      assert.deepEqual((await act(a,'poll')).scores,[5,0])
      assert.equal((await act(b,'poll')).review.length,5)
    }
    now+=17*60000
    await act(a,'poll',{},400)
  }
  const result=await call('me',{},a.cookie)
  assert.ok(result.user.rating>1000)
  assert.equal(result.user.wins,4)
  assert.equal(result.user.played,5)
  assert.equal(result.leaders[0].name,a.name)
  await call('logout',{},a.cookie)
  assert.equal((await call('me',{},a.cookie)).user,null)
  now+=8*86400000
  assert.equal((await call('me',{},b.cookie)).user,null)
})

import {digest} from '../server/auth.mjs'
import {match} from '../server/match.mjs'

test('Existing account migration, password rotation, one-use recovery and Google identity separation',async t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const sql=(q,...args)=>db.prepare(q).all(...args)
  db.exec('CREATE TABLE pilots(name TEXT PRIMARY KEY COLLATE NOCASE,secret TEXT NOT NULL,wins INTEGER DEFAULT 0,played INTEGER DEFAULT 0,backup TEXT,revision INTEGER DEFAULT 0)')
  const name='Pilot',password='a'.repeat(32),newPassword='a much longer passphrase'
  sql('INSERT INTO pilots(name,secret,wins,backup) VALUES(?,?,4,?)',name,await digest(password),'saved')
  const api=createApi(sql,run=>run(),Date.now,'client',async token=>token==='valid'?'subject':null)
  async function call(action,body={},cookie='',status=200){
    const response=await api(new Request('https://test.local/api/'+action,{method:'POST',headers:{origin:'https://test.local','content-type':'application/json',cookie},body:JSON.stringify({name,...body})}))
    const data=await response.json()
    assert.equal(response.status,status,action+' '+data.error)
    return {...data,cookie:response.headers.get('set-cookie')?.split(';')[0]}
  }
  const old=await call('login',{password})
  assert.equal((await call('me',{},old.cookie)).user.legacy,1)
  const changed=await call('change',{password,newPassword})
  assert.ok(changed.recovery)
  assert.equal((await call('me',{},old.cookie)).user,null)
  await call('login',{password},'',400)
  await call('login',{password:newPassword})
  const reset={code:changed.recovery,newPassword:'second valid passphrase'}
  await call('reset',{...reset,code:'wrong'},'',400)
  const recovered=await call('reset',reset)
  assert.notEqual(recovered.recovery,changed.recovery)
  await call('reset',reset,'',400)
  assert.equal((await call('me',{},changed.cookie)).user,null)
  const login=await call('login',{password:reset.newPassword})
  assert.equal((await call('download',{},login.cookie)).backup,'saved')
  assert.equal((await call('me',{},login.cookie)).user.wins,4)
  await call('register',{name:'short',password:'tiny'},'',400)
  await call('google',{credential:'bad'},'',400)
  await call('google',{credential:'valid'},'',400)
  await call('google',{credential:'valid',name:'Other'})
  assert.equal((await call('google',{credential:'valid'})).name,'Other')
  assert.equal(sql('SELECT rating FROM pilots WHERE name=?',name)[0].rating,1000)
})

test('Elo thresholds select shared advanced prompts and apply a result once',t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const sql=(q,...args)=>db.prepare(q).all(...args)
  createApi(sql,run=>run())
  db.exec("INSERT INTO pilots(name,secret) VALUES ('P1','x'),('P2','x')")
  for(const subject of route)for(const [rating,count] of [[1099,0],[1100,2],[1200,4]]){
    sql('UPDATE pilots SET rating=?',rating)
    const {code}=match(sql,'create',{subject},'P1',100)
    match(sql,'join',{code},'P2',100)
    const qs=JSON.parse(sql('SELECT data FROM rooms WHERE code=?',code)[0].data).questions
    assert.equal(qs.filter(([q])=>advanced[subject].some(([s])=>q===s)).length,count)
    assert.equal(new Set(qs.map(q=>q[0])).size,5)
    for(const [index,[,value]] of qs.slice(0,4).entries()){
      match(sql,'answer',{code,index,value},'P1',5200)
      match(sql,'answer',{code,index,value:value+1},'P2',5200)
    }
    const level=count/2
    assert.equal(match(sql,'poll',{code},'P2',5300).project,level)
    for(const name of ['P1','P2'])match(sql,'answer',{code,index:4,parts:solution(subject,level)},name,5400)
    const result=match(sql,'poll',{code},'P1',5500)
    assert.deepEqual(result.scores,[5,1])
    assert.deepEqual(result.delta,[16,-16])
    assert.equal(sql("SELECT rating FROM pilots WHERE name='P1'")[0].rating,rating+16)
  }
})

import {fixtures,beacon,gradeBuild} from '../src/subjects/duelProjects.ts'
import {terminals} from '../src/simulations/digital/logic.ts'
import {fixture} from '../src/subjects/missions/electrical.ts'
import {rig} from '../src/subjects/missions/guidance.ts'
function solution(subject,level){
  if(subject==='control')return rig(fixtures.control[level]).items
  if(subject!=='digital')return fixture(subject,fixtures[subject][level]).parts
  const parts=terminals(beacon(level))
  const lamp=parts.at(-1)
  function add(kind,id,...sources){parts.push({id,kind,sources,x:0,y:0});lamp.sources=[id]}
  add(level?'AND':'XOR','G1','A','B')
  if(level===1)add('OR','G2','G1','C')
  if(level===2){
    add('OR','G2','A','B')
    add('AND','G3','G2','C')
    add('OR','G4','G1','G3')
  }
  return parts
}
test('Mismatched connected designs do not earn a project point',()=>{
  for(const s of route){
    const parts=solution(s,0)
    if(s==='digital')parts.at(-1).kind='AND'
    else if(s==='control')parts.find(p=>p.id==='B6').inputs=['B1']
    else parts.at(-1).n=['a','0']
    assert.throws(()=>gradeBuild(s,0,parts))
  }
})

test('Public searches pair compatible pilots once and keep numbered private rooms separate',t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const sql=(q,...args)=>db.prepare(q).all(...args)
  createApi(sql,run=>run())
  let now=1000
  const tickets={}
  for(const name of ['A','B','C','D','E','F']){
    sql("INSERT INTO pilots(name,secret) VALUES(?,'test')",name)
    tickets[name]=crypto.randomUUID()
  }
  const find=(name,subject)=>match(sql,'find',{subject,ticket:tickets[name]},name,now)
  const cancel=name=>match(sql,'cancel',{ticket:tickets[name]},name,now)
  const invite=match(sql,'create',{subject:'analog'},'E',now)
  assert.match(invite.code,/^[0-9]{8}$/)
  assert.ok(find('A','analog').waiting)
  assert.ok(find('A','analog').waiting)
  assert.ok(find('B','digital').waiting)
  const {code}=find('C','analog')
  assert.match(code,/^[0-9]{8}$/)
  assert.notEqual(invite.code,code)
  assert.equal(find('A','analog').code,code)
  assert.equal(cancel('A').code,code)
  const room=match(sql,'poll',{code},'A',now)
  assert.deepEqual(room.names,['A','C'])
  assert.equal(room.subject,'analog')
  assert.throws(()=>match(sql,'join',{code},'D',now))
  assert.equal(match(sql,'poll',invite,'E',now).start,0)
  cancel('B')
  assert.ok(find('D','random').waiting)
  now+=16000
  assert.ok(find('F','digital').waiting)
  const other=find('B','random')
  assert.equal(match(sql,'poll',other,'B',now).subject,'digital')
  assert.equal(find('F','digital').code,other.code)
  sql('UPDATE rooms SET code=? WHERE code=?','A123BC456D',invite.code)
  assert.equal(match(sql,'join',{code:'A123BC456D'},'D',now).subject,'analog')
})
