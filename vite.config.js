import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { apiHandler } from './server/lessons.js'

export default defineConfig(({mode}) => {
  Object.assign(process.env,loadEnv(mode,process.cwd(),''))
  const attach=server=>{
    server.middlewares.use((req,res,next)=>{
      if (!req.url?.startsWith('/api/')) return next()
      void apiHandler(req,res)
    })
  }
  return {plugins:[react(),{name:'lesson-api',configureServer:attach,configurePreviewServer:attach}]}
})
