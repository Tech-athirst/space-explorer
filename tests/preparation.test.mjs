import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {createServer} from 'vite'
import {subjects} from '../src/subjects/academy.ts'
import {chapters,levels,digitalChapter} from '../src/subjects/chapters.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {preparation} from '../src/subjects/preparation.ts'

test('Every challenge teaches a distinct concept with an example before mounting the task',async()=>{
  const server=await createServer({server:{middlewareMode:true,ws:false},optimizeDeps:{noDiscovery:true}})
  try{
    const {BeforeChallenge}=await server.ssrLoadModule('/src/components/Academy/BeforeChallenge.tsx')
    const {default:Tutorial}=await server.ssrLoadModule('/src/components/Academy/Tutorial.tsx')
    const examples=new Set()
    for(const subject of subjects)for(const chapter of chapters){
      for(const {number:level} of levels(subject,chapter)){
        const activity={subject,chapter,level}
        const [concept,example]=preparation(activity)
        assert.ok(concept&&example&&!examples.has(example),JSON.stringify(activity))
        examples.add(example)
        const page=render(createElement(BeforeChallenge,{activity},'QUESTION'))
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
        assert.match(resume,/bipolar junction transistor/)
        assert.match(resume,/3000 µA/)
        assert.match(resume,/3.00 mA/)
        assert.match(resume,/9.00 V/)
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
