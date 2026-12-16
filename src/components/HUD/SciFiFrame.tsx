import type { ReactNode } from 'react'

interface SciFiFrameProps {
  title?: string
  tag?: string
  accent?: 'cyan' | 'green' | 'amber' | 'critical'
  headerRight?: ReactNode
  children: ReactNode
  className?: string
}

export function SciFiFrame({title,tag,accent='cyan',headerRight,children,className=''}:SciFiFrameProps){
  return <section className={'cyber-panel cyber-panel--'+accent+' '+className}>
    {(title||tag||headerRight)&&<header className="instrument">
      <strong>{title}</strong>{tag&&<small>{tag}</small>}{headerRight}
    </header>}
    {children}
  </section>
}
