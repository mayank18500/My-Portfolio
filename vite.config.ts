import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import codingStatsHandler from './api/coding-stats.ts'

function codingStatsDevPlugin(): Plugin {
  return {
    name: 'coding-stats-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/coding-stats', async (req, res, next) => {
        if (req.method !== 'GET') return next()
        try {
          await codingStatsHandler(req, res)
        } catch (err) {
          next(err)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), codingStatsDevPlugin()],
})
