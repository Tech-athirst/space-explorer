// All terminals are single-bit. Output index 0 uses the bare part ID for v2 saves.
export const gates = {
  AND: (a:number,b:number) => a & b,
  OR: (a:number,b:number) => a | b,
  NOT: (a:number) => 1-a,
  NAND: (a:number,b:number) => 1-(a & b),
  NOR: (a:number,b:number) => 1-(a | b),
  XOR: (a:number,b:number) => a ^ b,
  XNOR: (a:number,b:number) => 1-(a ^ b),
}
type Device = {
  inputs:string[], outputs:string[], description:string,
  evaluate?: (pins:number[])=>number[],
  edge?: (pins:number[],previous:number[])=>number[]
}
const pair=(n:number)=>[n&1,(n>>1)&1]
const chip=(inputs:string,outputs:string,description:string,evaluate:Device['evaluate']):Device=>
  ({inputs:inputs.split(' '),outputs:outputs.split(' '),description,evaluate})
const clocked=(inputs:string,outputs:string,description:string,edge:Device['edge']):Device=>
  ({inputs:inputs.split(' '),outputs:outputs.split(' '),description,edge})

export const devices={
  HS:chip('A B','D Bo','Half subtractor • difference and borrow',([a,b])=>[a^b,Number(a<b)]),
  FS:chip('A B Bi','D Bo','Full subtractor • difference and borrow out',([a,b,c])=>[a^b^c,Number(a<b+c)]),
  HA:chip('A B','S C','Half adder • sum and carry',([a,b])=>pair(a+b)),
  FA:chip('A B Ci','S Co','Full adder • sum and carry out',([a,b,c])=>pair(a+b+c)),
  MUX:chip('D0 D1 S','Y','Select D0 when S is 0, D1 when S is 1',([a,b,s])=>[s?b:a]),
  DEMUX:chip('D S','Y0 Y1','Route D to the output selected by S',([d,s])=>[s?0:d,s?d:0]),
  ENC:chip('I0 I1 I2 I3','Y0 Y1 V','Priority encoder • highest active index, low bit first. V means valid',pins=>{
    const n=pins.lastIndexOf(1)
    return [...pair(Math.max(0,n)),Number(n>=0)]
  }),
  DEC:chip('A0 A1','Y0 Y1 Y2 Y3','Decoder • one HIGH output, A0 is least significant',([a,b])=>
    [0,1,2,3].map(i=>Number(i===a+2*b))),
  CMP:chip('A B','LT EQ GT','Compare A with B • less, equal, greater',([a,b])=>
    [Number(a<b),Number(a===b),Number(a>b)]),
  DFF:clocked('D','Q','D flip-flop • store D on each rising edge',([d])=>[d]),
  TFF:clocked('T','Q','T flip-flop • toggle when T is HIGH',([t],[q])=>[q^t]),
  JK:clocked('J K','Q','JK flip-flop • set, clear, hold at 00, toggle at 11',([j,k],[q])=>[q?1-k:j]),
  REG:clocked('D0 D1 EN','Q0 Q1','Two-bit register • load when EN is HIGH',([a,b,en],old)=>en?[a,b]:old),
  RIPPLE:clocked('EN','Q0 Q1','Ripple divider • second stage toggles on a falling low bit, sampled after settling',([en],[a,b])=>{const low=a^en;return [low,b^(a& (1-low))]}),
  COUNT:clocked('EN','Q0 Q1','Two-bit binary counter • increments modulo four when enabled',([en],[a,b])=>pair(a+2*b+en))
}
export type Gate=keyof typeof gates | keyof typeof devices
export type Kind=Gate|'switch'|'led'
export type Part={id:string,kind:Kind,x:number,y:number,sources:string[]}
const glossary:Record<keyof typeof gates,string>={
  AND:'All inputs HIGH',OR:'Any input HIGH',NOT:'Invert input',NAND:'Invert AND',
  NOR:'Invert OR',XOR:'Inputs differ',XNOR:'Inputs match'
}
const basic=Object.fromEntries(Object.entries(gates).map(([kind,fn])=>[
  kind,chip(kind==='NOT'?'A':'A B','Y',glossary[kind as keyof typeof gates],([a,b])=>[fn(a,b)])
])) as Record<keyof typeof gates,Device>
export const library:Record<Kind,Device>={
  ...basic,...devices,
  switch:{inputs:[],outputs:['Q'],description:'Binary input'},
  led:{inputs:['D'],outputs:[],description:'Signal indicator'}
}
export const arity=(kind:Kind)=>library[kind].inputs.length
export const isClocked=(p:Part)=>!!library[p.kind].edge
export type Memory=Record<string,number[]>
export const outputKey=(id:string,i:number)=>i?id+':'+i:id
