import {bank} from '../questions/duels.ts'

const random=n=>Math.floor(Math.random()*n)
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
const ttl=15*60000
export function match(sql,op,b,name,now){
  if(op==='create'){
    sql('DELETE FROM rooms WHERE expires<=?',now)
    const topics=Object.keys(bank)
    const subject=b.subject==='random'?topics[random(topics.length)]:b.subject
    check(topics.includes(subject),'Choose a subject.')
    const available=bank[subject].map((_,i)=>i)
    const questions=Array.from({length:5},()=>bank[subject][available.splice(random(available.length),1)[0]])
    const code=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase()
    const room={subject,questions,names:[name],answers:[[],[]],start:0,finished:false}
    sql('INSERT INTO rooms VALUES(?,?,?)',code,JSON.stringify(room),now+ttl)
    return {code}
  }
  check(['join','poll','answer'].includes(op)&&typeof b.code==='string','Invalid room request.')
  const [record]=sql('SELECT data FROM rooms WHERE code=? AND expires>?',b.code,now)
  check(record,'Room not found or expired.')
  const r=JSON.parse(record.data)
  let changed=false
  if(op==='join'&&!r.names.includes(name)){
    check(!r.start,'Both seats are taken.')
    r.names.push(name);r.start=now+5000;changed=true
  }
  const seat=r.names.indexOf(name)
  check(seat>=0,'Join the room first.')
  const end=r.start+90000
  const mine=r.answers[seat]
  if(op==='answer'){
    check(r.start&&now>=r.start&&now<end&&!r.finished,'The round is not open.')
    check(mine.length<5&&b.index===mine.length&&Number.isFinite(b.value),'Refresh the current question.')
    mine.push(b.value);changed=true
  }
  const scores=r.answers.map(list=>list.filter((v,i)=>Math.abs(r.questions[i][1]-v)<1e-6).length)
  if(!r.finished&&r.start&&(r.answers.every(a=>a.length===5)||now>=end)){
    r.finished=true;changed=true
    r.names.forEach((n,i)=>sql('UPDATE pilots SET played=played+1,wins=wins+? WHERE name=?',Number(scores[i]>scores[1-i]),n))
  }
  if(changed)sql('UPDATE rooms SET data=?, expires=? WHERE code=?',JSON.stringify(r),end+ttl,b.code)
  return {subject:r.subject,names:r.names,seat,now,start:r.start,end,index:mine.length,counts:r.answers.map(a=>a.length),
    prompt:r.start&&now>=r.start&&!r.finished?r.questions[mine.length]?.[0]:undefined,
    scores:r.finished?scores:undefined,review:r.finished?r.questions.map(([q,a],i)=>({q,a,yours:mine[i]})):undefined}
}
