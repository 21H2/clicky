import catalog from './catalog.json'
import { componentUrl } from './controls'
export function Links() {
  return (
    <nav className="component-links" aria-label="Component guides">
      {catalog.map((c) => (
        <a href={componentUrl(c.slug)} key={c.slug}>
          {c.name}
        </a>
      ))}
    </nav>
  )
}
