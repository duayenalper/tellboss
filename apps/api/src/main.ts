import { createServer } from 'node:http'
import { loadEnv } from './env.js'

const env = loadEnv()

const server = createServer((req, res) => {
  if (req.url === '/health/live' || req.url === '/health/live/') {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok', service: 'tellboss-api' }))
    return
  }
  if (req.url === '/health/ready' || req.url === '/health/ready/') {
    // P01: DB ready check later; live-only for now
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ status: 'ready', db: Boolean(env.DATABASE_URL) }))
    return
  }
  res.writeHead(404, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ error: 'not_found' }))
})

server.listen(env.API_PORT, () => {
  console.log(`tellboss-api listening on :${env.API_PORT}`)
})
