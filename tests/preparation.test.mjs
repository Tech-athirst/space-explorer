import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {createServer} from 'vite'
import {subjects} from '../src/subjects/academy.ts'
import {chapters,levels,digitalChapter,challenge,nextChallenge} from '../src/subjects/chapters.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {preparation} from '../src/subjects/preparation.ts'

test('Every challenge teaches a distinct concept with an example before mounting the task',async()=>{
  const server=await createServer({server:{middlewareMode:true,ws:false},optimizeDeps:{noDiscovery:true}})
  try{
    const {BeforeChallenge}=await server.ssrLoadModule('/src/components/Academy/BeforeChallenge.tsx')
    const {default:Tutorial}=await server.ssrLoadModule('/src/components/Academy/Tutorial.tsx')
    const examples=new Set()
    for(const subject of subjects)for(const chapter of chapters){
      const rows=levels(subject,chapter)
      assert.equal(rows[0].id,1)
      assert.deepEqual(rows.map(r=>r.id).sort((a,b)=>a-b),rows.map(r=>r.number))
      for(const {id:level,number} of rows){
        const activity={subject,chapter,level}
        assert.equal(challenge(activity).number,number)
        assert.equal(nextChallenge(activity),rows[number]?.id)
        const [concept,example]=preparation(activity)
        assert.ok(concept&&example&&!examples.has(example),JSON.stringify(activity))
        examples.add(example)
        const page=render(createElement(BeforeChallenge,{activity},'QUESTION'))
        assert.ok(page.includes('Challenge '+number+'<'))
        if(subject==='analog'&&chapter===0&&level===6){
          assert.match(page,/bipolar junction transistor/)
          assert.match(page,/3000 µA/)
          assert.match(page,/3.00 mA/)
          assert.match(page,/9.00 V/)
        }
        assert.match(page,/Worked example/)
        assert.match(page,/Start challenge/)
        assert.doesNotMatch(page,/QUESTION/)
      }
      if(subject==='network')continue
      const resume=render(createElement(Tutorial,{subject,c:chapter,saved:4}))
      assert.match(resume,/Before practice/)
      assert.match(resume,/Start practice/)
      assert.doesNotMatch(resume,/Check practice/)
      if(subject==='analog'&&chapter===0){
        assert.match(resume,/KVL/)
        assert.match(resume,/KCL/)
        assert.doesNotMatch(resume,/BJT|transistor|diode/i)
        const sequence=rows.map(r=>r.title).join(' → ')
        assert.match(sequence,/KVL.*KCL.*Diode.*BJT bias.*BJT switch.*MOSFET.*Operational amplifiers/)
      }
    }
    for(const [index,lesson] of lessons.entries()){
      const activity={subject:'digital',chapter:digitalChapter(index),level:1}
      const page=render(createElement(BeforeChallenge,{activity,lab:{lesson,index},flight:activity.chapter>0},'QUESTION'))
      assert.match(page,/Bench example/)
      assert.doesNotMatch(page,/QUESTION/)
    }
  }finally{await server.close()}
})

test('Analog law and MOSFET targets are reachable on the slider grids',async()=>{
  const {bus}=await import('../src/simulations/network-theory/level-01.ts')
  const {examples}=await import('../src/simulations/analog/bench.ts')
  const {analyze}=await import('../src/simulations/analog/solver.ts')
  assert.equal(bus(6,500,1000,1000,true).node,3)
  const circuit=bus(9,600,1000,1500,true)
  assert.equal(circuit.drop,4.5)
  assert.equal(circuit.ib,.003)
  assert.ok(Math.abs(circuit.input-circuit.ia-circuit.ib)<1e-9)
  const drain=v=>analyze(examples.MOSFET.map(p=>p.id==='V2'?{...p,p:[v]}:p)).nodes.d
  assert.equal(drain(0),10)
  assert.ok(drain(4)<2)
})
