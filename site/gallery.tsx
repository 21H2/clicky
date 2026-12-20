import { useContext, useState } from 'react'
import { ArrowUpRight, Download, Search, SlidersHorizontal } from 'lucide-react'
import { Control, CopyButton, DownloadLink, Session, getPreset, presets, type Preset } from './controls'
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
  Keycap: 1,
  ArcadeButton: 2,
  PushButton: 2,
  Toggle: 3,
  Rocker: 3,
  Dial: 4,
  Fader: 5,
  SilentSwitch: 3,
  FlightSwitch: 3,
  Throttle: 6,
  Flaps: 6,
  Latch: 3,
  HoldPower: 3,
  ClickWheel: 7,
  PhonePad: 7,
  PointStick: 7,
  Cassette: 7,
  MicroSwitch: 2,
  DPad: 7,
  LeverSwitch: 6,
  SlideSwitch: 6,
  ThreeWayRocker: 6,
  PullSwitch: 3,
  HazardSwitch: 3,
  TurboSwitch: 3,
}
const selector = (type: string) => ['LeverSwitch', 'SlideSwitch', 'ThreeWayRocker'].includes(type)
const managers = ['npm', 'pnpm', 'yarn', 'bun']
function snippet(item: Preset, size: number, color: string, sound: boolean) {
  const type = item.type
  const children = 'key' in item ? item.key : ''
  const defaults =
    type === 'HoldPower'
      ? '\n      holdMs={750}'
      : groups[type] === 7
        ? ''
        : item.type === 'PushButton' || item.type === 'MicroSwitch'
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
                (type === 'Dial'
                  ? item.name === 'fan'
                    ? 60
                    : 62
                  : type === 'Flaps' || selector(type)
                    ? 50
                    : 64) +
                '}'
              : ''
  const finish = type === 'Dial' && 'variant' in item ? '\n      variant="' + item.variant + '"' : ''
  const action =
    type === 'PhonePad' || type === 'DPad'
      ? 'onPress={key => console.log(key)}'
      : type === 'PointStick'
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
  const [size, setSize] = useState(80)
  const [color, setColor] = useState<string>(item.color)
  const [value, setValue] = useState<number | boolean | string>()
  const { sound } = useContext(Session)
  const range = groups[item.type] > 3
  const switched = groups[item.type] === 3
  const code = snippet(item, size, color, sound)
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
                PhonePad: 'Dial a number',
                PointStick: 'Drag or press',
                Cassette: 'Choose a mode',
                DPad: 'Press a direction',
              } as Record<string, string>
            )[item.type])
        : selector(item.type)
          ? 'Position · ' + { 0: 'I', 50: 'Off', 100: 'II' }[Number(value ?? 50)]
          : item.name === 'radio'
            ? (88 + Number(value ?? 62) / 5).toFixed(1) + ' MHz'
            : item.name === 'fan'
              ? 'Speed ' + Number(value ?? 60) / 20
              : range
                ? 'Drag to adjust · ' +
                  (value ??
                    (item.type === 'Dial' ? 62 : item.type === 'Flaps' || selector(item.type) ? 50 : 64))
                : switched
                  ? value === false
                    ? 'Off'
                    : 'On'
                  : 'Press to try'
  return (
    <div className="editor">
      <div className="tweak">
        <div className="preview">
          <Control name={item.name} size={size} color={color} onValue={setValue} />
          <small>{feedback}</small>
        </div>
        <label>
          Size{' '}
          <input
            type="range"
            min="44"
            max={item.type === 'PhonePad' ? 104 : 112}
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
          <span>{size}px</span>
        </label>
        <label>
          Color <span>{color}</span>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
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
export default function Gallery() {
  const [tab, select] = useState(0)
  const [search, query] = useState('')
  const [choice, choose] = useState('escape')
  const [pm, setPM] = useState(0)
  const item = getPreset(choice)
  const filtered = presets.filter(
    (p) =>
      (!tab || groups[p.type] === tab) &&
      [
        p.name,
        p.type,
        'tags' in p ? p.tags : '',
        'variant' in p ? p.variant : '',
        categories[groups[p.type]],
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  )
  const install = managers[pm] + (pm === 0 ? ' i' : ' add') + ' @mushe/clicky'
  function edit(name: string) {
    choose(name)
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
              {c}{' '}
              <small>{i ? presets.filter((p) => groups[p.type] === i).length : presets.length}</small>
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
        {filtered.map((p) => (
          <div key={p.name} className="tile">
            <Control
              name={p.name}
              size={
                p.type === 'Cassette'
                  ? 'clamp(56px,10vw,76px)'
                  : p.type === 'Fader'
                    ? 'clamp(52px,10vw,76px)'
                    : 68
              }
            />
            <button onClick={() => edit(p.name)} aria-label={'Customize ' + p.name}>
              {p.name}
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
            <select id="preset" value={choice} onChange={(e) => choose(e.target.value)}>
              {presets.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} · {p.type}
                </option>
              ))}
            </select>
          </div>
          <Editor item={item} key={choice} />
        </div>
        <section id="props">
          <h3>
            <small>03</small>Props
          </h3>
          {[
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
            ...(item.type === 'MicroSwitch' ? [['variant', 'Choose micro or plunger.']] : []),
            ...(item.type === 'HoldPower'
              ? [['holdMs', 'Hold duration in milliseconds. Defaults to 750 with a minimum of 150.']]
              : []),
            ...(item.type === 'Dial'
              ? [['variant', 'Choose studio, volume, radio or fan. Fan moves in steps of 20.']]
              : []),
            ...(groups[item.type] === 7
              ? (
                  {
                    DPad: [['onPress', 'Receives up, right, down or left.']],
                    PhonePad: [['onPress', 'Receives a digit, * or # as a string.']],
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
              : selector(item.type)
                ? [
                    ['value', 'Use 0, 50 (off) or 100. Use defaultValue for an initial position.'],
                    ['onChange', 'Receives the new position. Press Space to cycle.'],
                  ]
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
          ].map(([prop, description]) => (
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
