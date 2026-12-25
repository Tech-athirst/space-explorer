import {pack,activeBackup,automatic} from '../../services/backup'
import {useStage} from '../../services/navigation'
import {lazy,Suspense,useCallback,useRef,useEffect,useState} from 'react'
import {titles,type Subject} from '../../subjects/academy'
import {route} from '../../subjects/route'
import {Google} from './Google'
import './deck.css'

const Build=lazy(()=>import('./Build'))

type Pilot={legacy:number,viaGoogle:number,rating:number,name:string,wins:number,played:number,revision:number}
type Session={clientId:string,user:Pilot|null,leaders:Pilot[]}
type Round={project?:number,ratings?:number[],delta?:number[],tier?:string,subject:Subject,names:string[],counts:number[],seat:number,now:number,start:number,end:number,index:number,prompt?:string,
  scores?:number[],review?:{build:boolean,q:string,a:number,yours?:number}[]}

async function api<T>(action:string,data:object={}):Promise<T>{
  const response=await fetch('/api/'+action,{method:'POST',keepalive:action==='cancel',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Academy server unavailable. Guest lessons still work.')
  const result=await response.json()
  if(!response.ok)throw Error(result.error||'Please retry.')
  return result
}
function message(error:unknown){return error instanceof Error?error.message:'Connection lost.'}

function Search({name,subject,ticket,done}:{name:string,subject:string,ticket:string,done:(code?:string)=>void}){
  const [error,warn]=useState('')
  const [stopping,stop]=useState(false)
  useEffect(()=>{
    let live=true,timer=0
    async function find(){
      try{
        const result=await api<{code?:string}>('find',{name,subject,ticket})
        if(!live)return
        if(result.code){done(result.code);return}
        warn('')
        timer=window.setTimeout(find,2500)
      }catch(e){
        if(live){warn(message(e));timer=window.setTimeout(find,5000)}
      }
    }
    timer=window.setTimeout(find,0)
    function cancel(){void api('cancel',{name,ticket}).catch(()=>{})}
    window.addEventListener('pagehide',cancel)
    return ()=>{
      live=false;clearTimeout(timer)
      window.removeEventListener('pagehide',cancel)
      cancel()
    }
  },[name,subject,ticket,done])
  async function cancel(){
    stop(true)
    try{
      const result=await api<{code?:string}>('cancel',{name,ticket})
      done(result.code)
    }catch(e){warn(message(e));stop(false)}
  }
  return <article className="missionBrief">
    <h2>Finding an opponent…</h2>
    <p>{subject==='random'?'Any subject':titles[subject as Subject]} · Keep this page open. The countdown begins as soon as another player matches.</p>
    {error&&<p role="alert">{error}</p>}
    <button disabled={stopping} onClick={cancel}>Cancel search</button>
  </article>
}

function Match({code,name,leave}:{code:string,name:string,leave:()=>void}){
  const [round,set]=useState<Round>()
  const [busy,lock]=useState(false)
  const [error,warn]=useState('')
  const [feedback,report]=useState('')
  const [value,type]=useState('')
  const [now,tick]=useState(0)
  const finished=!!round?.scores
  useEffect(()=>{
    if(finished||busy)return
    let live=true,timer=0,offset:number|undefined
    async function poll(){
      try{
        const data=await api<Round>('poll',{code,name})
        if(!live)return
        offset=data.now-Date.now()
        tick(data.now);set(data);warn('')
        if(data.scores)return
        timer=window.setTimeout(poll,data.start&&data.start>data.now?Math.min(1500,data.start-data.now):2000)
      }catch(e){if(live){warn(message(e));timer=window.setTimeout(poll,5000)}}
    }
    void poll()
    const clock=window.setInterval(()=>{if(offset!==undefined)tick(Date.now()+offset)},250)
    return ()=>{live=false;clearTimeout(timer);clearInterval(clock)}
  },[name,code,busy,finished])
  const certify=useCallback(async(parts:unknown[])=>{
    if(busy)return
    lock(true);report('Checking design…')
    try{
      const data=await api<Round>('answer',{name,code,index:4,parts})
      set(data);tick(data.now);report('')
    }catch(e){report(message(e))}finally{lock(false)}
  },[busy,name,code])
  async function submit(){
    if(!round?.prompt||busy||!value.trim()||!Number.isFinite(+value))return
    lock(true)
    try{const data=await api<Round>('answer',{name,code,index:round.index,value:+value});set(data);tick(data.now);type('');warn('')}
    catch(e){warn(message(e))}
    finally{lock(false)}
  }
  return <article className="missionBrief">
    <div className="tools"><small>Room {code}</small><button onClick={leave}>{finished?'Back to lobby':'Leave room'}</button></div>
    {error&&<p role="alert">{error}</p>}
    {round&&<>
      <h2>{titles[round.subject]}{round.tier&&" · "+round.tier}</h2>
      {!round.start?<><p>Share this room number with a second pilot. They have 15 minutes to join on another device.</p>
        <strong className="roomCode">{code}</strong><p>Waiting for a second player…</p></>:
        <>
          <div className="crewScores">{round.names.map((n,i)=><div key={n}><strong>{n}{i===round.seat?' · You':''}</strong>
            <p>{round.ratings?.[i]} Elo {round.delta&&'('+(round.delta[i]>0?'+':'')+round.delta[i]+')'}</p>
            <p>{round.scores?round.scores[i]+' / 5 correct':round.counts[i]+' / 5 answered'}</p></div>)}</div>
          {round.scores?<><h2>{round.scores[0]===round.scores[1]?'Draw':round.names[round.scores[0]>round.scores[1]?0:1]+' wins'}</h2>
            {round.review?.map(item=><p key={item.q}>{item.q}<br/><b>{item.build?(item.yours?'Design certified':'No certified design'):'Your answer '+(item.yours??'—')+' · Correct answer '+item.a}</b></p>)}</>:
            now<round.start?<h2>Starting in {Math.ceil((round.start-now)/1000)}…</h2>:
            <><div className="roundTime"><strong>{Math.max(0,Math.ceil((round.end-now)/1000))} seconds left</strong> {feedback&&<span role="status">{feedback}</span>}</div>
              {round.project!==undefined&&now<round.end?<Suspense fallback={<p>Loading design tools…</p>}>
                <Build subject={round.subject} level={round.project} send={certify}/>
              </Suspense>:round.prompt&&now<round.end?<form onSubmit={e=>{e.preventDefault();void submit()}}>
                <label key={round.index}><h2>{round.index+1}. {round.prompt}</h2>
                  <input type="number" aria-label="Your answer" step="any" autoFocus value={value} required onChange={e=>type(e.target.value)}/></label>
                <button className="primary" disabled={busy}>Lock answer →</button>
              </form>:<p>Waiting for results…</p>}</>}
        </>}
    </>}
  </article>
}

type Props={duel:boolean,save:string,restore:(data:string)=>void,protectedSave:boolean}
export default function Online({duel,save,restore,protectedSave}:Props){
  const [session,update]=useState<Session>()
  const [secret,reveal]=useState('')
  const [name,rename]=useState('')
  const [password,enter]=useState('')
  const [action,mode]=useStage<'login'|'register'|'reset'|'change'>('account','login')
  const [newPassword,setNew]=useState('')
  const [code,setCode]=useState('')
  const reset=action==='reset', register=action==='register', change=action==='change'
  function switchTo(next:typeof action){
    mode(next);enter('');setNew('');setCode('');warn('');say('')
  }
  const [topic,select]=useState('random')
  const [input,write]=useState('')
  const [room,join]=useStage<string>('room','')
  const [ticket,search]=useState('')
  const joinRef=useRef(join)
  useEffect(()=>{joinRef.current=join},[join])
  const matched=useCallback((code?:string)=>{
    search('')
    if(code)joinRef.current(code)
  },[search])
  const [busy,lock]=useState(false)
  const [error,warn]=useState('')
  const [status,say]=useState('')
  const user=session?.user
  const [sync,setSync]=useState(activeBackup)
  const enabled=!!user&&sync?.name===user.name
  useEffect(()=>{
    function changed(){
      const next=activeBackup()
      setSync(next)
      if(next)update(old=>old?.user?.name===next.name?{...old,user:{...old.user,revision:next.revision}}:old)
    }
    window.addEventListener('backup-change',changed)
    return ()=>window.removeEventListener('backup-change',changed)
  },[])
  function backup(auto:boolean){
    if(!user)return
    void run(async()=>{
      if(!confirm('Save this browser’s course and all saved workspaces to '+user.name+'? This replaces any previous cloud copy.'+(auto?' Future changes will upload automatically from this browser.':'')))return
      const {revision}=await api<{revision:number}>('upload',{name:user.name,revision:user.revision,save:pack(save)})
      automatic(auto?{name:user.name,revision}:null)
      await refresh();say('Cloud backup saved.')
    })
  }
  useEffect(()=>{
    let live=true
    api<Session>('me').then(data=>{if(live)update(data)}).catch(e=>{if(live)warn(message(e))})
    return ()=>{live=false}
  },[])
  async function run(work:()=>Promise<void>){
    if(busy)return
    warn('');say('');lock(true)
    try{await work()}catch(e){warn(message(e))}finally{lock(false)}
  }
  async function refresh(){update(await api<Session>('me'))}
  function authenticate(credential?:string){
    void run(async()=>{
      const pilot=change?user?.name:name.trim()
      const data=await api<{recovery?:string}>(credential?'google':action,credential?
        {name:pilot,credential}:{name:pilot,password,newPassword,code})
      if(!change)automatic(null)
      switchTo('login');reveal(data.recovery||'');await refresh()
    })
  }
  function open(create:boolean){
    if(!user)return
    void run(async()=>{
      const code=create?(await api<{code:string}>('create',{name:user.name,subject:topic})).code:input.trim().toUpperCase()
      if(!create)await api('join',{code,name:user.name})
      join(code)
    })
  }
  return <main className="academy field deck">
    <small>Space Explorer / {duel?'Two pilots':'Pilot records'}</small>
    <h1>{duel?'Flight duel':user?'Pilot account':'Pilot login'}</h1>
    {error&&<p role="alert">{error} <button onClick={()=>run(refresh)}>Refresh</button></p>}
    {status&&<p role="status">{status}</p>}
    {secret&&<article className="missionBrief"><h2>Save your recovery code</h2>
      <p>Keep this one-time code in a password manager. It replaces any older code. You only need it if you forget your password. There is no email reset.</p>
      <code>{secret}</code><p><button onClick={()=>reveal('')}>I saved my code</button></p></article>}
    {!session&&!error&&<p>Connecting to the academy…</p>}
    {session&&!secret&&(!user||change)&&<article className="missionBrief">
      <h2>{register?'Create a pilot':reset?'Reset password':change?'Set a new password':'Log in'}</h2>
      {reset?<p>Enter the one-time recovery code saved when you set your password.</p>:
        change?<p>Changing your password replaces your recovery code and signs out other devices.</p>:
        <p>{duel?'Each player needs a different account on their own device. ':''}Your pilot name is public. Choose a nickname.</p>}
      <form key={action} onSubmit={e=>{e.preventDefault();authenticate()}}>
        <label>Pilot name<input autoComplete="username" required pattern={"[a-zA-Z0-9_\\-]{3,22}"} maxLength={22} placeholder="3–22 letters, digits, _ or -" readOnly={change} value={change?user?.name:name} onChange={e=>rename(e.target.value)}/></label>
        {reset?<label>Recovery code<input required type="password" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)}/></label>:
        <label>{register?'Choose a password':change?'Current password or old key':'Password or old sign-in key'}<input required type="password" autoComplete={register?'new-password':'current-password'} value={password} onChange={e=>enter(e.target.value)}/></label>}
        {(reset||change)&&<label>New password<input required type="password" autoComplete="new-password" value={newPassword} onChange={e=>setNew(e.target.value)}/></label>}
        {action!=='login'&&<span>Use a passphrase of at least 15 characters, up to 72 UTF-8 bytes.</span>}
        <button disabled={busy} className="primary">{register?'Create account':reset||change?'Save new password':'Log in'}</button>
        <button type="button" disabled={busy} onClick={()=>switchTo(action==='login'?'register':'login')}>{change?'Cancel':action==='login'?'Create account':'Back to login'}</button>
        {action==='login'&&<button type="button" disabled={busy} onClick={()=>switchTo('reset')}>Forgot password?</button>}
      </form>
      {session.clientId&&!change&&!reset&&<Google id={session.clientId} login={authenticate}/>}
    </article>}
    {!!user?.legacy&&!change&&<article className="missionBrief"><p>Replace your old sign-in key with a password and get a recovery code.</p><button onClick={()=>switchTo('change')}>Set password</button></article>}
    {user&&!secret&&!change&&(!duel?<article className="missionBrief">
      <h2>{user.name}</h2><p>{user.rating} Elo · {user.wins} wins · {user.played} duels · {user.revision?'Cloud backup #'+user.revision:'No cloud backup yet'}</p>
      {!user.viaGoogle&&!user.legacy&&<button onClick={()=>switchTo('change')}>Change password</button>}
      <h3>Cloud backup</h3>
      <p>Includes lessons, XP history, profile, settings, drafts and saved workspaces. Use Save workspace in each lab first. Duel results stay with your account. Logging out leaves this browser’s local data in place.</p>
      <p>{enabled?'Automatic backup is on for this browser.':user.revision?'On a new device? Restore your cloud copy before enabling automatic backup.':'Automatic backup is off.'}</p>
      <div className="tools">
        {enabled?<button onClick={()=>automatic(null)}>Pause automatic backup</button>:<>
          <button disabled={busy||protectedSave} onClick={()=>backup(true)}>Enable automatic backup</button>
          <button disabled={busy||protectedSave} onClick={()=>backup(false)}>Back up now</button></>}
        <button disabled={busy||!user.revision||protectedSave} onClick={()=>run(async()=>{
          const data=await api<{backup:string}>('download',user)
          if(confirm('Restore your course and matching saved workspaces on this device? This pauses automatic backup.'))restore(data.backup)
        })}>Restore cloud backup</button>
        <button disabled={busy} onClick={()=>run(async()=>{automatic(null);await api('logout');switchTo('login');await refresh()})}>Log out</button>
      </div>
    </article>:room?<Match name={user.name} code={room} leave={()=>{write(room);join('');void run(refresh)}}/>:
    ticket?<Search name={user.name} subject={topic} ticket={ticket} done={matched}/>:
    <article className="missionBrief"><strong>{user.name} · {user.rating} Elo</strong>
      <p>Both pilots have five minutes for four calculations and one hands-on design. At 1100 average Elo the project and two calculations get harder. At 1200 all five do. Each correct answer earns one point. The countdown begins when your opponent joins. Find a player online or share a private room number with a friend. Use the same number to rejoin.</p>
      <div className="crewScores">
        <form onSubmit={e=>{e.preventDefault();open(true)}}><label>Duel subject<select value={topic} onChange={e=>select(e.target.value)}>
          <option value="random">Random subject</option>{route.map(s=><option key={s} value={s}>{titles[s]}</option>)}</select></label>
          <button className="primary" type="button" disabled={busy} onClick={()=>search(crypto.randomUUID())}>Find random opponent</button>
          <button disabled={busy}>Create private room</button></form>
        <form onSubmit={e=>{e.preventDefault();open(false)}}><label>Room number<input required pattern="[0-9]{8}|[A-Fa-f0-9]{10}" maxLength={10} minLength={8} placeholder="8-digit room number" value={input} onChange={e=>write(e.target.value.toUpperCase())}/></label>
          <button disabled={busy}>Join room</button></form>
      </div>
    </article>)}
    {!duel&&!secret&&!change&&<article className="missionBrief">
      <h2>Backup file</h2>
      <p>Keep a private copy of this browser’s course and saved circuits. Passwords and sign-in details are excluded.</p>
      <div className="tools">
        <button disabled={busy||protectedSave} onClick={()=>run(async()=>{
          const url=URL.createObjectURL(new Blob([pack(save)],{type:'application/json'}))
          const a=document.createElement('a');a.href=url;a.download='space-explorer-'+new Date().toISOString().slice(0,10)+'.json'
          a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
        })}>Download backup</button>
        <label>Restore from file <input type="file" accept=".json" disabled={busy||protectedSave} onChange={e=>{
          const file=e.target.files?.[0];e.target.value=''
          if(file)void run(async()=>{
            if(file.size>8000000)throw Error('Backup file too large.')
            const data=await file.text()
            if(confirm('Replace this browser’s course and matching workspaces from this file? Automatic backup will pause.'))restore(data)
          })
        }}/></label>
      </div>
    </article>}
    {duel&&session&&!room&&<article className="missionBrief"><h2>Duel leaderboard</h2><p>Highest Elo first. Ratings start at 1000 and change with the result and opponent strength. Wins break ties, then fewer matches and pilot name. Course XP is separate.</p>
      {session.leaders.length?<ol>{session.leaders.map(p=><li key={p.name}>{p.name} · {p.rating} Elo · {p.wins} wins in {p.played} duels</li>)}</ol>:<p>No results yet.</p>}</article>}
  </main>
}
