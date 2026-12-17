import type {ReactNode} from 'react'

// Keep the panel inside its own work area so adjacent stages never overlap.
export function Problem({title,children}:{title:string,children:ReactNode}){
  return <details className="problem" open>
    <summary><strong>{title}</strong><span className="problemMore">Show problem</span><span className="problemLess">Collapse</span></summary>
    <div className="problemText" role="region" aria-label="Problem statement" tabIndex={0}>{children}</div>
  </details>
}
