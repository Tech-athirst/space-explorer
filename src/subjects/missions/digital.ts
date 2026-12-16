import {simulate,terminals,type Part,type Spec} from '../../simulations/digital/logic.ts'
import {devices,gates,isClocked,type Gate} from '../../simulations/digital/components.ts'

// Input names, output names, reference wiring (in dependency order), taps,
// fault report, instructor response, and design equation.
const designs=[
 ['A B','LOW HIGH','HA A B','G1 G1:1','Two crew call buttons report one caller even when both are held.','Add the two bits. A carry represents two callers, while the low bit records an odd count.','count = A+B = 2 HIGH + LOW'],
 ['A B E','TRIP','OR A B;AND G1 E','G2','The bench alarm trips while the trainer is disabled.','Group the two sensor rows with either input high. Then require enable for the whole group.','TRIP = (A ∨ B) ∧ E'],
 ['A B','Y','NOT B;AND A G1','G2','An old relay bank uses three stages to reject an occupied channel.','Factor the common input. Removing the redundant branch saves a gate.','A(¬B + A¬B) = A¬B'],
 ['A B S','OUT','MUX A B S','G1','Our test probe reads the wrong sensor when the selector goes high.','The select bit enables one data path while blocking the other.','Y = ¬S·A + S·B'],
 ['A B','PORT','DEC A B','G1:2','Writing address two wakes the wrong lamp.','Treat the first address line as the low bit and decode only binary ten.','PORT = B·¬A'],
 ['D','Q','DFF D','G1','The instruction lamp tracks every glitch between samples.','A flip-flop holds the bit captured on the last rising edge.','Q[n+1] = D[n]'],
 ['A B E','LO HI','REG A B E','G1 G1:1','The training register overwrites both bits on idle cycles.','An enabled register samples both pins together. Otherwise it keeps the previous word.','Q⁺ = E ? (B,A) : Q'],
 ['D','NOW LATE','DFF D;DFF G1','G1 G2','The scope shows the old and new readings arriving together.','Cascade registers to delay a sample one more clock. Both stages read their inputs before either updates.','NOW⁺ = D, LATE⁺ = NOW'],
 ['A B S','BIT FLAG','XOR A B;AND A B;NOT A;AND G3 B;MUX G2 G4 S','G1 G5','The flight computer reports carry even in subtraction mode.','Sum and difference share exclusive or. Select a carry for addition and a borrow for subtraction.','BIT=A⊕B, FLAG=S ? ¬A·B : A·B'],
 ['A B C','P','XOR A B;XOR G1 C','G2','A flipped telemetry bit goes unnoticed during launch checks.','Append the exclusive or of the data bits. The resulting frame has an even number of ones.','P = A⊕B⊕C'],
 ['A B S E','DATA','MUX A B S;AND G1 E','G2','Two instruments share a cable but idle data still reaches the recorder.','Select the active instrument first. Mask the chosen bit whenever the recorder is disabled.','DATA = E·(S ? B : A)'],
 ['D S E','Q0 Q1','DEMUX E S;MUX G3 D G1;DFF G2;MUX G5 D G1:1;DFF G4','G3 G5','A write changes both one-bit memory cells.','Decode the write enable and feed each unselected cell its previous value.','W₀=E¬S, W₁=ES, Qᵢ⁺=Wᵢ ? D : Qᵢ'],
 ['E','HALF','TFF E','G1','A slow diagnostic port receives a pulse on every enabled cycle.','Toggle on each enabled edge. Two changes make one full output period.','Q⁺=Q⊕E, f out = f clock / 2 when enabled'],
 ['E','Q0 Q1 END','COUNT E;AND G1 G1:1','G1 G1:1 G2','The launch timer wraps without reporting its terminal count.','Decode both high bits of the two-bit counter before it wraps.','Q⁺=(Q+E) mod 4, END = Q₀·Q₁'],
 ['GO STOP','RUN','NOT STOP;OR GO G4;AND G1 G2;DFF G3','G4','The hatch sequence forgets a start request after one pulse.','Feed the stored run bit back through the start gate. Stop must override both paths.','RUN⁺=¬STOP·(GO+RUN)'],
 ['A B P','BAD DATA','XOR A B;XOR G1 P;NOT G2;AND A G3','G2 G4','A corrupted bus word drives the panel during integration tests.','Compare the received parity to the computed bit. Suppress the payload on disagreement.','BAD=A⊕B⊕P, DATA=A·¬BAD'],
 ['A B C P','FAULT LATCH','XOR A B;XOR C P;XOR G1 G2;DFF G3','G3 G4','A radiation burst corrupts the downlink. The pilot misses a brief parity warning before the recorder can sample it.','Compare the parity of both half words. Preserve the fault for one clock so the recorder sees it on the next sample.','FAULT=(A⊕B)⊕(C⊕P), LATCH⁺=FAULT'],
 ['D','SYNC EDGE','DFF D;DFF G1;DFF G2;NOT G3;AND G2 G4','G2 G5','A beacon crosses into the ship clock domain. The receiver treats a sustained high level as repeated arrivals.','Use two sampling stages and compare the synchronized bit against its delayed copy. This models digital timing only, not metastability.','S⁺=D, SYNC⁺=S, H⁺=SYNC, EDGE=SYNC·¬H'],
 ['A B F E','READ SPARE','AND F E;MUX A B F;AND G2 E','G3 G1','A damaged memory bank returns stale coordinates. The spare bank must take over only on enabled reads.','Select the backup on fault. Qualify both the data line and the maintenance indication with read enable.','READ=E·(F ? B : A), SPARE=E·F'],
 ['A B X Y','DATA ERROR','AND X Y;AND A X;AND B Y;OR G2 G3;NOT G1;AND G4 G5','G6 G1','Two payload controllers request the bus together during a camera sweep. Mixed data would corrupt the image.','Detect simultaneous requests separately. Suppress data during a conflict even if both payloads agree.','ERROR=X·Y, DATA=(AX+BY)·¬ERROR'],
 ['A B C','SUM OV','FA A B C;XOR C G1:1','G1 G2','The signed altitude estimate wraps during descent. A carry alone gives false warnings for negative numbers.','At the sign bit, signed overflow occurs when the incoming and outgoing carries differ.','SUM=A⊕B⊕C, OV=C⊕carry out'],
 ['D','MATCH LAST','DFF D;DFF G1;NOT G1;AND G3 G2;AND D G4','G5 G1','The rescue radio mistakes a single high sample for the station signature. Noise has already triggered two false calls.','Remember two earlier bits and compare them with the current sample. Accept only the sequence one, zero, one.','LAST⁺=D, OLD⁺=LAST, MATCH=OLD·¬LAST·D'],
 ['ARM OK ABORT','READY FIRE','NOT ABORT;AND ARM G1;DFF G2;AND G3 OK;AND G4 G1','G3 G5','The return sequencer can fire in the same cycle as arming. The crew also needs an immediate abort during the burn.','Register the arm request for one edge. Gate the output with permission and a live abort veto.','READY⁺=ARM·¬ABORT, FIRE=READY·OK·¬ABORT'],
 ['A B C','VOTE WARN','AND A B;AND B C;AND A C;OR G1 G2;OR G4 G3;XOR A B;XOR B C;OR G6 G7','G5 G8','Dust obscures one landing sensor. A single bad contact must neither authorize touchdown nor prevent a valid two-sensor vote.','Combine pairwise agreements for the majority. Compare adjacent bits independently to flag a dissenting sensor.','VOTE=AB+BC+AC, WARN=(A⊕B)+(B⊕C)']
]
export function design(i:number){
  return build(designs[i],i===2)
}
export function build(row:string[],simplify:boolean){
  const [ins,outs,net,taps,story,theory,equation]=row
  const inputs=ins.split(' '),outputs=outs.split(' ')
  const palette=Object.keys({...gates,...devices}) as Gate[]
  const blocks:Part[]=net.split(';').map((line,j)=>{
    const [kind,...sources]=line.split(' ')
    return {kind:kind as Gate,sources,id:'G'+(j+1),x:160+j%3*175,y:16+Math.floor(j/3)*122}
  })
  const sequential=blocks.some(isClocked)
  const spec:Spec={inputs,outputs,palette:palette.filter(k=>sequential||!devicesClock(k)),
    target:(...bits)=>simulate(parts,spec,bits,{},true).actual,limit:simplify?2:Math.min(16,blocks.length+4)}
  function devicesClock(k:Gate){return 'edge' in {...gates,...devices}[k]}
  const parts=[...terminals(spec),...blocks]
  parts.filter(p=>p.kind==='led').forEach((p,j)=>p.sources=[taps.split(' ')[j]])
  if(sequential)spec.reference=parts
  return {story,theory,equation,spec,parts,blocks,taps,sequential}
}
