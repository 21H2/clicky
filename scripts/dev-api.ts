import type { Plugin, Connect } from 'vite'
import { loadEnv } from 'vite'
// Loaded only in the Vite server process.
// @ts-expect-error Plain JS Vercel entrypoint
import handler from '../api/counter.js'
const endpoint: Connect.NextHandleFunction = (req, res) => handler(req, res)
export function localCounter(): Plugin {
  function mount({ middlewares }: { middlewares: Connect.Server }) {
    process.env.COUNTER_API_TOKEN ||=
      loadEnv('development', process.cwd(), 'COUNTER_API_TOKEN').COUNTER_API_TOKEN || ''
    middlewares.use('/api/counter', endpoint)
  }
  return { name: 'clicky-counter', configureServer: mount, configurePreviewServer: mount }
}
