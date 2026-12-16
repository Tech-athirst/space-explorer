import {FieldCourse} from './components/Academy/FieldCourse'
import {Rankings} from './components/Academy/Rankings'
import {titles,type Subject,type ChapterSave} from './subjects/academy'
import { DialogueContext } from './audio/dialogue'
import { useEffect, useLayoutEffect, useState, useMemo } from 'react';
import { SpaceBackground } from './components/HUD/SpaceBackground';
import { TopCommandBar } from './components/HUD/TopCommandBar';
import { MainMenu } from './components/MainMenu/MainMenu';
import { MissionControlScreen } from './components/MissionControl/MissionControlScreen';
import { SettingsScreen } from './components/Settings/SettingsScreen';
import { INITIAL_GAME_STATE } from './game/gameData';
import type { GameSettings, GameState, ScreenId } from './types/game';
import { sfx } from './audio/effects';

import { Campaigns } from './components/MissionControl/MissionControlScreen'
import { load, persist, selectLesson, enterCourse, finishIntro, changeProgress, fresh, type Progress } from './services/save'
import { lessons } from './subjects/digital/lessons'

import { useScore } from './audio/useScore'
import { Opening } from './components/Opening'
import './styles/opening.css'
import './styles/studio.css'
import './components/Academy/academy.css'

export function App() {
  const [opening,showOpening]=useState<'first'|'replay'|null>(null)
  const [replayPage,setReplayPage]=useState(0)
  const [initial]=useState(load)
  const [state,setGameState]=useState<GameState>(initial.game)
  const [progress,setProgress]=useState(initial.progress)
  const [warning,warn]=useState(initial.warning)
  const {current,completed}=progress
  const {last,journey}=progress.academy
  const resumeLabel=last==='digital'
    ?state.hasStarted||completed.length?completed.length+'/'+lessons.length+' digital labs passed':''
    :titles[last]+' · Chapter '+(journey[last].current+1)
  const missions=useMemo(()=>INITIAL_GAME_STATE.missions.map((m,i)=>({
    ...m,status:completed.includes(m.id)?'completed' as const:i===current?'active' as const:'available' as const
  })),[completed,current])
  const gameState={...state,missions,activeMissionId:lessons[current].id,
    telemetry:{...state.telemetry,rank:completed.length===lessons.length?'ENGINEER':'CADET'}}
  const update=(p:Partial<Progress>)=>setProgress(old=>changeProgress(old,p))

  useEffect(()=>{
    document.documentElement.classList.toggle('paused',document.hidden)
    function visibility(){document.documentElement.classList.toggle('paused',document.hidden)}
    document.addEventListener('visibilitychange',visibility)
    return ()=>document.removeEventListener('visibilitychange',visibility)
  },[])
  useEffect(()=>{window.scrollTo(0,0)},[state.activeScreen,progress.stage,current,opening,
    progress.academy.journey.analog.view,progress.academy.journey.control.view,progress.academy.journey.analog.current,progress.academy.journey.control.current,journey.network.view,journey.network.current])
  useEffect(()=>{
    sfx.configure(state.settings.audioEnabled&&state.settings.effects,state.settings.sfxVolume*state.settings.effectsLevel)
  },[state.settings.audioEnabled,state.settings.effects,state.settings.effectsLevel,state.settings.sfxVolume])
  useLayoutEffect(()=>{
    if(initial.readOnly||(state===initial.game&&progress===initial.progress))return
    try{persist(state,progress)}
    catch{queueMicrotask(()=>warn('Storage unavailable. Recent changes may only last for this session.'))}
  },[initial,state,progress])

  const handleNavigate=(screen:ScreenId)=>{
    if(screen==='analog'||screen==='control'||screen==='network'){
      setProgress(old=>{
        const {academy}=old,{journey}=academy
        return {...old,academy:{...academy,journey:{...journey,[screen]:{...journey[screen],view:'map'}}}}
      })
    }
    setStudio(false)
    if(screen==='missions'&&progress.stage!=='list')update({stage:'list'})
    setGameState(prev=>prev.activeScreen===screen?prev:{...prev,activeScreen:screen})
  }
  const enter=(resume:boolean)=>{
    if(resume&&progress.academy.last!=='digital'){
      const id=progress.academy.last
      const path=progress.academy.journey[id]
      if(path.view==='map'&&path.drafts[path.current]){
        const {academy}=progress
        update({academy:{...academy,journey:{...academy.journey,[id]:{...path,view:'lab'}}}})
      }
      setGameState(old=>({...old,activeScreen:id}))
      return
    }
    setProgress(old=>enterCourse(old,resume))
    setGameState(old=>({...old,activeScreen:'missions'}))
  }

  const award=(xp:number,subject:Subject,mission:number)=>{
    if(!xp)return
    const entry={at:Date.now(),xp:state.telemetry.xp+xp,subject,mission}
    setGameState(prev=>({...prev,telemetry:{...prev.telemetry,xp:prev.telemetry.xp+xp}}))
    setProgress(old=>({...old,academy:{...old.academy,history:[...old.academy.history,entry]}}))
  }
  const trackId=state.activeScreen==='analog'||state.activeScreen==='control'||state.activeScreen==='network'?state.activeScreen:null
  function savePath(path:ChapterSave,xp=0){
    if(!trackId)return
    setProgress(old=>({...old,academy:{...old.academy,journey:{...old.academy.journey,[trackId]:path},last:trackId}}))
    award(xp,trackId,path.current)
  }
  const handleUpdateSettings=(partial:Partial<GameSettings>)=>{
    setGameState(prev=>({...prev,settings:{...prev.settings,...partial}}))
  }
  const handleToggleAudio=()=>handleUpdateSettings({audioEnabled:!state.settings.audioEnabled})
  const handleResetProgress=()=>{
    if(initial.readOnly)return
    const reset:GameState={...INITIAL_GAME_STATE,settings:state.settings,activeScreen:'settings'}
    try{persist(reset,fresh(),true)}
    catch{warn('Could not finish resetting saved progress. Check browser storage.');return}
    setProgress(fresh())
    setGameState(reset)
  }

  function chooseLab(index:number){
    setProgress(old=>({...old,academy:{...old.academy,last:'digital'}}))
    const selection=selectLesson(progress,index)
    if(selection.intro){
      update({stage:'list',introPage:progress.introPage??0})
      showOpening('first')
    }else{
      setProgress({...selection.progress,academy:{...selection.progress.academy,last:'digital'}})
      if(!state.hasStarted)setGameState(old=>({...old,hasStarted:true}))
    }
  }
  const [studio,setStudio]=useState(false)
  const track=opening?'story':trackId?(progress.academy.journey[trackId].view==='lab'?'lab':'class'):state.activeScreen==='menu'?'menu':state.activeScreen!=='missions'?'academy':studio||progress.stage==='lab'?'lab':progress.stage==='story'||progress.stage==='briefing'?'class':'academy'
  const enable=useScore(track,state.settings)
  useEffect(()=>{
    function hide(){if(document.hidden)sfx.stop()}
    document.addEventListener("visibilitychange",hide)
    return ()=>{sfx.stop();document.removeEventListener("visibilitychange",hide)}
  },[state.activeScreen,opening])
  const instruments=state.activeScreen==='settings'
  return (
    <div
      className="app-shell" data-quality={state.settings.quality}
      data-hud-profile={gameState.settings.hudProfile}
      data-glow={gameState.settings.glowIntensity}
      data-animations={String(gameState.settings.animationsEnabled)}
    >
      {instruments&&<SpaceBackground quality={state.settings.quality} animated={gameState.settings.animationsEnabled} />}

      {instruments&&gameState.settings.scanlinesEnabled && <div className="scanlines-overlay" aria-hidden="true" />}

      {opening&&<Opening enable={enable} settings={state.settings} update={handleUpdateSettings}
        page={opening==='first'?progress.introPage??0:replayPage}
        set={page=>opening==='first'?update({introPage:page}):setReplayPage(page)}
        exit={()=>showOpening(null)}
        finish={()=>{
          setProgress(old=>finishIntro(old,opening!=='first'))
          if(opening==='first')setGameState(old=>({...old,hasStarted:true}))
          showOpening(null)
        }}/>}
      <div className="app-content" style={opening?{display:'none'}:undefined}>
        {enable&&<button className="unlock" onClick={enable}>Enable audio</button>}
        {warning&&<p role="alert">{warning}</p>}
        {gameState.activeScreen !== 'menu' && (
          <TopCommandBar
            activeScreen={gameState.activeScreen}
            telemetry={gameState.telemetry}
            audioEnabled={gameState.settings.audioEnabled}
            onNavigate={handleNavigate}
            onToggleAudio={handleToggleAudio}
          />
        )}

        {gameState.activeScreen === 'menu' && (
          <MainMenu resumeLabel={resumeLabel}
            gameState={gameState}
            onStartClass={()=>enter(false)}
            onExplore={()=>{enter(false);setStudio(true)}}
            onToggleAudio={handleToggleAudio}
            onContinue={()=>enter(true)}
            onNavigate={handleNavigate}
          />
        )}

        {state.activeScreen==='rankings'&&<Rankings progress={progress} xp={state.telemetry.xp}
          rename={name=>update({academy:{...progress.academy,name}})}/>}
        {trackId&&<DialogueContext.Provider value={{settings:state.settings,update:handleUpdateSettings,suspended:false}}>
          <FieldCourse key={trackId} track={trackId} progress={progress} path={progress.academy.journey[trackId]} save={savePath}
            subjects={()=>handleNavigate('campaigns')} rankings={()=>handleNavigate('rankings')}/>
        </DialogueContext.Provider>}

        {state.activeScreen==='campaigns'&&<Campaigns progress={progress} enter={id=>{
          if(id==='digital')enter(false)
          else handleNavigate(id)
        }}/>}
        {gameState.activeScreen === 'missions' && (
          <DialogueContext.Provider value={{settings:state.settings,update:handleUpdateSettings,suspended:!!opening}}>
          <MissionControlScreen choose={chooseLab} replayIntro={()=>{setReplayPage(0);showOpening('replay')}} free={studio} studio={setStudio} progress={progress} update={p=>{
            update(p)
            if(!state.hasStarted)setGameState(prev=>({...prev,hasStarted:true}))
          }} animated={state.settings.animationsEnabled}
            campaigns={()=>handleNavigate('campaigns')}
            award={xp=>award(xp,'digital',current)}
          />
          </DialogueContext.Provider>
        )}

        {gameState.activeScreen === 'settings' && (
          <SettingsScreen
            settings={gameState.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </div>
    </div>
  );
}

export default App;
