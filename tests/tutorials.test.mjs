import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {allowed,unlocked,chapterScores,newAcademy,validateAcademy} from '../src/subjects/academy.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {tutorials} from '../src/subjects/tutorials.ts'
import {verify,terminals} from '../src/simulations/digital/logic.ts'
import {extraDigital} from '../src/subjects/missions/additional.ts'
import {rig,checkDiagram,damagedDiagram} from '../src/subjects/missions/guidance.ts'
import {fixture,checkCircuit,damage} from '../src/subjects/missions/electrical.ts'

test('Earlier saves keep grades and need training even with a saved challenge',()=>{
  const old=newAcademy()
  delete old.training
  old.marks['digital-0-2']=95
  old.activity={subject:'digital',chapter:0,level:2}
  const migrated=validateAcademy(old)
  assert.deepEqual(migrated.training,{})
  assert.deepEqual(migrated.marks,old.marks)
  assert.equal(allowed(chapterScores([],migrated),migrated,'digital',0),false)
  assert.equal(allowed(chapterScores([],migrated),migrated,'network',2),true)
  assert.throws(()=>validateAcademy({...old,training:{'control-1':6}}))
})
for(const [s,plans] of Object.entries(tutorials))test(s+' independent checkpoints and twelve-challenge prerequisites',()=>{
  assert.equal(plans.length,3)
  let a=newAcademy()
  const rows=()=>chapterScores(lessons.map(l=>l.id),a)
  for(const [c,plan] of plans.entries()){
    const id=s+'-'+c
    assert.equal(plan.practice.length,3)
    assert.equal(plan.steps.length,3)
    assert.ok(readFileSync('public/audio/dialogues/'+s+'-mission-'+plan.clip+'-1.ogg').includes('OpusHead'))
    assert.ok(unlocked(rows(),a,s,c))
    for(let step=0;step<=5;step++){
      a.training[id]=step
      a=validateAcademy(JSON.parse(JSON.stringify(a)))
      assert.equal(allowed(rows(),a,s,c),step===5)
    }
    if(s!=='digital')a.journey[s].completed.push(c)
    for(let n=2;n<=12;n++){
      if(c<2)assert.ok(!unlocked(rows(),a,s,c+1))
      a.marks[id+'-'+n]=90
    }
    assert.equal(rows().find(r=>r.stage===c&&r.subject===s).passed,12)
  }
})
for(let i=0;i<9;i++)test('Supplemental designs '+i+' accept references and reject incomplete builds',()=>{
  const d=extraDigital(i)
  assert.equal(d.sequential,i>=3)
  assert.equal(verify(d.parts,d.spec).failed,undefined)
  assert.ok(verify(terminals(d.spec),d.spec).failed)
  const {parts,window}=fixture('analog',27+i),{items}=rig(27+i)
  checkCircuit(parts,parts,window)
  checkDiagram(items,items)
  assert.throws(()=>checkCircuit(damage(parts,i<6?1:2),parts,window))
  assert.throws(()=>checkDiagram(damagedDiagram(items,i<6?1:2),items))
})
