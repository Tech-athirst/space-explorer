import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lessons} from '../src/subjects/digital/lessons.ts'

function checkRecording(name,folder='narration/lectures'){
  const bytes=readFileSync(new URL('../public/audio/'+folder+'/'+name+'.ogg',import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'OggS',name)
  assert.ok(bytes.includes('OpusHead'),name)
  const last=bytes.lastIndexOf('OggS')
  assert.ok(last>0 && (bytes[last+5]&4)!==0,name+' has no final page')
  assert.ok(bytes.readBigUInt64LE(last+6)>48000n,name+' is shorter than one second')
}

for(const lesson of lessons){
  test('Local professor recordings for '+lesson.title,()=>{
    for(const field of ['scene','theory','objective','parts','why'])checkRecording(lesson.id+'-'+field)
    lesson.hints.forEach((_,i)=>checkRecording(lesson.id+'-hint'+(i+1)))
  })
}
test('Lesson overviews, example, lab instructions and graduation speech',()=>{
  for(const name of ['logic','arithmetic','example','gates','wire','farewell'])checkRecording(name)
})

test('Kai, Mira and Professor Vega have distinct local dialogue tracks',()=>{
  const tracks=lessons.flatMap(({id})=>['kai-'+id,'mira-'+id])
  tracks.push('kai-ask','vega-answer','mira-check','kai-check','mira-dock')
  const recordings=new Set()
  for(const track of tracks){
    checkRecording(track,'dialogues')
    const data=readFileSync(new URL('../public/audio/dialogues/'+track+'.ogg',import.meta.url))
    assert.ok(!recordings.has(data.toString('base64')),track+' duplicates another recording')
    recordings.add(data.toString('base64'))
  }
})
