import assert from 'node:assert/strict'
import {test} from 'node:test'
import {operators,demoBoard,startDemo,readBoard,tickDemo} from '../src/simulations/digital/academyDemo.ts'

test('All gate selections drive the full adder and the selector chooses the correct sum',()=>{
  for(const op of operators){
    const parts=demoBoard(op)
    for(const a of [0,1])for(const b of [0,1])for(const select of [0,1]){
      const carry={AND:a&b,OR:a|b,NOT:1-a,XOR:a^b,NAND:1-(a&b),NOR:1-(a|b)}[op]
      const values=readBoard(parts,[a,b,select,1],{})
      const total=a+b+carry
      assert.equal(values.get('HA'),(a+b)%2)
      assert.equal(values.get('HA:1'),a&b)
      assert.equal(values.get('FA'),total%2)
      assert.equal(values.get('FA:1'),total>>1)
      assert.equal(values.get('MUX'),select?total%2:(a+b)%2)
    }
  }
})

test('Rising edges latch the previous stage, register holds and counter wraps',()=>{
  const parts=demoBoard('AND')
  let state=startDemo
  function cycle(bits){
    state=tickDemo(state,parts,bits,1)
    const rising=state.clock.memory
    state=tickDemo(state,parts,bits,1)
    assert.deepEqual(state.clock.memory,rising)
    return [rising.DFF,rising.REG,rising.COUNT]
  }
  assert.deepEqual(cycle([1,1,1,1]),[[1],[0,1],[0,0]])
  assert.deepEqual(cycle([1,1,1,1]),[[1],[1,1],[0,0]])
  for(const count of [[1,0],[0,1],[1,1],[0,0]]){
    assert.deepEqual(cycle([0,0,0,0]),[[0],[1,1],count])
  }
  for(let i=0;i<20;i++)cycle([0,0,0,1])
  assert.equal(state.history.length,24)
  assert.equal(state.clock.edges,26)
  assert.deepEqual(state.clock.memory.REG,[0,0])
})
