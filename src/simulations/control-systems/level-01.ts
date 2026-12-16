import type {Reading} from '../legacy/fieldLabs.ts'
import {f,trace,type Experiment,type Control} from '../experiment.ts'

const gain:Control=['Controller gain',1,12,1,1]
const feedback:Control=['Feedback',0,1,1,0,['Open loop','Negative feedback']]

function steering([target,k,sensor]:number[],robot:boolean):Reading{
  // First-order drive: y' = gK(r − Hy) − y, simulated from rest.
  const g=robot?2:1,rate=1+g*k*sensor
  const y=(t:number)=>target*g*k/rate*(1-Math.exp(-rate*t))
  const unit=robot?'m':'°',end=y(2),error=target-end
  return {pass:sensor===1&&target===(robot?2:30)&&Math.abs(error)<(robot?.12:3),
    values:{Reference:f(target,unit),Output:f(end,unit),Error:f(error,unit)},axis:'Time · 0–2 seconds',
    traces:[trace('Target · '+unit,()=>target),trace('Actual · '+unit,t=>y(2*t))]}
}
function attitude([sign,k]:number[]):Reading{
  // Sampled proportional corrections with a one-step response per correction.
  let angle=20,peak=0
  const data=[angle]
  for(let i=0;i<6;i++){
    const command=(sign?-1:1)*angle*k
    angle+=command
    peak=Math.max(peak,-angle)
    data.push(angle)
  }
  return {pass:!!sign&&peak<=2&&Math.abs(angle)<.5,values:{'Final tilt':f(angle,'°'),Overshoot:f(peak,'°')},
    axis:'Tilt · six corrections',traces:[{name:'Attitude · °',data},{name:'Target · °',data:data.map(()=>0)}]}
}
export const control:Experiment[]=[
  {story:'Tess sends Pip to a paint mark in the academy. The new wheels carry the robot too far because the motor never checks the distance.',
    diagram:'Reference → error → controller → wheels → position',
    goal:'Set the reference to 2 m. Use feedback to stop within 0.12 m of the mark after two seconds.',
    tip:'The controller turns the measured error into a motor input. Pip’s wheels give twice the commanded distance at steady drive. Compare open and closed loops, then raise gain to shrink the remaining error.',
    why:'Negative feedback subtracts measured position. The command falls as Pip approaches the mark, leaving a small residual error.',
    controls:[['Reference · m',1,5,.5,1],gain,feedback],example:[2,2,0],measure:v=>steering(v,true)},
  {story:'Pip’s sensor is now mounted on the ship. Tess needs the navigation system to turn toward the hangar exit on the steering stand.',
    diagram:'Heading command → controller → thrusters → heading',
    goal:'Connect the sensor and command 30°. Bring heading error below 3° after two seconds.',
    tip:'The model treats the drive as a heading that moves toward its input. The controller requests gain × error. With feedback the sensor subtracts the current heading from the command.',
    why:'The thrusters act on the difference between the requested and measured headings. Larger gain gives a stronger correction for the same error.',
    controls:[['Heading · °',10,60,5,10],gain,feedback],example:[30,3,1],measure:v=>steering(v,false)},
  {story:'A crate slides during the expedition. The ship tilts 20 degrees and the controller pushes it farther away from level.',
    diagram:'Level target → proportional correction → tilt sensor ↺',
    goal:'Restore negative feedback. Reduce the tilt below 0.5° in six corrections without swinging more than 2° past level.',
    tip:'At each step, the controller adds or subtracts gain × measured tilt. A gain of 0.5 with negative feedback removes half the remaining tilt each time.',
    why:'Correct polarity opposes the tilt. The chosen gain reduces the error without an excessive reversal, returning the ship to level.',
    controls:[['Feedback sign',0,1,1,0,['Positive','Negative']],['Proportional gain',.1,1.5,.1,.2]],example:[1,1.4],measure:attitude}
]
