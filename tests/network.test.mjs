import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bus,harness,network,panels} from '../src/simulations/network-theory/level-01.ts'
import {newAcademy,validateAcademy,chapterScores,totals} from '../src/subjects/academy.ts'
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected)
test('Network additions preserve previous chapter drafts, milestones and XP',()=>{
  const old=newAcademy()
  delete old.journey.network
  old.journey.control.completed=[1,0]
  old.journey.analog.drafts[0]=[6,300,1,1,19,37,55]
  const restored=validateAcademy(structuredClone(old))
  assert.deepEqual(restored.journey.network,newAcademy().journey.network)
  assert.deepEqual(restored.journey.analog,old.journey.analog)
  assert.deepEqual(restored.journey.control,old.journey.control)
  const score=totals(chapterScores(['signals'],restored))
  assert.equal(score.xp,300)
  assert.equal(score.total,108)
  restored.journey.network.drafts[1]=[0,150,1]
  assert.throws(()=>validateAcademy(restored))
})
test('Open, series, individual and parallel jumpers obey KCL, KVL and energy balance',()=>{
  for(let mode=0;mode<=4;mode++)for(let a=50;a<=500;a+=50){
    const {input,ia,ib,va,vb,drop,node}=harness(mode,a,300)
    close(input,[0,12/(400+a),12/(100+a*300/(a+300)),12/(100+a),.03][mode])
    close(12*input,input*drop+ia*va+ib*vb)
    close(input,mode===1?ia:ia+ib)
    if(mode)close(drop+node,12)
    if(mode===1)close(va+vb,node)
    if(mode===2)close(va,vb)
  }
})
test('Both distribution source models satisfy node and mesh equations',()=>{
  for(let r=50;r<=250;r+=25)for(let b=50;b<=400;b+=25){
    const {node,input,ia,ib}=bus(24,r,300,b,true)
    close(input,ia+ib)
    close(24,input*r+(input-ib)*300)
    close((input-ib)*300,ib*b)
    close(node,(24/r)/(1/r+1/300+1/b))
    const read=m=>network[1].measure([r,b,m]).values['Node V']
    assert.equal(read(0),read(1))
  }
})
test('Loaded superposition and equivalent sources agree, maximum transfer only at 100 ohms',()=>{
  for(let r=25;r<=400;r+=25){
    const p=panels([0,r])
    close(p.output,panels([1,r]).output+panels([2,r]).output)
    close(p.output,p.short/(1/r+1/p.resistance))
    close(p.open,9)
    close(p.resistance,100)
    assert.equal(network[2].measure([0,r]).pass,r===100)
  }
})
