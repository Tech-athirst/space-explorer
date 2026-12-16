import {runBench} from '../../simulations/analog/bench'
self.onmessage=({data})=>{
  try{self.postMessage(runBench(data))}
  catch(error){self.postMessage(String(error))}
}
