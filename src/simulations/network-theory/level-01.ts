import type {Experiment} from '../experiment.ts'
import type {Reading} from '../legacy/fieldLabs.ts'

const fmt=(n:number,unit:string)=>Number(n.toFixed(3))+' '+unit
const volts=(n:number)=>fmt(n,'V')
const ma=(n:number)=>fmt(n*1000,'mA')
const power=(n:number)=>fmt(n*1000,'mW')
const near=(a:number,b:number)=>Math.abs(a-b)<1e-8
const meter=(pass:boolean,values:Reading['values']):Reading=>({pass,values,traces:[],axis:''})

// A shared feed and two loads. In the parallel case the two clockwise
// mesh currents are the feed current and branch B current respectively.
export function bus(source:number,feed:number,a:number,b:number,parallel:boolean){
  const load=parallel?a*b/(a+b):a+b
  const input=source/(feed+load)
  const node=input*load
  const ia=parallel?node/a:input,ib=parallel?node/b:input
  return {node,input,ia,ib,va:ia*a,vb:ib*b,drop:input*feed}
}

// A single jumper can also connect just one load to the supply.
export function harness(mode:number,a:number,b:number){
  if(mode===1||mode===2)return bus(12,100,a,b,mode===2)
  const input=mode===0?0:12/(100+(mode===3?a:b))
  const ia=mode===3?input:0,ib=mode===4?input:0
  return {input,ia,ib,va:ia*a,vb:ib*b,drop:input*100,node:ia*a+ib*b}
}

// Zeroing an independent voltage source leaves its series resistor connected.
export function panels([mode,load]:number[]){
  const a=mode===2?0:12,b=mode===1?0:6
  const resistance=1/(1/200+1/200)
  const short=a/200+b/200
  const open=short*resistance
  const current=open/(load+resistance)
  return {a,b,resistance,short,open,current,output:load*current,watts:load*current**2}
}

export const network:Experiment[]=[
  {
    story:'The academy’s emergency lights dim when a second lamp is fitted. Rebuild the test harness and find out why.',
    diagram:'12 V supply · 100 Ω feed',
    goal:'Connect the loads in parallel. Give each branch 6 V and 30 mA using the two adjustable resistors.',
    tip:'Try series first. Kirchhoff’s voltage law (KVL) adds the drops around a loop. Reconnect in parallel and check Kirchhoff’s current law (KCL) at the split. Use I = V / R and P = VI.',
    why:'Two 200 Ω branches in parallel present 100 Ω. The equal feed resistance takes half the supply voltage. Each branch draws 30 mA and uses 180 mW.',
    controls:[['Load connections',0,4,1,0,['Disconnected','Series','Parallel','A only','B only']],['A · Ω',50,500,50,100],['B · Ω',50,500,50,300]],
    example:[1,100,200],
    measure:([mode,a,b])=>{
      if(!mode)return meter(false,{Supply:'Open circuit',Current:'0 mA',Power:'0 mW'})
      const {input,ia,ib,va,vb,drop}=harness(mode,a,b)
      return meter(mode===2&&near(va,6)&&near(ia,.03)&&near(ib,.03),{
        'Feed drop':volts(drop),'Feed current':ma(input),
        'A · V / I / P':[volts(va),ma(ia),power(va*ia)].join(' / '),
        'B · V / I / P':[volts(vb),ma(ib),power(vb*ib)].join(' / '),
        KCL:ma(input)+' = '+ma(ia)+(mode!==1?' + '+ma(ib):''),
        KVL:'12 V = '+volts(drop)+' + '+volts(mode===4?vb:va)+(mode===1?' + '+volts(vb):'')
      })
    }
  },{
    story:'The same harness now runs the ship’s radio and coolant pump. A replacement feeder has left both loads below their operating voltage.',
    diagram:'24 V distribution bus',
    goal:'Supply 12 V to both loads. Set the radio to draw 40 mA and the pump 80 mA. Verify the repair in current-source mode.',
    tip:'The node equation is (24 − V) / R = V / 300 + V / B. Clockwise mesh currents I₁ and I₂ give radio current I₁ − I₂. Transform the feeder to 24 / R amperes in parallel with R to check the same load point.',
    why:'The 300 Ω radio and 150 Ω pump combine to 100 Ω, matching the feeder. Voltage divides equally, while the lower-resistance pump takes twice the radio current. Both source models give 12 V.',
    controls:[['Feed R · Ω',50,250,25,200],['Pump B · Ω',50,400,25,100],['Source model',0,1,1,0,['Voltage source','Current source']]],
    example:[100,300,1],
    measure:([r,b,converted])=>{
      const {node,input,ia,ib,drop}=bus(24,r,300,b,true)
      const v=converted?(24/r)/(1/r+1/300+1/b):node
      return meter(!!converted&&near(v,12)&&near(ia,.04)&&near(ib,.08),{
        'Node V':volts(v),'Radio A':ma(v/300),'Pump B':ma(v/b),
        'KCL · load split':ma(input)+' = '+ma(ia)+' + '+ma(ib),
        'Original mesh I₁ / I₂':ma(input)+' / '+ma(ib),
        'Loop 1 · supply':volts(drop)+' + '+volts(ia*300)+' = 24 V',
        'Loop 2 · loads':volts(ia*300)+' − '+volts(ib*b)+' = 0 V',
        'Transformed source':ma(24/r)+' ∥ '+r+' Ω'
      })
    }
  },{
    story:'A solar array is damaged in orbit. Two surviving panels must share a rescue transmitter. Find the load that delivers the strongest distress call.',
    diagram:'Solar backup · 200 Ω per panel',
    goal:'Compare the two panel contributions, then enable both and transfer at least 202 mW to the transmitter.',
    tip:'Superposition adds voltages, not powers. Set one source to zero at a time, leaving its resistor in place. Compare the Thévenin voltage source in series with R and the Norton current source in parallel with R. Peak load power occurs at R load = R equivalent.',
    why:'The two 200 Ω paths give 100 Ω in parallel. The equivalent sources are 9 V or 90 mA. With a matched load the panel contributions add to 4.5 V, delivering 202.5 mW.',
    controls:[['Active panels',0,2,1,1,['Both','A only','B only']],['Transmitter · Ω',25,400,25,300]],
    example:[0,200],
    measure:v=>{
      const p=panels(v)
      return meter(v[0]===0&&p.watts>=.202,{
        'Thévenin · open':volts(p.open),'Norton · short':ma(p.short),'Equivalent R':fmt(p.resistance,'Ω'),
        'A + B · load voltage':volts(panels([1,v[1]]).output)+' + '+volts(panels([2,v[1]]).output)+' with both active',
        'Load voltage':volts(p.output),Current:ma(p.current),Power:power(p.watts)
      })
    }
  }
]
