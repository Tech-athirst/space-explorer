import {useEffect,useEffectEvent,useMemo,useState} from 'react'
import {demoBoard,operators,readBoard,startDemo,tickDemo} from '../../simulations/digital/academyDemo'
import {useScene} from './motion'
import {sfx} from '../../audio/effects'

const labels=['CLK','MUX','DFF','REG 0','Q0']
function Scope({samples}:{samples:number[][]}){
  return <svg className="scopePlot" viewBox="0 0 432 132" role="img" aria-label="Clock and data history, newest sample on the right">
    {labels.map((name,i)=><g key={name} transform={'translate(0 '+(i*26+5)+')'}>
      <text y="14">{name}</text>
      <path stroke="#304460" d="M64 16H424"/>
      <path stroke={i===0?'#c4a3ff':'#61edff'} strokeWidth="2" d={samples.map((s,j)=>
        (j?'V':'M'+(424-15*samples.length)+' ')+(s[i]?0:16)+'h15').join(' ')}/>
    </g>)}
  </svg>
}

// Both sheets share the MUX net. Named pins keep the same layout at phone widths.
function Diagram({values:v,operator,high}:{values:Map<string,number>,operator:string,high:boolean}){
  function wire(source:string,d:string){
    return <path className={v.get(source)?'liveNet':'coldNet'} d={d}/>
  }
  function label(id:string,x:number,y:number,name:string){
    return <text x={x} y={y}>{name} <tspan fill={v.get(id)?'#83ffec':'#bdc9df'}>{v.get(id)}</tspan></text>
  }
  return <div className="logicSheets">
    <svg viewBox="0 0 500 250" aria-label="Arithmetic and sum selection" role="img">
      <path className="silicon" d="M90 17H229L240 28V99H90ZM90 138H229L240 149V234H90ZM330 45L422 72V180L330 207Z"/>
      {wire('A','M44 45H90M58 45V163H90')}
      {wire('B','M44 75H90M72 75V190H90')}
      {wire(operator,'M72 217H90')}
      {wire('HA','M240 58H286L308 80H330')}
      {wire('FA','M240 176H330')}
      {wire('S','M374 225V195')}
      {wire('MUX','M422 125H500')}
      {label('A',0,50,'A')}{label('B',0,80,'B')}{label(operator,0,222,operator)}
      <text x="103" y="43">Half adder</text>{label('HA',104,69,'S')}{label('HA:1',174,69,'C')}
      <text x="103" y="164">Full adder</text>{label('FA',104,192,'S')}{label('FA:1',174,192,'C')}
      <text x="104" y="220">Carry in</text>
      <text x="341" y="87">0</text><text x="341" y="180">1</text>
      <text x="348" y="131">MUX</text>{label('S',349,244,'SEL')}{label('MUX',450,109,'Y')}
    </svg>
    <svg viewBox="0 0 500 250" aria-label="Clocked storage and binary counter" role="img">
      <path className="silicon" d="M51 77H152V173H51ZM219 55H336V173H219ZM388 77H492V173H388Z"/>
      {wire('MUX','M0 125H51')}{wire('DFF','M152 125H219')}{wire('REG','M336 125H388')}
      {wire('FA:1','M270 30V55')}{wire('EN','M181 155H219')}
      <text className="continuedNet" x="7" y="109">Y</text><text x="68" y="108">D-FF</text>{label('DFF',78,146,'Q')}
      {label('FA:1',186,22,'Full carry')}
      <text x="234" y="83">Register</text>{label('REG:1',239,111,'Q1')}{label('REG',239,139,'Q0')}
      <text x="168" y="174">EN</text>
      <text x="399" y="108">Counter</text>
      <text x="440" y="150" textAnchor="middle" className="digits">{v.get('COUNT:1')}{v.get('COUNT')}</text>
      <path className={high?'liveNet':'coldNet'} d="M53 221H441V173M101 221V173M278 221V173"/>
      <text x="8" y="227">CLK</text>
    </svg>
  </div>
}

export function Experiment({animated,open}:{animated:boolean,open:()=>void}){
  const scene=useScene(animated)
  const [operator,choose]=useState<typeof operators[number]>('AND')
  const [bits,change]=useState([1,1,1,1])
  const [running,run]=useState(true)
  const [state,set]=useState(startDemo)
  const parts=useMemo(()=>demoBoard(operator),[operator])
  const live=useMemo(()=>readBoard(parts,bits,state.clock.memory),[parts,bits,state.clock.memory])
  const playing=scene.active&&running
  const pulse=useEffectEvent(()=>set(old=>tickDemo(old,parts,bits,1)))
  useEffect(()=>{
    if(!playing)return
    const timer=setInterval(()=>pulse(),500)
    return ()=>clearInterval(timer)
  },[playing])
  const benchStep=()=>{
    run(false)
    set(old=>tickDemo(tickDemo(old,parts,bits,1),parts,bits,1))
  }
  return <section className="experiment" id="experiment" ref={scene.ref} data-active={playing}>
    <div className="experimentHeading">
      <div><small>01 &nbsp; / &nbsp; Interactive digital lab</small><h2>Adders, registers and counters</h2></div>
      <div className="clockTools">
        {scene.motion&&<button onClick={()=>run(!running)}>{running?'Pause':'Run'}</button>}
        <button onClick={benchStep}>Step cycle</button>
        <button onClick={()=>{run(false);set(startDemo)}}>Reset clock</button>
      </div>
    </div>
    <div className="patch" onClick={()=>sfx.playClick()}>
      <div className="switches">{['A','B','SEL','EN'].map((name,i)=>
        <button key={name} aria-label={'Input '+name} aria-pressed={!!bits[i]} onClick={()=>change(bits.map((x,j)=>i===j?1-x:x))}>{name} <b>{bits[i]}</b></button>)}</div>
      <div className="operations" role="group" aria-label="Full adder carry source">{operators.map(op=>
        <button key={op} aria-pressed={op===operator} onClick={()=>choose(op)}>{op} <b>{live.get(op)}</b></button>)}</div>
    </div>
    <Diagram values={live} operator={operator} high={state.clock.high}/>
    <div className="scopeRow">
      <div><small>Edge {state.clock.edges} &nbsp; / &nbsp; {state.clock.high?'HIGH':'LOW'}</small>
        <h3>Follow the signal</h3>
        <p>Choose a gate for the full adder’s carry input. NOT uses A alone. SEL picks the half sum (0) or full sum (1). The flip-flop samples it on the rising edge.</p>
        <p>EN lets the register store the previous flip-flop bit and the full carry. The counter advances when the previous register bit Q0 was high.</p>
        <button className="labLink" onClick={open}>Open digital workspace ↗</button>
      </div>
      <Scope samples={state.history}/>
    </div>
  </section>
}
