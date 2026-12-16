import {applyDialogueSettings} from '../audio/dialogue'
import {useLayoutEffect,useRef,useState} from 'react'
import type {GameSettings} from '../types/game'
import {captions} from '../game/opening'
import {DialogueBox,Painting} from './Storybook'

type Props={settings:GameSettings,update:(s:Partial<GameSettings>)=>void}
export function Mixer({settings:s,update,compact}:Props&{compact?:boolean}){
  return <div className="mix">
    {!compact&&<span><button onClick={()=>update({audioEnabled:!s.audioEnabled})}>{s.audioEnabled?'Mute all':'Enable sound'}</button>
      <input aria-label="Master volume" type="range" min="0" max="1" step=".01" value={s.sfxVolume} onChange={e=>update({sfxVolume:+e.target.value})}/></span>}
    {(['dialogue','music','effects'] as const).map(k=>{
      const level=`${k}Level` as const
      return <span key={k}><button aria-pressed={s[k]} onClick={()=>update({[k]:!s[k]})}>{k} {s[k]?'on':'off'}</button>
        <input aria-label={k+' volume'} type="range" min="0" max="1" step=".01" value={s[level]} onChange={e=>update({[level]:+e.target.value})}/></span>
    })}
  </div>
}

const shots=['bedroom','coast','orbit','bedroom','path','classroom','bench'] as const
export function Opening({settings:s,update,finish,enable,exit,page,set}:Props&{exit:()=>void,page:number,set:(page:number)=>void,finish:()=>void,enable:(()=>void)|null}){
  const [blocked,block]=useState(false)
  const voice=useRef<HTMLAudioElement>(null)
  const shot=shots[page],line=captions[page*2]
  useLayoutEffect(()=>{
    const a=voice.current!
    applyDialogueSettings(a,s)
  },[s])
  useLayoutEffect(()=>{
    const a=voice.current!
    let live=true
    a.src='/audio/narration/opening/voice'+page+'.ogg'
    function play(){
      if(document.hidden){a.pause();return}
      if(!a.ended)void a.play().then(()=>{if(live)block(false)}).catch(()=>{if(live)block(true)})
    }
    play()
    document.addEventListener('visibilitychange',play)
    return ()=>{live=false;a.pause();document.removeEventListener('visibilitychange',play)}
  },[page])
  return <main className="opening" data-animations={String(s.animationsEnabled)}><div className="reel">
    <div className="slate"><button onClick={exit}>← Exit</button><span>Lesson 1 / 0{page+1} of 07</span><button onClick={finish}>Skip introduction →</button></div>
    <div className="shot" key={page}><Painting shot={shot} walk={shot==='path'}/></div>
    <audio ref={voice}/>
    <div className="subtitles">
      <DialogueBox key={page} speaker={line[2]} text={line[3]+' '+captions[page*2+1][3]} animated={false} smiling={page===3||page===5}/>
      <div className="turnPage"><button disabled={!page} onClick={()=>set(page-1)}>Back</button>
        <button onClick={()=>page===6?finish():set(page+1)}>{page===6?'Begin lesson':'Next'} →</button></div>
    </div>
    {(enable||blocked)&&<button className="unlock" onClick={()=>{enable?.();void voice.current?.play().then(()=>block(false)).catch(()=>block(true))}}>Enable audio</button>}
    <Mixer settings={s} update={update}/>
  </div></main>
}
