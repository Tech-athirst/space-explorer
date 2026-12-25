import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import {install} from './server/local.mjs'

export default defineConfig({
  server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.wrangler/**','**/*.sqlite*']}},
  plugins:[react(),{name:'academy-local',configureServer:install,configurePreviewServer:install}],
})
