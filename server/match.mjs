import {gradeBuild,projects} from '../src/subjects/duelProjects.ts'
import {bank,advanced} from '../questions/duels.ts'

const random=n=>Math.floor(Math.random()*n)
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
const ttl=15*60000
// Called inside the same SQLite transaction as room creation and scoring.
function findOpponent(sql,b,name,now){
  const topics=Object.keys(bank)
  check(b.subject==='random'||topics.includes(b.subject),'Choose a subject.')
  check(typeof b.ticket==='string'&&b.ticket.length===36,'Invalid search.')
  sql('DELETE FROM matchmaking WHERE expires<=?',now)
  const [mine]=sql('SELECT * FROM matchmaking WHERE name=?',name)
  if(mine?.code)return {code:mine.code}
  if(mine&&mine.ticket!==b.ticket)throw new RangeError('Already searching in another tab. Cancel there or wait 15 seconds.')
  const [other]=sql(`SELECT name,subject FROM matchmaking WHERE code IS NULL AND name<>?
    AND (subject='random' OR ?='random' OR subject=?) ORDER BY random() LIMIT 1`,name,b.subject,b.subject)
  if(!mine)sql('INSERT INTO matchmaking VALUES(?,?,?,NULL,?)',name,b.ticket,b.subject,now+15000)
  if(!other){
    if(mine)sql('UPDATE matchmaking SET expires=?,subject=? WHERE name=?',now+15000,b.subject,name)
    return {waiting:true}
  }
  const subject=b.subject==='random'?other.subject:b.subject
  const {code}=match(sql,'create',{subject},other.name,now)
  const round=match(sql,'join',{code},name,now)
  sql('UPDATE matchmaking SET code=?,expires=? WHERE name IN (?,?)',code,round.end,other.name,name)
  return {code}
}

export function match(sql,op,b,name,now){
  if(op==='find')return findOpponent(sql,b,name,now)
  if(op==='cancel'){
    check(typeof b.ticket==='string','Invalid search.')
    sql('DELETE FROM matchmaking WHERE name=? AND ticket=? AND code IS NULL',name,b.ticket)
    return sql('SELECT code FROM matchmaking WHERE name=? AND ticket=?',name,b.ticket)[0]??{}
  }
  if(op==='create'){
    sql('DELETE FROM rooms WHERE expires<=?',now)
    const topics=Object.keys(bank)
    const subject=b.subject==='random'?topics[random(topics.length)]:b.subject
    check(topics.includes(subject),'Choose a subject.')
    let code
    do{
      code=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000)
    }while(sql('SELECT code FROM rooms WHERE code=?',code).length)
    const room={subject,questions:[],names:[name],answers:[[],[]],start:0,finished:false}
    sql('INSERT INTO rooms VALUES(?,?,?)',code,JSON.stringify(room),now+ttl)
    return {code}
  }
  check(['join','poll','answer'].includes(op)&&typeof b.code==='string','Invalid room request.')
  const [record]=sql('SELECT data FROM rooms WHERE code=? AND expires>?',b.code,now)
  check(record,'Room not found or expired.')
  const r=JSON.parse(record.data)
  const ratings=()=>r.names.map(n=>sql('SELECT rating FROM pilots WHERE name=?',n)[0].rating)
  let changed=false
  if(op==='join'&&!r.names.includes(name)){
    check(!r.start,'Both seats are taken.')
    r.names.push(name)
    r.ratings=ratings()
    const average=(r.ratings[0]+r.ratings[1])/2
    const hard=average>=1200?4:average>=1100?2:0
    r.project=hard/2
    r.tier=hard===4?'Expert':hard?'Advanced':'Core'
    const draw=(pool,count)=>{
      const items=[...pool[r.subject]]
      return Array.from({length:count},()=>items.splice(random(items.length),1)[0])
    }
    r.questions=[...draw(bank,4-hard),...draw(advanced,hard)]
    r.questions.push([projects[r.subject][r.project],1])
    r.start=now+5000;changed=true
  }
  const seat=r.names.indexOf(name)
  check(seat>=0,'Join the room first.')
  const end=r.start+(r.project===undefined?90000:300000)
  const mine=r.answers[seat]
  if(op==='answer'){
    check(r.start&&now>=r.start&&now<end&&!r.finished,'The round is not open.')
    check(mine.length<5&&b.index===mine.length,'Refresh the current question.')
    if(r.project!==undefined&&mine.length===4){
      try{gradeBuild(r.subject,r.project,b.parts)}
      catch(e){throw new RangeError(e instanceof TypeError?'Invalid design. Check the wiring.':String(e.message).slice(0,200))}
      mine.push(1)
    }else{
      check(Number.isFinite(b.value),'Enter a numeric answer.')
      mine.push(b.value)
    }
    changed=true
  }
  const scores=r.answers.map(list=>list.filter((v,i)=>Math.abs(r.questions[i][1]-v)<1e-6).length)
  if(!r.finished&&r.start&&(r.answers.every(a=>a.length===5)||now>=end)){
    r.finished=true;changed=true
    sql('DELETE FROM matchmaking WHERE code=?',b.code)
    const [host,guest]=ratings()
    const expected=1/(1+10**((guest-host)/400))
    const outcome=scores[0]===scores[1]?0.5:Number(scores[0]>scores[1])
    const delta=r.answers.every(list=>!list.length)?0:Math.round(32*(outcome-expected))
    r.delta=[delta,-delta]
    r.ratings=[host+delta,guest-delta]
    r.names.forEach((n,i)=>sql('UPDATE pilots SET played=played+1,wins=wins+?,rating=? WHERE name=?',Number(scores[i]>scores[1-i]),r.ratings[i],n))
  }
  if(changed)sql('UPDATE rooms SET data=?, expires=? WHERE code=?',JSON.stringify(r),end+ttl,b.code)
  return {ratings:r.ratings,delta:r.delta,tier:r.tier,subject:r.subject,names:r.names,seat,now,start:r.start,end,index:mine.length,counts:r.answers.map(a=>a.length),
    project:r.start&&now>=r.start&&!r.finished&&mine.length===4?r.project:undefined,
    prompt:r.start&&now>=r.start&&!r.finished?r.questions[mine.length]?.[0]:undefined,
    scores:r.finished?scores:undefined,review:r.finished?r.questions.map(([q,a],i)=>({q,a,yours:mine[i],build:i===4&&r.project!==undefined})):undefined}
}
