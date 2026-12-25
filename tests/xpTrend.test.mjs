import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'
import {xpTrend} from '../src/services/xpTrend.ts'

test('XP stays flat between actual award times and does not mutate the saved order',()=>{
  const events=Object.freeze([{at:5000,xp:400},{at:1000,xp:100},{at:2000,xp:200}])
  const chart=xpTrend(events)
  assert.equal(chart.path,'M0 75 H25 V50 H100 V0')
  assert.deepEqual(chart.ticks.map(t=>t.xp),[0,100,200,300,400])
  assert.deepEqual(chart.times.map(t=>t.at),[1000,2000,3000,4000,5000])
  assert.equal(events[0].at,5000)
})

test('Undated, single, simultaneous and high XP balances stay within the axes',()=>{
  assert.equal(xpTrend([]),null)
  for(const total of [0,1,75,150,625,21200]){
    const event={at:1700000000000,xp:total}
    const single=xpTrend([event])
    assert.equal(single.points[0].x,50)
    assert.equal(single.times.length,1)
    assert.ok(single.ticks.at(-1).xp>=total)
    const same=xpTrend([{...event,xp:0},event])
    assert.ok(same.points.every(p=>p.x===50&&p.y>=0&&p.y<=100))
  }
})

test('Rankings label both axes and report missing balances without adding fictional awards',async()=>{
  const server=await createServer({server:{middlewareMode:true,ws:false},optimizeDeps:{noDiscovery:true}})
  try{
    const {XpChart}=await server.ssrLoadModule('/src/components/Academy/XpChart.tsx')
    const history=[{at:1000,xp:100,subject:'digital',mission:1}]
    const html=renderToStaticMarkup(createElement(XpChart,{history,xp:300}))
    assert.match(html,/Award time \(local\)/)
    assert.match(html,/Total XP/)
    assert.match(html,/saved balance is 300 XP/)
    assert.equal(html.match(/class="xpDot"/g).length,1)
  }finally{await server.close()}
})
