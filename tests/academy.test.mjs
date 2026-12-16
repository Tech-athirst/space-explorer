import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newAcademy,attempt,initialValues,scoreRows,totals,validateAcademy} from '../src/subjects/academy.ts'
import {transmissions} from '../src/subjects/transmissions.ts'
import {labs} from '../src/simulations/legacy/fieldLabs.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
const answers={
  analog:[[1,300],[300,300],[2,20],[1,6],[50],[4,1,3],[16,3],[8],[16,8,4]],
  control:[[1,8],[2,1],[1,5],[.7,3],[4],[5],[4],[2,1,0],[3,7,2,3]]
}

for(const track of ['analog','control']){
  for(const [i,lab] of labs[track].entries()){
    test(track+' • '+lab.title,()=>{
      const path={...newAcademy()[track],view:'lab',current:i,passed:i}
      assert.equal(attempt(track,path),null)
      const answer=answers[track][i]
      path.drafts[i]=answer
      const result=attempt(track,path)
      assert.equal(result.path.passed,i+1)
      assert.equal(result.xp,100+50*Math.floor(i/3))
      assert.equal(attempt(track,{...result.path,view:'lab'}).xp,0)
      if(i>0)assert.equal(attempt(track,{...path,passed:i-1}),null)
      for(const params of [answer,initialValues(track,i),lab.controls.map(c=>c[1]),lab.controls.map(c=>c[2])]){
        const r=lab.measure(params)
        assert.ok(r.traces.every(t=>t.data.length>1&&t.data.every(Number.isFinite)))
      }
    })
  }
  test(track+' has recorded stage and final dialogue',()=>{
    assert.equal(transmissions[track].length,4)
    transmissions[track].forEach((lines,i)=>lines.forEach((line,j)=>{
      const clip=readFileSync(new URL('../public/audio/dialogues/'+track+'-'+i+'-'+j+'.ogg',import.meta.url))
      assert.ok(line.length>0&&clip.includes('OpusHead')&&clip.length>3000)
    }))
  })
}
test('Rankings use actual completions and digital XP weights',()=>{
  const a=newAcademy()
  assert.equal(totals(scoreRows([],a)).xp,0)
  a.analog.passed=3
  a.control.passed=4
  const rows=scoreRows(['signals'],a)
  assert.equal(rows.length,9)
  assert.equal(totals(rows).xp,800)
  assert.equal(totals(rows).stages,3)
  assert.equal(totals(rows).percent,29)
  a.analog.passed=a.control.passed=9
  assert.deepEqual(totals(scoreRows(lessons.map(l=>l.id),a)),{xp:4100,max:4100,passed:28,total:28,percent:100,stages:9})
})
test('Damaged path settings cannot unlock stages or restore invalid dials',()=>{
  const a=newAcademy()
  a.analog.current=8
  assert.throws(()=>validateAcademy(a))
  a.analog.current=0
  a.control.drafts[0]=[0,-1]
  assert.throws(()=>validateAcademy(a))
})
