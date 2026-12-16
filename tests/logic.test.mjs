import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gates,terminals,verify,vectors} from '../src/simulations/digital/logic.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {designs} from './circuits.mjs'
for(const [kind,expected] of Object.entries({AND:'0001',OR:'0111',NOT:'1100',XOR:'0110',XNOR:'1001',NAND:'1110',NOR:'1000'})){
  test(kind,()=>assert.equal([0,1,2,3].map(n=>gates[kind](n>>1,n%2)).join(''),expected))
}
for(const [i,l] of lessons.entries()){
  test(l.title,()=>{
    const [chips,out]=designs[i]
    const parts=terminals(l)
    assert.ok(verify(parts,l).failed)
    chips.forEach((str,j)=>{
      const [kind,...sources]=str.split(' ')
      parts.push({id:'G'+(j+1),kind,sources})
    })
    l.outputs.forEach((id,j)=>parts.find(p=>p.id===id).sources=[out[j]])
    assert.equal(verify(parts,l).failed,undefined)
    if(i===7||i===8)assert.equal(vectors(l).map(r=>r.expected.join('')).join(' '),
      i===7?'00 10 10 01':'00 10 10 01 10 01 01 11')
  })
}
test('feedback and disconnected logic fail safely',()=>{
  const l=lessons[3],parts=terminals(l)
  parts.push({id:'G1',kind:'NOT',sources:['G1']})
  parts[1].sources=['G1']
  assert.match(verify(parts,l).failed.error,/loop/)
  parts[1].sources=['A']
  assert.ok(verify(parts,l).failed)
})
