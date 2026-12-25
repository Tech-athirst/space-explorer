type Award={at:number,xp:number}

// The save records cumulative balances, not increments. Never invent a starting
// date or backdate XP from an older save that has no award timestamps.
export function xpTrend<T extends Award>(history:readonly T[]){
  if(!history.length)return null
  const ordered=[...history].sort((a,b)=>a.at-b.at)
  const start=ordered[0].at
  const duration=ordered.at(-1)!.at-start
  const peak=ordered.reduce((n,e)=>Math.max(n,e.xp),1)
  const unit=10**Math.max(0,Math.floor(Math.log10(peak/5)))
  const step=[1,2,2.5,5,10].map(n=>n*unit).find(n=>Number.isInteger(n)&&n*5>=peak)!
  const ceiling=Math.ceil(peak/step)*step
  const y=(xp:number)=>100*(1-xp/ceiling)
  const ticks=Array.from({length:ceiling/step+1},(_,i)=>({xp:i*step,y:y(i*step)}))
  const points=ordered.map(e=>({...e,x:duration?100*(e.at-start)/duration:50,y:y(e.xp)}))
  const path=points.map(({x,y},i)=>i?'H'+x+' V'+y:'M'+x+' '+y).join(' ')
  const divisions=duration<4?1:4
  const times=duration?Array.from({length:divisions+1},(_,i)=>({
    x:100*i/divisions,at:start+Math.round(duration*i/divisions)
  })):[{x:50,at:start}]
  return {points,path,ticks,times,duration}
}
