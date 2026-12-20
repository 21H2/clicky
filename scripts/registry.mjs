import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'
const read = (f) => readFileSync(f, 'utf8')
const items = JSON.parse(read('site/catalog.json'))
const origin = 'https://clicky.umesh.lol'
const notice = '/* ' + read('LICENSE').trim() + ' */\n'
const code = read('src/index.tsx')
const source = ts.createSourceFile('index.tsx', code, ts.ScriptTarget.Latest, true)
const families = [
  ['Press', ['Keycap', 'ArcadeButton', 'PushButton', 'MicroSwitch']],
  [
    'Switch',
    [
      'Toggle',
      'Rocker',
      'SilentSwitch',
      'FlightSwitch',
      'Latch',
      'TurboSwitch',
      'HazardSwitch',
      'PullSwitch',
    ],
  ],
  ...['HoldPower', 'ClickWheel', 'PhonePad', 'Cassette', 'PointStick'].map((name) => [name, [name]]),
  ['Selector', ['LeverSwitch', 'SlideSwitch', 'ThreeWayRocker']],
  ['DPad', ['DPad']],
  ['Range', ['Dial', 'Fader', 'Throttle', 'Flaps']],
]
// Reuse the actual implementation. Include only the requested public control
// and its family, with the same CSS and sound engine shared across installs.
function component(name) {
  const [family] = families.find(([, names]) => names.includes(name))
  const needed = new Set([name, family, 'base', 'ControlProps', family + 'Props'])
  if (name === 'MicroSwitch') needed.add('MicroSwitchProps')
  if (family === 'Selector') needed.add('RangeProps')
  if (family === 'Press') {
    needed.add('surfaces')
    needed.add('PushButtonProps')
  }
  if (family === 'Range') needed.add('DialProps')
  if (['Range', 'ClickWheel'].includes(family)) {
    needed.add('clamp')
    needed.add('RangeProps')
  }
  if (family === 'HoldPower') needed.add('SwitchProps')
  if (family === 'Cassette') needed.add('CassetteMode')
  if (['Press', 'Switch', 'Selector'].includes(family)) needed.add('Hardware')
  const statements = source.statements.filter((s) => {
    const id = s.name?.getText(source) ?? s.declarationList?.declarations[0].name.getText(source)
    return needed.has(id)
  })
  if (!statements.some((s) => s.name?.getText(source) === name))
    throw new Error('Missing export ' + name)
  const react = ['type CSSProperties']
  if (['Press', 'Switch', 'Selector'].includes(family)) react.push('useId')
  if (!['PhonePad', 'DPad'].includes(family)) react.push('useState')
  if (!['PhonePad', 'Cassette', 'DPad'].includes(family)) react.push('useRef')
  if (family === 'HoldPower' || family === 'Press') react.push('useEffect')
  if (family === 'Press') react.push('type ReactNode')
  if (family === 'Range' || family === 'ClickWheel' || family === 'Selector')
    react.push('type PointerEvent')
  return (
    "'use client'\nimport { " +
    react.join(', ') +
    " } from 'react'\nimport { play" +
    (family === 'Press' ? ', type ButtonVariant' : '') +
    " } from './clicky-audio'\nimport './clicky.css'\n\n" +
    notice +
    statements.map((s) => s.getText(source)).join('\n') +
    '\n'
  )
}
mkdirSync('public/r', { recursive: true })
const file = (name, content) => ({ path: 'components/' + name, type: 'registry:component', content })
const write = (name, data) =>
  writeFileSync('public/r/' + name + '.json', JSON.stringify(data, null, 2) + '\n')
const registry = {
  name: 'clicky',
  homepage: origin,
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  items: [],
}
for (const { slug, name, description } of items) {
  const files = [
    file('clicky-' + slug + '.tsx', component(name)),
    file('clicky-audio.ts', notice + read('src/audio.ts')),
    file('clicky.css', notice + read('src/styles.css')),
  ]
  const info = { name: slug, type: 'registry:component', title: name, description }
  write(slug, { $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...info, files })
  registry.items.push({ ...info, files: files.map(({ path, type }) => ({ path, type })) })
}
write('registry', registry)
writeFileSync('public/registry.json', JSON.stringify(registry, null, 2))
