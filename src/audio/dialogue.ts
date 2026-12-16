import {createContext} from 'react'
import type {GameSettings} from '../types/game'

export type DialogueSettings={
  settings:GameSettings
  update:(changes:Partial<GameSettings>)=>void
  suspended:boolean
}

export const DialogueContext=createContext<DialogueSettings|null>(null)

export function applyDialogueSettings(audio:HTMLAudioElement,s:GameSettings){
  audio.volume=s.sfxVolume*s.dialogueLevel
  audio.muted=!s.audioEnabled||!s.dialogue
}
