import type { ReactNode } from 'react'

interface MetallicConsoleProps {
  label?: string
  subLabel?: string
  children: ReactNode
  className?: string
}

export function MetallicConsole({label,subLabel,children,className=''}:MetallicConsoleProps){
  return <section className={'metallic-bezel '+className}>
    <div className="metallic-bezel__inner">
      {(label||subLabel)&&<header className="instrument"><strong>{label}</strong><small>{subLabel}</small></header>}
      {children}
    </div>
  </section>
}
