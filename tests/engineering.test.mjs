import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze,transient,part,device} from '../src/simulations/analog/solver.ts'
import {runBench,examples} from '../src/simulations/analog/bench.ts'
import {initial,response,parse} from '../src/simulations/control-systems/transfer.ts'
import {design} from '../src/subjects/missions/digital.ts'
import {verify,terminals,vectors} from '../src/simulations/digital/logic.ts'
import {assess,calibration} from '../src/subjects/missions/model.ts'
import {missions as analog} from '../src/subjects/missions/analog.ts'
import {missions as network} from '../src/subjects/missions/network.ts'
import {missions as control} from '../src/subjects/missions/control.ts'
import {newAcademy,chapterScores,totals,validateAcademy} from '../src/subjects/academy.ts'
const close=(v,t,eps=1e-6)=>assert.ok(Math.abs(v-t)<eps,v+' expected '+t)
test('BJT operating points and collector load limit',()=>{
 const parts=structuredClone(examples.BJT)
 for(const beta of [50,100,150,300]){
   parts[3].p[0]=beta
   const f=analyze(parts)
   close(f.amps.Q1,Math.min(beta*.00004,.01180328))
   close(f.nodes.c,12-1000*f.amps.Q1)
 }
})
test('MOS threshold, diode knee, Zener and opposite polarities',()=>{
 const m=structuredClone(examples.MOSFET),a=analyze(m)
 m[3].p[0]=2
 assert.ok(analyze(m).amps.M1<a.amps.M1)
 const d=part('D','d',['a','b'])
 close(device(d,.8,0).i,.02)
 d.p[0]=.9
 assert.ok(device(d,.8,0).i<1e-7)
 close(device(part('Z','z',[]),-5.2,0).i,-.02)
 for(const [n,p,g] of [['NPN','PNP',.705],['NMOS','PMOS',3]])close(device(part(n,'x',[]),5,g).i,-device(part(p,'x',[]),-5,-g).i)
})
test('RC and RL from rest agree with exponential at one time constant',()=>{
 close(transient(examples.RC,.001).at(-1).nodes.b,5*(1-Math.exp(-1)),.003)
 close(transient(examples.RL,.001).at(-1).amps.L1,.5*(1-Math.exp(-1)),.0003)
})
test('Divider and solar equivalent, conservation, invalid net',()=>{
 close(analyze(examples.Divider).nodes.b,8)
 const {steps,f}=runBench({parts:examples.Solar,duration:.01,network:true,selected:4})
 close(f.nodes.c,4.5)
 close(f.amps.R1+f.amps.R2,f.amps.R3)
 assert.match(steps.join(' '),/9 V.*100 Ω.*0.09 A.*0.2025 W/)
 assert.ok(steps.filter(s=>s.includes('KVL')).length===2)
 assert.throws(()=>analyze([part('R','R',['a','b'])]))
})
test('Transistor, rectifier and linear presets converge over full window',()=>{
 for(const parts of Object.values(examples))assert.equal(runBench({parts,duration:.01,selected:parts.length-1,network:false}).t.length,400)
})
test('Polynomial parsing and causality',()=>{
 assert.deepEqual(parse('2s^3 - s + 1e-3'),[2,0,-1,.001])
 assert.deepEqual(parse('1, 2, 3'),[1,2,3])
 for(const den of ['0','1/2','s^-2','s+'])assert.throws(()=>response({...initial,den}))
 assert.throws(()=>response({...initial,num:'s^3'}))
})
test('Step, ramp, impulse, sinusoid, custom interpolation and square',()=>{
 const m={...initial,num:'1',den:'s+1'}
 const a=response(m)
 close(a.output[100],1-Math.exp(-1))
 close(a.rise,Math.log(9),.011);close(a.settle,Math.log(50),.011)
 close(a.error,0);close(a.overshoot,0)
 close(response({...m,wave:'Impulse'}).output[100],Math.exp(-1))
 close(response({...m,wave:'Ramp'}).output[100],Math.exp(-1))
 close(response({...m,wave:'Sine',hz:1/(2*Math.PI)}).output[100],(Math.sin(1)-Math.cos(1)+Math.exp(-1))/2)
 close(response({...m,wave:'Square'}).output[50],1-Math.exp(-.5))
 close(response({...m,wave:'Custom',custom:'0,8'}).output[100],Math.exp(-1))
 close(response({...m,state:'2'}).output[0],2)
})
test('Feedback and PI, stability and underdamped peak',()=>{
 const m={...initial,num:'1',den:'s+1',closed:true}
 close(response(m).error,.5)
 close(response({...m,hn:'2'}).error,2/3)
 close(response({...m,i:1}).error,0)
 close(response({...initial,num:'4',den:'s^2+2s+4'}).overshoot,100*Math.exp(-Math.PI/Math.sqrt(3)),.01)
 assert.equal(response({...initial,den:'s-1'}).stability,'Unstable')
 close(response({...initial,p:2,i:1,d:.5,closed:true}).error,0)
})
const marks={}
for(const s of ['digital','analog','network','control'])for(let i=0;i<24;i++){
 const c=i>>3,l=i%8+2
 marks[s+'-'+c+'-'+l]=100
 test(s+' chapter '+(c+1)+' level '+l+' solution and rejection',()=>{
   if(s==='digital'){
     const d=design(i)
     assert.equal(verify(d.parts,d.spec).failed,undefined)
     assert.ok(verify(terminals(d.spec),d.spec).failed)
     assert.ok(vectors(d.spec).every(t=>t.expected.every(v=>v===1||v===0)))
     if(i===19)assert.deepEqual(d.spec.target(1,1,1,1),[0,1])
   }else{
     const m={analog,control,network}[s][i]
     assert.ok(assess(m,...m.design,c).pass)
     assert.ok(!assess(m,...calibration(m,i),c).pass)
     assert.ok(m.solve(m.design[0]*.9,m.design[1]*1.1).every(Number.isFinite))
   }
   for(const j of [0,1])assert.ok(readFileSync('public/audio/dialogues/'+s+'-mission-'+i+'-'+j+'.ogg').includes('OpusHead'))
 })
}
test('Expanded save rehydrates and preserves all 96 marks',()=>{
 const a=validateAcademy({...newAcademy(),marks})
 const score=totals(chapterScores([],a))
 assert.equal(score.passed,96);assert.equal(score.max,17150);assert.equal(score.xp,14400)
})

test('Independent mission benchmarks for divider, transistor, gain, cooling, poles and descent',()=>{
 const cases=[
   [network[0],100,100,[4,40]],[network[6],100,100,[50,250]],
   [network[11],12,15,[50,35]],[network[19],5,20,[80,12.8]],
   [analog[4],100,40,[4,8]],[analog[6],10,10,[.4,20]],
   [analog[15],1,10,[7,95]],[analog[23],10,5,[40,200]],
   [control[1],4,2,[2,3]],[control[10],2,5,[-1,2]],
   [control[17],2,16,[1,100*Math.exp(-Math.PI*3/Math.sqrt(55))]],
   [control[23],36.2,10,[16,144.8]]
 ]
 for(const [m,x,y,expected] of cases)m.solve(x,y).forEach((v,j)=>close(v,expected[j]))
})
test('Every subject introduction and field question has local audio',()=>{
 for(const s of ['digital','analog','network','control']){
  for(let j=0;j<4;j++){
   for(const prefix of s!=='digital'&&j<3?['story','cadet']:['story']){
    const clip=readFileSync('public/audio/dialogues/'+prefix+'-'+s+'-'+j+'.ogg')
    assert.ok(clip.length>3000&&clip.includes('OpusHead'))
   }
  }
 }
})
