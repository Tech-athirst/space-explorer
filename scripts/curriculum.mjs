import {extraDigital} from '../src/subjects/missions/additional.ts'
import {extensionIndex} from '../src/subjects/extensions.ts'
import {flightDesign} from '../src/subjects/missions/flight.ts'
import {fixture} from '../src/subjects/missions/electrical.ts'
import {rig} from '../src/subjects/missions/guidance.ts'
import {catalog} from '../src/simulations/analog/solver.ts'
import {mkdirSync,writeFileSync} from 'node:fs'
import {subjects,titles} from '../src/subjects/academy.ts'
import {chapters,chapterNames,digitalGroups,levels} from '../src/subjects/chapters.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {experiments} from '../src/simulations/chapterLabs.ts'
import {checkpoints} from '../src/subjects/missions/checkpoints.ts'
import {design} from '../src/subjects/missions/digital.ts'
import {calibration,pretty} from '../src/subjects/missions/model.ts'

const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const digital=['A → LED','A, B → AND → GO','A, B → OR → ALERT','A → NOT → BACKUP','A, B → NAND → INCOMP   /   A, B → NOR → EMPTY','A, B → XOR → DIFF','AB + A¬B = A → Y','A ⊕ B → SUM   /   A·B → CARRY','X=A⊕B → XOR Cin → SUM   /   AB + X·Cin → Cout','A·B·E → CLEAR   /   A⊕B → FAULT']
const net=['12 V → 100 Ω → A ∥ B → ground','24 V → feed → 300 Ω ∥ pump → ground','12 V via 200 Ω + 6 V via 200 Ω → load → ground']
const diagram=(title,lines)=>{
 const rows=lines.flatMap(s=>s.match(/.{1,66}(?:\s+|$)/gu)?.map(v=>v.trim())??[s])
 const height=126+rows.length*66
 return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" role="img">
<title>${esc(title)}</title>
<rect width="960" height="${height}" fill="#12262d"/>
<g font-family="monospace" fill="#fff4dc" font-size="21">
<text x="38" y="57" fill="#fac47a" font-size="26">${esc(title)}</text>
${rows.map((line,j)=>`<g transform="translate(38 ${86+j*66})">
<rect width="884" height="52" rx="7" fill="#203e47"/>
<text x="18" y="34" fill="#86dbcb">${String(j+1).padStart(2,'0')}</text>
<text x="69" y="34">${esc(line)}</text>
</g>`).join('\n')}
</g></svg>\n`
}
const out=['# Flight curriculum','','Four subjects, twelve chapters and 135 interactive activities. Each chapter starts with an instrument or digital lab sequence. Chapter 1 adds optional visual exercises for field subjects. Chapters 2 and 3 require a second design qualification. Electrical pin lists use SI units and node 0 for chassis. Control inputs are listed top to bottom. The linked SVGs are signal paths and functional block diagrams. Digital port suffixes start at zero, with the first output written as the bare ID.','','Simulation status describes the model used. Automated checks cover reference configurations and rejection cases. The index does not certify independent educational review of each lesson.']
for(const s of subjects){
 const name=titles[s]
 const models=s==='digital'?null:(await import('../src/subjects/missions/'+s+'.ts')).missions
 out.push('','## '+name)
 for(const c of chapters){
  out.push('','### Chapter '+(c+1)+' · '+chapterNames[c]+' · '+['Beginner to intermediate','Intermediate','Intermediate to advanced'][c])
  for(const {id:l,number,title,description} of levels(s,c)){
   const i=c*8+l-2
   let story,lines,assessment,status
   if(l>9&&s!=='digital'){
    story='Independent construction exercise'
    status=s==='control'?'Block diagram':'Circuit editor'
    assessment='Build and verify the design.'
    lines=[title]
   }else if(l===1&&s==='digital'){
    const group=digitalGroups[c]
    story=group.map(n=>lessons[n].scene).join(' ')
    lines=group.map(n=>digital[n])
    assessment=group.map(n=>lessons[n].objective+' ('+lessons[n].xp+' XP)').join(' ')
    status='Live gate editor and exhaustive truth tables'
   }else if(l===1){
    const e=experiments[s][c]
    story=e.story
    lines=[s==='network'?net[c]:e.diagram,...e.controls.map(([label,min,max,,v,options])=>label+' · '+(options?.join(' / ')??(min+' to '+max))+' · start '+(options?.[v]??v)),checkpoints[s][c][0]]
    assessment=e.goal
    status='Interactive chapter instrument'
   }else if(s==='digital'){
    const d=l>9?extraDigital(extensionIndex(c,l)):design(i)
    story=d.story
    lines=['Switches · '+d.spec.inputs.join(', '),...d.blocks.map(b=>b.sources.join(', ')+' → '+b.id+' ['+b.kind+']'),...d.spec.outputs.map((o,j)=>d.taps.split(' ')[j]+' → LED '+o),d.equation].filter(Boolean)
    assessment='Build within '+d.spec.limit+' blocks and match all words'+(d.sequential?' and sampled transitions.':'.')
    status=d.sequential?'Clocked logic editor':'Combinational editor'
   }else{
    const m=models[i],start=calibration(m,i),goal=m.solve(...m.design)
    story=m.story
    lines=[m.knobs.map((k,j)=>k+' = '+pretty(start[j])).join(' · '),m.path,m.equation,'Measure → '+m.outputs.join(' and ')]
    assessment='Tune '+m.outputs.map((k,j)=>k+' to '+pretty(goal[j])).join(' and ')+' within '+[8,4,1.5][c]+'%.'
    status='Interactive two-parameter model'
   }
   const index=l>9?27+extensionIndex(c,l):c*9+l-1
   if(s==='digital'&&c&&l<=9){
     const d=flightDesign(index-9)
     lines.push('Clocked build · '+d.title,'Inputs · '+d.spec.inputs.join(', '),...d.blocks.map(b=>b.sources.join(', ')+' → '+b.id+' ['+b.kind+']'),...d.spec.outputs.map((o,j)=>d.taps.split(' ')[j]+' → LED '+o),d.equation)
     assessment+=' '+d.story+' Pass reachable-state verification.'
     status+=' + '+d.title
   }else if(s==='control'){
     const {brief,items}=rig(index)
     lines.push('Control bench · 8 seconds',...items.map(b=>b.id+' '+b.kind+' ← '+(b.inputs.join(', ')||'source')+' · '+Object.entries(b.params).map(([k,v])=>k+'='+v).join(' ')))
     assessment+=(c||l>9?' Required diagram. ':' Optional diagram. ')+brief+' Compare output and effort at full and 60% command.'
   }else if(s!=='digital'){
     const {brief,parts,window}=fixture(s,index)
     lines.push('Electrical bench · '+window+' s',...parts.map(t=>t.id+' '+catalog[t.k][0]+' · '+catalog[t.k][1].split(' ').map((p,j)=>p+'→'+t.n[j]).join(', ')+' · '+t.p.map((v,j)=>catalog[t.k][2+j*2]+'='+v).join(' ')+(t.initial?' · initial '+t.initial:' ')))
     assessment+=(c||l>9?' Required circuit. ':' Optional circuit. ')+brief+' Verify load and source readings at full and 85% drive.'
   }
   const dir='diagrams/'+slug(name)+'/chapter-0'+(c+1)+'/level-'+String(l).padStart(2,'0')
   const path=dir+'/'+slug(title)+'.svg'
   mkdirSync('docs/'+dir,{recursive:true})
   writeFileSync('docs/'+path,diagram('0'+(c+1)+' / '+String(number).padStart(2,'0')+'   '+title,lines))
   out.push('','#### '+number+' · '+title,'',story,'',description,'','['+status+']('+path+') · '+lines[0],'','**Assessment**  '+assessment)
  }
 }
}
writeFileSync('docs/subjects-and-levels.md',out.join('\n')+'\n')
