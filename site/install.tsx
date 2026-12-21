import { useId } from 'react'
import catalog from './catalog.json'
import { CopyButton, command, type Preset } from './controls'

const methods = ['npm', 'pnpm', 'yarn', 'bun', 'shadcn'] as const
export type Method = (typeof methods)[number]

function slugFor(type: Preset['type']) {
  return catalog.find((entry) => entry.name === type)!.slug
}

export function importsFor(type: Preset['type'], method: Method) {
  return method === 'shadcn'
    ? `import { ${type} } from "@/components/clicky-${slugFor(type)}"`
    : `import { ${type} } from "@mushe/clicky"\nimport "@mushe/clicky/styles.css"`
}

export function Install({
  type,
  method,
  onChange,
}: {
  type: Preset['type']
  method: Method
  onChange: (method: Method) => void
}) {
  const id = useId()
  const commands = {
    npm: command,
    pnpm: 'pnpm add @mushe/clicky',
    yarn: 'yarn add @mushe/clicky',
    bun: 'bun add @mushe/clicky',
    shadcn: 'npx shadcn@latest add https://clicky.umesh.lol/r/' + slugFor(type) + '.json',
  }
  return (
    <div className="installer">
      <div className="pm" role="tablist" aria-label="Installation method">
        {methods.map((name, index) => (
          <button
            type="button"
            role="tab"
            id={id + '-' + name}
            key={name}
            aria-selected={method === name}
            aria-controls={id + '-panel-' + name}
            tabIndex={method === name ? 0 : -1}
            onClick={() => onChange(name)}
            onKeyDown={(e) => {
              const next = {
                ArrowRight: (index + 1) % methods.length,
                ArrowLeft: (index + methods.length - 1) % methods.length,
                Home: 0,
                End: methods.length - 1,
              }[e.key]
              if (next === undefined) return
              e.preventDefault()
              onChange(methods[next])
              document.getElementById(id + '-' + methods[next])?.focus()
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {methods.map((name) => (
        <div
          role="tabpanel"
          id={id + '-panel-' + name}
          aria-labelledby={id + '-' + name}
          key={name}
          hidden={method !== name}
        >
          <div className="line">
            <code>{commands[name]}</code>
            <CopyButton
              key={commands[name]}
              className="plain"
              label={'Copy ' + name + ' command'}
              value={commands[name]}
            >
              Copy
            </CopyButton>
          </div>
        </div>
      ))}
      <div className="install-note">
        <span>
          {method === 'shadcn'
            ? 'Adds ' + type + ' and its shared CSS and audio to your shadcn project.'
            : 'Installs the full library. Import the stylesheet once in your app.'}
        </span>
        <CopyButton
          key={importsFor(type, method)}
          className="plain"
          value={importsFor(type, method)}
          label={'Copy import for ' + type}
        >
          Copy import
        </CopyButton>
      </div>
    </div>
  )
}
