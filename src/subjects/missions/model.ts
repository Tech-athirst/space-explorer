export type Model={
  story:string,theory:string,equation:string,path:string,
  knobs:[string,string],outputs:[string,string],design:[number,number],
  solve:(a:number,b:number)=>[number,number]
}
export function model(story:string,theory:string,path:string,equation:string,labels:string,design:[number,number],solve:Model['solve']):Model{
  const [x,y,p,q]=labels.split('|')
  return {story,theory,equation,path,knobs:[x,y],outputs:[p,q],design,solve}
}
export const parallel=(x:number,y:number)=>x*y/(x+y)
export function calibration(m:Model,i:number){
  const [x,y]=m.design
  return [x*(i%2?1.5:.5),y*(i%3?.75:1.25)]
}
export function assess(m:Model,a:number,b:number,chapter:number){
  const target=m.solve(...m.design),tol=[.08,.04,.015][chapter]
  const actual=m.solve(a,b)
  const valid=[a,b].every((v,i)=>v>=m.design[i]*.25&&v<=m.design[i]*3)
  const good=actual.map((v,i)=>Math.abs(v-target[i])<=Math.max(1e-8,Math.abs(target[i])*tol))
  return {actual,target,good,tol,pass:valid&&good.every(Boolean)}
}
export const pretty=(x:number)=>Number.isFinite(x)?String(+x.toPrecision(5)):'outside model'
