import type {Subject} from './academy'

export const cast={
  Kai:[7,'Flight computer apprentice','Curious and quick to try a fix. He talks through gate choices with Mira, often before he has checked the clock.'],
  Mira:[0,'Verification lead','Precise, wry and fond of counterexamples. She checks timing and data paths for Kai.'],
  Nia:[1,'Receiver engineer','Listens for the smallest change in a tone. She describes her amplifier measurements to Sol in quick bursts.'],
  Sol:[2,'Power technician','Patient and methodical. He asks Nia for one supply reading at a time before swapping a device.'],
  Tess:[4,'Navigation cadet','Direct, observant and protective of Pip. She turns pilot complaints into measurable tracking targets.'],
  Pip:[5,'Autonomous rover','Literal, dry and precise about time and distance. Reports sensor samples to Tess.'],
  Ravi:[6,'Distribution apprentice','A practical troubleshooter in a red work shirt. He sketches current paths and asks Vega to challenge his assumptions.'],
  'Professor Vega':[3,'Academy instructor','Calm and inquisitive. He guides the crew from a prediction to a measurement, explaining a difficult idea one equation at a time.']
} as const
export type Speaker=keyof typeof cast
export const stories:Record<Subject,[Speaker,string][]> = {
 digital:[
  ['Kai','Mira, the flight computer just cleared us to dock. We’re still in the hangar.'],
  ['Mira','And the radio sent that clearance twice. Let’s check the sensor bits before we blame the pilot.'],
  ['Professor Vega','Start with a switch and a lamp. Then build the logic that decides when to dock, and use a clock to remember the decision.'],
  ['Kai','I’ll trace the data path. Mira, try to make it fail.']
 ],
 analog:[
  ['Nia','Sol, the beacon fades every time I turn on the cabin lights. Should I turn up the gain?'],
  ['Sol','Wait. Look at the supply. The voltage dips, and the top of your waveform is flat.'],
  ['Professor Vega','First restore the power path. Diodes and a capacitor can smooth the supply. Then bias the transistor so the whole signal fits.'],
  ['Nia','Right. A louder broken signal is still a broken signal.']
 ],
 control:[
  ['Tess','Pip, stop at the line! That’s the third time you’ve rolled past it.'],
  ['Pip','Correction. Fourth. I also missed it on the way back.'],
  ['Professor Vega','The ship uses that same steering loop. Measure the error, feed it back and test how hard the controller should push.'],
  ['Tess','We’ll try it on your wheels before we trust it with thrusters.']
 ],
 network:[
  ['Ravi','Professor, the solar panels are live, but the radio goes dark when the pump starts.'],
  ['Professor Vega','They share a cable. More current through that cable means a bigger voltage drop. Where would you put the meter?'],
  ['Ravi','At the branch point. I’ll measure each load, then check whether the currents add up.'],
  ['Professor Vega','Good. Rebuild the distribution board here. In orbit, we’ll need every watt those panels can deliver.']
 ]
}
export const prologue=(s:Subject)=>stories[s].map(([speaker,text],i)=>({speaker,text,clip:'story-'+s+'-'+i,smiling:i===3}))
