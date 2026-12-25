import {lazy} from 'react'
import {titles} from '../../subjects/academy'
const Control=lazy(()=>import('./Control'))
const Electrical=lazy(()=>import('./Electrical'))
export default function Laboratory({subject,close,fromHome}:{fromHome?:boolean,subject:'analog'|'network'|'control',close:()=>void}){
  return <main className={'academy field '+subject}>
    <button onClick={close}>← {fromHome?'Home':'All chapters'}</button>
    <h1>{titles[subject]} · Free Lab</h1>
    {subject==='control'?<Control/>:<Electrical network={subject==='network'}/>}
  </main>
}
