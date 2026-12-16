import {checkDiagram,responseTest,rig} from '../../subjects/missions/guidance'
import {checkCircuit,fixture,measureCircuit} from '../../subjects/missions/electrical'
import {pretty} from '../../subjects/missions/model'
self.onmessage=({data:{subject,index,submission}})=>{
  try{
    if(subject==='control'){
      const {items}=rig(index)
      if(submission)checkDiagram(submission,items)
      const [response,effort]=responseTest(items,1)
      self.postMessage({targets:'8 s window · target response at 1 s '+pretty(response[200])+', at 8 s '+pretty(response.at(-1)!)+'. Peak absolute effort '+pretty(Math.max(...effort.map(Math.abs)))+'. Match both complete traces to within 2.5% of their individual peak magnitudes at 100% and 60% command.',reading:response.at(-1)})
    }else{
      const {parts,window}=fixture(subject,index)
      if(submission)checkCircuit(submission,parts,window)
      const [v,i,d]=measureCircuit(parts,window)
      self.postMessage({targets:window+' s window · '+parts.at(-1)!.id+' final voltage '+pretty(v)+' V, RMS current '+pretty(i)+' A. '+parts[0].id+' RMS '+(parts[0].k==='I'?'voltage ':'current ')+pretty(d)+(parts[0].k==='I'?' V':' A')+'. Hold all readings and sampled load voltages within 2% at 100% and 85% source amplitude.',reading:v})
    }
  }catch(e){self.postMessage({error:String(e)})}
}
