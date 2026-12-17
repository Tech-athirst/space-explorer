// Each row specifies the opening clocked build for an advanced digital level.
// Wires use the same port numbers and clock semantics as the student editor.
import {build} from './digital.ts'
import {simulate} from '../../simulations/digital/logic.ts'
import type {Memory} from '../../simulations/digital/components.ts'

const flight=[
 ['A B E','SUM CARRY','HA A B;REG G1 G1:1 E','G2 G2:1','Accumulator input','Sample the half-adder word only on enabled clocks. Hold both bits through stalls.','(CARRY,SUM)⁺ = E ? A+B : (CARRY,SUM)'],
 ['A B S E','BIT FLAG','HA A B;HS A B;MUX G1:1 G2:1 S;REG G1 G3 E','G4 G4:1','Registered ALU','Build a one-bit ALU with mode S (0 add, 1 subtract). Commit the low bit and carry or borrow together on E.','BIT⁺=A⊕B, FLAG⁺=S ? ¬A·B : A·B when E'],
 ['D E','LOW HIGH P','MUX G2 D E;DFF G1;MUX G4 G2 E;DFF G3;XOR G2 G4','G2 G4 G5','Serial receiver','Shift one bit per enabled edge. Present both parallel bits and their live parity even when stalled.','E ⇒ (HIGH,LOW)⁺=(LOW,D), P=HIGH⊕LOW'],
 ['A B L','TX EMPTY','MUX G4 A L;DFF G1;AND B L;DFF G3;OR G2 G4;NOT G5','G2 G6','Serializer','Load A into TX and B into a second stage when L is high. Shift B into TX then zero-fill on subsequent low clocks. EMPTY means both stages are zero.','TX⁺=L ? A : spare, spare⁺=L·B'],
 ['D W S','READ AGREE','DEMUX W S;MUX G3 D G1;DFF G2;MUX G5 D G1:1;DFF G4;MUX G3 G5 S;XNOR G3 G5','G6 G7','Dual-cell transfer','Write D only to the cell selected by S when W is asserted. Read the selected cell live and indicate equal contents.','write₀=W¬S, write₁=WS, AGREE=¬(Q₀⊕Q₁)'],
 ['E','Q0 Q1 WRAP','RIPPLE E;AND G1 G1:1;AND G2 E','G1 G1:1 G3','Ripple divider','Drive a two-stage falling-edge ripple divider. Decode the last enabled count before wrap. The editor observes settled values after the internal cascade.','Q0 toggles on E, Q1 toggles on Q0 falling, WRAP=E·Q0·Q1'],
 ['E M','A B END','AND G3 G5;AND E G1;TFF E;AND E G3;TFF G4;XOR G3 G5;MUX G2 G6 M;AND G7 E','G3 G5 G8','Synchronous decoder','Use synchronous storage to divide enabled ticks by four. In mode zero flag count three, in mode one flag either odd-parity count. Mask END while stalled.','A⁺=A⊕E, B⁺=B⊕AE, END=E·(M ? A⊕B : AB)'],
 ['SEED E','A B C','OR SEED G7;MUX G3 G1 E;DFF G2;MUX G5 G3 E;DFF G4;MUX G7 G5 E;DFF G6','G3 G5 G7','Ring sequencer','Inject one token with SEED on the first enabled edge, then rotate it A to B to C to A. Any later seed ORs into the return line. Freeze when disabled.','E ⇒ (A,B,C)⁺=(SEED+C,A,B)'],
 ['E','A B C SYNC','NOT G7;MUX G3 G1 E;DFF G2;MUX G5 G3 E;DFF G4;MUX G7 G5 E;DFF G6;OR G3 G5;OR G8 G7;NOT G9','G3 G5 G7 G10','Johnson generator','Invert the last stage of a three-stage shift register on return. Gate all transfers with E. Decode the all-zero state to mark the six-step frame.','E ⇒ (A,B,C)⁺=(¬C,A,B), SYNC=¬(A+B+C)'],
 ['A B E X','READY DOCK ALARM','AND A B;AND G1 E;NOT X;AND G2 G3;DFF G4;AND G5 G4;DFF G6;AND G7 G3;XOR A B;OR G9 X','G5 G8 G10','Docking supervisor','The docking key now needs two consecutive aligned samples. READY remembers one valid sample. DOCK remembers two, with immediate abort X overriding the stored decision. ALARM warns of disagreement or abort.','V=ABE¬X, READY⁺=V, Q⁺=READY·V, DOCK=Q¬X'],
 ['A B P R','ERROR LOCK','XOR A B;XOR G1 P;OR G2 G6;NOT R;AND G3 G4;DFF G5;DFF G2;AND G7 G2;OR G6 G8','G2 G9','Parity quarantine','Report live parity mismatch. Latch any mismatch until reset R. Two consecutive bad words must force LOCK even while reset is held.','F=A⊕B⊕P, L⁺=(F+L)¬R, LOCK=L+F·previous(F)'],
 ['D E','SYNC STROBE COUNT','DFF D;DFF G1;DFF G2;NOT G3;AND G2 G4;AND G5 E;TFF G6','G2 G6 G7','Asynchronous beacon','Sample through two registers. Accept only synchronized rising edges while enabled. Toggle a history bit on each accepted edge. Model logic timing, excluding analog metastability.','SYNC=D delayed 2, STROBE=E·SYNC·¬previous(SYNC), COUNT⁺=COUNT⊕STROBE'],
 ['D W F E','READ DIRTY','DEMUX W F;MUX G3 D G1;DFF G2;MUX G5 D G1:1;DFF G4;MUX G3 G5 F;AND G6 E;XOR G3 G5;DFF G8','G7 G9','Memory scrubber','F selects the spare bank. Route writes only to that bank when selected. Gate reads with E. DIRTY must report disagreement sampled before the latest write.','READ=E·(F ? spare : main), DIRTY⁺=main⊕spare'],
 ['A B','GA GB WAIT','AND A B;TFF G1;NOT G2;NOT B;OR G3 G4;AND A G5;NOT A;OR G7 G2;AND B G8;DFF G1','G6 G9 G10','Round-robin arbiter','When requests collide, grant A first and alternate on every contested clock. Preserve priority across idle cycles. WAIT reports a collision one cycle later.','T⁺=T⊕AB, GA=A(¬B+¬T), GB=B(¬A+T), WAIT⁺=AB'],
 ['A B S E','Y FLAG VALID','HA A B;HS A B;MUX G1:1 G2:1 S;REG G1 G3 E;DFF E;REG G4 G4:1 G5;DFF G5','G6 G6:1 G7','Navigation pipeline','Select addition or subtraction with S. Accept a transaction only on E. After the second rising edge deliver the low bit and carry or borrow. Bubbles clear VALID but retain the last output.','input enable=E, output enable=previous(E), VALID=E delayed 2'],
 ['D R','HIT SEEN','NOT R;AND D G1;DFF G2;AND G3 G1;DFF G4;NOT G3;AND G5 G6;AND G7 G2;OR G8 G11;AND G9 G1;DFF G10','G8 G11','Overlapping rescue code','Build a Mealy detector for 101. In 10101 assert HIT twice. Register a sticky SEEN flag. R masks HIT immediately and clears history and SEEN at the edge.','HIT=old·¬last·D·¬R, SEEN⁺=(SEEN+HIT)¬R'],
 ['GO OK X','ARM RUN SAFE','NOT X;OR GO G9;NOT G10;AND G2 G3;AND G4 G1;AND G9 OK;OR G6 G10;AND G7 G1;DFF G5;DFF G8;AND G10 G1;OR G9 G10;NOT G12','G9 G11 G13','Moore flight controller','Encode idle, armed and running with two state bits. GO latches ARM. OK starts RUN from ARM, clearing ARM on the following edge. Abort X masks RUN immediately and returns to idle at the next edge. SAFE decodes idle.','ARM⁺=¬X·¬Q·(GO+ARM), Q⁺=¬X·(ARM·OK+Q), RUN=Q·¬X'],
 ['A B C X','VOTE LAND WARN','AND A B;AND B C;AND A C;OR G1 G2;OR G4 G3;NOT X;AND G5 G6;DFF G7;AND G7 G8;XOR A B;XOR B C;OR G10 G11;DFF G12;OR G12 G13','G5 G9 G14','Landing interlock','Require a live majority plus the preceding majority for LAND. An abort cancels both trust and permission. Extend a disagreement warning by one cycle so the recorder catches it.','VOTE=AB+AC+BC, V=VOTE¬X, LAND=V·previous(V), WARN=disagree+previous(disagree)']
]
export function flightDesign(index:number){
  const [ins,outs,net,taps,title,story,equation]=flight[index]
  const d=build([ins,outs,net,taps,story,title,equation],false)
  const sequence=index===15?'1010101101'.split('').map(v=>[+v,0]):Array.from({length:10},(_,j)=>d.spec.inputs.map((_,k)=>Number(((j+3)*(index+5)+j*j+7*k)%(7+k)<3)))
  let memory:Memory={}
  const trace=sequence.map(bits=>{
    const sample=simulate(d.parts,d.spec,bits,memory)
    memory=sample.next
    return {bits,actual:sample.actual}
  })
  return {...d,title,trace}
}

export function flightBrief(chapter:number,level:number){
  const [,,,,title,story]=flight[(chapter-1)*9+level-1]
  return {title,story}
}
