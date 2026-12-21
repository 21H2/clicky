import type { Plugin, Connect } from 'vite'
// Loaded only in the Vite server process.
// @ts-expect-error Plain JS Vercel entrypoint
import handler from '../api/downloads.js'
const endpoint: Connect.NextHandleFunction = (req, res) => handler(req, res)
export function localDownloads(): Plugin {
  function mount({ middlewares }: { middlewares: Connect.Server }) {
    middlewares.use('/api/downloads', endpoint)
  }
  return { name: 'clicky-downloads', configureServer: mount, configurePreviewServer: mount }
}
