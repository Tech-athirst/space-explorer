import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,initialClock} from '../src/simulations/digital/clock.ts'
import {terminals} from '../src/simulations/digital/logic.ts'

const spec={inputs:['A'],outputs:[]}
const parts=[...terminals(spec),
  {kind:'COUNT',id:'C',sources:['A']},
  {kind:'DFF',id:'D',sources:['C']},
  {kind:'REG',id:'R',sources:['A','C','A']},
  {kind:'TFF',id:'T',sources:['A']},
  {kind:'JK',id:'J',sources:['A','A']}]
const run=(clock,halves)=>advance(clock,halves,parts,spec,[1])

test('rising edge samples the old counter, falling edge holds every output',()=>{
  const high=run(initialClock,1)
  assert.deepEqual(high,{high:true,edges:1,memory:{C:[1,0],D:[0],R:[1,0],T:[1],J:[1]}})
  const low=run(high,1)
  assert.equal(low.memory,high.memory)
  assert.deepEqual(low,run(initialClock,2))
  assert.deepEqual(run(low,1).memory,{C:[0,1],D:[1],R:[1,1],T:[0],J:[0]})
})

test('single step advances exactly one cycle from either clock phase',()=>{
  for(const start of [initialClock,run(initialClock,1)]){
    const end=run(start,2)
    assert.equal(end.high,start.high)
    assert.equal(end.edges,start.edges+1)
  }
})

test('delayed and batched ticks match 643 individual half periods',()=>{
  const expected=Array.from({length:643}).reduce(c=>run(c,1),initialClock)
  assert.equal(expected.edges,322)
  assert.deepEqual([1,5,34,602,1].reduce(run,initialClock),expected)
})
