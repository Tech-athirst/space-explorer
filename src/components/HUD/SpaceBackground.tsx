import { memo, useEffect, useRef } from 'react'
import type {GameSettings} from '../../types/game'

// Rasterize each depth plane once. CSS translates seamless copies without a JS frame loop.
export const SpaceBackground=memo(function SpaceBackground({animated,quality}:{
  animated:boolean, quality:GameSettings['quality']
}){
  const root=useRef<HTMLDivElement>(null)
  const layers=quality==='High Quality'?3:quality==='Balanced'?2:1
  useEffect(()=>{
    const canvases=root.current!.querySelectorAll('canvas')
    function paint(){
      canvases.forEach((canvas,i)=>{
        const w=window.innerWidth,h=window.innerHeight
        canvas.width=w+160
        canvas.height=h
        const c=canvas.getContext('2d')
        if(!c)return
        const count=layers===3?47:layers===2?34:24
        for(let j=0;j<count;j++){
          const x=Math.random()*w,y=Math.random()*h,r=.7+Math.random()*(i+.8)
          c.fillStyle=['#d8f8ff','#91c5bd','#97c7a2','#8be9fd'][j%4]
          c.globalAlpha=.4+.2*i
          c.fillRect(x,y,r,r)
          if(i===2){c.globalAlpha=.18;c.fillRect(x+2,y,7,1)}
        }
        c.globalAlpha=1
        c.drawImage(canvas,0,0,160,h,w,0,160,h)
      })
    }
    let frame=0
    function resize(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
    paint()
    window.addEventListener('resize',resize)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize)}
  },[layers])
  return <div ref={root} className="starfield" aria-hidden="true">
    {Array.from({length:layers},(_,i)=><canvas key={i} style={{animation:animated?'drift '+[16,9,5][i]+'s linear infinite alternate':'none'}}/>)}
  </div>
})
