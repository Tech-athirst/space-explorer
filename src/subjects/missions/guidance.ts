import {expansion} from '../extensions.ts'
import {block,runDiagram,sourceKinds,type Block} from '../../simulations/control-systems/blocks.ts'
import {pretty} from './model.ts'

// Normalized reference channel, plant, controller and independent injection.
// The expedition missions exercise a second physical path through the loop.
type Rig=[string,string,string,string,string,string,string?,string?,string?]
const rigs:Rig[]=[
 ['Drive Pip to the mark using position feedback.','Step','2','s+1','P','9'],
 ['Reconstruct the encoder scale. Compare the reference and sensor channels.','Ramp','1','1','Gain','1','Constant','0.2','sensor'],
 ['Recover wheel velocity from applied force and viscous drag.','Constant','1','3s+2','Gain','6'],
 ['Follow a steering step and verify its DC ratio.','Step','4','s+2','Gain','1'],
 ['Reduce the cascade to one closed loop. Preserve the sensor factor.','Step','2','1','Gain','3'],
 ['Check the camera shutter lag at two step sizes.','Step','30','0.5s+1','Gain','1'],
 ['Observe the first overshoot of the mount.','Step','25','s^2+3s+25','Gain','1'],
 ['Measure ramp error through a unity feedback integrator.','Ramp','1','s','P','5'],
 ['Recover feedback speed without changing the motor pole.','Step','1','s+1','P','3'],
 ['Close the thruster heading loop and measure command effort.','Step','1','s+1','P','10'],
 ['Compare lagged thrust with the command when valve pressure oscillates.','Step','15','0.2s+1','Gain','0.3','Sine','0.1','drive'],
 ['Recover a stable cubic return loop and inspect the error signal.','Step','1','s^3+3s^2+4s','P','6'],
 ['Reduce gimbal ringing while maintaining feedback tracking.','Step','1','s^2+2s','P','12'],
 ['Measure amplitude and phase against a second sinusoidal drive.','Sine','2','0.25s+1','Gain','1','Sine','0.4','drive'],
 ['Check the integrator and lag near crossover with a sinusoidal command.','Sine','1','0.3s^2+s','P','4'],
 ['Compare a flexible boom with two repeated lag poles against a test perturbation.','Sine','3','4s^2+4s+1','Gain','1','Sine','0.1','sensor'],
 ['Recover the integral path and damp the steering servo with filtered derivative action.','Step','1','s^2+s','PID','6','Constant','0.2','drive'],
 ['Check the loaded suspension against an oscillating payload force.','Step','1','4s^2+10s+16','PD','10','Sine','0.5','drive'],
 ['The hull has rotated during cargo movement. Reject a sudden external torque without reversing feedback polarity.','Step','1','6s^2+4s','PD','5','Custom','1','drive'],
 ['Restore the rate loop after gyro drift. Subtract the measured sensor bias before forming the outer error.','Ramp','1','s+1','PI','3','Constant','0.25','sensor'],
 ['The cargo shift changed rotational inertia. Suppress a periodic torque while tracking the new heading.','Step','1','16s^2+12s','PD','16','Sine','1.5','drive'],
 ['The coolant vent applies steady torque. Use integral correction without sacrificing transient damping.','Step','1','6s^2+4s','PID','30','Constant','3','drive'],
 ['A delayed beacon correction reaches the controller after the primary measurement. Rebuild the delayed feedback path and test for sustained oscillation.','Step','1','s','P','3','Sine','0.05','sensor'],
 ['Restore a fuel-limited braking pulse through the actuator lag. Add an opposing disturbance and compare velocity and demanded thrust.','Custom','1','20s','P','6','Square','0.2','drive'],
 ['The inner velocity servo must stabilize before position capture. Reconnect the nested loops and restore disturbance rejection.','Step','6','s^2+6s','P','2','Sine','0.4','drive'],
 ['The backup tracker disagrees with the primary. Combine both independent readings before returning the blended signal.','Step','2','s+2','PI','3','Custom','0.25','sensor'],
 ['Control descent during a changing gravity estimate. Reconnect velocity damping and position feedback, then compare the two load cases.','Ramp','1','10s^2+3s','PID','18','Custom','1.62','drive']
]
rigs.push(
 ['','Step','1','s+3','P','5'],
 ['','Ramp','2','0.4s+1','Gain','0.75'],
 ['','Custom','1','0.6s+1','Gain','2'],
 ['','Step','4','s^2+s+4','PD','2'],
 ['','Step','1','2s+1','PI','4','Constant','0.5','drive'],
 ['','Sine','5','s^2+4s+5','P','2','Sine','0.3','sensor'],
 ['','Ramp','2','s+2','PI','2','Sine','0.15','sensor'],
 ['','Step','1','2s^2+2s','PD','4','Sine','0.3','drive'],
 ['','Custom','2','5s^2+4s','PID','9','Custom','1','drive']
)
export function rig(i:number){
  const [brief,source,num,den,controller,k,secondary,amplitude,point]=rigs[i]
  const closed=[0,4,7,8].includes(i)||i>=9&&![10,13,15,28,29].includes(i)
  const items:Block[]=[]
  function add(kind:string,n:number,x:number,y:number,links:number[],params:Record<string,string>={},label=kind){
    const t=block(kind,'B'+n,x,y,links.map(v=>'B'+v),params)
    t.label=label
    items.push(t)
  }
  add(source,1,90,110,[],source==='Sine'?{'Angular frequency':i===13?'4':'1'}:source==='Custom'?{Samples:'0,1,1,1,0,0'}:{},'Command')
  if(closed)add('Sum',2,265,110,[1,7],{},'Error')
  const gains:Record<string,string>=controller==='Gain'||controller==='P'?{Gain:k}:{P:k}
  if(controller.includes('I'))gains.I=i===16?'4':i===26?'0.8':'1'
  if(controller.includes('D'))gains.D=i===16?'2':i===26?'14':'4'
  add(controller,3,445,110,[closed?2:1],gains,'Controller')
  if(secondary){
    add(secondary,8,90,430,[],{Amplitude:amplitude!,...secondary==='Sine'?{'Angular frequency':'3'}:{},...secondary==='Custom'?{Samples:'0,0,1,1,0,-0.5,0'}:{}},'Disturbance')
    add('Sum',9,620,point==='drive'?110:420,[point==='drive'?3:i===25?12:5,8],{Signs:i===19||i===23?'+-':'++'},point==='drive'?'Force':'Sensor mix')
  }
  add('Transfer',5,800,110,[[24,26,34,35].includes(i)?11:point==='drive'?9:3],{Numerator:num,Denominator:den},'Plant')
  if([24,26,34,35].includes(i)){
    add('Differentiator',10,800,280,[5],{'Filter s':'0.1'},'Velocity')
    add('Sum',11,620,280,[9,10],{},'Inner loop')
  }
  if(i===25)add('Gain',12,800,280,[5],{Gain:'.75'},'Primary weight')
  if(closed){
    if(i===22||i===33)add('Delay',7,265,280,[9],{'Delay s':'0.2'},'Relay')
    else add('Gain',7,265,280,[point==='sensor'?9:5],{Gain:i===4?'0.5':'1'},'Feedback')
  }
  add('Scope',6,800,470,[point==='sensor'&&!closed?9:5],{},'Response')
  add('Measurement',4,445,280,[3],{},'Effort')
  return {brief:brief||expansion.control[i-27][1],items}
}
export function damagedDiagram(items:Block[],chapter:number){
  return items.map(b=>({...b,inputs:b.inputs.map((s,j)=>chapter===2&&b.kind!=='Measurement'&&b.kind!=='Scope'||chapter===1&&['B2','B5','B9'].includes(b.id)&&j===0?'':s),
    params:b.id==='B3'&&chapter?{...b.params,...('Gain' in b.params?{Gain:'0.1'}:{P:'0.1'})}:b.params}))
}
export function responseTest(items:Block[],factor:number){
  const result=runDiagram(items.map(b=>b.id==='B1'?{...b,params:{...b.params,Amplitude:String(+b.params.Amplitude*factor)}}:b))
  return [result.B6,result.B4]
}
export function checkDiagram(items:Block[],reference:Block[]){
  for(const r of reference){
    const b=items.find(t=>t.id===r.id)
    if(!b||b.kind!==r.kind||sourceKinds.includes(r.kind)&&Object.keys(r.params).some(k=>r.params[k]!==b.params[k]))
      throw Error('Keep the assigned sources, equipment and instruments. Restore missing blocks with Reset.')
  }
  if(items.some(t=>sourceKinds.includes(t.kind)&&!reference.some(r=>r.id===t.id)))throw Error('Do not inject additional test signals.')
  for(const factor of [1,.6]){
    const test=responseTest(items,factor),target=responseTest(reference,factor)
    for(const [j,trace] of target.entries()){
      const tol=.025*Math.max(.001,...trace.map(Math.abs))
      const bad=trace.findIndex((v,n)=>Math.abs(v-test[j][n])>tol)
      if(bad!==-1)throw Error((j?'Controller effort':'Plant response')+' at '+pretty(bad/200)+' s · measured '+pretty(test[j][bad])+' vs '+pretty(trace[bad])+' for '+factor+'× command. Trace the signal before and after each sum.')
    }
  }
}
