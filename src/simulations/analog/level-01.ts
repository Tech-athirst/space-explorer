import type {Reading} from '../legacy/fieldLabs.ts'
import {f,trace,type Experiment} from '../experiment.ts'

// Each of the four series components has two terminals. Each socket accepts
// one lead. Walk alternating component and wire edges from the battery.
export const pins=['Battery +','Switch in','Switch out','Resistor in','Resistor out','Lamp in','Lamp out','Battery − (0 V)']
export const lead=(a:number,b:number)=>8*Math.min(a,b)+Math.max(a,b)
export function partner(wires:number[],pin:number){
  for(const w of wires){
    if((w>>3)===pin)return w%8
    if(w%8===pin)return w>>3
  }
  return -1
}
export function validWires(wires:number[]){
  const used=new Set<number>()
  for(const w of wires){
    const a=w>>3,b=w%8
    if(!Number.isInteger(w)||w<0||w>=64||a>=b||used.has(a)||used.has(b))return false
    used.add(a);used.add(b)
  }
  return true
}
export function loopReady(wires:number[]){
  if(wires.length!==4||!validWires(wires))return false
  let pin=0
  for(let i=0;i<4;i++){
    const next=partner(wires,pin)
    if(next===7)return i===3
    pin=next%2?next+1:next-1
  }
  return false
}
export function lamp([v,r,on,...wires]:number[]){
  const wired=loopReady(wires)
  const current=wired&&on?v*1000/(100+r):0
  return {wired,current,power:current*current*.1}
}

function supply([bridge,c,reg]:number[]):Reading{
  // Full-wave silicon bridge or a single diode, 50 Hz, 0.1 A constant load.
  // Sample two settled cycles after four startup cycles at 0.1 ms per step.
  let cap=0
  const reservoir:number[]=[],out:number[]=[]
  for(let i=0;i<=1200;i++){
    const source=10*Math.sin(2*Math.PI*i/200)
    const rectified=bridge?Math.abs(source)-1.4:source-.7
    cap=Math.max(0,rectified,cap-10/c)
    if(i>=800){
      reservoir.push(cap)
      out.push(reg?Math.min(5,Math.max(0,cap-2)):cap)
    }
  }
  const floor=Math.min(...reservoir),ripple=Math.max(...out)-Math.min(...out)
  return {pass:!!bridge&&!!reg&&floor>=7&&ripple<.01,values:{'Input minimum':f(floor,'V'),'Bus minimum':f(Math.min(...out),'V'),Ripple:f(ripple,'V')},
    axis:'Two cycles · 40 ms',traces:[{name:'Capacitor · V',data:reservoir},{name:'Bus · V',data:out}]}
}

function amplifier([bias,r,link]:number[]):Reading{
  // Common emitter, β=100, 10 V supply, 0.2 V saturation floor.
  const collector=(x:number)=>Math.max(.2,10-Math.max(0,x)*.1*r)
  const centre=collector(bias),low=collector(bias+10*link),high=collector(bias-10*link)
  const clipped=low<=.2||high>=10
  return {pass:!!link&&!clipped&&Math.abs(centre-5)<.01&&Math.abs(high-low-2)<.01,
    values:{Bias:f(centre,'V'),Swing:f(high-low,'V pp'),State:!link?'Disconnected':clipped?'Clipping':'Active'},
    axis:'One cycle · input current shown on a separate scale',
    traces:[trace('Input · µA AC',x=>link*10*Math.sin(2*Math.PI*x)),trace('Collector · V',x=>collector(bias+10*link*Math.sin(2*Math.PI*x)))]}
}

export const analog:Experiment[]=[
  {story:'Nia brings a dark indicator from the training ship to the academy bench. The lamp and battery are good, but all four leads are missing.',
    diagram:'Battery → switch → resistor → 100 Ω lamp → 0 V',
    goal:'Build a single loop with all four parts. Close the switch and draw 15 mA at 6 V.',
    tip:'Join two terminals at a time. Long and short plates mark the battery, the zigzag is resistance, and the crossed circle is a lamp. Ground is the 0 V reference. Use I = V / (R + 100 Ω).',
    why:'The closed path carries the same current through both resistances. At 6 V their combined 400 Ω gives 15 mA. Opening the switch interrupts the loop.',
    controls:[['Battery · V',1,9,1,6],['Resistor · Ω',50,650,50,100],['Switch',0,1,1,0,['Open','Closed']]],
    example:[6,100,1,1,19,37,55],
    measure:v=>{
      const {wired,current,power}=lamp(v)
      return {pass:v[0]===6&&current===15,values:{Loop:!wired?'Incomplete':v[2]?'Closed':'Open',Current:f(current,'mA'),'Lamp power':f(power,'mW')},
        axis:'Current as total resistance increases from 150 to 750 Ω',
        traces:[trace('Current · mA',t=>wired&&v[2]?1000*v[0]/(150+600*t):0)]}
    }},
  {story:'In the hangar, Sol connects the ship’s radio to the test supply. The receiver resets at every dip in voltage.',
    diagram:'10 V peak AC → rectifier → capacitor → regulator → radio',
    goal:'Install a full bridge and regulator. Keep the regulator input at or above 7 V and the radio at 5 V throughout both cycles.',
    tip:'At 50 Hz a bridge recharges twice per cycle, losing 0.7 V across each of two conducting diodes. Between peaks the 100 mA load pulls charge from the capacitor. The regulator needs 2 V of headroom.',
    why:'The bridge uses both polarities. Stored charge carries the radio through each dip, keeping the regulator above dropout for a steady 5 V.',
    controls:[['Diodes',0,1,1,0,['Single diode','Full bridge']],['Capacitor · µF',100,1500,100,100],['5 V regulator',0,1,1,0,['Bypassed','Installed']]],
    example:[1,300,1],measure:supply},
  {story:'After launch, the crew hears a broken beacon. Nia finds the receiver’s base lead disconnected and its bias set too high.',
    diagram:'Beacon → base → NPN transistor → collector → receiver',
    goal:'Connect the beacon. Set the collector to 5 V at rest and recover a 2 V peak-to-peak signal without clipping.',
    tip:'This common-emitter model has a 10 V supply. Multiply base current by 100 for collector current. Each milliamp through 1 kΩ drops 1 V. The input varies by ±10 µA.',
    why:'The 50 µA bias gives 5 mA through 1 kΩ. A 1 mA swing now produces an inverted 1 V swing either side of 5 V, clear of cutoff and saturation.',
    controls:[['Base bias · µA',0,110,5,95],['Collector · kΩ',.5,2,.5,2],['Beacon lead',0,1,1,0,['Open','Connected']]],
    example:[95,1,1],measure:amplifier}
]
