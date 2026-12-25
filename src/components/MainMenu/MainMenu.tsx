import {gates} from '../../simulations/digital/components'
import {route} from '../../subjects/route'
import {titles,type Subject} from '../../subjects/academy'
import {chapterNames,chapterScenes,chapters,chapterGoals} from '../../subjects/chapters'
import {useState} from 'react'
import type {GameState, ScreenId} from '../../types/game'
import {sfx} from '../../audio/effects'
import {Orbit,Painting} from '../Storybook'
import {Projection,Title} from './Projection'
import {Experiment} from './Experiment'
import {useScene} from './motion'
import './workshop.css'

interface MainMenuProps {
  counts:number[]
  resumeLabel:string
  gameState: GameState
  onStartClass: () => void
  onExplore: (subject:Subject) => void
  onToggleAudio: () => void
  onContinue: () => void
  onNavigate: (screen: ScreenId) => void
}

function Missions({counts,animated,enter}:{counts:number[],animated:boolean,enter:()=>void}){
  const [selected,select]=useState(()=>chapters.find(c=>counts[c]<4)??2)
  const scene=useScene(animated)
  const shot=chapterScenes[selected]
  return <section ref={scene.ref} className="flightRoute" data-active={scene.active} data-motion={scene.motion}>
    <Painting key={shot} shot={shot}/>
    <div className="missionText">
      <small>02 &nbsp; / &nbsp; Academy missions</small>
      <div role="group" aria-label="Preview a chapter">
        {chapters.map(i=><button key={i} aria-pressed={i===selected} onClick={()=>select(i)}>Chapter 0{i+1}</button>)}
      </div>
      <h2>{chapterNames[selected]}</h2><p>{chapterGoals[selected]} {['Trace power, logic, signals and motion across four workshops.','Integrate the power bus, radio, computer and guidance loop.','Diagnose flight faults and bring the crew home.'][selected]}</p>
      <p>{counts[selected]} of 4 subject chapters complete</p>
      <button className="labLink" onClick={enter}>Choose a subject →</button>
    </div>
  </section>
}

function LogicSample(){
  const [a,setA]=useState(1)
  const [b,setB]=useState(0)
  const output=gates.AND(a,b)
  return <div className="logicSample" role="group" aria-label="AND gate demonstration">
    <div>
      <button aria-pressed={!!a} onClick={()=>setA(1-a)}>A <b>{a}</b></button>
      <button aria-pressed={!!b} onClick={()=>setB(1-b)}>B <b>{b}</b></button>
    </div>
    <svg viewBox="0 0 224 80" aria-hidden="true" preserveAspectRatio="none">
      <path d="M0 20H48V29H76" data-on={a}/>
      <path d="M0 60H48V51H76" data-on={b}/>
      <path d="M152 40H224" data-on={output}/>
      <path d="M76 11H124A29 29 0 0 1 124 69H76Z" fill="#102a3d" stroke="#91c5bd"/>
      <text x="111" y="46" textAnchor="middle">AND</text>
    </svg>
    <output aria-live="polite" data-on={output}>LED {output?'on':'off'}</output>
  </div>
}

export function MainMenu({gameState,counts,resumeLabel,onStartClass,onExplore,onToggleAudio,onContinue,onNavigate}:MainMenuProps){
  const {audioEnabled,animationsEnabled}=gameState.settings
  const scene=useScene(animationsEnabled)
  const [take,replay]=useState(0)
  const [paused,pause]=useState(false)
  const [loaded,ready]=useState(false)
  return <main className="workshop">
    <section ref={scene.ref} className="nightLab" data-active={scene.active&&!paused&&loaded} data-motion={scene.motion}>
      <div className="labLens">
        <img alt="Kai activates the flight computer with Mira and Professor Vega above Earth." src="/artforms/backgrounds/night-lab.webp" fetchPriority="high" onLoad={()=>ready(true)}/>
        <Projection key={take} active={scene.active&&!paused} motion={scene.motion}/>
      </div>
      <header>
        <div className="imprint"><Orbit/>Electronics Learning Academy</div>
        <button onClick={()=>onNavigate('pilot')}>Pilot login</button>
        <button aria-pressed={audioEnabled} onClick={onToggleAudio}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d={audioEnabled?'M16 8Q20 12 16 16M19 5Q25 12 19 19':'M16 9L22 15M22 9L16 15'}/></svg>
          Sound {audioEnabled?'on':'off'}</button>
        <button onClick={()=>onNavigate('settings')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7H7M11 7H22M2 17H14M18 17H22"/><circle cx="9" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/></svg>Settings</button>
      </header>
      <div className="gameTitle">
        <Title/>
        <h2>Learn electronics by building circuits</h2>
        <p>Wire circuits, trace signals and tune controllers for your spacecraft. Turn both switches on to light the LED.</p>
        <LogicSample/>
        <nav aria-label="Main menu" onClick={()=>sfx.playClick()}>
          <button onClick={()=>onNavigate('duel')}>Play ranked duel</button>
          <button onClick={onStartClass}>Start Learning</button>
          <small>Free circuit labs</small>
          {route.map(id=><button key={id} onClick={()=>onExplore(id)}>{titles[id]}</button>)}
        </nav>
        <button className="resumeCourse" onClick={onContinue}>Continue Learning {resumeLabel&&<span> · {resumeLabel}</span>}</button>
      </div>
      <div className="lensControls">
        <a href="#experiment">Explore a working digital circuit ↓</a>
        {scene.motion&&<><button onClick={()=>pause(!paused)}>{paused?'Play':'Pause'} scene</button>
          <button onClick={()=>{replay(take+1);pause(false)}}>↻ Replay assembly</button></>}
      </div>
    </section>
    <Experiment animated={animationsEnabled} open={()=>onExplore('digital')}/>
    <Missions animated={animationsEnabled} counts={counts} enter={onStartClass}/>
  </main>
}
