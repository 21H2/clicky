import { useRef, createContext, useContext, useState, type ReactNode } from 'react'
import {
  PushButton,
  Keycap,
  ArcadeButton,
  Toggle,
  Rocker,
  Dial,
  Fader,
  SilentSwitch,
  FlightSwitch,
  Throttle,
  Flaps,
  Latch,
  HoldPower,
  ClickWheel,
  PhonePad,
  PointStick,
  Cassette,
  MicroSwitch,
  LeverSwitch,
  SlideSwitch,
  ThreeWayRocker,
  PullSwitch,
  DPad,
  TurboSwitch,
  HazardSwitch,
} from '../src'
import { Check, Copy, ArrowUpRight, Download } from 'lucide-react'

declare const __ARCHIVE__: string
declare const __OFFLINE__: boolean
export const offline = __OFFLINE__
export const galleryUrl = offline ? '#controls' : '/controls/'
export const docsUrl = offline ? '#docs' : '/controls/#docs'
export const homeUrl = offline ? '#home' : '/'
export const componentUrl = (slug: string) =>
  offline ? 'https://clicky.umesh.lol/components/' + slug + '/' : '/components/' + slug + '/'

export const archive = __ARCHIVE__
export const command = 'npm i @mushe/clicky'
export const Session = createContext({ sound: true, hit: () => {} })
export const presets = [
  { name: 'escape', type: 'Keycap', key: 'esc', color: '#ff5b23' },
  { name: 'cherry', type: 'ArcadeButton', color: '#ff3020' },
  { name: 'standby', type: 'PushButton', variant: 'power', color: '#41ffc7', key: '' },
  { name: 'play', type: 'PushButton', variant: 'transport', color: '#f8edcf', key: '' },
  { name: 'silent', type: 'SilentSwitch', color: '#ff6109', tags: 'iphone ring mute phone' },
  {
    name: 'touch-id',
    type: 'PushButton',
    variant: 'sensor',
    color: '#343436',
    key: '',
    tags: 'macbook pro touch id fingerprint laptop',
  },
  { name: 'throttle', type: 'Throttle', color: '#ffad17', tags: 'airplane lever cockpit aircraft' },
  {
    name: 'flight',
    type: 'FlightSwitch',
    color: '#f03721',
    tags: 'airplane lever cockpit toggle aircraft',
  },
  { name: 'click-wheel', type: 'ClickWheel', color: '#fafaf8', tags: 'ipod classic music player' },
  { name: 'phone-pad', type: 'PhonePad', color: '#343b50', tags: 'nokia 3310 phone keypad mobile dial' },
  {
    name: 'point-stick',
    type: 'PointStick',
    color: '#da122c',
    tags: 'thinkpad trackpoint nipple keyboard joystick',
  },
  {
    name: 'home-button',
    type: 'PushButton',
    variant: 'home',
    color: '#242427',
    key: '',
    tags: 'iphone classic phone home',
  },
  { name: 'hold-power', type: 'HoldPower', color: '#67ff93', tags: 'press hold power on off boot led' },
  { name: 'cassette', type: 'Cassette', color: '#efe7d2', tags: 'tape deck buttons multi-state player' },
  { name: 'fan', type: 'Dial', variant: 'fan', color: '#f0541a', tags: 'regulator speed' },
  { name: 'radio', type: 'Dial', variant: 'radio', color: '#ffc777', tags: 'tuner FM' },
  { name: 'volume', type: 'Dial', variant: 'volume', color: '#48ffc2', tags: 'audio knob' },
  { name: 'record', type: 'Latch', color: '#ff3929', tags: 'led red latching' },
  { name: 'ready', type: 'Latch', color: '#6eff57', tags: 'led green latching' },
  { name: 'caution', type: 'Latch', color: '#ffac18', tags: 'led amber latching' },
  {
    name: 'limit-switch',
    type: 'MicroSwitch',
    color: '#c2351e',
    tags: 'mechanical microswitch hinged leaf',
    variant: 'micro',
  },
  { name: 'metal-lever', type: 'LeverSwitch', color: '#f03920', tags: 'toggle panel selector' },
  { name: 'slide-switch', type: 'SlideSwitch', color: '#252629', tags: 'selector miniature spdt' },
  { name: 'three-way', type: 'ThreeWayRocker', color: '#dc2017', tags: 'rocker I 0 II selector' },
  { name: 'pull-knob', type: 'PullSwitch', color: '#232427', tags: 'dashboard vintage knob' },
  { name: 'd-pad', type: 'DPad', color: '#333336', tags: 'gamepad console retro' },
  { name: 'turbo', type: 'TurboSwitch', color: '#7aef38', tags: 'pc retro computer' },
  { name: 'hazard', type: 'HazardSwitch', color: '#df3528', tags: 'car dashboard emergency' },
  {
    name: 'plunger',
    type: 'MicroSwitch',
    color: '#232323',
    variant: 'plunger',
    tags: 'momentary pcb tactile',
  },
  {
    name: 'horn',
    type: 'PushButton',
    variant: 'horn',
    color: '#ff491e',
    key: '',
    tags: 'car dashboard',
  },
  {
    name: 'pcb',
    type: 'PushButton',
    variant: 'pcb',
    color: '#292929',
    key: '',
    tags: 'tactile tact switch',
  },
  {
    name: 'floppy',
    type: 'PushButton',
    variant: 'floppy',
    color: '#d4cbb4',
    key: '',
    tags: 'retro disk eject',
  },
  {
    name: 'doorbell',
    type: 'PushButton',
    variant: 'doorbell',
    color: '#fff2ca',
    key: '',
    tags: 'ding dong vintage',
  },
  {
    name: 'call',
    type: 'PushButton',
    variant: 'call',
    color: '#6ed941',
    key: '',
    tags: 'nokia phone green',
  },
  {
    name: 'hangup',
    type: 'PushButton',
    variant: 'hangup',
    color: '#ff453c',
    key: '',
    tags: 'nokia phone red',
  },
  {
    name: 'crt',
    type: 'PushButton',
    variant: 'crt',
    color: '#ccc7b4',
    key: '',
    tags: 'monitor retro computer power',
  },
  { name: 'mint', type: 'Toggle', color: '#3ade69' },
  { name: 'studio', type: 'Dial', color: '#ff5014' },
  { name: 'power', type: 'Rocker', color: '#faff38' },
  { name: 'return', type: 'Keycap', key: '↵', color: '#975bff' },
  {
    name: 'bubble',
    type: 'PushButton',
    variant: 'pop',
    color: '#ff76af',
    key: '',
    tags: 'pop it fidget',
  },
  {
    name: 'engine-start',
    type: 'PushButton',
    variant: 'ignition',
    color: '#db2817',
    key: '',
    tags: 'car airplane cockpit',
  },
  { name: 'flaps', type: 'Flaps', color: '#f2eee1', tags: 'airplane lever aircraft cockpit' },
  {
    name: 'eject',
    type: 'PushButton',
    variant: 'eject',
    color: '#c8ccd2',
    key: '',
    tags: 'disc tray keyboard',
  },
  { name: 'emergency', type: 'PushButton', variant: 'emergency', color: '#ff3015', key: 'STOP' },
  { name: 'bell', type: 'PushButton', variant: 'bell', color: '#ffdc87', key: '' },
  { name: 'shutter', type: 'PushButton', variant: 'shutter', color: '#ff4b26', key: '' },
  { name: 'gamepad', type: 'PushButton', variant: 'gamepad', color: '#7242ef', key: 'A' },
  { name: 'drum-pad', type: 'PushButton', variant: 'pad', color: '#ff62c1', key: '01' },
  { name: 'gel', type: 'PushButton', variant: 'gel', color: '#099eff', key: 'OK' },
  { name: 'mix', type: 'Fader', color: '#ff6a20' },
  { name: 'command', type: 'Keycap', key: '⌘', color: '#395aff' },
  { name: 'sunshine', type: 'ArcadeButton', color: '#ffca0a' },
  { name: 'pilot', type: 'Rocker', color: '#ff3c1c' },
  { name: 'balance', type: 'Fader', color: '#4962ff' },
  { name: 'sky', type: 'Toggle', color: '#428aff' },
  { name: 'gain', type: 'Dial', color: '#84ff23' },
  { name: 'shift', type: 'Keycap', key: '⇧', color: '#f85b9e' },
  { name: 'grape', type: 'ArcadeButton', color: '#8540ff' },
  { name: 'mute', type: 'Rocker', color: '#47de9d' },
] as const
export type Preset = (typeof presets)[number]
export function getPreset(name: string) {
  return presets.find((p) => p.name === name)!
}
export function Control({
  name,
  size,
  color,
  onValue,
  silent = false,
}: {
  name: string
  size: number | string
  color?: string
  onValue?: (v: number | boolean | string) => void
  silent?: boolean
}) {
  const item = getPreset(name)
  const session = useContext(Session)
  const props = {
    size,
    color: color ?? item.color,
    label: ('key' in item && item.key ? item.key + ' · ' : '') + item.name + ' ' + item.type,
    sound: !silent && session.sound,
  }
  const lastChange = useRef(-Infinity)
  const hit = () => {
    session.hit()
    onValue?.(true)
  }
  const change = (value: number | boolean | string) => {
    const time = performance.now()
    if (typeof value !== 'number' || time - lastChange.current > 240) session.hit()
    lastChange.current = time
    onValue?.(value)
  }
  switch (item.type) {
    case 'MicroSwitch':
      return <MicroSwitch {...props} variant={item.variant} onPress={hit} />
    case 'DPad':
      return <DPad {...props} onPress={change} />
    case 'ThreeWayRocker':
      return <ThreeWayRocker {...props} onChange={change} />
    case 'LeverSwitch':
      return <LeverSwitch {...props} onChange={change} />
    case 'SlideSwitch':
      return <SlideSwitch {...props} onChange={change} />
    case 'TurboSwitch':
      return <TurboSwitch {...props} defaultChecked onChange={change} />
    case 'HazardSwitch':
      return <HazardSwitch {...props} defaultChecked onChange={change} />
    case 'PullSwitch':
      return <PullSwitch {...props} defaultChecked onChange={change} />
    case 'Latch':
      return <Latch {...props} defaultChecked onChange={change} />
    case 'HoldPower':
      return <HoldPower {...props} onChange={change} />
    case 'PhonePad':
      return <PhonePad {...props} onPress={change} />
    case 'ClickWheel':
      return <ClickWheel {...props} onChange={change} onAction={change} />
    case 'Cassette':
      return <Cassette {...props} onChange={change} />
    case 'PointStick':
      return (
        <PointStick
          {...props}
          onPress={hit}
          onMove={(x, y) => {
            if ((x || y) && performance.now() - lastChange.current > 240) session.hit()
            lastChange.current = performance.now()
            onValue?.(x.toFixed(1) + ', ' + y.toFixed(1))
          }}
        />
      )
    case 'Keycap':
      return (
        <Keycap {...props} onPress={hit}>
          {item.key}
        </Keycap>
      )
    case 'PushButton':
      return (
        <PushButton
          {...props}
          variant={item.variant}
          travel={item.variant === 'home' ? 'short' : item.variant === 'ignition' ? 'deep' : undefined}
          onPress={hit}
        >
          {item.key || undefined}
        </PushButton>
      )
    case 'ArcadeButton':
      return <ArcadeButton {...props} onPress={hit} />
    case 'Rocker':
      return <Rocker {...props} defaultChecked onChange={change} />
    case 'SilentSwitch':
      return <SilentSwitch {...props} defaultChecked onChange={change} />
    case 'FlightSwitch':
      return <FlightSwitch {...props} defaultChecked onChange={change} />
    case 'Flaps':
      return <Flaps {...props} defaultValue={50} onChange={change} />
    case 'Throttle':
      return <Throttle {...props} defaultValue={64} onChange={change} />
    case 'Toggle':
      return <Toggle {...props} defaultChecked onChange={change} />
    case 'Fader':
      return <Fader {...props} defaultValue={64} onChange={change} />
    case 'Dial':
      return (
        <Dial
          {...props}
          variant={'variant' in item ? item.variant : 'studio'}
          defaultValue={item.name === 'fan' ? 60 : 62}
          onChange={change}
        />
      )
  }
}
export function DownloadLink({
  children = (
    <>
      <Download size={15} />
      Download
    </>
  ),
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <a
      className={className}
      href={archive}
      download="clicky.tgz"
      aria-label={typeof children === 'string' ? undefined : 'Download Clicky package'}
    >
      {children}
    </a>
  )
}
export function CopyButton({
  value = command,
  children,
  className = 'install',
  label,
}: {
  value?: string
  label?: string
  children?: ReactNode
  className?: string
}) {
  const [result, set] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('Copied!')
    } catch {
      const input = document.createElement('textarea')
      input.value = value
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.append(input)
      input.select()
      if (document.execCommand('copy')) set('Copied!')
      else window.prompt('Copy this text', value)
      input.remove()
    }
    setTimeout(() => set(''), 1800)
  }
  return (
    <button
      type="button"
      className={className}
      aria-label={result || label || (children ? 'Copy code' : 'Copy ' + value)}
      onClick={copy}
      title={value === command ? 'Copy install command' : 'Copy code'}
    >
      <span aria-live="polite">{result || children || value}</span>
      {result ? <Check size={15} /> : <Copy size={15} />}
    </button>
  )
}
export function Explore() {
  return (
    <a href={galleryUrl} className="dark-button group">
      Explore controls{' '}
      <ArrowUpRight
        size={16}
        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  )
}
