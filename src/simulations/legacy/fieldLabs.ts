// Small, idealised teaching models. Parameters are in the units shown on each dial.
type Dial=[label:string,min:number,max:number,step:number,initial:number,choices?:string[]]
type Trace={name:string,data:number[]}
export type Reading={values:Record<string,string>,pass:boolean,traces:Trace[],axis:string}
export type Lab={
  title:string,story:string,theory:string,goal:string,diagram:string,controls:Dial[],
  measure:(params:number[])=>Reading
}
const f=(n:number,unit='')=>Number(n.toFixed(3))+' '+unit
const {PI,abs,sin,exp,sqrt,hypot,atan,cos}=Math
const tau=2*PI
const trace=(name:string,fn:(t:number)=>number):Trace=>({name,data:Array.from({length:201},(_,i)=>fn(i/200))})
function read(pass:boolean,values:Reading['values'],axis:string,...traces:Trace[]):Reading{
  return {pass,values,traces,axis}
}
const lowPass=(hz:number,fc:number)=>1/hypot(1,hz/fc)
const cutoff=(k:number,n:number)=>1e6/(tau*k*n)
const gainDial:Dial=['Gain',1,10,1,1]
const feedback:Dial=['Feedback',0,1,1,0,['Open','Negative']]
const analog:Lab[]=[
  {
    title:'Close the return path',story:'The generator needle jumps when Nia touches the lead. Reconnect the return and limit the current through the test lamp.',
    theory:'Voltage drives current around a closed path. For a resistive lamp, I = V/R and power P = VI. An open return breaks the path.',
    goal:'Deliver 20 mA at 6 V, with lamp power below 150 mW.',diagram:'6 V → R → lamp meter → return',
    controls:[['Return lead',0,1,1,0,['Open','Connected']],['Load · Ω',100,600,50,100]],
    measure:([closed,r])=>{
      const i=closed*6000/r
      return read(i===20&&6*i<150,{'Current':f(i,'mA'),Power:f(i*6,'mW')},'Supply sweep · 0–6 V',trace('Current · mA',t=>t*i))
    }
  },{
    title:'Balance the splitter',story:'Two receivers share a return. One is drawing more than its share.',
    theory:'Parallel loads share voltage. Their currents add at the node (Kirchhoff’s current law). The series drop plus the node voltage equals 9 V around either loop (voltage law).',
    goal:'Supply 3 V to both receivers with 20 mA total. The first receiver is fixed at 300 Ω.',diagram:'9 V → series R → (300 Ω ∥ R₂) → ground',
    controls:[['Series · Ω',100,600,50,150],['Receiver 2 · Ω',100,600,50,200]],
    measure:([r,b])=>{
      const parallel=300*b/(300+b),i=9000/(r+parallel),v=i*parallel/1000
      return read(abs(v-3)<.01&&abs(i-20)<.01,{Node:f(v,'V'),Drop:f(9-v,'V'),Total:f(i,'mA'),Branches:f(v*1000/300)+' + '+f(v*1000/b,'mA')},'Supply sweep · 0–9 V',trace('Node · V',t=>v*t),trace('Series drop · V',t=>(9-v)*t))
    }
  },{
    title:'Match the startup ramps',story:'The relay coil switches before the storage capacitor is ready. Align the two startup curves.',
    theory:'A capacitor stores energy in an electric field and resists voltage changes. An inductor stores it in a magnetic field and resists current changes. At one time constant τ, each step reaches 63.2%. Use RC and L/R.',
    goal:'Set both time constants to 2 ms. The RC branch uses 1 kΩ and the RL branch uses 10 Ω.',diagram:'Step → R–C voltage ∥ R–L current',
    controls:[['Capacitance · µF',.5,5,.5,4],['Inductance · mH',5,50,5,5]],
    measure:([c,l])=>read(c===2&&l===20,{'RC time':f(c,'ms'),'RL time':f(l/10,'ms')},'Time · 0–10 ms',trace('V / final',t=>1-exp(-10*t/c)),trace('I / final',t=>1-exp(-100*t/l)))
  },{
    title:'Rebuild the bridge',story:'The amplifier supply lost every other half-cycle. Check the rectifier before increasing the drive.',
    theory:'A diode conducts in one direction. In this silicon model each conducting diode drops 0.7 V. A bridge routes both polarities through two diodes and doubles the pulse rate.',
    goal:'Convert 50 Hz AC to 100 pulses per second with a 4.6 V peak.',diagram:'AC → diode network → load',
    controls:[['Rectifier',0,1,1,0,['Half wave','Full bridge']],['Peak · V',2,10,1,4]],
    measure:([bridge,v])=>{
      const peak=v-(bridge?1.4:.7)
      return read(!!bridge&&abs(peak-4.6)<.01,{Peak:f(peak,'V'),Pulses:f(50*(1+bridge),'Hz')},'Time · 0–40 ms',trace('AC · V',t=>v*sin(2*tau*t)),trace('Load · V',t=>Math.max(0,(bridge?abs(sin(2*tau*t)):sin(2*tau*t))*v-(bridge?1.4:.7))))
    }
  },{
    title:'Find the bias point',story:'The voice channel clips on loud syllables. Leave headroom on both sides of the collector voltage.',
    theory:'In the active region a BJT gives I꜀ ≈ βIᵦ. With no drive it cuts off. Too much drive causes saturation. A 1 kΩ collector resistor converts extra current to a lower voltage, inverting the signal.',
    goal:'Bias a 10 V, β = 100 common-emitter stage at 5 V. Keep a ±10 µA base signal clear of both rails.',diagram:'Base current → BJT → collector',
    controls:[['Base bias · µA',0,120,5,110]],
    measure:([i])=>{
      const v=(x:number)=>Math.max(.2,Math.min(10,10-x*.1))
      return read(v(i)===5&&v(i+10)>.2&&v(i-10)<10,{Region:!i?'Cutoff':i>=98?'Saturation':'Active',Collector:f(v(i),'V'),Current:f(10-v(i),'mA')},'One signal cycle',trace('Collector · V',t=>v(i+10*sin(tau*t))))
    }
  },{
    title:'Drive the line',story:'Sol has a spare MOSFET and an op-amp. Use the first as a switch and the second as a voltage amplifier.',
    theory:'For this nMOS model, VGS ≤ 2 V means cutoff. At VDS = 1 V it is in triode when VGS − 2 > 1, otherwise in saturation when on. An ideal op-amp with negative feedback gives gain −Rf/Rin or 1 + Rf/Rin.',
    goal:'Switch the MOSFET into triode and amplify a 0.5 V peak to +2 V without inversion. Rin = 1 kΩ.',diagram:'nMOS switch → op-amp → relay',
    controls:[['Gate · V',0,5,1,1],['Mode',0,1,1,0,['Inverting','Non-inverting']],['Feedback · kΩ',1,8,1,1]],
    measure:([g,m,r])=>{
      const a=m?1+r:-r
      return read(g>3&&a===4,{Region:g<=2?'Cutoff':g<=3?'Saturation':'Triode',Gain:f(a),Output:f(g>3?.5*a:0,'V')},'One signal cycle · switch enabled in triode',trace('Input · V',t=>.5*sin(tau*t)),trace('Output · V',t=>g>3?a*.5*sin(tau*t):0))
    }
  },{
    title:'Recover the reference',story:'The receiver needs a clean pilot tone to identify the academy.',
    theory:'A Wien oscillator feeds a fraction of its output back in phase. Equal RC arms set f = 1/(2πRC). At this frequency the network returns one third of the output. A loop gain of one sustains an existing tone.',
    goal:'Sustain a 1 kHz pilot within 2% with 10 nF capacitors. Avoid decay or growing amplitude.',diagram:'Amplifier → Wien network ↺',
    controls:[['Resistance · kΩ',8,24,1,10],gainDial],
    measure:([r,g])=>{
      const hz=cutoff(r,10)
      return read(abs(hz-1000)<=20&&g===3,{Frequency:f(hz,'Hz'),'Loop gain':f(g/3)},'Time · 0–4 ms, illustrative envelope',trace('Pilot',t=>sin(tau*hz*.004*t)*Math.min(3,(g/3)**(t*4))))
    }
  },{
    title:'Reject the whistle',story:'The second tone is a 10 kHz switching spur. Keep the pilot while suppressing the spur.',
    theory:'A passive RC low-pass has no power gain. Its magnitude is 1/√(1 + (f/fc)²). The cutoff fc = 1/(2πRC) is the −3 dB point. A powered active filter can also amplify.',
    goal:'Keep at least 85% at 1 kHz and at most 21% at 10 kHz. Use a 10 nF capacitor.',diagram:'Receiver → R → output → C to ground',
    controls:[['Resistance · kΩ',2,20,1,3]],
    measure:([r])=>{
      const fc=cutoff(r,10),a=lowPass(1000,fc),b=lowPass(10000,fc)
      return read(a>=.85&&b<=.21,{Cutoff:f(fc,'Hz'),Pilot:f(100*a,'%'),Spur:f(100*b,'%')},'Log frequency · 100 Hz–100 kHz',trace('Magnitude · dB',t=>20*Math.log10(lowPass(100*10**(3*t),fc))))
    }
  },{
    title:'Bring the array online',story:'The network is listening. Align the oscillator, suppress interference and set the final active gain before transmitting.',
    theory:'Use 10 nF in both networks. The pilot and spur each enter at 0.5 V peak. Apply the passive filter magnitude to each tone, then multiply by the amplifier gain. Keep their combined peak bound below 2.5 V.',
    goal:'Pilot 980–1020 Hz, output 1.75–1.85 V peak, 10 kHz spur below 0.40 V peak. Avoid clipping.',diagram:'Wien oscillator → RC → amplifier → array',
    controls:[['Oscillator · kΩ',10,20,1,12],['Filter · kΩ',4,15,1,5],gainDial],
    measure:([r,b,g])=>{
      const hz=cutoff(r,10),fc=cutoff(b,10),a=.5*g*lowPass(hz,fc),n=.5*g*lowPass(1e4,fc)
      return read(abs(hz-1000)<=20&&a>=1.75&&a<=1.85&&n<.4&&a+n<2.5,{Pilot:f(hz,'Hz'),Output:f(a,'V'),Spur:f(n,'V'),Bound:f(a+n,'V')},'Time · 0–2 ms',trace('Relay · V',t=>a*sin(tau*hz*.002*t-atan(hz/fc))+n*sin(tau*20*t-atan(1e4/fc))))
    }
  }
]

// Sample the closed loop y'' + 2y' + y = u − load with a 5 ms integration step.
// Differentiate the measurement to avoid a setpoint impulse.
function approach(p:number,i:number,d:number,load:number){
  let y=0,v=0,integral=0,peak=0,lastOutside=0
  const data=[0]
  for(let j=1;j<=2000;j++){
    const error=1-y
    integral+=error*.005
    const u=p*error+i*integral-d*v
    v+=(u-2*v-y-load)*.005
    y+=v*.005
    peak=Math.max(peak,y)
    if(abs(y-1)>.05)lastOutside=j
    if(j%10===0)data.push(y)
  }
  return {data,overshoot:Math.max(0,peak-1)*100,settle:lastOutside*.005,error:abs(1-y)*100}
}
const pid:Dial[]=[['Proportional Kp',1,10,1,1],['Integral Ki',0,8,1,0],['Derivative Kd',0,6,1,0]]
const control:Lab[]=[
  {
    title:'The runaway rover',story:'Pip overshoots the one-metre mark. A belt change doubled the motor gain. Choose whether to measure position before driving.',
    theory:'In open loop the command is fixed. Negative feedback subtracts measured position from the target. For plant gain 2 and controller K, the closed-loop steady output is 2K/(1 + 2K).',
    goal:'Use feedback to hold a 1 m command with less than 6 cm steady error.',diagram:'Target → error → K → motor → position ↺',
    controls:[feedback,gainDial],
    measure:([b,k])=>{
      const y=2*k/(1+2*b*k)
      return read(!!b&&abs(1-y)<.06,{Position:f(y,'m'),Error:f(100*(1-y),'cm')},'Time · 0–3 s',trace('Target',()=>1),trace('Position · m',t=>y*(1-exp(-3*t*(1+2*b*k)))))
    }
  },{
    title:'Identify the drive',story:'Tess recorded a 2 m/s final speed and 1.26 m/s after one second. Recover the model from a unit step.',
    theory:'The transfer function G(s) = K/(τs + 1) relates output to input with zero initial conditions. A first-order unit step yields K(1 − exp(−t/τ)). At t = τ it reaches 63.2% of K.',
    goal:'Match the final speed and the one-second sample within 0.02 m/s.',diagram:'Unit step → K/(τs + 1) → speed',
    controls:[['DC gain',1,4,.5,1],['Time constant · s',.25,2,.25,2]],
    measure:([k,t])=>{
      const y=k*(1-exp(-1/t))
      return read(k===2&&abs(y-1.26)<.02,{Final:f(k,'m/s'),'At 1 s':f(y,'m/s')},'Time · 0–5 s',trace('Test',x=>k*(1-exp(-5*x/t))),trace('Recorded model',x=>2*(1-exp(-5*x))))
    }
  },{
    title:'Calibrate the encoder',story:'Pip thinks the docking line is closer than it is. The sensor scale changed during maintenance.',
    theory:'Use the block model e = r − Hy, y = 2Ke. With r = 1, y = 2K/(1 + 2KH). A small measured error alone does not guarantee correct physical speed.',
    goal:'Keep both measured and actual steady speed within 0.1 m/s of 1 m/s.',diagram:'1 → Σ → K → 2/(s+1) → y → H ↺',
    controls:[['Sensor H',.5,1.5,.25,.5],gainDial],
    measure:([h,k])=>{
      const q=1+2*k*h,y=2*k/q
      return read(abs(y-1)<.1&&abs(y*h-1)<.1,{Actual:f(y,'m/s'),Measured:f(h*y,'m/s'),Error:f(1-h*y)},'Time · 0–1 s',trace('Actual',t=>y*(1-exp(-q*t))),trace('Sensor',t=>h*y*(1-exp(-q*t))))
    }
  },{
    title:'Stop the ringing',story:'The navigation platform oscillates after each correction. Increase damping without making the approach too slow.',
    theory:'For a second-order system with natural frequency ω and damping ratio ζ below 1, overshoot is 100 exp(−πζ/√(1−ζ²)). Approximate 2% settling time is 4/(ζω). The transient decays toward a unit steady value.',
    goal:'Keep overshoot below 5% and estimated settling time below 2 s.',diagram:'Step → ω²/(s² + 2ζωs + ω²) → position',
    controls:[['Damping ζ',.1,.9,.1,.2],['Natural frequency · rad/s',1,6,1,2]],
    measure:([z,w])=>{
      const b=sqrt(1-z*z),peak=100*exp(-PI*z/b),ts=4/(z*w)
      return read(peak<5&&ts<2,{Overshoot:f(peak,'%'),Settling:f(ts,'s'),Final:'1'},'Time · 0–8 s',trace('Step response',t=>1-exp(-z*w*t*8)*(cos(w*b*t*8)+z/b*sin(w*b*t*8))))
    }
  },{
    title:'Trace the poles',story:'The controller gain changes where the two poles sit. Find the fastest non-oscillating response for this drive.',
    theory:'The root locus traces closed-loop poles as K varies. With unity feedback around K/[s(s+4)], roots are −2 ± √(4−K). Left-half-plane poles decay. Complex pairs cause ringing.',
    goal:'Bring the two roots together at −2 for critical damping.',diagram:'K → 1/[s(s+4)] → unity feedback',
    controls:[gainDial],
    measure:([k])=>{
      const d=sqrt(abs(4-k))
      return read(k===4,{'Pole 1':k>4?'−2 + '+f(d)+'i':f(-2+d),'Pole 2':k>4?'−2 − '+f(d)+'i':f(-2-d)},'Gain sweep · K = 0–10',trace('Real +',t=>-2+sqrt(Math.max(0,4-10*t))),trace('Real −',t=>-2-sqrt(Math.max(0,4-10*t))),trace('|Imaginary|',t=>sqrt(Math.max(0,10*t-4))))
    }
  },{
    title:'Stability interlock',story:'A lag in the new sensor adds a third pole. The old gain now sends Pip into a persistent wobble.',
    theory:'For s³ + 3s² + 2s + K the Routh–Hurwitz first column is 1, 3, (6−K)/3, K. All must be positive for asymptotic stability. At K = 6 the imaginary pair is marginal.',
    goal:'Set the largest stable integer gain. Check the column before re-engaging the drive.',diagram:'K → 1/[s(s+1)(s+2)] ↺',
    controls:[['Gain K',1,10,1,8]],
    measure:([k])=>{
      let y=0,v=0,a=0
      const data=[0]
      for(let j=1;j<=4000;j++){
        a+=.005*(k*(1-y)-3*a-2*v);v+=.005*a;y+=.005*v
        if(j%20===0)data.push(y)
      }
      return read(k===5,{Column:'1, 3, '+f((6-k)/3).trim()+', '+k,Status:k<6?'Stable':k===6?'Marginal':'Unstable'},'Time · 0–20 s',{name:'Position',data})
    }
  },{
    title:'Sweep the radio link',story:'A delayed command can turn a correction into a push in the wrong direction. Measure the margin before docking.',
    theory:'Bode plots show gain and phase against log frequency. For L(s) = K/(1+s)³ the phase reaches −180° at √3 rad/s. The Nyquist curve crosses the negative real axis at −K/8. With no unstable open-loop poles, avoid encircling −1.',
    goal:'Choose the highest integer K that leaves at least 6 dB of gain margin at the phase crossing.',diagram:'K → (1+s)⁻³ → negative feedback',
    controls:[['Gain K',1,12,1,9]],
    measure:([k])=>{
      const margin=20*Math.log10(8/k)
      return read(margin>=6&&20*Math.log10(8/(k+1))<6,{Margin:f(margin,'dB'),'Nyquist crossing':f(-k/8),Status:k<8?'Stable':k===8?'Marginal':'Unstable'},'Log frequency · 0.1–10 rad/s',trace('Magnitude · dB',t=>20*Math.log10(k/hypot(1,10**(2*t-1))**3)),trace('Phase · °',t=>-3*atan(10**(2*t-1))*180/PI))
    }
  },{
    title:'Trim the controller',story:'The empty rover must approach the marker briskly and stop without rocking the tray.',
    theory:'Proportional action responds to present error. Integral action accumulates error to remove offset. Derivative action on measured speed adds damping. The model is y″ + 2y′ + y = u. Compare the step response against the target.',
    goal:'Stay below 10% overshoot, enter the ±5% band by 4 s and finish within 1% at 10 s.',diagram:'Position error → PID → wheels → sensor ↺',
    controls:pid,
    measure:([p,i,d])=>{
      const r=approach(p,i,d,0)
      return read(r.overshoot<10&&r.settle<=4&&r.error<1,{Overshoot:f(r.overshoot,'%'),Settling:f(r.settle,'s'),Error:f(r.error,'%')},'Time · 0–10 s',trace('Target',()=>1),{name:'Rover',data:r.data})
    }
  },{
    title:'Guardian docking trial',story:'A sample tray is waiting at the far airlock. Test the safety relay and dock both empty and loaded using the same controller.',
    theory:'A separate command relay uses the three-pole model from the frequency sweep. Its margin is 20 log₁₀(8/K). Test the rover with zero load and a constant 0.4 disturbance opposing its motor. Compare the worse result of the two runs.',
    goal:'Set relay margin to 6–9 dB. In both runs limit overshoot to 5%, settle within ±5% by 3 s and finish within 1% at 10 s.',diagram:'Relay check → PID → rover + load → dock',
    controls:[['Relay K',1,10,1,8],...pid],
    measure:([k,p,i,d])=>{
      const margin=20*Math.log10(8/k),a=approach(p,i,d,0),b=approach(p,i,d,.4)
      const peak=Math.max(a.overshoot,b.overshoot),ts=Math.max(a.settle,b.settle),e=Math.max(a.error,b.error)
      return read(margin>=6&&margin<=9&&peak<=5&&ts<=3&&e<1,{Margin:f(margin,'dB'),Overshoot:f(peak,'%'),Settling:f(ts,'s'),Error:f(e,'%')},'Time · 0–10 s',trace('Target',()=>1),{name:'Empty',data:a.data},{name:'Loaded',data:b.data})
    }
  }
]
export const labs={analog,control}
export type Track=keyof typeof labs
