import type { ScreenId,ShipTelemetry } from '../../types/game'
import {Orbit} from '../Storybook'
import {sfx} from '../../audio/effects'

interface TopCommandBarProps {
  activeScreen: ScreenId
  telemetry: ShipTelemetry
  audioEnabled:boolean
  onNavigate:(screen:ScreenId)=>void
  onToggleAudio:()=>void
}
const pages:[ScreenId,string][]=[
  ['campaigns','Subjects'],['network','Network Theory'],['analog','Analog'],['missions','Digital'],['control','Control Systems'],
  ['ship','Spacecraft'],['duel','Duel'],['pilot','Account'],['rankings','Rankings'],['settings','Settings']
]

export function TopCommandBar({activeScreen,telemetry,audioEnabled,onNavigate,onToggleAudio}:TopCommandBarProps){
  return <header className="mast" onClick={()=>sfx.playClick()}>
    <button className="wordmark" title="Return to Main Menu" onClick={()=>onNavigate('menu')}>
      <Orbit/> Space Explorer
    </button>
    <nav aria-label="Game navigation">
      {pages.map(([id,title])=><button key={id} aria-current={id===activeScreen?'page':undefined}
        onClick={()=>onNavigate(id)}>{title}</button>)}
    </nav>
    <div className="account">
      <span>{telemetry.xp} XP</span>
      <button onClick={onToggleAudio} aria-pressed={audioEnabled}>Sound {audioEnabled?'on':'off'}</button>
    </div>
  </header>
}
