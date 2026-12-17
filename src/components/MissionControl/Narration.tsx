import {DialogueBox, type Actor} from "../Storybook"
import {useContext,useLayoutEffect,useRef,useState} from 'react'
import {applyDialogueSettings,DialogueContext,type DialogueSettings} from '../../audio/dialogue'

export type Line={speaker:Actor,clip:string,text:string,smiling?:boolean}
type Sequence={autoPlay?:boolean,advance?:(index:number)=>void,finish?:()=>void,clips:(string|Line)[]}
const name=(item:string|Line)=>typeof item==='string'?item:item.clip

// One transport owns the whole exchange. A new script unmounts the old player.
export function Narration({clips,advance,finish,autoPlay}:Sequence){
  const context=useContext(DialogueContext)
  if(!context||context.suspended)return null
  return <Player key={clips.map(name).join('/')} clips={clips} autoPlay={autoPlay} advance={advance} finish={finish} {...context}/>
}

function Player({clips,autoPlay=true,settings,update,advance,finish}:Sequence&DialogueSettings){
  const player=useRef<HTMLAudioElement>(null)
  const [playing,setPlaying]=useState(false)
  const [failed,setFailed]=useState('')
  const [index,select]=useState(0)
  function setIndex(i:number){select(i);advance?.(i)}
  const item=clips[index]
  const line=typeof item==='string'?undefined:item
  const clip=name(item)
  const folder=line?'dialogues':'narration/lectures'
  useLayoutEffect(()=>{
    applyDialogueSettings(player.current!,settings)
  },[settings])

  function play(a:HTMLAudioElement){
    void a.play().catch(error=>{
      if(error.name==='NotAllowedError')setPlaying(false)
    })
  }
  useLayoutEffect(()=>{
    const a=player.current!
    let resume=autoPlay||index>0
    function visibility(){
      if(document.hidden){
        resume=!a.paused
        a.pause()
      }else if(resume&&!a.ended)play(a)
    }
    a.src='/audio/'+folder+'/'+clip+'.ogg'
    if(resume&&!document.hidden)play(a)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      document.removeEventListener('visibilitychange',visibility)
      a.pause()
      a.removeAttribute('src')
      a.load()
    }
  },[clip,folder,autoPlay,index])

  function replay(){
    setFailed('')
    if(index!==0){setIndex(0);return}
    const a=player.current!
    if(a.error)a.load()
    a.currentTime=0
    play(a)
  }
  return <>
    {line&&<div className="exchange spoken" aria-live="polite">
      <DialogueBox key={clip} {...line} animated={false}/>
    </div>}
    <div className="tools lectureVoice" role="group" aria-label="Dialogue playback">
    <audio ref={player} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onError={()=>setFailed(clip)}
      onEnded={()=>{
        setPlaying(false)
        if(index+1<clips.length)setIndex(index+1)
        else finish?.()
      }}/>
    {line&&<span>{index+1} / {clips.length}</span>}
    <button onClick={()=>{
      const a=player.current!
      if(!a.paused)a.pause()
      else if(a.ended||failed)replay()
      else play(a)
    }}>{playing?'Pause narration':'Play narration'}</button>
    {line&&index+1<clips.length&&<button onClick={()=>setIndex(index+1)}>Next line</button>}
    <button onClick={replay}>Replay explanation</button>
    <button aria-pressed={!settings.dialogue} onClick={()=>update({dialogue:!settings.dialogue})}>
      {settings.dialogue?'Mute dialogue':'Unmute dialogue'}
    </button>
    <label>Dialogue volume <input type="range" min="0" max="1" step=".01"
      value={settings.dialogueLevel} onChange={e=>update({dialogueLevel:+e.target.value})}/></label>
    {(!settings.audioEnabled||!settings.sfxVolume)&&<span>Master sound is off</span>}
    {failed&&<span role="alert">Could not load {failed}. Replay to retry.</span>}
    </div>
  </>
}
