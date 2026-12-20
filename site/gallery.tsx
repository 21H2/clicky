import { useContext, useState } from 'react'
import { ArrowUpRight, Download, Search, SlidersHorizontal } from 'lucide-react'
import { Control, CopyButton, DownloadLink, Session, getPreset, presets, type Preset } from './controls'
import catalog from './catalog.json'
import { Links } from './links'
import geist from './FONT-LICENSE.txt?raw'
import mono from './MONO-LICENSE.txt?raw'
import license from '../LICENSE?raw'
const categories = [
  'All controls',
  'Keys',
  'Buttons',
  'Switches',
  'Dials',
  'Faders',
  'Levers',
  'Devices',
]
const groups = {
  WebButton: 2,
  Keycap: 1,
  ArcadeButton: 2,
  PushButton: 2,
  Toggle: 3,
  Rocker: 3,
  Dial: 4,
  Fader: 5,
  SilentSwitch: 3,
  Throttle: 6,
  Flaps: 6,
  Latch: 3,
  HoldPower: 3,
  ClickWheel: 7,
  PointStick: 7,
  Cassette: 7,
  HazardSwitch: 3,
}
const managers = ['npm', 'pnpm', 'yarn', 'bun']
function snippet(item: Preset, size: number, color: string, sound: boolean, text: string) {
  if (item.type === 'WebButton')
    return `"use client"
import { WebButton } from "@mushe/clicky"
import "@mushe/clicky/styles.css"

export default function Example() {
  return (
    <WebButton
      variant="${item.name}"
      size={${size}}
      color="${color}"${sound ? '\n      sound' : ''}
      onClick={() => console.log("Clicked")}
    >
      {${JSON.stringify(text || item.text)}}
    </WebButton>
  )
}`
  const type = item.type
  const children = 'key' in item ? item.key : ''
  const defaults =
    type === 'HoldPower'
      ? '\n      holdMs={750}'
      : groups[type] === 7
        ? ''
        : item.type === 'PushButton'
          ? '\n      variant="' +
            item.variant +
            '"' +
            (item.variant === 'home'
              ? '\n      travel="short"'
              : item.variant === 'ignition'
                ? '\n      travel="deep"'
                : '')
          : groups[type] === 3
            ? '\n      defaultChecked'
            : groups[type] > 3
              ? '\n      defaultValue={' +
                (type === 'Dial' ? (item.name === 'fan' ? 60 : 62) : type === 'Flaps' ? 50 : 64) +
                '}'
              : ''
  const finish =
    (type === 'Dial' || type === 'Keycap') && 'variant' in item
      ? '\n      variant="' + item.variant + '"'
      : ''
  const action =
    type === 'PointStick'
      ? 'onMove={(x, y) => console.log(x, y)}\n      onPress={() => console.log("Pressed")}'
      : type === 'ClickWheel'
        ? 'onAction={action => console.log(action)}\n      onChange={level => console.log(level)}'
        : groups[type] > 2
          ? 'onChange={value => console.log(value)}'
          : 'onPress={() => console.log("Pressed")}'
  return `"use client"
import { ${type} } from "@mushe/clicky"
import "@mushe/clicky/styles.css"

export default function Example() {
  return (
    <${type}
      label="${children ? children + ' · ' : ''}${item.name} ${type}"
      size={${size}}
      color="${color}"${finish}${defaults}${sound ? '\n      sound' : ''}
      ${action}
    ${children ? '>' + children + '</' + type + '>' : '/>'}
  )
}`
}
export function Editor({ item }: { item: Preset }) {
  const web = item.type === 'WebButton'
  const [customSize, setSize] = useState<number>()
  const size = customSize ?? (web && item.name !== 'prism' ? 44 : 80)
  const [text, setText] = useState('')
  const [colors, setColors] = useState<Record<string, string>>({})
  const color = colors[item.name] ?? item.color
  const [value, setValue] = useState<number | boolean | string>()
  const { sound } = useContext(Session)
  const range = groups[item.type] > 3
  const switched = groups[item.type] === 3
  const code = snippet(item, size, color, sound, text.trim())
  const feedback =
    item.type === 'HoldPower'
      ? value === undefined
        ? 'Hold for 0.75 seconds'
        : value
          ? 'On'
          : 'Off'
      : groups[item.type] === 7
        ? value === true
          ? 'Pressed'
          : (value ??
            (
              {
                ClickWheel: 'Spin or tap',
                PointStick: 'Drag or press',
                Cassette: 'Choose a mode',
              } as Record<string, string>
            )[item.type])
        : item.name === 'radio'
          ? (88 + Number(value ?? 62) / 5).toFixed(1) + ' MHz'
          : item.name === 'fan'
            ? 'Speed ' + Number(value ?? 60) / 20
            : range
              ? 'Drag to adjust · ' +
                (value ?? (item.type === 'Dial' ? 62 : item.type === 'Flaps' ? 50 : 64))
              : switched
                ? value === false
                  ? 'Off'
                  : 'On'
                : 'Press to try'
  return (
    <div className="editor">
      <div className="tweak">
        <div className="preview">
          <Control name={item.name} size={size} color={color} onValue={setValue} text={text.trim()} />
          <small>{feedback}</small>
        </div>
        {item.type === 'WebButton' && (
          <label>
            Label
            <input
              type="text"
              placeholder={item.text}
              maxLength={64}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
        )}
        <label>
          Size{' '}
          <input
            type="range"
            min={web ? 32 : 44}
            max={web ? 104 : 112}
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
          <span>{size}px</span>
        </label>
        <label>
          Color <span>{color}</span>
          <input
            type="color"
            value={color}
            onChange={(e) => setColors({ ...colors, [item.name]: e.target.value })}
          />
        </label>
      </div>
      <div className="codebox">
        <div>
          Example.tsx
          <CopyButton className="plain" value={code}>
            Copy
          </CopyButton>
        </div>
        <pre tabIndex={0}>{code}</pre>
      </div>
    </div>
  )
}
const featured = [
  'WebButton',
  'Keycap',
  'ArcadeButton',
  'Dial',
  'Toggle',
  'PushButton',
  'Rocker',
  'Fader',
]
const families = Array.from(new Set(presets.map((p) => p.type)))
  .sort((a, b) => (featured.indexOf(a) + 1 || 100) - (featured.indexOf(b) + 1 || 100))
  .map((type) => ({
    type,
    options: presets.filter((p) => p.type === type),
  }))
const friendly = (name: string) => name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/-/g, ' ')
function VariantPicker({
  type,
  options,
  value,
  onPick,
}: {
  type: string
  options: Preset[]
  value: string
  onPick: (name: string) => void
}) {
  return (
    <select aria-label={type + ' variant'} value={value} onChange={(e) => onPick(e.target.value)}>
      {options.map((o) => (
        <option key={o.name} value={o.name}>
          {friendly(o.name)}
        </option>
      ))}
    </select>
  )
}
// Keep one installable WebButton API, but give every finish its own live tile.
const tiles = families.flatMap((f) =>
  f.type === 'WebButton' ? f.options.map((p) => ({ type: f.type, options: [p] })) : [f],
)
export const tileCount = tiles.length

export default function Gallery() {
  const [tab, select] = useState(0)
  const [search, query] = useState('')
  const [choice, choose] = useState('prism')
  const [pm, setPM] = useState(0)
  const item = getPreset(choice)
  const [selected, setSelected] = useState<Record<string, string>>({})
  function pick(name: string) {
    setSelected((current) => ({ ...current, [getPreset(name).type]: name }))
    choose(name)
  }
  const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')
  const term = normalize(search)
  const filtered = tiles.flatMap(({ type, options }) => {
    if (tab && groups[type] !== tab) return []
    const matches = options.filter((p) =>
      [
        p.name,
        p.type,
        'tags' in p ? p.tags : '',
        'variant' in p ? p.variant : '',
        categories[groups[p.type]],
      ].some((v) => normalize(v).includes(term)),
    )
    if (!matches.length) return []
    const p =
      matches.find((o) => normalize(o.name) === term) ??
      matches.find((o) => o.name === selected[type]) ??
      matches.find((o) => o.name === catalog.find((c) => c.name === type)?.preset) ??
      matches[0]
    return [{ type, options, p }]
  })
  function changeVariant(name: string) {
    if (search) query('')
    pick(name)
  }
  const install = managers[pm] + (pm === 0 ? ' i' : ' add') + ' @mushe/clicky'
  function edit(name: string) {
    pick(name)
    document.getElementById('customize')?.scrollIntoView({ block: 'start' })
    document.getElementById('preset')?.focus({ preventScroll: true })
  }
  return (
    <section className="gallery" id="controls">
      <h1>
        Clicky.
        <br />
        <span>Pick a control. Give it a try.</span>
      </h1>
      <div className="tools">
        <CopyButton />
        <DownloadLink>
          <Download size={14} />
        </DownloadLink>
      </div>
      <div className="bar">
        <div className="tabs">
          {categories.map((c, i) => (
            <button key={c} aria-pressed={tab === i} onClick={() => select(i)}>
              {c} <small>{i ? tiles.filter((p) => groups[p.type] === i).length : tiles.length}</small>
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={15} />
          <input
            type="search"
            aria-label="Search controls"
            placeholder="Search controls…"
            value={search}
            onChange={(e) => query(e.target.value)}
          />
        </label>
      </div>
      <div className="tiles">
        {filtered.map(({ type, p, options }) => (
          <div
            key={type === 'WebButton' ? p.name : type}
            className="tile"
            data-component={type}
            data-preset={p.name}
          >
            <Control
              key={p.name}
              name={p.name}
              size={
                type === 'WebButton'
                  ? p.name === 'prism'
                    ? 'clamp(48px, 6vw, 68px)'
                    : 44
                  : type === 'Cassette' || type === 'Fader'
                    ? 'clamp(52px,10vw,68px)'
                    : 68
              }
              onValue={type === 'WebButton' ? () => pick(p.name) : undefined}
            />
            {options.length > 1 && (
              <div className="tile-variant">
                <VariantPicker type={type} options={options} value={p.name} onPick={changeVariant} />
              </div>
            )}
            <button
              type="button"
              onClick={() => edit(p.name)}
              aria-label={'Customize ' + friendly(p.name) + ' ' + friendly(type)}
            >
              {type === 'WebButton'
                ? friendly(p.name).replace(/\b\w/g, (c) => c.toUpperCase())
                : friendly(type)}
              <ArrowUpRight size={13} />
            </button>
          </div>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty">
          No matching controls.{' '}
          <button
            className="underline"
            onClick={() => {
              query('')
              select(0)
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <Links />
      <section id="docs">
        <h2>Usage</h2>
        <p>Add tactile controls to a React or Next.js app.</p>
        <h3>
          <small>01</small>Install
        </h3>
        <p>
          Run the command in your React project. For offline use,{' '}
          <DownloadLink className="underline">download clicky.tgz</DownloadLink> and run{' '}
          <code>npm i ./clicky.tgz</code> from its folder.
        </p>
        <div className="pm">
          {managers.map((m, i) => (
            <button key={m} aria-pressed={pm === i} onClick={() => setPM(i)}>
              {m}
            </button>
          ))}
        </div>
        <div className="line">
          <code>{install}</code>
          <CopyButton className="plain" value={install}>
            Copy
          </CopyButton>
        </div>
        <div id="customize">
          <h3>
            <small>02</small>Use
          </h3>
          <div className="choose">
            <SlidersHorizontal size={17} />
            <label htmlFor="preset">Control</label>
            <select
              id="preset"
              value={item.type}
              onChange={(e) => {
                const type = e.target.value
                pick(selected[type] ?? families.find((f) => f.type === type)!.options[0].name)
              }}
            >
              {families.map(({ type }) => (
                <option key={type}>{type}</option>
              ))}
            </select>
            {presets.filter((p) => p.type === item.type).length > 1 && (
              <VariantPicker
                type={'Editor ' + item.type}
                options={presets.filter((p) => p.type === item.type)}
                value={choice}
                onPick={pick}
              />
            )}
          </div>
          <Editor item={item} key={item.type === 'WebButton' ? item.type : choice} />
        </div>
        <section id="props">
          <h3>
            <small>03</small>Props
          </h3>
          {(item.type === 'WebButton'
            ? [
                [
                  'children',
                  'Visible button text or text with an icon. Provide an aria-label for an icon alone.',
                ],
                [
                  'variant',
                  'Choose ' +
                    presets
                      .filter((p) => p.type === 'WebButton')
                      .map((p) => p.name)
                      .join(', ') +
                    '.',
                ],
                ['size', 'Minimum height in pixels or a CSS length. Defaults to 44px.'],
                ['color', 'Base color of the finish. Check text contrast after changing it.'],
                ['sound', 'Play the material’s click on activation. Off by default.'],
                ['type', 'Defaults to button. Choose submit or reset for form actions.'],
                [
                  'onClick',
                  'Native button events, disabled, ref and other button attributes are forwarded.',
                ],
              ]
            : [
                ['label', 'Required accessible name. Describe what the control does.'],
                [
                  'size',
                  'Size in pixels or a CSS length. Defaults to 80. Toggles and faders are wider than their height.',
                ],
                ['color', 'A CSS color for the surface or dial marker.'],
                ['sound', 'Enables mechanical audio on interaction. Off by default in the library.'],
                ['disabled', 'Prevents interaction.'],
                ['className', 'Adds a CSS class to the outer element.'],
                ...(item.type === 'PushButton'
                  ? [
                      [
                        'variant',
                        'Choose power, transport, emergency, bell, shutter, gamepad, pad, gel, sensor, eject, ignition, home, pop, horn, pcb, floppy, doorbell, call, hangup or crt. Each has a distinct sound.',
                      ],
                    ]
                  : []),
                ...(item.type === 'Keycap'
                  ? [['variant', 'Choose classic for a centered label or sculpted for a corner legend.']]
                  : []),
                ...(item.type === 'HoldPower'
                  ? [['holdMs', 'Hold duration in milliseconds. Defaults to 750 with a minimum of 150.']]
                  : []),
                ...(item.type === 'Dial'
                  ? [['variant', 'Choose studio, volume, radio or fan. Fan moves in steps of 20.']]
                  : []),
                ...(groups[item.type] === 7
                  ? (
                      {
                        ClickWheel: [
                          ['value', 'Level from 0 to 100. Use defaultValue for the initial level.'],
                          ['onChange', 'Receives the wheel level.'],
                          ['onAction', 'Receives menu, next, play, previous or select.'],
                        ],
                        PointStick: [
                          ['onMove', 'Receives x and y between −1 and 1. Release returns to center.'],
                          ['onPress', 'Fires on a tap without a drag.'],
                        ],
                        Cassette: [
                          [
                            'value',
                            'One of rewind, play, stop or pause. Use defaultValue for the initial mode.',
                          ],
                          ['onChange', 'Receives the latched mode.'],
                        ],
                      } as Record<string, string[][]>
                    )[item.type]
                  : groups[item.type] <= 2
                    ? [
                        ['onPress', 'Runs when the button is activated.'],
                        ['children', 'Text or an icon on the button face.'],
                        ['travel', 'Additional travel on press. Choose short, medium or deep.'],
                      ]
                    : groups[item.type] === 3
                      ? [
                          [
                            'checked',
                            'Boolean switch state. Use defaultChecked for an uncontrolled switch.',
                          ],
                          ['onChange', 'Receives the new boolean state.'],
                        ]
                      : [
                          [
                            'value',
                            'An integer from 0 to 100. Use defaultValue for an uncontrolled slider.',
                          ],
                          [
                            'onChange',
                            'Receives the new value. Use arrow keys to step by one, or 25 for Flaps. Home and End jump to the limits.',
                          ],
                        ]),
              ]
          ).map(([prop, description]) => (
            <div className="prop" key={prop}>
              <code>{prop}</code>
              <span>{description}</span>
            </div>
          ))}
        </section>
        <section id="license">
          <h3>License</h3>
          <p>
            Site design adapted from{' '}
            <a className="underline" href="https://github.com/Sam721166/stick-it-up">
              Stick It Up
            </a>
            .
          </p>
          <pre className="whitespace-pre-wrap text-xs mt-5 text-zinc-500">{license}</pre>
          <details className="mt-6 text-sm">
            <summary className="cursor-pointer">Font licenses</summary>
            <pre className="whitespace-pre-wrap text-xs mt-4">
              {geist}
              {mono}
            </pre>
          </details>
          <a href="https://clicky.umesh.lol/notices.txt" className="underline text-sm">
            All third-party notices
          </a>
        </section>
      </section>
    </section>
  )
}
