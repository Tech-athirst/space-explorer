import {hash,compare,truncates} from 'bcryptjs'
import {createRemoteJWKSet,jwtVerify} from 'jose'

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
export async function googleIdentity(credential,clientId){
  const {payload}=await jwtVerify(credential,keys,{
    algorithms:['RS256'],audience:clientId,issuer:['https://accounts.google.com','accounts.google.com'],
    requiredClaims:['exp','iat','sub'],maxTokenAge:'5m'
  })
  if(!payload.sub||payload.azp&&payload.azp!==clientId)throw Error('Invalid Google identity')
  return payload.sub
}
export const token=()=>crypto.randomUUID().replaceAll('-','')
export async function digest(value){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
const validName=name=>typeof name==='string'&&/^[a-zA-Z0-9_-]{3,22}$/.test(name)
const invalid='Check your pilot name and password.'
async function passwordHash(password){
  check(typeof password==='string'&&Array.from(password).length>=15&&!truncates(password),'Use at least 15 characters and at most 72 UTF-8 bytes.')
  return hash(password,10)
}
export function setup(sql){
  const fields=sql('PRAGMA table_info(pilots)').map(row=>row.name)
  for(const field of ['rating INTEGER NOT NULL DEFAULT 1000','recovery TEXT','google TEXT']){
    if(!fields.includes(field.split(' ')[0]))sql('ALTER TABLE pilots ADD COLUMN '+field)
  }
  sql('CREATE UNIQUE INDEX IF NOT EXISTS google_login ON pilots(google)')
  sql('CREATE TABLE IF NOT EXISTS attempts (bucket TEXT PRIMARY KEY, count INTEGER, expires INTEGER)')
}
export async function authenticate({sql,transaction,clock,request,op,b,sid,clientId,verify=googleIdentity}){
  const first=(...args)=>sql(...args)[0]
  const now=clock()
  sql('DELETE FROM attempts WHERE expires<=?',now)
  const limit=(bucket,max)=>{
    sql('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1',bucket,now+300000)
    check(first('SELECT count FROM attempts WHERE bucket=?',bucket).count<=max,'Too many attempts. Try again in five minutes.')
  }
  limit('ip:'+ (request.headers.get('cf-connecting-ip')||'local'),40)
  let pilot,google=null
  if(op==='google'){
    check(clientId&&typeof b.credential==='string','Google sign-in unavailable.')
    try{google=await verify(b.credential,clientId)}catch{throw new RangeError('Google sign-in failed. Please try again.')}
    check(typeof google==='string'&&google,'Invalid Google identity.')
    pilot=first('SELECT * FROM pilots WHERE google=?',google)
    if(!pilot)check(validName(b.name),'Choose a pilot name first, then click Google again to register.')
  }else{
    check(validName(b.name),'Use 3–22 letters, numbers, underscores or hyphens.')
    limit('name:'+b.name.toLowerCase(),10)
    pilot=first('SELECT * FROM pilots WHERE name=?',b.name)
  }
  const name=pilot?.name??b.name
  let secret,recovery,proof
  const create=op==='register'||(google&&!pilot)
  if(create){
    check(!first('SELECT name FROM pilots WHERE name=?',name),'Pilot name taken. Choose another name or use your original login.')
    secret=google?'google':await passwordHash(b.password)
  }else if(!google){
    if(op==='reset'){
      check(typeof b.code==='string'&&pilot?.recovery&&await digest(b.code.trim())===pilot.recovery,'Invalid pilot name or recovery code.')
    }else{
      const input=b.password??b.secret
      check(typeof input==='string'&&!truncates(input),invalid)
      if(pilot?.secret.length===64)check(await digest(input)===pilot.secret,invalid)
      else check(pilot&&pilot.secret!=='google'&&await compare(input,pilot.secret),invalid)
    }
    if(op==='change'||op==='reset')secret=await passwordHash(b.newPassword)
  }
  if(secret&&!google){
    recovery=token().slice(0,24).match(/.{6}/g).join('-')
    proof=await digest(recovery)
  }
  const session=token(),id=await digest(session)
  transaction(()=>{
    if(create){
      check(!first('SELECT name FROM pilots WHERE name=? OR google=?',name,google),'Account already exists. Try signing in.')
      sql('INSERT INTO pilots(name,secret,recovery,google) VALUES(?,?,?,?)',name,secret,proof??null,google)
    }else{
      check(first('SELECT name FROM pilots WHERE name=? AND secret=?',name,pilot.secret),'Credentials changed. Please retry.')
      if(secret){
        sql('UPDATE pilots SET secret=?, recovery=? WHERE name=?',secret,proof,name)
        sql('DELETE FROM sessions WHERE name=?',name)
      }
    }
    sql('DELETE FROM sessions WHERE expires<=? OR id=?',now,sid)
    sql('INSERT INTO sessions VALUES(?,?,?)',id,name,now+7*86400000)
  })
  return {session,name,recovery}
}
