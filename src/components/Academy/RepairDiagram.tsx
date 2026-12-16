// The diode block represents the selected rectifier. The scope samples the
// reservoir node and radio bus on either side of the regulator.
export function RepairDiagram({supply,values}:{supply:boolean,values:number[]}){
  const [first,second,connected]=values
  return <svg className="repairDiagram" viewBox="0 0 440 168" role="img"
    aria-label={supply?'Rectifier with parallel reservoir capacitor and radio load':'Common-emitter amplifier with collector resistor and grounded emitter'}>
    <g stroke="currentColor" strokeWidth="2" fill="none">
      {supply?<g>
        <path d="M18 55H40M18 85H40M135 55H230M135 130H410V55H325M135 85V130M180 55V88M165 88H195M165 96H195M180 96V130"/>
        <rect x="40" y="35" width="95" height="70" rx="4"/>
        <path d="M62 60H113M95 48V72"/>
        <path fill="currentColor" d="M77 48L95 60L77 72Z"/>
        {connected?<><rect x="230" y="35" width="95" height="40" rx="4"/><path d="M277 75V130"/></>:<path d="M230 55H325"/>}
        <circle cx="180" cy="55" r="3" fill="currentColor"/>
        <rect x="378" y="76" width="60" height="33" rx="3" fill="#0d1824"/>
      </g>:<g>
        <path d="M241 17V25l-8 5 16 8-16 8 16 8-8 5V79L208 98M208 81V133M208 115L241 134V146M223 146H259M230 152H252M236 158H246M241 70H397M116 105H208M151 105V58"/>
        <path d="M225 119L240 134L220 130Z" fill="currentColor"/>
        <path d={connected?'M58 105H116':'M58 105L107 82'}/>
        <circle cx="241" cy="70" r="3" fill="currentColor"/>
        <circle cx="151" cy="105" r="3" fill="currentColor"/>
        <circle cx="38" cy="105" r="20"/><path d="M24 105q7-20 14 0t14 0"/>
      </g>}
    </g>
    <g fill="#e4ebee" fontSize="14" textAnchor="middle">
      {supply?<g>
        <text x="19" y="43">AC</text><text x="87" y="94">{first?'Bridge':'Single'}</text>
        <text x="180" y="26">{second} µF</text><text x="277" y={connected?60:40}>{connected?'5 V reg.':'Bypass'}</text>
        <text x="407" y="97">Radio</text><text x="180" y="153">0 V</text>
      </g>:<g>
        <text x="241" y="14">+10 V</text><text x="301" y="47">{second} kΩ</text>
        <text x="151" y="48">{first} µA bias</text><text x="358" y="92">Collector out</text>
        <text x="160" y="126">Base</text><text x="38" y="146">Beacon</text><text x="278" y="114">NPN</text>
      </g>}
    </g>
  </svg>
}
