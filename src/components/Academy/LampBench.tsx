import {useState} from 'react'
import {lamp,lead,partner,pins} from '../../simulations/analog/level-01'

const points=[[40,60],[110,60],[190,60],[260,60],[380,60],[380,210],[260,210],[40,210]]
export function LampBench({values,change}:{values:number[],change:(v:number[])=>void}){
  const [start,setStart]=useState<number|null>(null)
  const [volts,r,on,...wires]=values
  const {current}=lamp(values)
  function connect(i:number){
    if(partner(wires,i)>=0){
      change([volts,r,on,...wires.filter(w=>w>>3!==i&&w%8!==i)])
      setStart(null)
    }else if(start===null)setStart(i)
    else {
      if(start!==i)change([...values,lead(start,i)])
      setStart(null)
    }
  }
  return <>
    <div className="lampBench">
      <svg viewBox="0 0 420 260" role="img" aria-label="Series circuit with a battery, switch, resistor and lamp">
        <g stroke="#d7e5e5" fill="none" strokeWidth="3">
          <path d="M40 60V124M15 124H65M26 138H54M40 138V232M20 232H60M28 240H52M35 248H45"/>
          <path d={on?'M110 60H190':'M110 60L185 28'}/>
          <path d="M260 60H280l7 -12 12 24 12 -24 12 24 12 -24 12 24 8 -12H380"/>
          <path d="M260 210H295M345 210H380"/>
          <circle cx="320" cy="210" r="25" fill="#ffb342" fillOpacity={Math.min(1,current/30)}/>
          <path d="M302 192l36 36m0 -36-36 36"/>
          {wires.map(w=>{
            const [x,y]=points[w>>3],[u,v]=points[w%8]
            return <line key={w} x1={x} y1={y} x2={u} y2={v} stroke={current?'#ffc069':'#5fcbcb'} strokeWidth="5"/>
          })}
        </g>
        <g fill="#d7e5e5" fontSize="16" textAnchor="middle">
          <text x="102" y="137">{volts} V</text><text x="19" y="110">+</text><text x="19" y="159">−</text>
          <text x="150" y="98">{on?'Closed':'Open'}</text><text x="320" y="25">{r} Ω</text>
          <text x="320" y="170">100 Ω</text><text x="92" y="237">0 V</text>
        </g>
      </svg>
      {points.map(([x,y],i)=><button key={i} className="terminal" aria-label={pins[i]} title={pins[i]}
        style={{left:x/4.2+'%',top:y/2.6+'%'}} aria-pressed={i===start}
        data-connected={partner(wires,i)>=0} onClick={()=>connect(i)}/>)}
    </div>
    <p aria-live="polite">{start!==null?pins[start]+' → choose the other end.':wires.length===4&&!lamp(values).wired?
      'Check the wiring. The supply stays off until all four parts form one loop.':'Tap two sockets to wire them. Tap a connected socket to remove its lead.'}</p>
  </>
}
