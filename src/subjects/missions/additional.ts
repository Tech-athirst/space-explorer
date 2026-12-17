import {build} from './digital.ts'
import {expansion} from '../extensions.ts'
const wiring=[
 ['A B EN','CHECK','XOR A B;AND G1 EN','G2'],
 ['A B MUTE','RX','OR A B;NOT MUTE;AND G1 G2','G3'],
 ['A B S','BUS WARN','MUX A B S;NOR A B','G1 G2'],
 ['A B S WRITE','Q','MUX A B S;MUX G3 G1 WRITE;DFF G2','G3'],
 ['EVENT EN','Q WRAP','AND EVENT EN;TFF G1;AND G1 G2','G2 G3'],
 ['D','NEW OLD DIFF','DFF D;DFF G1;XOR G1 G2','G1 G2 G3'],
 ['FAULT RESET GO','LOCK RUN','OR FAULT G4;NOT RESET;AND G1 G2;DFF G3;NOT G1;AND G5 GO','G4 G6'],
 ['KEY OK X','ARM FIRE','NOT X;OR KEY G4;AND G1 G2;DFF G3;AND G4 OK;AND G5 G1','G4 G6'],
 ['A B P','REPEAT DATA','XOR A B;XOR G1 P;DFF G2;AND G2 G3;NOR G2 G3;AND G5 A','G4 G6']
]
export function extraDigital(i:number){
  const [title,story]=expansion.digital[i]
  return build([...wiring[i],story,title,''],false)
}
