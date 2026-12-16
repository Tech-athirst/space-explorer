import {test} from 'node:test'
import assert from 'node:assert/strict'
import {library,outputKey} from '../src/simulations/digital/components.ts'
import {simulate,terminals} from '../src/simulations/digital/logic.ts'
import {connectionError,setWire} from '../src/simulations/digital/wires.ts'

function fixture(kind){
  const {inputs,outputs}=library[kind]
  const spec={inputs,outputs:outputs.map(label=>'LED_'+label)}
  const parts=terminals(spec)
  parts.push({kind,id:'G',sources:inputs})
  spec.outputs.forEach((id,i)=>{parts.find(p=>p.id===id).sources=[outputKey('G',i)]})
  return (bits,memory={})=>simulate(parts,spec,bits,memory,true)
}

// Independently tabulated rows, ordered by binary input value (leftmost first).
for(const [kind,table] of Object.entries({
  HA:'00 10 10 01',
  FA:'00 10 10 01 10 01 01 11',
  MUX:'0 0 0 1 1 0 1 1',
  DEMUX:'00 00 10 01',
  DEC:'1000 0010 0100 0001',
  ENC:'000 111 011 111 101 111 011 111 001 111 011 111 101 111 011 111',
  CMP:'010 100 001 010'
})){
  test(kind+' through output wires',()=>{
    const run=fixture(kind)
    table.split(' ').forEach((want,i)=>{
      const bits=Array.from(i.toString(2).padStart(library[kind].inputs.length,'0'),Number)
      const {actual,error}=run(bits)
      assert.equal(error,undefined)
      assert.equal(actual.join(''),want)
    })
  })
}

for(const [kind,steps] of Object.entries({
  DFF:['1:1','0:0','1:1'],
  TFF:['1:1','0:1','1:0'],
  JK:['10:1','00:1','11:0','11:1','01:0'],
  REG:['101:10','010:10','011:01','000:01'],
  COUNT:['1:10','0:10','1:01','1:11','1:00']
})){
  test(kind+' samples exactly once per edge',()=>{
    const run=fixture(kind)
    let memory={}
    for(const step of steps){
      const [inputs,expected]=step.split(':')
      const bits=Array.from(inputs,Number)
      const before=run(bits,memory)
      assert.equal(before.error,undefined)
      assert.deepEqual(before.actual,memory.G??before.actual.map(()=>0))
      memory=before.next
      assert.equal(run(bits,memory).actual.join(''),expected)
    }
  })
}

test('parallel edge, feedback and invalid clock input',()=>{
  const spec={inputs:[],outputs:['Out']}
  const parts=[{id:'X',kind:'DFF',sources:['Y']},{id:'Y',kind:'DFF',sources:['X']},
               {id:'Out',kind:'led',sources:['Y']}]
  const memory={X:[1],Y:[0]}
  assert.deepEqual(simulate(parts,spec,[],memory,true).next,{X:[0],Y:[1]})
  parts[1].sources=['']
  const invalid=simulate(parts,spec,[],memory,true)
  assert.ok(invalid.error)
  assert.deepEqual(invalid.next,memory)
})

test('wire directions, output bounds, conflict, junctions, cycle and cut',()=>{
  const spec={inputs:['A','B'],outputs:['L','R']}
  let parts=terminals(spec)
  const out={id:'A',port:-1},left={id:'L',port:0}
  assert.ok(connectionError(parts,left,out))
  assert.ok(connectionError(parts,out,{id:'B',port:-1}))
  assert.ok(connectionError(parts,{...out,port:-2},left))
  assert.equal(connectionError(parts,out,left),undefined)
  parts=setWire(parts,left,'A')
  assert.match(connectionError(parts,out,left),/Already/)
  assert.match(connectionError(parts,{id:'B',port:-1},left),/occupied/)
  parts=setWire(parts,{id:'R',port:0},'A')
  assert.deepEqual(simulate(parts,spec,[1,0]).actual,[1,1])
  parts=setWire(parts,left,'')
  const cut=simulate(parts,spec,[1,1])
  assert.ok(Number.isNaN(cut.actual[0]))
  assert.equal(cut.actual[1],1)
  parts.push({id:'N',kind:'NOT',sources:['M']},{id:'M',kind:'NOT',sources:['']})
  assert.match(connectionError(parts,{id:'N',port:-1},{id:'M',port:0}),/loop/)
})
