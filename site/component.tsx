import { useState } from 'react'
import catalog from './catalog.json'
import { CopyButton, galleryUrl, presets, getPreset } from './controls'
import { Editor } from './gallery'
import { Links } from './links'
export type RegistryFile = { path: string; content: string }
export function ComponentPage({ slug, files }: { slug: string; files: RegistryFile[] }) {
  const entry = catalog.find((c) => c.slug === slug)
  const [name, choose] = useState(entry?.preset ?? '')
  if (!entry) return <a href={galleryUrl}>Browse all controls</a>
  const variants = presets.filter((p) => p.type === entry.name)
  const url = 'https://clicky.umesh.lol/r/' + slug + '.json'
  const cli = 'npx shadcn@latest add ' + url
  const example = 'import { ' + entry.name + ' } from "@/components/clicky-' + slug + '"'
  return (
    <article className="guide mx-auto max-w-4xl px-5 pt-28">
      <a className="text-sm text-zinc-600" href={galleryUrl}>
        ← All controls
      </a>
      <h1>
        {entry.name} <span>for React</span>
      </h1>
      <p>{entry.description}</p>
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
      <Editor key={entry.name === 'WebButton' ? entry.name : name} item={getPreset(name)} />
      <h2>Install with npm</h2>
      <div className="line">
        <code>npm i @mushe/clicky</code>
        <CopyButton className="plain">Copy</CopyButton>
      </div>
      <p>
        Import the stylesheet once. {entry.usage} Sound is opt-in.{' '}
        {entry.name === 'PushButton'
          ? 'Set variant to power, emergency, pad, transport, bell, shutter, gamepad, gel, sensor, eject, ignition, home, pop, horn, pcb, floppy, doorbell, call, hangup or crt.'
          : ''}
      </p>
      <h2>Install with shadcn</h2>
      <p>
        In a project configured for shadcn, run the command below. The CLI adds the component and its
        shared audio and CSS files. Use your configured components alias in the example and omit the
        package stylesheet import.
      </p>
      {[cli, example].map((v, i) => (
        <div key={v} className="line">
          <code>{v}</code>
          <CopyButton
            className="plain"
            label={i ? 'Copy local import' : 'Copy shadcn command'}
            value={v}
          >
            Copy
          </CopyButton>
        </div>
      ))}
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
