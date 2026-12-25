import {match} from './match.mjs'

import {authenticate,digest,setup} from './auth.mjs'
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
export function createApi(sql,transaction,clock=Date.now,clientId="",verify){
  const first=(...args)=>sql(...args)[0]
  sql('CREATE TABLE IF NOT EXISTS pilots (name TEXT PRIMARY KEY COLLATE NOCASE, secret TEXT NOT NULL, wins INTEGER DEFAULT 0, played INTEGER DEFAULT 0, backup TEXT, revision INTEGER DEFAULT 0)')
  sql('CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, data TEXT, expires INTEGER)')
  sql('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, name TEXT, expires INTEGER)')
  sql('CREATE TABLE IF NOT EXISTS matchmaking (name TEXT PRIMARY KEY, ticket TEXT, subject TEXT, code TEXT, expires INTEGER)')
  setup(sql)
  return async request=>{
    const url=new URL(request.url)
    const op=url.pathname.slice(5)
    const headers={'Cache-Control':'no-store'}
    const send=(body,status=200)=>Response.json(body,{status,headers})
    try{
      check(request.method==='POST'&&request.headers.get('origin')===url.origin&&request.headers.get('content-type')==='application/json','Invalid request')
      const max=op==='upload'?400000:op==='answer'?16384:op==='google'?8192:2048
      check(Number(request.headers.get('content-length'))<=max,'Request too large')
      const text=await request.text()
      check(text.length<=max,'Request too large')
      const b=JSON.parse(text)
      const secure=url.protocol==='https:'
      const key=secure?'__Host-pilot':'pilot'
      const cookie=request.headers.get('cookie')?.split(/; */).find(c=>c.startsWith(key+'='))?.slice(key.length+1)
      const sid=await digest(cookie||'')
      const setCookie=id=>headers['Set-Cookie']=key+'='+id+'; HttpOnly; Path=/; SameSite=Strict; Max-Age='+(id?604800:0)+(secure?'; Secure':'')
      if(['register','login','change','reset','google'].includes(op)){
        const {session,...data}=await authenticate({sql,transaction,request,clock,op,b,sid,clientId,verify})
        setCookie(session)
        return send(data)
      }
      const now=clock()
      const user=first('SELECT p.name,wins,played,revision,rating,length(secret)=64 AS legacy,google IS NOT NULL AS viaGoogle FROM pilots p JOIN sessions s ON s.name=p.name WHERE s.id=? AND expires>?',sid,now)
      if(op==='me')return send({clientId,user:user??null,leaders:sql('SELECT name,wins,played,rating FROM pilots WHERE played>0 ORDER BY rating DESC,wins DESC,played ASC,name LIMIT 10')})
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
