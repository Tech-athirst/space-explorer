import {DurableObject} from 'cloudflare:workers'
import {createApi} from './api.mjs'

export class Academy extends DurableObject {
  constructor(ctx,env){
    super(ctx,env)
    this.handle=createApi((query,...values)=>ctx.storage.sql.exec(query,...values).toArray(),run=>ctx.storage.transactionSync(run),Date.now,env.GOOGLE_CLIENT_ID)
  }
  fetch(request){return this.handle(request)}
}
export default {
  fetch(request,env){
    if(!new URL(request.url).pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
    return env.ACADEMY.get(env.ACADEMY.idFromName('academy-v1')).fetch(request)
  }
}
