import {useEffect,useRef,useState} from 'react'

type Identity={
  initialize:(options:{client_id:string,callback:(data:{credential:string})=>void})=>void
  renderButton:(target:HTMLElement,options:object)=>void
}
declare global { interface Window { google?:{accounts:{id:Identity}} } }

export function Google({id,login}:{id:string,login:(credential:string)=>void}){
  const target=useRef<HTMLDivElement>(null)
  const callback=useRef(login)
  const [failed,fail]=useState(false)
  useEffect(()=>{callback.current=login},[login])
  useEffect(()=>{
    const element=target.current!
    const script=document.createElement('script')
    function render(){
      const identity=window.google?.accounts.id
      if(!identity)return fail(true)
      identity.initialize({client_id:id,callback:({credential})=>{if(element.isConnected)callback.current(credential)}})
      identity.renderButton(element,{theme:'filled_blue',size:'large',text:'continue_with'})
    }
    if(window.google?.accounts.id)render()
    else{
      script.src='https://accounts.google.com/gsi/client'
      script.onload=render
      script.onerror=()=>fail(true)
      document.head.append(script)
    }
    return ()=>{script.remove();element.replaceChildren()}
  },[id])
  return <><p>First Google visit? Choose an unused pilot name above. Google creates a separate account.</p>
    <div ref={target}/>{failed&&<p role="alert">Google sign-in could not load.</p>}</>
}
