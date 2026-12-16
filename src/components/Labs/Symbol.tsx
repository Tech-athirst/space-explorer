import type {Kind} from '../../simulations/analog/solver'
const paths:Partial<Record<Kind,string>>={
 R:'M-60 0H-34l6 -11 11 22 11 -22 12 22 11 -22 11 22 6 -11H60',
 C:'M-60 0H-6M-6 -23V23M6 -23V23M6 0H60',
 L:'M-60 0H-36q9 -32 18 0q9 -32 18 0q9 -32 18 0q9 -32 18 0H60',
 AC:'M-16 0Q-8 -23 0 0T16 0',Pulse:'M-16 8H-8V-8H8V8H16',
 DC:'M-15 0H-5M-10 -5V5M5 0H15',I:'M-16 0H16L5 -7M16 0L5 7'
}
export function SymbolMark({k,on}:{k:Kind,on:boolean}){
  const source=['AC','DC','I','Pulse'].includes(k),diode=['D','LED','Z'].includes(k)
  return <g stroke="currentColor" fill="none" strokeWidth="2.6" strokeLinejoin="round">
    {source&&<><path d="M-60 0H60"/><circle r="24" fill="#102a35"/></>}
    {diode?<><path d="M-60 0H60M-14 -18L14 0L-14 18Z" fill={on?'#ffb76f':'#102a35'}/>
      <path d={k==='Z'?'M6 -24L14 -18V18L22 24':'M14 -18V18'}/>
      {k==='LED'&&<path d="M-4 -19l13 -14h-7m7 0v7M9 -19l13 -14h-7m7 0v7"/>}</>:
    paths[k]||k==='VR'?<><path d={paths[k]??paths.R}/>{k==='VR'&&<path d="M-24 26L24 -26H13M24 -26V-15"/>}</>:
    <><circle r="33" fill="#102a35"/>
      {k.endsWith('MOS')?<path d="M-60 0H-19V8H19V0H60M-20 15H20M0 15V56M0 -15V8M-6 -4L0 3L6 -4"/>:
      <><path d="M-60 0H-28L-9 12M-20 12H20M0 12V56M9 12L28 0H60"/>
        <path d={k==='NPN'?'M17 1L24 3L21 10':'M-17 1L-14 9L-23 8'}/></>}
    </>}
  </g>
}
