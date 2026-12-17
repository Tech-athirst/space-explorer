import type {ReactNode} from 'react'
import {DialogueBox} from '../Storybook'

export function ProfessorTutorial({text,children}:{text?:string,children?:ReactNode}){
  return <details className="professorTutorial" open>
    <summary>Professor Vega’s tutorial</summary>
    {text&&<div className="exchange spoken"><DialogueBox speaker="Professor Vega" text={text} animated={false}/></div>}
    {children}
  </details>
}
