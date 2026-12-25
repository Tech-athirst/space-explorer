import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import {createApi} from './api.mjs'

export function install(server){
  mkdirSync('.wrangler/local',{recursive:true})
  const db=new DatabaseSync('.wrangler/local/academy-v1.sqlite')
  const handle=createApi((query,...values)=>db.prepare(query).all(...values),run=>{
    db.exec('BEGIN')
    try{const result=run();db.exec('COMMIT');return result}
    catch(e){db.exec('ROLLBACK');throw e}
  },Date.now,process.env.GOOGLE_CLIENT_ID)
  server.httpServer?.once('close',()=>db.close())
  server.middlewares.use(async(req,res,next)=>{
    if(!req.url.startsWith('/api/'))return next()
    try{
      let body=''
      for await(const chunk of req){
        body+=chunk
        if(body.length>400000){res.writeHead(413).end();return}
      }
      const reply=await handle(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:body||undefined}))
      res.writeHead(reply.status,Object.fromEntries(reply.headers)).end(await reply.text())
    }catch{res.writeHead(400).end()}
  })
}
