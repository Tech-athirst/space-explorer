import type { Spec } from '../../simulations/digital/logic'
import type { SubsystemId } from '../../types/game'

export type Lesson = Spec & {
  id:string, title:string, difficulty:string, subsystem:SubsystemId, xp:number,
  scene:string, theory:string, objective:string, hints:string[], why:string
}
export const lessons:Lesson[] = [
  {
    id:'signals',title:'Understanding Digital Signals',difficulty:'Very Easy',subsystem:'power',xp:50,
    scene:'A loose jumper has been keeping Kai up at night. Start with a single switch and a light you can trust.',
    theory:'Digital electronics uses two states. Here the switch is your input. Off means LOW, or 0. On means HIGH, or 1. Flip it and watch the output, the LED.',
    objective:'Make the LED follow switch A in both positions.',
    inputs:['A'],outputs:['LED'],palette:[],target:a=>[a],
    hints:['Tap the round output pin on the right of A.','Then tap the left pin of LED. Flip A to compare LOW and HIGH.'],
    why:'A wire carries the same bit to the lamp. No gate is needed.'
  },{
    id:'and',title:'The AND Gate',difficulty:'Very Easy',subsystem:'airlock',xp:75,
    scene:'The training lift has two keys. Kai and Mira must both be ready before it moves.',
    theory:'Each row in the truth table is a test. With two switches there are four. AND gives you 1 only when both switches are on.',
    objective:'Light GO only when A and B are HIGH.',
    inputs:['A','B'],outputs:['GO'],palette:['AND'],target:(a,b)=>[Number(a+b===2)],
    hints:['Place a two-input gate between the switches and GO.','Each key needs its own input pin. Connect the gate’s right pin to GO.'],
    why:'AND requires both permissions. A single key can never start the lift.'
  },{
    id:'or',title:'The OR Gate',difficulty:'Easy',subsystem:'sensors',xp:75,
    scene:'The lab has two leak sensors. Either one has to be able to sound the alarm.',
    theory:'OR needs at least one HIGH input. Try switching on the second sensor while the first is still on.',
    objective:'Turn ALERT on for A, B or both. Keep it dark only for 00.',
    inputs:['A','B'],outputs:['ALERT'],palette:['OR','AND'],target:(a,b)=>[Number(a+b>0)],
    hints:['Check the 01 and 10 rows first.','Choose the gate that accepts either sensor independently.'],
    why:'OR gives a warning for every nonzero input combination.'
  },{
    id:'not',title:'The NOT Gate',difficulty:'Easy',subsystem:'power',xp:100,
    scene:'Kai’s desk lamp needs battery backup. A sensor reports whether mains power is available.',
    theory:'See the little circle? It flips the signal. A NOT gate turns 1 into 0, and 0 into 1.',
    objective:'Light BACKUP when A is LOW and extinguish it when A is HIGH.',
    inputs:['A'],outputs:['BACKUP'],palette:['NOT'],target:a=>[1-a],
    hints:['A direct wire copies A. You need its opposite.','Use one inversion between A and BACKUP.'],
    why:'Inverting the power signal lets a loss of power request backup lighting.'
  },{
    id:'universal',title:'The NAND and NOR Gates',difficulty:'Easy',subsystem:'sensors',xp:125,
    scene:'The battery rack needs two lights. One warns of a missing battery. The other shows that the whole rack is empty.',
    theory:'NAND flips AND. NOR flips OR. Either gate is universal. Tie its inputs together for NOT, then try inverting its output.',
    objective:'Light INCOMP unless both bays are full. Light EMPTY only when both are empty. Use NAND and NOR parts.',
    inputs:['A','B'],outputs:['INCOMP','EMPTY'],palette:['NAND','NOR'],target:(a,b)=>[Number(a+b<2),Number(a+b===0)],
    hints:['One switch can feed more than one gate.','Compare which lamp stays lit at 01. Invert “both” for one and “either” for the other.'],
    why:'The lamps distinguish a partial charge from an empty pair by complementing two different tests.'
  },{
    id:'xor',title:'XOR and XNOR',difficulty:'Easy to Medium',subsystem:'comms',xp:125,
    scene:'Two receivers are copying a signal from orbit. Mira wants to catch any bit that comes through differently.',
    theory:'XOR lights up for different bits. XNOR lights up for matching bits. Check what each would do with two ones.',
    objective:'Light DIFF exactly when A and B differ.',
    inputs:['A','B'],outputs:['DIFF'],palette:['XOR','XNOR','OR'],target:(a,b)=>[Number(a!==b)],
    hints:['Look closely at the 11 row.','A matching pair must give 0, even if both bits are HIGH.'],
    why:'XOR rejects both equal pairs. XNOR would be useful for a match indicator.'
  },{
    id:'boolean',title:'Boolean Algebra Laboratory',difficulty:'Medium',subsystem:'power',xp:150,
    scene:'The flight tablet is running low on power. Make a simpler version of its display circuit.',
    theory:'Read + as OR, · as AND and ¬ as NOT. Factor out A. Remember, B + ¬B is always 1, and X · 1 is just X.',
    objective:'Simplify Y = (A · B) + (A · ¬B). Use at most one gate. Unneeded switches may stay unconnected.',
    inputs:['A','B'],outputs:['Y'],palette:['AND','OR','NOT'],limit:1,target:(a,b)=>[a*b+a*(1-b)],
    hints:['Factor A out of both products.','Hold A fixed and toggle B. Does Y ever change? A wire counts as zero gates.'],
    why:'A · (B + ¬B) reduces to A · 1, then A. Equivalent circuits agree in every row.'
  },{
    id:'half',title:'The First Half Adder',difficulty:'Medium',subsystem:'navigation',xp:175,
    scene:'The flight computer needs to add two bits. One lamp can’t show every possible result.',
    theory:'In binary, 1 + 1 is 10. The left bit means two. Read CARRY first, then SUM.',
    objective:'Add A and B. Drive SUM and CARRY separately.',
    inputs:['A','B'],outputs:['SUM','CARRY'],palette:['XOR','AND','OR'],target:(a,b)=>[(a+b)%2,Math.floor((a+b)/2)],
    hints:['Both gates can share the same switches.','SUM detects different inputs. CARRY needs two HIGH inputs.'],
    why:'XOR gives the units bit and AND records the overflow into the next column.'
  },{
    id:'full',title:'The Full Adder',difficulty:'Medium to Hard',subsystem:'navigation',xp:225,
    scene:'A second column on the navigation computer has to accept a carry from its neighbour.',
    theory:'Use two half adders. Add A to B, then add Cin to that sum. Either stage can send a carry to the next column.',
    objective:'Add A, B and Cin. Produce SUM and Cout for all eight combinations.',
    inputs:['A','B','Cin'],outputs:['SUM','Cout'],palette:['XOR','AND','OR'],target:(a,b,c)=>[(a+b+c)%2,Math.floor((a+b+c)/2)],
    hints:['Start with your half adder. Feed its units bit to a second half adder with Cin.','Keep both carry signals. Combine them with a gate that accepts either source.'],
    why:'The final SUM is odd parity. Cout is HIGH whenever at least two of the three bits are HIGH.'
  },{
    id:'graduation',title:'Graduation • Docking Clearance',difficulty:'Final Practical',subsystem:'airlock',xp:300,
    scene:'Final assessment. Two alignment sensors and a key control the docking console. A wrong permission could damage the shuttle.',
    theory:'Both sensors can agree and still be LOW. Check the key separately. A mismatch must always raise a fault.',
    objective:'Light CLEAR only if E, A and B are HIGH. Light FAULT whenever A and B differ, regardless of E.',
    inputs:['A','B','E'],outputs:['CLEAR','FAULT'],palette:['AND','OR','NOT','XOR','XNOR','NAND','NOR'],target:(a,b,e)=>[a*b*e,Number(a!==b)],
    hints:['Design two independent paths. Only one depends on E.','Combine alignment with authorization in stages. Compare the sensors separately for FAULT.'],
    why:'Clearance requires all three conditions. The independent difference detector keeps reporting mismatches even when docking is disabled.'
  }
]
