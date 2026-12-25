import {automatic,queueBackup,restoreSlots,flushBackup} from './services/backup'
import {Navigation,useNavigation} from './services/navigation'
import {sequence} from './subjects/route'
import {BeforeChallenge} from './components/Academy/BeforeChallenge'
import {SectionIntro} from './components/Academy/SectionIntro'
import {allowed,unlocked} from './subjects/academy'
import {challengeCount} from './subjects/extensions'
import {challenge,digitalChapter,type Chapter} from './subjects/chapters'
import {lazy,Suspense} from 'react'
import {Access} from './components/Academy/access'
import {Storytime} from './components/Academy/Storytime'
import {activityId,activityXP,chapterScores,type Activity} from './subjects/academy'
import './styles/labs.css'
import {FieldCourse} from './components/Academy/FieldCourse'
import {Rankings} from './components/Academy/Rankings'
import {titles,type Subject,type ChapterSave} from './subjects/academy'
import { DialogueContext } from './audio/dialogue'
import { useEffect, useLayoutEffect, useState, useMemo } from 'react';
import { SpaceBackground } from './components/HUD/SpaceBackground';
import { TopCommandBar } from './components/HUD/TopCommandBar';
import {FreeLab} from './components/MissionControl/FreeLab'
import { MainMenu } from './components/MainMenu/MainMenu';
import { MissionControlScreen } from './components/MissionControl/MissionControlScreen';
import { SettingsScreen } from './components/Settings/SettingsScreen';
import { INITIAL_GAME_STATE } from './game/gameData';
import type { GameSettings, GameState, ScreenId } from './types/game';
import { sfx } from './audio/effects';

import { Campaigns } from './components/MissionControl/MissionControlScreen'
import { load, persist, snapshot, restoreBackup, selectLesson, enterCourse, finishIntro, changeProgress, fresh, type Progress } from './services/save'
import { lessons } from './subjects/digital/lessons'

import { useScore } from './audio/useScore'
import { Opening } from './components/Opening'
import './styles/opening.css'
import './styles/studio.css'
import './components/Academy/academy.css'

const Online=lazy(()=>import('./components/FlightDeck/Online'))
const Ship=lazy(()=>import('./components/FlightDeck/Ship'))
const Tutorial=lazy(()=>import('./components/Academy/Tutorial'))
const ExtraMission=lazy(()=>import('./components/Academy/ExtraMission'))
const Mission=lazy(()=>import('./components/Academy/Mission'))
const Laboratory=lazy(()=>import('./components/Labs/Laboratory'))
export function App() {
  const [opening,showOpening]=useState<'first'|'replay'|null>(null)
  const [replayPage,setReplayPage]=useState(0)
  const [initial]=useState(load)
  const [state,setGameState]=useState<GameState>(initial.game)
  const [progress,setProgress]=useState(initial.progress)
  const [warning,warn]=useState(initial.warning)
  const [revisit,showStory]=useState(false)
  const [overview,showOverview]=useState(false)
  const [chapter,select]=useState<Chapter|null>(null)
  const [homeLab,openLab]=useState<Subject|null>(null)
  const [sandbox,showLab]=useState(false)
  const {activity,checkpoint,seen}=progress.academy
  const {current,completed}=progress
  const {last,journey}=progress.academy
  const resumeLabel=checkpoint?titles[checkpoint.subject]+' · Level '+(checkpoint.chapter+1)+' · Challenge '+challenge(checkpoint).number:last==='digital'
    ?state.hasStarted||completed.length?completed.length+'/'+lessons.length+' digital labs passed':''
    :titles[last]+' · Chapter '+(journey[last].current+1)
  const missions=useMemo(()=>INITIAL_GAME_STATE.missions.map((m,i)=>({
    ...m,status:completed.includes(m.id)?'completed' as const:i===current?'active' as const:'available' as const
  })),[completed,current])
  const gameState={...state,missions,activeMissionId:lessons[current].id,
    telemetry:{...state.telemetry,rank:completed.length===lessons.length?'ENGINEER':'CADET'}}
  const update=(p:Partial<Progress>)=>setProgress(old=>changeProgress(old,p))

  useEffect(()=>{
    function paused(){warn('Cloud backup paused. Check your connection and review your pilot account before backing up again.')}
    window.addEventListener('backup-paused',paused)
    window.addEventListener('pagehide',flushBackup)
    document.documentElement.classList.toggle('paused',document.hidden)
    function visibility(){document.documentElement.classList.toggle('paused',document.hidden)}
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      window.removeEventListener('backup-paused',paused)
      window.removeEventListener('pagehide',flushBackup)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[])
  useEffect(()=>{window.scrollTo(0,0)},[state.activeScreen,progress.stage,current,opening,
    progress.academy.journey.analog.view,progress.academy.journey.control.view,progress.academy.journey.analog.current,progress.academy.journey.control.current,journey.network.view,journey.network.current])
  useEffect(()=>{
    sfx.configure(state.settings.audioEnabled&&state.settings.effects,state.settings.sfxVolume*state.settings.effectsLevel)
  },[state.settings.audioEnabled,state.settings.effects,state.settings.effectsLevel,state.settings.sfxVolume])
  useLayoutEffect(()=>{
    if(initial.readOnly||(state===initial.game&&progress===initial.progress))return
    try{persist(state,progress);queueBackup()}
    catch{queueMicrotask(()=>warn('Storage unavailable. Recent changes may only last for this session.'))}
  },[initial,state,progress])

  const handleNavigate=(screen:ScreenId)=>{
    select(null)
    showOverview(false)
    showLab(false)
    showStory(false)
    setProgress(old=>({...old,academy:{...old.academy,activity:undefined}}))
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
  function openSubject(screen:ScreenId){
    handleNavigate(screen)
    if(screen==='missions'||screen==='analog'||screen==='control'||screen==='network')showStory(true)
  }
  function start(a:Activity){
    select(null)
    update({academy:{...progress.academy,activity:a,checkpoint:a,last:a.subject}})
    setGameState(prev=>({...prev,activeScreen:a.subject==='digital'?'missions':a.subject}))
  }
  const enter=(resume:boolean)=>{
    if(resume&&checkpoint){start(checkpoint);return}
    if(resume&&!state.hasStarted&&last==='digital'&&!progress.bookmark){handleNavigate('campaigns');return}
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
  const subject=trackId??(state.activeScreen==='missions'?'digital':null)
  const story=subject&&(revisit||!seen.includes(subject))
  const rows=chapterScores(completed,progress.academy)
  const requested=subject&&activity?.subject===subject?activity.chapter:
    trackId&&journey[trackId].view!=='map'?journey[trackId].current:
    subject==='digital'&&progress.stage!=='list'?digitalChapter(current):null
  const gate=subject&&requested!==null&&!allowed(rows,progress.academy,subject,requested)
  function goToLevel(next:Chapter){
    if(!subject||!unlocked(rows,progress.academy,subject,next))return
    handleNavigate(subject==='digital'?'missions':subject)
    select(next)
    showOverview(true)
    window.scrollTo(0,0)
  }
  const train=(id:string,step:number)=>setProgress(old=>({...old,academy:{...old.academy,
    training:{...old.academy.training,[id]:Math.max(old.academy.training[id]??0,step)}}}))
  const leaveGate=()=>handleNavigate(subject==='digital'?'missions':trackId??'campaigns')
  const ActiveMission=activity&&activity.level>9?ExtraMission:Mission
  const close=()=>handleNavigate(state.activeScreen)
  function complete(a:Activity,score:number){
    const {academy}=progress,key=activityId(a)
    const old=academy.marks[key]
    update({academy:{...academy,marks:{...academy.marks,[key]:Math.max(old??0,score)}}})
    if(old===undefined)award(activityXP(a.chapter),a.subject,challengeCount(a.subject)*a.chapter+a.level-1)
  }
  useEffect(()=>{window.scrollTo(0,0)},[story,activity,sandbox,homeLab])
  function savePath(path:ChapterSave,xp=0){
    if(!trackId)return
    setProgress(old=>({...old,academy:{...old.academy,journey:{...old.academy.journey,[trackId]:path},checkpoint:undefined,last:trackId}}))
    award(xp,trackId,path.current)
  }
  const handleUpdateSettings=(partial:Partial<GameSettings>)=>{
    setGameState(prev=>({...prev,settings:{...prev.settings,...partial}}))
  }
  const handleToggleAudio=()=>handleUpdateSettings({audioEnabled:!state.settings.audioEnabled})
  const handleResetProgress=()=>{
    if(initial.readOnly)return
    const reset:GameState={...INITIAL_GAME_STATE,settings:state.settings,activeScreen:'settings'}
    try{automatic(null);persist(reset,fresh(),true)}
    catch{warn('Could not finish resetting saved progress. Check browser storage.');return}
    setProgress(fresh())
    setGameState(reset)
  }

  function chooseLab(index:number){
    setProgress(old=>({...old,academy:{...old.academy,checkpoint:undefined,last:'digital'}}))
    const selection=selectLesson(progress,index)
    if(selection.intro){
      update({stage:'list',introPage:progress.introPage??0})
      showOpening('first')
    }else{
      setProgress({...selection.progress,academy:{...selection.progress.academy,checkpoint:undefined,last:'digital'}})
      if(!state.hasStarted)setGameState(old=>({...old,hasStarted:true}))
    }
  }
  const [studio,setStudio]=useState(false)
  const navigation=useNavigation({
    screen:state.activeScreen,chapter,overview,story:!!story,homeLab,sandbox,studio,opening,
    activity:subject?activity:undefined,
    lesson:subject==='digital'?{stage:progress.stage,current,step:progress.step}:undefined,
    field:trackId?{id:trackId,view:journey[trackId].view,current:journey[trackId].current}:undefined
  },page=>{
    setGameState(old=>({...old,activeScreen:page.screen}))
    select(page.chapter);showOverview(page.overview);showStory(page.story)
    openLab(page.homeLab);showLab(page.sandbox);setStudio(page.studio);showOpening(page.opening)
    setProgress(old=>{
      const {field,lesson}=page
      const {academy}=old
      const path=field?{...academy.journey,[field.id]:{...academy.journey[field.id],view:field.view,
        ...(field.view==='map'?{}:{current:field.current})}}:academy.journey
      const digital=lesson?.stage==='list'?{stage:lesson.stage}:lesson
      return {...old,...digital,academy:{...academy,journey:path,activity:page.activity}}
    })
    window.scrollTo(0,0)
  })
  const track=homeLab?'lab':story||opening?'story':sandbox||activity?'lab':trackId?(progress.academy.journey[trackId].view==='lab'?'lab':'class'):state.activeScreen==='menu'?'menu':state.activeScreen!=='missions'?'academy':studio||progress.stage==='lab'?'lab':progress.stage==='story'||progress.stage==='briefing'?'class':'academy'
  const enable=useScore(track,state.settings)
  useEffect(()=>{
    function hide(){if(document.hidden)sfx.stop()}
    document.addEventListener("visibilitychange",hide)
    return ()=>{sfx.stop();document.removeEventListener("visibilitychange",hide)}
  },[state.activeScreen,opening])
  const instruments=state.activeScreen==='settings'
  return (
    <Navigation.Provider value={navigation}><div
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
            onNavigate={openSubject}
            onToggleAudio={handleToggleAudio}
          />
        )}

        {gameState.activeScreen === 'menu' && !homeLab && (
          <MainMenu counts={[0,1,2].map(c=>rows.filter(r=>r.stage===c&&r.passed===r.total).length)} resumeLabel={resumeLabel}
            gameState={gameState}
            onStartClass={()=>handleNavigate('campaigns')}
            onExplore={openLab}
            onToggleAudio={handleToggleAudio}
            onContinue={()=>enter(true)}
            onNavigate={openSubject}
          />
        )}

        {state.activeScreen==='rankings'&&<Rankings progress={progress} xp={state.telemetry.xp}
          rename={name=>update({academy:{...progress.academy,name}})}/>}
        <Access.Provider value={{start,train,chapter,select,goToLevel,
          upcoming:c=>subject?sequence(subject,c,rows.find(r=>r.subject===subject&&r.stage===c)!.first,progress.academy).find(r=>!r.passed):undefined,menu:()=>handleNavigate('menu'),scores:rows.filter(r=>r.subject===subject),dashboard:()=>handleNavigate('campaigns'),replay:()=>showStory(true),lab:()=>showLab(true)}}>
        <DialogueContext.Provider value={{settings:state.settings,update:handleUpdateSettings,suspended:!!opening}}>
        <Suspense fallback={<main className="academy">Loading instruments…</main>}>
        {homeLab?homeLab==='digital'?<main className="academy"><button onClick={()=>openLab(null)}>← Home</button><FreeLab/></main>:
          <Laboratory subject={homeLab} close={()=>openLab(null)} fromHome/>:subject&&story?<Storytime key={subject} subject={subject} finish={()=>{
          if(!seen.includes(subject))update({academy:{...progress.academy,seen:[...seen,subject]}})
          showStory(false)
        }}/>:subject&&overview&&chapter!==null?
          <SectionIntro subject={subject} chapter={chapter}
            begin={()=>{showOverview(false);window.scrollTo(0,0)}}
            back={()=>handleNavigate(subject==='digital'?'missions':subject)}/>:gate&&subject&&subject!=='network'&&requested!==null?
          unlocked(rows,progress.academy,subject,requested)?
          <Tutorial key={subject+requested} c={requested} subject={subject} saved={progress.academy.training[subject+'-'+requested]??0}
            save={step=>train(subject+'-'+requested,step)} exit={leaveGate} finish={()=>{}}/>:
          <main className="academy"><h1>Level {requested+1} locked</h1><p>Complete the earlier tutorial and challenges first. Your existing results are saved.</p><button onClick={leaveGate}>View levels</button></main>:
          subject&&activity&&subject===activity.subject?
          <BeforeChallenge key={activityId(activity)} activity={activity} exit={close}>
            <ActiveMission activity={activity} close={close} complete={complete} best={progress.academy.marks[activityId(activity)]}/>
          </BeforeChallenge>:
          sandbox&&trackId?<Laboratory subject={trackId} close={close}/>:<>
        {trackId&&<DialogueContext.Provider value={{settings:state.settings,update:handleUpdateSettings,suspended:false}}>
          <FieldCourse key={trackId} track={trackId} progress={progress} path={progress.academy.journey[trackId]} save={savePath}
            subjects={()=>handleNavigate('campaigns')} rankings={()=>handleNavigate('rankings')}/>
        </DialogueContext.Provider>}

        {(state.activeScreen==='pilot'||state.activeScreen==='duel')&&<Online key={state.activeScreen} duel={state.activeScreen==='duel'}
          protectedSave={initial.readOnly} save={snapshot(state,progress)} restore={data=>{automatic(null);restoreSlots(data,()=>restoreBackup(data));window.location.reload()}}/>}
        {state.activeScreen==='ship'&&<Ship progress={progress} enter={id=>openSubject(id==='digital'?'missions':id)}
          finish={()=>update({academy:{...progress.academy,launched:true}})}/>}
        {state.activeScreen==='campaigns'&&<Campaigns ship={()=>handleNavigate('ship')} duel={()=>handleNavigate('duel')} progress={progress} enter={id=>openSubject(id==='digital'?'missions':id)}/>}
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

        </>}
        </Suspense></DialogueContext.Provider></Access.Provider>
        {gameState.activeScreen === 'settings' && (
          <SettingsScreen
            settings={gameState.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </div>
    </div></Navigation.Provider>
  );
}

export default App;
