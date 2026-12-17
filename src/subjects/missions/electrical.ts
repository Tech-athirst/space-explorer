import {expansion} from '../extensions.ts'
import {part,analyze,transient,voltage,type Element,type Kind} from '../../simulations/analog/solver.ts'
import {pretty} from './model.ts'

// Source first, probe load last. The lead table is also the editable diagram source.
// A 0 label is chassis return. Values are SI. Each bench isolates a subsystem
// of the analytical exercise, so it can be measured with the available devices.
type Fixture=[string,string,number?]
const analog:Fixture[]=[
 ['Check the lamp branch with a current-limiting resistor.','DC a0 6;R ab 300;R b0 100'],
 ['Measure the reverse-biased junction using its parallel small-signal capacitance.','DC a0 2.1;R ab 10000;D 0b;C b0 2e-11',.000001],
 ['Find the LED operating current from the load line.','DC a0 5;R ab 430;LED b0'],
 ['Wire a full bridge with a floating AC secondary. Trace both half cycles.','AC ab 10 50;D ac;D bc;D 0a;D 0b;R c0 500',.04],
 ['Keep a reverse-biased Zener above its knee even when supply falls.','DC a0 12;R ab 350;Z 0b;R b0 500'],
 ['Set the collector load and check the active region.','DC a0 12;I 0b .00005;NPN c0b 120;R ac 1000'],
 ['Inject a small sine through a base resistor and measure collector swing.','DC a0 12;AC b0 .01 100 .75;R bd 1000;NPN c0d;R ac 1000',.02],
 ['Check the noninverting amplifier feedback divider at a fixed output.','DC a0 1;R ab 40000;R b0 10000'],
 ['Tune the frequency-selective series and shunt arms of a Wien bridge.','AC a0 1 1000;R ab 16000;C bc 1e-8;C c0 1e-8;R c0 16000',.003],
 ['Repair the rectifier and reservoir before the regulator. Limit ripple during the second cycle.','AC a0 10 50;D ab;C b0 .001;R b0 100',.04],
 ['Restore the loaded battery monitor. Include the input resistance of the meter.','DC a0 24;R ab 35000;R b0 10000;R b0 20000'],
 ['Reconstruct the regulator sense network and verify the reference tap under line variation.','DC a0 5;R ab 750;R b0 250'],
 ['Restore the follower bias. Retain emitter degeneration when the supply changes.','DC a0 12;DC b0 3.7;NPN acb;R c0 1500'],
 ['Balance the two input paths of the pressure bridge and verify the differential pickup.','DC a0 5;R ab 1000;R ac 1000;R b0 1000;R c0 1010;R bc 100000'],
 ['Stop switching ripple reaching the ADC. Account for input loading.','AC a0 1 10000;R ab 10000;C b0 1e-8;R b0 100000',.0005],
 ['Exercise the timing capacitor under alternating charge and discharge commands.','Pulse a0 5 6000 0;R ab 14000;C b0 1e-8;R b0 10000',.001],
 ['Match the detector to the preamp through a coupling capacitor.','AC a0 .6 500;R ab 2000;C bc 1e-6;D cd;R d0 10000',.01],
 ['Validate the pass transistor and load before accepting the cabin supply. Observe headroom and heat.','DC a0 12;DC b0 5.8;NPN acb 200;R c0 100'],
 ['Diagnose gain loss under supply sag. Keep the collector away from both rails and check the loaded AC output.','DC a0 10;AC b0 .01 200 .755;R bd 1000;NPN c0d;R ac 1000;C ce .00001;R e0 10000',.02],
 ['Recover antenna resonance. Keep cable losses in series with the coil and verify the loaded receiver response.','AC a0 .2 5032921;R ab 10;L bc .00001;C cd 1e-10;R d0 50',.000001],
 ['Reject the pump tone with a series LC trap to chassis. Preserve a finite loss path and measure the residual.','AC a0 1 2000;R ab 1000;C bc 1e-6;L cd .00633;R d0 10;R b0 10000',.003],
 ['Recover hot bias using emitter degeneration. Check the 0.62 V knee and the collector resistor at two rail voltages.','DC a0 12;DC b0 2.62;NPN cdb 120 .62;R d0 1000;R ac 2000'],
 ['Filter control ripple before the tuning input without losing the DC tracking voltage.','AC a0 .15 400 2;R ab 1000;C b0 .000001;R bc 2000;C c0 .000001;R c0 100000',.01],
 ['Guard the science probe. Restore the high impedance MOS stage and measure the loaded output under two sensor drives.','DC a0 2.5;DC b0 10;R ac 1000000;R c0 19000000;NMOS d0c;R bd 1500'],
 ['Bridge a supply interruption. Isolate the source with a diode, then check reservoir discharge and load current.','Pulse a0 6 50 0;R ab 5;D bc;C c0 .00047;R c0 250',.04],
 ['Reconstruct the envelope detector and a second smoothing pole. Check recovery over several cycles.','AC a0 4 5000;R ab 100;D bc;C c0 1e-8;R c0 10000;R cd 500;C d0 1e-7;R d0 10000',.002],
 ['Restore both transistor stages of the relay. Check collector loading and the effect of supply sag on the final receiver.','DC a0 12;I 0b .00004;NPN c0b;R ac 1000;R cd 150000;NPN e0d;R ae 1200;R e0 10000']
]
const more:Fixture[]=[
 ['','DC a0 9;R ab 680;LED b0'],
 ['','DC a0 3.3;R ab 470;R b0 4700;C b0 .00001',.012],
 ['','DC a0 9;I 0b .000025;NPN c0b 80;R ac 2200'],
 ['','DC a0 12;R ab 33000;R b0 10000;NPN cdb;R d0 1000;R ac 2200'],
 ['','AC a0 .4 60;R ab 3300;C b0 .000001;R b0 22000',.05],
 ['','DC a0 9;R ab 1000;Z 0b;NPN acb;R c0 1200'],
 ['','AC a0 .5 100 12;R ab 220;C b0 .0001;Z 0b;R bc 100;R c0 820',.04],
 ['','AC a0 .8 500 2;R ab 820;C bc .000001;R c0 4700;R cd 1000;C d0 1e-7;R d0 15000',.008],
 ['','DC a0 12;AC b0 .02 500 1.8;NPN cdb 90;R d0 680;R ac 2200;C ce .000001;R e0 4700',.008]
]
const network:Fixture[]=[
 ['Trace both load currents.','DC a0 12;R ab 100;R b0 200;R b0 200'],
 ['Verify outgoing current at the junction.','DC a0 12;R ab 100;R b0 150;R b0 300'],
 ['Compare series and parallel branch loading.','DC a0 9;R a0 300;R ab 100;R b0 100'],
 ['Trace opposing source currents through the shared leg.','DC a0 12;DC b0 3;R ac 100;R bc 200;R c0 100'],
 ['Replace a voltage source with its Norton form.','I 0a .06;R a0 150;R a0 300'],
 ['Calculate the open-port equivalent before loading the tap.','DC a0 18;R ab 150;R b0 300;R b0 200'],
 ['Measure the branch where independent sources combine.','DC a0 6;I 0b .003;R ab 1000;R b0 2000'],
 ['Deliver peak load power with a finite source impedance.','DC a0 10;R ab 100;R b0 100'],
 ['Compare inductive and capacitive rise under one step.','DC a0 5;R ab 100;R ac 100;C b0 .00002;L c0 .05',.008],
 ['Bring radio and pump back onto one distribution bus. Verify source loading.','DC a0 24;R ab 100;R b0 300;R b0 150'],
 ['Share the current budget without forcing the deck and cabin to draw equal power.','I 0a 2;R ab 1;R b0 12;R b0 24'],
 ['Compensate for meter loading. Check output and feed current.','DC a0 15;R ab 20000;R b0 10000;R b0 10000'],
 ['Keep the floating pack between two nodes. Use a supernode to recover both potentials.','I 0a .009;DC ab 3;R a0 1000;R b0 2000'],
 ['Restore the current constraint on the branch shared between the two meshes.','DC a0 12;R ab 100;I b0 .015;R b0 200'],
 ['Verify a delta conversion with a finite load across the third arm.','DC a0 9;R ab 30;R bc 90;R ca 60;R b0 100;R c0 150'],
 ['Null the bridge detector while maintaining the intended two arm currents.','DC a0 10;R ab 100;R ac 200;R b0 150;R c0 300;R bc 1000'],
 ['Limit startup current without delaying backup power. Include a finite parallel load.','DC a0 12;R ab 100;C b0 .00005;R b0 1000',.01],
 ['Reconstruct the switched coil circuit and check both decay and peak demand.','Pulse a0 10 100 0;R ab 10;R b0 50;L b0 .025',.01],
 ['Restore the solar combiner. Compare load transfer and reverse current as the stronger panel dims.','DC a0 12;DC b0 6;R ac 200;R bc 200;R c0 100'],
 ['After eclipse entry the charged reservoir supplies two loads. Restore the monitor feed and check decay with a weak backup supply.','DC a0 1;R ab 1000;C b0 .04;R b0 100;R b0 300',2],
 ['Prevent excessive reverse current into the shaded panel. Account for both feeder losses and transmitter demand.','DC a0 24;DC b0 6;R ac 20;R bc 60;R cd 5;R d0 35'],
 ['Identify the pack behind a shared cable. Verify the parallel test loads without ignoring contact resistance.','DC a0 18;R ab 25;R bc 1;R c0 50;R c0 200'],
 ['Prioritize the transmitter when cabin load competes for the same cable. Verify line loss and power transfer.','DC a0 20;R ab 5;R b0 100;R bc 1;R c0 19'],
 ['Recover the optical pulse through a loaded RC ladder. Measure peak response and memory between slots.','Pulse a0 5 200 0;R ab 1000;C b0 .000002;R bc 1000;C c0 .000001;R c0 10000',.015],
 ['Restore coil energy recovery after interruption. Check both the first peak and the residual load voltage.','Pulse a0 24 100 0;R ab 12;L bc .03;R c0 12;R b0 120',.02],
 ['Suppress bus ringing under pulsed excitation. Restore the damping path and check the load transient at two drive amplitudes.','Pulse a0 12 500 0;R ab 20;L bc .01;C c0 .00001;R c0 1000',.01],
 ['Recover two separate startup delays. Retain a finite shared feeder and account for interaction between both storage branches.','DC a0 12;R ab 5;R bc 100;R bd 300;C c0 .0001;C d0 .0001;R d0 2000',.1]
]
export function fixture(subject:'analog'|'network',i:number){
  const [description,line,window=.01]=i>=27?more[i-27]:(subject==='network'?network:analog)[i]
  const parts=line.split(';').map((row,j)=>{
    const [kind,n,...p]=row.split(' ')
    const item=part(kind as Kind,kind+(j+1),n.split(''),...p.map(Number))
    if(subject==='network'&&i===19&&kind==='C')item.initial=12
    return item
  })
  return {brief:description||expansion.analog[i-27][1],parts,window}
}
export function damage(parts:Element[],chapter:number){
  const tune=parts.findIndex(p=>p.k==='R')
  return parts.map((e,i)=>({...e,
    n:e.n.map((v,j)=>chapter&&i>0&&j===0&&(chapter===2||i===parts.length-1)?'':v),
    p:e.p.map((x,j)=>chapter&&i===tune&&!j?x*2:x)}))
}
export function measureCircuit(parts:Element[],window:number){
  if(parts.some(e=>e.n.some(n=>!n||n!=='0'&&!parts.some(p=>p!==e&&p.n.includes(n)))))throw Error('Trace every loose terminal before certification.')
  const load=parts.at(-1)!,source=parts[0]
  const values:number[]=[]
  for(const factor of [1,.85]){
    const circuit=parts.map((p,i)=>i?p:{...p,p:p.p.map((v,j)=>j?v:v*factor)})
    const frames=parts.some(p=>['AC','Pulse','C','L'].includes(p.k))?transient(circuit,window):[analyze(circuit)]
    const trace=frames.map(f=>f.nodes[load.n[0]]-f.nodes[load.n[1]])
    const currents=frames.map(f=>f.amps[load.id])
    const draw=frames.map(f=>voltage(source.k)?f.amps[source.id]:f.nodes[source.n[1]]-f.nodes[source.n[0]])
    const rms=(a:number[])=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length)
    values.push(trace.at(-1)!,rms(currents),rms(draw),...trace.filter((_,j)=>j%10===0))
  }
  return values
}
export function checkCircuit(parts:Element[],reference:Element[],window:number){
  if(parts.length!==reference.length||reference.some((r,i)=>parts[i].id!==r.id||parts[i].k!==r.k||
    (r.k!=='R'&&r.p.some((v,j)=>v!==parts[i].p[j])||r.initial!==parts[i].initial)))throw Error('Keep the assigned devices, sources and initial conditions. Adjust the resistor network and connections.')
  const expected=measureCircuit(reference,window),actual=measureCircuit(parts,window)
  for(const [j,v] of expected.entries())if(Math.abs(actual[j]-v)>Math.max(1e-7,Math.abs(v)*.02)){
    const n=j%(expected.length/2)
    throw Error((j>=expected.length/2?'Reduced drive':'Rated drive')+' · '+(['final load V','RMS load A','RMS source demand'][n]??'transient V')+' measured '+pretty(actual[j])+', required '+pretty(v)+'. Trace the feed and return separately.')
  }
}
