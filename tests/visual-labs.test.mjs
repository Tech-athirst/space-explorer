import {test} from 'node:test'
import assert from 'node:assert/strict'
import {block,servo,runDiagram} from '../src/simulations/control-systems/blocks.ts'
import {part,analyze,transient} from '../src/simulations/analog/solver.ts'
import {join,wires} from '../src/simulations/analog/wiring.ts'
import {runBench,examples} from '../src/simulations/analog/bench.ts'
import {verify,simulate,terminals} from '../src/simulations/digital/logic.ts'
import {flightDesign} from '../src/subjects/missions/flight.ts'
import {rig,checkDiagram,damagedDiagram} from '../src/subjects/missions/guidance.ts'
import {fixture,checkCircuit,damage} from '../src/subjects/missions/electrical.ts'
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('Pin junctions feed the MNA solver independently of visual geometry',()=>{
 let p=[part('DC','v',['','0'],9),part('R','r',['','0'],1000),part('R','load',['','0'],500)]
 p=join(join(p,'v:0','r:0'),'r:0','load:0')
 assert.equal(wires(p).length,4)
 near(analyze(p).amps.v,-.027)
 assert.equal(join(p,'r:0','v:0'),p)
 near(analyze(p.map(t=>({...t,x:1,y:-300,angle:90}))).amps.load,.018)
})
test('Adjustable resistance, capacitor and inductor initial energy',()=>{
 const v=part('DC','v',['a','0'],5)
 near(analyze([v,part('VR','p',['a','0'],1000,.25)]).amps.p,.02)
 near(transient([{...part('C','c',['a','0'],.001),initial:5},part('R','r',['a','0'],1000)],1).at(-1).nodes.a,5/Math.E,.003)
 near(transient([{...part('L','l',['a','0'],1),initial:1},part('R','r',['a','0'],1)],1).at(-1).amps.l,1/Math.E,.001)
})
test('LED forward and reverse bias warnings',()=>{
 const p=structuredClone(examples.Lamp)
 near(analyze(p).amps.L1,3.1/342)
 p[2].n.reverse()
 assert.match(runBench({parts:p,selected:2,duration:.01,network:false}).warning,/Reverse-biased/)
})
const b=(kind,i,inputs=[],params={})=>block(kind,'B'+i,0,0,inputs.map(v=>'B'+v),params)
test('Separate step and sine paths, two transfer functions and two outputs',()=>{
 const r=runDiagram([b('Step',1),b('Sine',2,[],{Amplitude:'2','Angular frequency':'5'}),
   b('Transfer',3,[1]),b('Transfer',4,[2],{Numerator:'1',Denominator:'s+1'}),
   b('Sum',5,[3,4],{Signs:'++'}),b('Scope',6,[5]),b('Measurement',7,[4])])
 for(const j of [0,1,100,400,1600]){
   const t=j/200,sine=2*(Math.sin(5*t)-5*Math.cos(5*t)+5*Math.exp(-t))/26
   near(r.B7[j],sine);near(r.B6[j],sine+2.5*(1-Math.exp(-2*t)))
 }
})
test('Feedback polarity, non-unity feedback, invalid ports and singular algebraic loops',()=>{
 near(runDiagram(servo).B6.at(-1),5/6)
 const p=structuredClone(servo)
 p[4].params.Gain='.1';p[1].params.Signs='++'
 near(runDiagram(p).B6.at(-1),10*(1-Math.exp(-8)))
 assert.throws(()=>runDiagram([b('Step',1),b('Sum',2,[1,2],{Signs:'++'})]),/algebraic/)
 assert.throws(()=>runDiagram([b('Step',1),b('Scope',2,[3])]),/Connect/)
 assert.throws(()=>runDiagram([b('Step',1),b('Transfer',2,[1],{Denominator:'0'})]),/proper/)
})
test('Scalar state, delay, custom drive and impulse area',()=>{
 const r=runDiagram([b('Custom',1,[],{Samples:'0,8'}),b('Delay',2,[1]),b('State space',3,[2],{Initial:'2'}),b('Impulse',4),b('Integrator',5,[4])])
 near(r.B2[200],.75);near(r.B3[0],2);near(r.B5[1],1)
})
for(let i=0;i<18;i++)test('Reachable-state verification · '+flightDesign(i).title,()=>{
 const {parts,spec,sequential,trace}=flightDesign(i)
 assert.ok(sequential&&trace.length===10)
 assert.equal(verify(parts,spec).failed,undefined)
 assert.ok(verify(terminals(spec),spec).failed)
 const wrong=structuredClone(parts)
 wrong.find(p=>p.kind==='led').sources=[spec.inputs[0]]
 assert.ok(verify(wrong,spec).failed)
})
test('Mealy detector overlaps, ring, ripple wrap and priority abort',()=>{
 function trace(i,inputs){
   const {parts,spec}=flightDesign(i)
   let state={}
   return inputs.map(s=>{const r=simulate(parts,spec,[...s].map(Number),state);state=r.next;return r.actual.join('')})
 }
 assert.deepEqual(trace(15,['10','00','10','00','10','01','00']),['00','00','10','01','11','01','00'])
 assert.deepEqual(trace(7,['11','01','01','01','01']),['000','100','010','001','100'])
 assert.deepEqual(trace(5,Array(5).fill('1')),['000','100','010','111','000'])
 assert.deepEqual(trace(16,['100','010','000','001','000']),['001','100','110','000','001'])
})
for(let i=0;i<27;i++){
 test('Control qualification '+i,()=>{
   const {items}=rig(i)
   checkDiagram(items,items)
   if(i>=9)assert.throws(()=>checkDiagram(damagedDiagram(items,i>=18?2:1),items))
   const changed=structuredClone(items)
   changed.find(b=>b.id==='B6').inputs=['B1']
   assert.throws(()=>checkDiagram(changed,items))
 })
 for(const s of ['network','analog'])test(s+' qualification '+i,()=>{
   const {parts,window}=fixture(s,i)
   checkCircuit(parts,parts,window)
   if(i>=9)assert.throws(()=>checkCircuit(damage(parts,i>=18?2:1),parts,window))
   const altered=structuredClone(parts)
   altered[0].p[0]*=2
   assert.throws(()=>checkCircuit(altered,parts,window))
 })
}
