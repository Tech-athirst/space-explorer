import {projects} from '../src/subjects/duelProjects.ts'
import {mkdirSync,writeFileSync} from 'node:fs'
import {route} from '../src/subjects/route.ts'
import {titles} from '../src/subjects/academy.ts'
import {chapters,chapterNames,digitalGroups,levels} from '../src/subjects/chapters.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {tutorials} from '../src/subjects/tutorials.ts'
import {extensionIndex} from '../src/subjects/extensions.ts'
import {experiments} from '../src/simulations/chapterLabs.ts'
import {flightDesign} from '../src/subjects/missions/flight.ts'
import {fixture,measureCircuit} from '../src/subjects/missions/electrical.ts'
import {rig,responseTest} from '../src/subjects/missions/guidance.ts'
import {calibration,pretty} from '../src/subjects/missions/model.ts'
import {design} from '../src/subjects/missions/digital.ts'
import {extraDigital} from '../src/subjects/missions/additional.ts'
import {bank,advanced} from '../questions/duels.ts'

mkdirSync('questions',{recursive:true})
const write=(file,lines)=>writeFileSync('questions/'+file+'.md',lines.join('\n\n')+'\n')
const index=['# Space Explorer question bank','Follow the numbered subjects and chapters. Each file lists the playable problems in order, including sub-stages, tutorial practice and duel prompts. The course has 135 challenges and the duel pool has 72 numerical questions and 12 design projects.']
for(const [i,s] of route.entries()){
  const file=(i+1)+'-'+s
  index.push('['+(i+1)+'. '+titles[s]+']('+file+'.md)')
  const out=['# '+titles[s]]
  const models=s==='digital'?null:(await import('../src/subjects/missions/'+s+'.ts')).missions
  for(const c of chapters){
    out.push('## '+(c+1)+' · '+chapterNames[c])
    const plan=tutorials[s]?.[c]
    if(plan)out.push('### Tutorial practice',...plan.practice.map(([q],n)=>(n+1)+'. '+q))
    for(const {id,number,title,description} of levels(s,c)){
      const j=c*8+id-2
      const k=id>9?27+extensionIndex(c,id):c*9+id-1
      const flight=s==='digital'&&c>0&&id<=9?flightDesign(k-9):null
      out.push('### '+(c+1)+'.'+number+' · '+(flight?.title??title))
      function logic(d){
        out.push(d.story,'Inputs '+d.spec.inputs.join(', ')+' → '+d.spec.outputs.join(', ')+'. Maximum '+d.spec.limit+' blocks. Check all input words'+(d.sequential?' and reachable states from zero.':'.'))
      }
      if(flight){logic(flight);out.push('**Supporting logic · '+title+'**')}
      out.push(description)
      if(s==='analog'&&!c&&id===1)out.push('With 9 V, a series feed and two parallel loads (A = 1 kΩ), set the feed drop to 4.5 V and branch B current to 3 mA.')
      if(s==='analog'&&!c&&id===11)out.push('Pull the drain below 2 V by adjusting the NMOS gate from 0–5 V. Use a 10 V supply and 1 kΩ pull-up.')
      if(s==='digital'){
        if(id===1)for(const n of digitalGroups[c]){
          const l=lessons[n]
          out.push('**'+l.title+'** · '+l.objective+' Inputs '+l.inputs.join(', ')+' → '+l.outputs.join(', ')+'.'+(l.limit?' Limit '+l.limit+' blocks.':''))
        }
        else logic(id>9?extraDigital(k-27):design(j))
        continue
      }
      if(id===1)out.push(experiments[s][c].goal)
      else if(id<=9){
        const m=models[j],initial=calibration(m,j),goal=m.solve(...m.design)
        out.push(m.story,m.knobs.map((name,n)=>name+' starts at '+pretty(initial[n])+' (range '+pretty(m.design[n]/4)+'–'+pretty(m.design[n]*3)+')').join(' · '),
          'Tune '+m.outputs.map((name,n)=>name+' to '+pretty(goal[n])).join(' and ')+' within ±'+[8,4,1.5][c]+'%.')
      }
      out.push(c||id>9?'**Required bench**':'**Optional bench**')
      if(s==='control'){
        const {brief,items}=rig(k)
        const [y,u]=responseTest(items,1)
        out.push(brief,'Target response at 1 s and 8 s is '+pretty(y[200])+' and '+pretty(y.at(-1))+'. Peak effort '+pretty(Math.max(...u.map(Math.abs)))+'. Match output and effort traces within 2.5% at 100% and 60% command.')
      }else{
        const {brief,parts,window}=fixture(s,k)
        const [v,a,d]=measureCircuit(parts,window)
        out.push(brief,'Over '+window+' s, target '+parts.at(-1).id+' final voltage '+pretty(v)+' V, RMS current '+pretty(a)+' A, source RMS demand '+pretty(d)+(parts[0].k==='I'?' V':' A')+'. Match readings and samples within 2% at full and 85% drive.')
      }
    }
  }
  out.push('## Ranked design projects',...projects[s].map((q,i)=>['Core','Advanced','Expert'][i]+' · '+q))
  out.push('## Duel questions',...[...bank[s],...advanced[s]].map(([q],n)=>(n+1)+'. '+q))
  write(file,out)
}
index.push('## Return flight','Restore both solar panels and at least 202 mW at the transmitter. Recover a 5 V receiver bias with 2 V peak-to-peak swing. Correct tilt to under 0.5° in six steps with no more than 2° overshoot. Use the saved docking circuit to align the sensors and enable clearance.',
  'Regenerate the Markdown files with `node scripts/questions.mjs`. Edit course data in `src/subjects` and duel prompts in `questions/duels.ts`.')
write('README',index)
