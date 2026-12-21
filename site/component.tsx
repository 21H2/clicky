import { useState } from 'react'
import catalog from './catalog.json'
import { CopyButton, galleryUrl, presets, getPreset } from './controls'
import { Editor } from './gallery'
import { Install, type Method } from './install'
import { Links } from './links'
export type RegistryFile = { path: string; content: string }
export function ComponentPage({ slug, files }: { slug: string; files: RegistryFile[] }) {
  const entry = catalog.find((c) => c.slug === slug)
  const [name, choose] = useState(entry?.preset ?? '')
  const [method, setMethod] = useState<Method>('shadcn')
  if (!entry) return <a href={galleryUrl}>Browse all controls</a>
  const item = getPreset(name)
  const variants = presets.filter((p) => p.type === entry.name)
  return (
    <article className="guide mx-auto max-w-4xl px-5 pt-28">
      <a className="text-sm text-zinc-600" href={galleryUrl}>
        ← All controls
      </a>
      <h1>
        {entry.name} <span>for React</span>
      </h1>
      <p>{entry.description}</p>
      <Install type={item.type} method={method} onChange={setMethod} />
      {variants.length > 1 && (
        <div className="choose">
          <label htmlFor="variant">Variant</label>
          <select id="variant" value={name} onChange={(e) => choose(e.target.value)}>
            {variants.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
          </select>
        </div>
      )}
      <Editor method={method} key={entry.name === 'WebButton' ? entry.name : name} item={item} />
      <h2>Usage</h2>
      <p>
        {entry.usage} Sound is opt-in.{' '}
        {entry.name === 'PushButton'
          ? 'Set variant to power, emergency, pad, transport, bell, shutter, gamepad, gel, sensor, eject, ignition, home, pop, horn, pcb, floppy, doorbell, call, hangup or crt.'
          : ''}
      </p>
      <h2 id="source">Source code</h2>
      <p>Save the three files in the same directory. Keep the MIT license notices with the source.</p>
      {files.map((file) => (
        <details key={file.path}>
          <summary>{file.path.split('/').pop()}</summary>
          <div className="codebox">
            <div>
              {file.path.split('/').pop()}
              <CopyButton className="plain" label={'Copy source ' + file.path} value={file.content}>
                Copy source
              </CopyButton>
            </div>
            <pre data-source={file.path} tabIndex={0}>
              {file.content}
            </pre>
          </div>
        </details>
      ))}
      <Links />
    </article>
  )
}
