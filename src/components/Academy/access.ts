import {createContext} from 'react'
import type {Activity} from '../../subjects/academy'
export const Access=createContext<{start:(a:Activity)=>void,replay:()=>void,lab:()=>void} | null>(null)
