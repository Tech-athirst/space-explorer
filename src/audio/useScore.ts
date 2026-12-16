import {useEffect,useRef,useState} from 'react'
import type {GameSettings} from '../types/game'

// A single transport fades out before changing source, including rapid navigation.
export function useScore(track:string,s:GameSettings){
  const player=useRef<HTMLAudioElement|null>(null)
  const [blocked,setBlocked]=useState(false)
  const gain=s.audioEnabled&&s.music?s.sfxVolume*s.musicLevel*.55:0
  useEffect(()=>{
    const a=player.current??=new Audio()
    a.loop=true
    let timer=0,disposed=false
    function start(){
      if(document.hidden||!gain)return
      void a.play().then(()=>{if(!disposed)setBlocked(false)}).catch(e=>{
        if(!disposed&&e.name!=='AbortError')setBlocked(true)
      })
    }
    function fade(target:number,end?:()=>void){
      clearInterval(timer)
      const begin=performance.now(),from=a.volume
      timer=window.setInterval(()=>{
        const p=Math.min(1,(performance.now()-begin)/360)
        a.volume=from+(target-from)*p
        if(p===1){clearInterval(timer);end?.()}
      },32)
    }
    function change(){
      if(document.hidden){clearInterval(timer);a.pause();return}
      if(!gain){fade(0,()=>a.pause());return}
      const url='/audio/music/'+track+'.ogg'
      if(a.getAttribute('src')!==url){
        if(!a.paused&&a.volume>.001){fade(0,change);return}
        a.volume=0
        a.src=url
      }
      start()
      fade(gain)
    }
    change()
    document.addEventListener('visibilitychange',change)
    return ()=>{disposed=true;clearInterval(timer);document.removeEventListener('visibilitychange',change)}
  },[track,gain])
  useEffect(()=>()=>player.current?.pause(),[])
  return blocked&&gain>0?()=>{void player.current?.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true))}:null
}
