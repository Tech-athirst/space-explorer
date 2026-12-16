import {useEffectEvent,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {simulate,type Spec} from '../../simulations/digital/logic'
import {isClocked} from '../../simulations/digital/components'
import {initialClock,advance} from '../../simulations/digital/clock'
import type {Draft} from './CircuitLab'

export function useSimulation({parts,bits}:Draft,spec:Spec,free:boolean){
  const [hold,freeze]=useState<number[]>()
  const [clock,setClock]=useState(initialClock)
  const current=useRef(initialClock)
  const phase=useRef<HTMLElement>(null)
  const [auto,setAuto]=useState(false)
  const [hz,setHz]=useState(1)
  const fraction=useRef(0)
  const samplePhase=useRef<()=>void>(()=>{})
  const sequential=parts.some(isClocked)
  const inputs=hold??bits
  const live=useMemo(()=>simulate(parts,spec,inputs,clock.memory,free),[parts,spec,inputs,clock.memory,free])
  const ready=sequential&&!hold&&!live.error
  // Falling edges change only the phase label. Keep them off the editor render path.
  function publish(next:typeof initialClock){
    const previous=current.current
    current.current=next
    if(phase.current)phase.current.textContent=next.high?'HIGH':'LOW'
    if(next.edges!==previous.edges)setClock(next)
  }
  const tick=useEffectEvent((halves:number)=>{
    publish(advance(current.current,halves,parts,spec,inputs))
  })

  // Keep fractional phase across rate changes. Hidden time never piles up.
  useLayoutEffect(()=>{
    if(!auto||!ready)return
    const period=500/hz
    let last=performance.now(),timer=0
    function schedule(){
      clearTimeout(timer)
      if(document.hidden)return
      const now=performance.now()
      fraction.current+=(now-last)/period
      last=now
      const due=Math.floor(fraction.current)
      if(due){fraction.current-=due;tick(due)}
      timer=window.setTimeout(schedule,Math.ceil(period*(1-fraction.current)))
    }
    function visibility(){last=performance.now();schedule()}
    samplePhase.current=schedule
    schedule()
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      samplePhase.current=()=>{}
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[auto,ready,hz])

  function reset(){
    fraction.current=0
    publish(initialClock)
    setAuto(false)
    freeze(undefined)
  }
  return {
    live,inputs,sequential,ready,auto,hz,
    setHz:(value:number)=>{samplePhase.current();setHz(value)},
    setAuto:(value:boolean)=>{if(!value)samplePhase.current();setAuto(value)},
    phase,edges:clock.edges,paused:!!hold,reset,
    pause:()=>freeze(bits),resume:()=>freeze(undefined),
    step:()=>{
      if(!ready||auto)return
      fraction.current=0
      publish(advance(current.current,2,parts,spec,inputs))
    }
  }
}
