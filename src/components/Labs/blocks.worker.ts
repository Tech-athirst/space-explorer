import {runDiagram} from '../../simulations/control-systems/blocks'
self.onmessage=({data})=>{
  try{self.postMessage(runDiagram(data.items,data.duration))}
  catch(error){self.postMessage(String(error))}
}
