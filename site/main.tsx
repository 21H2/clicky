import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './app'
import { offline } from './controls'
import './site.css'
import '../src/styles.css'

async function boot() {
  const root = document.getElementById('root')!
  const path = offline ? '/' : location.pathname.replace(/(index\.html)?$/, '').replace(/\/?$/, '/')
  let files = Array.from(root.querySelectorAll('pre[data-source]'), (el) => ({
    path: el.getAttribute('data-source')!,
    content: el.textContent ?? '',
  }))
  if (path.startsWith('/components/') && !root.firstChild) {
    const response = await fetch('/r/' + path.split('/')[2] + '.json')
    if (response.ok && response.headers.get('content-type')?.includes('json'))
      files = (await response.json()).files
  }
  const app = <App path={path} files={files} />
  if (root.firstChild) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
void boot()
