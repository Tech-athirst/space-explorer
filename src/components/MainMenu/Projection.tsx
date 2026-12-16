import {useEffect,useRef,useState} from 'react'
import {devices} from '../../simulations/digital/components'

const letters={
  S:'M38 5H9L4 10V20L9 25H33L38 30V40L33 45H3',
  P:'M5 49V5H33L38 10V22L33 27H6',
  A:'M1 49L20 5H23L42 49M10 34H33',
  C:'M39 5H12L5 12V38L12 45H39',
  E:'M39 5H5V45H39M6 25H32',
  X:'M2 2L40 48M40 2L2 48',
  L:'M5 1V45H38',
  O:'M12 5H31L38 12V38L31 45H12L5 38V12Z',
  R:'M5 49V5H33L38 10V21L33 26H6M21 26L40 48'
}
function word(text:string){
  return [...text].map((letter,i)=><path key={i} transform={'translate('+i*51+' 0)'} d={letters[letter as keyof typeof letters]}/>)
}

export function Title(){
  return <h1 aria-label="Space Explorer"><svg viewBox="0 0 435 145" aria-hidden="true">
    <defs><linearGradient id="ice" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stopColor="#adffff"/><stop offset=".52" stopColor="#50eaff"/><stop offset="1" stopColor="#479afe"/>
    </linearGradient></defs>
    <g transform="translate(33 4) skewX(-12)" strokeWidth="9" fill="none" strokeLinejoin="bevel">
      <g transform="scale(1.39)" stroke="#f4fbff">{word('SPACE')}</g>
      <g transform="translate(0 81)" stroke="url(#ice)">{word('EXPLORER')}</g>
    </g>
  </svg></h1>
}

function Telemetry({running}:{running:boolean}){
  const [bits,set]=useState([0,0])
  useEffect(()=>{
    if(!running)return
    const timer=setInterval(()=>set(old=>devices.COUNT.edge!([1],old)),900)
    return ()=>clearInterval(timer)
  },[running])
  return <g className="panelDepth"><g className="projectionPanels">
    <g transform="translate(1372 614) skewY(-10)">
      <path d="M0 0H103L118 15V67H0Z"/>
      <text x="12" y="44" fontSize="18">Q</text><text x="50" y="47" fontSize="37">{bits[1]}{bits[0]}</text>
    </g>
    <g transform="translate(824 724) skewY(8)">
      <path d="M0 0H128V60H15L0 45Z"/>
      <svg x="10" y="8" width="108" height="44" overflow="hidden">
        <path className="clockTrace" d="M0 34H18V8H36V34H54V8H72V34H90V8H108V34H126V8H144" fill="none" strokeWidth="3"/>
      </svg>
    </g>
  </g></g>
}

// The illustration, eyelid cels and workbench share the original 1672 × 941 camera.
export function Projection({active,motion}:{active:boolean,motion:boolean}){
  const [ready,setReady]=useState(false)
  const layer=useRef<SVGSVGElement>(null)
  useEffect(()=>{
    if(!active||!ready)return
    const panels=layer.current!.querySelector<SVGGElement>('.panelDepth')!
    const scene=layer.current!.closest('section')!
    function move(e:PointerEvent){
      if(e.pointerType!=='mouse')return
      const x=(e.clientX/window.innerWidth-.5)*22
      const y=(e.clientY/window.innerHeight-.5)*12
      panels.style.transform='translate('+x+'px,'+y+'px)'
    }
    scene.addEventListener('pointermove',move)
    return ()=>scene.removeEventListener('pointermove',move)
  },[active,ready])
  return <>
    <svg className="facesLayer" viewBox="0 0 1672 941" aria-hidden="true">
    <g className="lid kaiLid" fill="#e6aa76">
      <path d="M879 458Q895 437 921 440L916 474L889 473ZM941 454Q948 431 963 435L956 464L943 465Z"/>
      <path d="M884 458Q901 471 915 451M945 451Q948 459 956 448"/>
    </g>
    <g className="lid miraLid" fill="#eeae82">
      <path d="M1142 432Q1156 410 1178 420V454L1148 455ZM1209 422Q1218 403 1240 410L1234 444L1211 444Z"/>
      <path d="M1146 435Q1162 451 1176 432M1214 428Q1223 440 1235 423"/>
    </g>
    <g className="glassGlint" stroke="#b6fcff" strokeWidth="3" opacity=".7">
      <path d="M1361 346l11 18m-4-20 10 20m38-21 12 21"/>
    </g>
    </svg>
    <svg className="projection" ref={layer} viewBox="710 508 962 390" aria-hidden="true">
    <g transform="translate(1175 681)">
      <g transform="scale(1 .34)" fill="none" stroke="#9ffcff">
        <circle className="rotor" r="223" strokeDasharray="240 27 4 8 19 23" strokeWidth="4"/>
        <circle className="rotor reverse" r="205" strokeDasharray="3 10" strokeWidth="9"/>
        <circle className="rotor" r="154" strokeDasharray="80 25" strokeWidth="2"/>
        <g className="rotor reverse">{[0,120,240].map(angle=><g key={angle} transform={'rotate('+angle+') translate(223 0)'}>
          <rect x="-13" y="-20" width="26" height="40" fill="#164fa3" strokeWidth="3"/><path d="M-6-9H6M-6 0H6M-6 9H6" strokeWidth="4"/>
        </g>)}</g>
      </g>
      <g transform="skewX(-32) scale(1 .66)">
        {[-1,1].map(side=><g key={side} transform={'scale('+side+' 1)'}>
          <g className="boardPiece">
            <path d="M42-56H136V28L108 56H42Z" fill="#064b85bb" stroke="#68faff" strokeWidth="2"/>
            <path className="copper" d="M32-26H77L92-41H124M36-9H113M34 14H82L101 33H120M34 29H60L76 45H97"/>
            <g className="gateModel">
              <path d="M72-24H90A21 21 0 0 1 90 18H72Z" fill="#0a2844" stroke="#abffff" strokeWidth="3"/>
              <circle cx="88" cy="-3" r="6" fill="#bfffff"/>
            </g>
          </g>
        </g>)}
        <g className="die">
          <rect x="-41" y="-41" width="82" height="82" stroke="#b5ffff" strokeWidth="8" strokeDasharray="4 4" fill="#013358"/>
          <rect className="ignite" x="-31" y="-31" width="62" height="62" stroke="#efffff" strokeWidth="2" onAnimationEnd={()=>setReady(true)}/>
          <path d="M-15 0L0 -17L15 0L0 17Z" fill="#f4ffff"/>
        </g>
      </g>
    </g>
    <path className="copper" d="M1037 689H978L927 740M1290 659H1349L1372 632"/>
    <circle className="touchPoint" cx="1104" cy="643" r="10" fill="#fff"/>
    <Telemetry running={active&&ready&&motion}/>
    {motion&&<g className="binaryRain" fill="#7dffff" fontSize="15" opacity=".7">
      <text x="991" y="781">0101</text><text x="1310" y="758">1100</text><text x="1270" y="785">1010</text>
    </g>}
  </svg></>
}
