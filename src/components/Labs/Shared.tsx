import {saveSlot} from '../../services/backup'
import {useState} from 'react'
export function Plot({samples,label}:{samples:number[],label:string}){
  const min=Math.min(0,...samples),max=Math.max(0,...samples)
  return <figure className="fieldScope"><figcaption>{label} · {+min.toPrecision(4)} … {+max.toPrecision(4)}</figcaption>
    <svg viewBox="0 0 460 126" role="img" aria-label={label}>
      <path d={'M0 '+(6+112*max/(max-min||1))+'H460'} stroke="#557987"/>
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={samples.map((v,i)=>i*460/(samples.length-1)+','+(6+112*(max-v)/(max-min||1))).join(' ')}/>
    </svg></figure>
}
export function Storage<T>({name,value,restore,valid}:{name:string,value:T,restore:(v:T)=>void,valid:(v:T)=>boolean}){
  const [message,say]=useState('')
  function action(load:boolean){
    const key='academy-workbench-'+name
    try{
      if(load){
        const raw=localStorage.getItem(key)
        if(!raw){say('No saved workspace here.');return}
        const data=JSON.parse(raw)
        if(!valid(data))throw Error()
        restore(data)
      }else saveSlot(name,value)
      say(load?'Loaded.':'Saved in this browser.')
    }catch{say('Workspace unavailable. Check the file format or browser storage.')}
  }
  return <div className="tools"><button onClick={()=>action(false)}>Save workspace</button><button onClick={()=>action(true)}>Load workspace</button><small role="status">{message}</small></div>
}
