import {match} from './match.mjs'

const token=()=>crypto.randomUUID().replaceAll('-','')
async function digest(value){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
const day=86400000
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
export function createApi(sql,transaction,clock=Date.now){
  const first=(...args)=>sql(...args)[0]
  sql('CREATE TABLE IF NOT EXISTS pilots (name TEXT PRIMARY KEY COLLATE NOCASE, secret TEXT NOT NULL, wins INTEGER DEFAULT 0, played INTEGER DEFAULT 0, backup TEXT, revision INTEGER DEFAULT 0)')
  sql('CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, data TEXT, expires INTEGER)')
  sql('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, name TEXT, expires INTEGER)')
  return async request=>{
    const url=new URL(request.url)
    const op=url.pathname.slice(5)
    const headers={'Cache-Control':'no-store'}
    const send=(body,status=200)=>Response.json(body,{status,headers})
    try{
      check(request.method==='POST'&&request.headers.get('origin')===url.origin&&request.headers.get('content-type')==='application/json','Invalid request')
      const max=op==='upload'?400000:2048
      check(Number(request.headers.get('content-length'))<=max,'Request too large')
      const text=await request.text()
      check(text.length<=max,'Request too large')
      const b=JSON.parse(text)
      const secure=url.protocol==='https:'
      const key=secure?'__Host-pilot':'pilot'
      const cookie=request.headers.get('cookie')?.split(/; */).find(c=>c.startsWith(key+'='))?.slice(key.length+1)
      const sid=await digest(cookie||'')
      const setCookie=id=>headers['Set-Cookie']=key+'='+id+'; HttpOnly; Path=/; SameSite=Strict; Max-Age='+(id?604800:0)+(secure?'; Secure':'')
      if(op==='register'||op==='login'){
        check(typeof b.name==='string'&&/^[a-zA-Z0-9_-]{3,22}$/.test(b.name),'Use 3–22 letters, numbers, underscores or hyphens.')
        const secret=op==='register'?token():b.secret
        check(typeof secret==='string'&&/^[a-f0-9]{32}$/.test(secret),'Check your pilot name and key.')
        const hash=await digest(secret),session=token(),id=await digest(session)
        const now=clock()
        sql('DELETE FROM sessions WHERE expires<=?',now)
        if(op==='register'){
          check(!first('SELECT name FROM pilots WHERE name=?',b.name),'Pilot name already in use.')
          sql('INSERT INTO pilots(name,secret) VALUES(?,?)',b.name,hash)
        }
        const pilot=first('SELECT name FROM pilots WHERE name=? AND secret=?',b.name,hash)
        check(pilot,'Check your pilot name and key.')
        sql('DELETE FROM sessions WHERE id=?',sid)
        sql('INSERT INTO sessions VALUES(?,?,?)',id,pilot.name,now+7*day)
        setCookie(session)
        return send({name:pilot.name,secret:op==='register'?secret:undefined})
      }
      const now=clock()
      const user=first('SELECT p.name,wins,played,revision FROM pilots p JOIN sessions s ON s.name=p.name WHERE s.id=? AND expires>?',sid,now)
      if(op==='me')return send({user:user??null,leaders:sql('SELECT name,wins,played FROM pilots WHERE played>0 ORDER BY wins DESC,played ASC,name LIMIT 10')})
      if(op==='logout'){sql('DELETE FROM sessions WHERE id=?',sid);setCookie('');return send({})}
      if(!user||user.name!==b.name)return send({error:'Sign in again to continue.'},401)
      const name=user.name
      if(op==='upload'){
        check(typeof b.save==='string'&&JSON.parse(b.save)?.version===3,'Invalid backup.')
        check(b.revision===user.revision,'Backup changed. Refresh before saving again.')
        sql('UPDATE pilots SET backup=?,revision=revision+1 WHERE name=?',b.save,name)
        return send({revision:user.revision+1})
      }
      if(op==='download')return send(first('SELECT backup FROM pilots WHERE name=?',name))
      return send(transaction(()=>match(sql,op,b,name,now)))
    }catch(error){
      if(error instanceof RangeError)return send({error:error.message},400)
      if(error instanceof SyntaxError)return send({error:'Invalid JSON.'},400)
      return send({error:'Service unavailable. Try again.'},500)
    }
  }
}
