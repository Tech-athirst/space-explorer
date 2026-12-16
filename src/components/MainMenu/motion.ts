import {useEffect,useRef,useState} from 'react'

// Freeze both the CSS timeline and component timers at the viewport boundary.
export function useScene(animated:boolean){
  const ref=useRef<HTMLElement>(null)
  const [visible,setVisible]=useState(false)
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(()=>{
    const preference=matchMedia('(prefers-reduced-motion: reduce)')
    const change=()=>setReduced(preference.matches)
    let intersecting=false
    const sync=()=>setVisible(intersecting&&!document.hidden)
    const observer=new IntersectionObserver(([entry])=>{intersecting=entry.intersectionRatio>=.01;sync()},{threshold:.01})
    observer.observe(ref.current!)
    preference.addEventListener('change',change)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      observer.disconnect()
      preference.removeEventListener('change',change)
      document.removeEventListener('visibilitychange',sync)
    }
  },[])
  const motion=animated&&!reduced
  return {ref,visible,motion,active:motion&&visible}
}
