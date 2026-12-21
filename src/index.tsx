'use client'
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from 'react'

import { play, type ButtonVariant } from './audio.js'
export type { ButtonVariant } from './audio.js'

export type ControlProps = {
  label: string
  size?: number | string
  color?: string
  sound?: boolean
  disabled?: boolean
  className?: string
}
export type PressProps = ControlProps & {
  travel?: 'short' | 'medium' | 'deep'
  children?: ReactNode
  onPress?: () => void
}
export type SwitchProps = ControlProps & {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
}
export type RangeProps = ControlProps & {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
}
function base(p: ControlProps, kind: string, color: string) {
  return {
    'aria-label': p.label,
    title: p.label,
    className: ['ck', kind, p.className].filter(Boolean).join(' '),
    style: { fontSize: p.size ?? 80, '--ck-color': p.color ?? color } as CSSProperties,
  }
}

const surfaces = {
  key: ['#4564ff', '⌘'],
  arcade: ['#ff3522', ''],
  power: ['#21ecb2', ''],
  emergency: ['#ff2717', 'STOP'],
  pad: ['#cb64ff', ''],
  transport: ['#f3eacf', ''],
  bell: ['#f6cc72', ''],
  shutter: ['#ff4930', ''],
  gamepad: ['#5c36c9', 'A'],
  home: ['#202023', ''],
  horn: ['#ff491e', ''],
  pcb: ['#292929', ''],
  floppy: ['#d4cbb4', ''],
  doorbell: ['#fff2ca', ''],
  call: ['#6ed941', ''],
  hangup: ['#ff453c', ''],
  crt: ['#ccc7b4', ''],
  sensor: ['#353537', ''],
  eject: ['#c1c5ce', ''],
  ignition: ['#db2317', ''],
  pop: ['#ff75bb', ''],
  gel: ['#06acff', ''],
} as const
export type PushButtonProps = PressProps & { variant: ButtonVariant }
// The moving parts use the same local coordinate system as their fixed housings.
// Scoped paint servers let several independently colored copies share a document.
function Hardware() {
  const id = 'ck' + useId().replace(/[^a-z0-9_-]/gi, '')
  const paint = (name: string) => 'url(#' + id + name + ')'
  const metal = paint('metal'),
    face = paint('face'),
    resin = paint('resin')
  const rivet = (x: number, y: number, r = 3.4) => (
    <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ') scale(' + r + ' ' + r + ')'}>
      <circle r="1.25" fill="#ffffff" opacity=".75" />
      <circle cy="-.22" r="1.24" fill="#272623" />
      <circle cy="-.45" r=".92" fill={metal} />
      <circle cy="-.4" r=".48" fill="#262626" />
    </g>
  )
  const colors: Record<string, string[]> = {
    metal: ['#665f57', '#eee9dc', '#a59f94', '#fffef2', '#b1aba1', '#736e67'],
    face: ['#a8a5a1', '#fdfcf3', '#dedbd6', '#928e8b', '#f0eee3'],
    resin: ['#393a3d', '#252528', '#29292c', '#16171a'],
  }
  return (
    <svg
      className="ck-hardware"
      width="120"
      height="120"
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {Object.entries(colors).map(([name, stops]) => (
          <linearGradient
            key={name}
            id={id + name}
            x2="100%"
            y2={name === 'face' || name === 'resin' ? '48%' : '0%'}
          >
            {stops.map((c, i) => (
              <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <linearGradient id={id + 'lip'} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor="#ffffff" stopOpacity=".48" />
          <stop offset=".16" stopColor="#ffffff" stopOpacity=".06" />
          <stop offset=".78" stopColor="#000000" stopOpacity=".09" />
          <stop offset="1" stopColor="#000000" stopOpacity=".56" />
        </linearGradient>
        <radialGradient id={id + 'key'} cx=".37" cy=".24" r=".84">
          <stop stopColor="var(--hi)" />
          <stop offset=".45" stopColor="var(--c)" />
          <stop offset="1" stopColor="var(--deep)" />
        </radialGradient>
      </defs>
      {[0, 180].map((a) => (
        <g key={a} transform={'rotate(' + a + ' 60 60)'}>
          {[29, 79].map((y) => (
            <g key={y}>
              <rect x="2" y={y} width="23" height="12" rx="2" fill={metal} stroke="#726f69" />
              <rect x="3" y={y + 1} width="18" height="10" fill={paint('lip')} />
            </g>
          ))}
        </g>
      ))}
      <rect x="15" y="16" width="90" height="91" rx="10" fill="#19191b" />
      <rect x="16" y="14" width="88" height="87" rx="9" fill={resin} stroke="#404042" />
      <path d="M27 16H93L103 26V89L93 99H27L17 89V26Z" fill={face} stroke="#89877f" strokeWidth="1.4" />
      <path
        d="M24 27L30 20H90L99 29M18 64V52M102 64V52"
        stroke="white"
        opacity=".76"
        strokeWidth="2.2"
        fill="none"
      />
      {[21, 84].map((y) => (
        <rect key={y} x="50" y={y} width="20" height="10" rx="2" fill={metal} stroke="#8b8780" />
      ))}
      {rivet(31, 29, 5)}
      {rivet(89, 29, 5)}
      {rivet(31, 87, 5)}
      {rivet(89, 87, 5)}
      <circle cx="60" cy="59" r="30" fill={metal} stroke="#f6f5f2" strokeWidth="1.5" />
      <circle cx="60" cy="58" r="27.5" fill="#141416" />
      <g className="ck-actuator">
        <circle cx="60" cy="57" r="25" fill="var(--deep)" />
        <circle cx="60" cy="54" r="24" fill={paint('key')} stroke="#29292b" />
        <circle cx="60" cy="54" r="21" fill="var(--c)" stroke="#ffffff" strokeOpacity=".12" />
        <circle cx="60" cy="54" r="20" fill={paint('lip')} opacity=".43" />
        <path
          d="M42 40A23 23 0 0 1 74 36"
          fill="none"
          stroke="#fff"
          strokeOpacity=".34"
          strokeWidth="1.8"
        />
      </g>
    </svg>
  )
}
// Both parts share a 642 × 630 drawing grid. Move the crown independently of the skirt.
function SculptedKey({ children }: { children: ReactNode }) {
  const id = 'cap' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const url = (part: string) => 'url(#' + id + part + ')'
  return (
    <>
      <svg viewBox="0 0 642 630" aria-hidden="true" className="ck-skirt">
        <defs>
          <linearGradient id={id + 'north'} x1="0" x2="1" y1="0" y2="0">
            <stop stopColor="var(--c)" stopOpacity=".48" />
            <stop offset=".23" stopColor="var(--c)" stopOpacity=".46" />
            <stop offset=".84" stopColor="var(--c)" stopOpacity=".79" />
            <stop offset="1" stopColor="var(--c)" stopOpacity=".84" />
          </linearGradient>
          <linearGradient id={id + 'west'} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="var(--c)" stopOpacity=".47" />
            <stop offset=".24" stopColor="var(--c)" stopOpacity=".48" />
            <stop offset=".87" stopColor="var(--c)" stopOpacity=".86" />
          </linearGradient>
          <linearGradient id={id + 'south'}>
            <stop stopColor="var(--hi)" />
            <stop offset=".7" stopColor="var(--c)" />
            <stop offset="1" stopColor="var(--c)" stopOpacity=".95" />
          </linearGradient>
          <linearGradient id={id + 'top'} x2=".88" y2="1">
            <stop stopColor="color-mix(in srgb,var(--c),white 14%)" />
            <stop offset=".48" stopColor="color-mix(in srgb,var(--c),black 2%)" />
            <stop offset="1" stopColor="color-mix(in srgb,var(--c),black 9%)" />
          </linearGradient>
          <filter
            id={id + 'soft'}
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <filter
            id={id + 'lift'}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow dx="1" dy="1" stdDeviation="6" floodColor="#191817" floodOpacity=".16" />
          </filter>
        </defs>
        <rect width="642" height="630" fill="var(--c)" />
        <g filter={url('soft')}>
          <path d="M-55 -52H695L320 327Z" fill="#000" />
          <path d="M-55 -52H695L320 327Z" fill={url('north')} />
          <path d="M-55 -52L320 327 -55 697Z" fill="#000" />
          <path d="M-55 -52L320 327 -55 697Z" fill={url('west')} />
          <path d="M-55 697L320 327 695 697Z" fill="#000" />
          <path d="M-55 697L320 327 695 697Z" fill={url('south')} />
          <path d="M490 460 695 652" stroke="white" strokeOpacity=".25" strokeWidth="40" />
        </g>
      </svg>
      <span className="ck-top">
        <svg viewBox="0 0 642 630" aria-hidden="true">
          <rect
            x="100"
            y="89"
            width="435"
            height="418"
            rx="22"
            fill={url('top')}
            stroke="white"
            strokeOpacity=".32"
            strokeWidth="2"
            filter={url('lift')}
          />
          <path
            d="M100 475V112Q100 89 123 89H500"
            fill="none"
            stroke="#242424"
            strokeOpacity=".13"
            strokeWidth="2"
          />
          {children === 'D' && (
            <path
              fillRule="evenodd"
              fill="#373737"
              d="M157 145H204C246 145 269 171 269 213.5S246 282 204 282H157ZM182 166V261H203C231 261 245 245 245 213.5S231 166 203 166Z"
            />
          )}
        </svg>
        {children !== 'D' && <span>{children}</span>}
      </span>
    </>
  )
}

function Press({
  props: p,
  kind,
  sculpted = false,
}: {
  props: PressProps
  kind: keyof typeof surfaces
  sculpted?: boolean
}) {
  const [pressed, setPressed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const active = useRef(false)
  const sounded = useRef(false)
  const voice =
    kind !== 'key'
      ? kind
      : sculpted
        ? 'sculpted'
        : p.children === '↵' || p.children === 'Enter'
          ? 'returnKey'
          : p.children === '⌘'
            ? 'commandKey'
            : 'key'
  const travel = p.travel === 'deep' ? 0.86 : p.travel === 'short' ? 1.12 : 1
  const started = useRef(0)
  function down() {
    if (p.disabled || active.current) return
    active.current = true
    sounded.current = true
    started.current = performance.now()
    if (p.sound) play(voice, travel)
  }
  function up() {
    if (!active.current) return
    active.current = false
    if (!p.sound || p.disabled) return
    const force = performance.now() - started.current > 260 ? 0.79 : 0.62
    if (kind === 'key') play(sculpted || voice === 'returnKey' ? 'capUp' : 'lift', travel, force)
    else if (kind === 'pop') play('unpop', 1, force)
    else if (kind === 'gel' || kind === 'gamepad' || kind === 'home') play('domeUp', 1, force)
    else if (kind === 'pcb' || kind === 'sensor' || kind === 'power') play('micro', 1, force * 0.7)
    else if (kind === 'arcade' || kind === 'transport' || kind === 'floppy') play('spring', travel, force)
    else if (kind === 'horn' || kind === 'emergency' || kind === 'crt' || kind === 'ignition')
      play('plunger', travel, force)
    else if (kind === 'eject' || kind === 'doorbell' || kind === 'call' || kind === 'hangup')
      play('lift', 1, force * 0.55)
  }
  return (
    <button
      type="button"
      {...base(p, 'ck-' + kind, sculpted ? '#dedede' : surfaces[kind][0])}
      disabled={p.disabled}
      data-pulse={pressed}
      data-travel={p.travel}
      data-profile={sculpted ? 'sculpted' : undefined}
      onPointerDown={(e) => {
        if (e.button === 0 && e.isPrimary) down()
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      onBlur={up}
      onKeyDown={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        if (e.repeat) e.preventDefault()
        else down()
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') up()
      }}
      onClick={() => {
        if (!sounded.current && p.sound) play(voice, travel)
        sounded.current = false
        clearTimeout(timer.current)
        setPressed(true)
        timer.current = setTimeout(() => setPressed(false), kind === 'pad' ? 175 : 85)
        p.onPress?.()
      }}
    >
      {sculpted ? (
        <SculptedKey>{p.children ?? 'D'}</SculptedKey>
      ) : kind === 'pcb' ? (
        <>
          <Hardware />
          {p.children && <span className="ck-caption">{p.children}</span>}
        </>
      ) : (
        <span className="ck-top">
          {p.children == null && ['call', 'hangup', 'crt', 'horn'].includes(kind) ? (
            <svg viewBox="0 0 48 48" aria-hidden="true">
              {kind === 'crt' ? (
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  d="M24 5v18m-9-12a16 16 0 1 0 18 0"
                />
              ) : kind === 'horn' ? (
                <path
                  fill="currentColor"
                  d="M4 19h9L29 9v30L13 29H4zm29-3a12 12 0 0 1 0 16l-2-2a9 9 0 0 0 0-12zm5-5a19 19 0 0 1 0 26l-2-2a16 16 0 0 0 0-22Z"
                />
              ) : (
                <path
                  fill="var(--c)"
                  d="M2 29c0-9 9-15 22-15s22 6 22 15q0 4-4 4l-7-2q-2 0-2-3l.5-5a29 29 0 0 0-19 0l.5 5q0 3-2 3l-7 2q-4 0-4-4Z"
                />
              )}
            </svg>
          ) : (
            <span>{p.children ?? surfaces[kind][1]}</span>
          )}
        </span>
      )}
    </button>
  )
}
export type KeycapProps = PressProps & { variant?: 'classic' | 'sculpted' }
export function Keycap(p: KeycapProps) {
  return <Press props={p} kind="key" sculpted={p.variant === 'sculpted'} />
}
export function ArcadeButton(p: PressProps) {
  return <Press props={p} kind="arcade" />
}
export function PushButton(p: PushButtonProps) {
  return <Press props={p} kind={p.variant} />
}
function Switch({
  props: p,
  kind = 'toggle',
}: {
  props: SwitchProps
  kind?: 'rocker' | 'toggle' | 'silent' | 'latch' | 'hazard'
}) {
  const start = useRef<number | null>(null)
  const dragged = useRef(false)
  const colors = {
    toggle: '#42dc68',
    rocker: '#ff541c',
    silent: '#ff600d',
    latch: '#58fa83',
    hazard: '#fe3a24',
  }
  const [on, setOn] = useState(p.defaultChecked ?? false)
  const checked = p.checked ?? on
  function commit(next: boolean) {
    if (p.disabled || next === checked) return
    if (p.sound) play(next ? kind : `${kind}Off`)
    setOn(next)
    p.onChange?.(next)
  }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={p.disabled}
      {...base(p, 'ck-' + kind, colors[kind])}
      onPointerDown={(e) => {
        if (kind !== 'silent' || !e.isPrimary || e.button !== 0 || p.disabled) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = e.clientX
        dragged.current = false
      }}
      onPointerUp={(e) => {
        if (start.current === null || !e.isPrimary) return
        const dx = e.clientX - start.current
        dragged.current = Math.abs(dx) > 5
        if (dragged.current) commit(dx > 0)
        start.current = null
      }}
      onPointerCancel={() => {
        start.current = null
        dragged.current = false
      }}
      onClick={(e) => {
        // Touch drags can suppress the native click. Commit on release and
        // ignore the follow-up pointer click on platforms that send both.
        if (!e.detail || !dragged.current) commit(!checked)
        dragged.current = false
      }}
    >
      <span className="ck-top" />
    </button>
  )
}
export function Rocker(p: SwitchProps) {
  return <Switch props={p} kind="rocker" />
}
export function Toggle(p: SwitchProps) {
  return <Switch props={p} />
}

export function SilentSwitch(p: SwitchProps) {
  return <Switch props={p} kind="silent" />
}

export function Latch(p: SwitchProps) {
  return <Switch props={p} kind="latch" />
}

export function HazardSwitch(p: SwitchProps) {
  return <Switch props={p} kind="hazard" />
}
export type DialProps = RangeProps & { variant?: 'studio' | 'fan' | 'radio' | 'volume' }
const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)))
function Range({
  props: p,
  kind = 'fader',
}: {
  props: DialProps
  kind?: 'dial' | 'fader' | 'throttle' | 'flaps'
}) {
  const dial = kind === 'dial'
  const vertical = kind === 'throttle' || kind === 'flaps'
  const finish = dial ? (p.variant ?? 'studio') : 'studio'
  const step = finish === 'fan' ? 20 : kind === 'flaps' ? 25 : 1
  const snap = (v: number) => Math.round(clamp(v) / step) * step
  const [internal, setInternal] = useState(p.defaultValue ?? 50)
  const value = snap(p.value ?? internal)
  const lastTick = useRef(-Infinity)
  const drag = useRef<{ id: number; x: number; y: number; value: number } | null>(null)
  function change(n: number) {
    const v = snap(n)
    if (v === value || p.disabled) return
    const now = performance.now()
    const end = v === 0 || v === 100
    const elapsed = now - lastTick.current
    if (p.sound && (step > 1 || end || elapsed >= (dial ? 37 : 49))) {
      const speed = Math.min(1, Math.abs(v - value) / 14 + 24 / Math.max(24, elapsed))
      const gain = step > 1 ? 0.89 : 0.55 + speed * 0.32
      // Continuous rails land against a bumper. Stepped controls already have a catch.
      if (end && !dial && step === 1) play('stop', 1, 0.85)
      else {
        const tick = finish === 'studio' ? kind : finish
        const pitch = finish === 'volume' ? 2 ** ((v - 50) / 100) : v > value ? 1.03 : 0.94
        play(tick, pitch, gain)
      }
      lastTick.current = now
    }
    setInternal(v)
    p.onChange?.(v)
  }
  function move(e: PointerEvent<HTMLSpanElement>) {
    const start = drag.current
    if (!start || start.id !== e.pointerId) return
    const el = e.currentTarget
    if (dial) change(start.value + ((e.clientX - start.x + start.y - e.clientY) * 95) / el.offsetWidth)
    else {
      const box = el.getBoundingClientRect()
      if (vertical) change(((0.8 - (e.clientY - box.top) / box.height) * 100) / 0.6)
      else change((((e.clientX - box.left) / box.width - 0.15) * 100) / 0.7)
    }
  }
  return (
    <span
      {...base(p, 'ck-' + kind, dial ? '#ff571b' : '#ff7021')}
      data-finish={finish}
      aria-valuetext={
        finish === 'fan'
          ? 'Speed ' + value / 20
          : finish === 'radio'
            ? (88 + value / 5).toFixed(1) + ' MHz'
            : undefined
      }
      role="slider"
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      tabIndex={p.disabled ? -1 : 0}
      aria-disabled={p.disabled}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onPointerDown={(e) => {
        if (p.disabled || e.button !== 0 || drag.current) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, value }
        if (!dial) move(e)
        else if (p.sound) play('micro', 1, 0.43)
      }}
      onPointerMove={move}
      onLostPointerCapture={() => (drag.current = null)}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowUp: value + step,
          ArrowRight: value + step,
          ArrowDown: value - step,
          ArrowLeft: value - step,
          Home: 0,
          End: 100,
          PageUp: value + Math.max(step, 10),
          PageDown: value - Math.max(step, 10),
        }
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault()
          change(keys[e.key])
        }
      }}
    >
      {vertical ? (
        <span className="ck-grip" style={{ top: 80 - value * 0.6 + '%' }}>
          <span />
        </span>
      ) : dial ? (
        <>
          <span className="ck-ticks" />
          <span className="ck-wheel">
            <span style={{ transform: 'rotate(' + (value * 2.8 - 140) + 'deg)' }} />
          </span>
        </>
      ) : (
        <>
          <span className="ck-track" />
          <span className="ck-thumb" style={{ left: 15 + value * 0.7 + '%' }} />
        </>
      )}
    </span>
  )
}
export function Dial(p: DialProps) {
  return <Range props={p} kind="dial" />
}
export function Fader(p: RangeProps) {
  return <Range props={p} />
}
export function Throttle(p: RangeProps) {
  return <Range props={p} kind="throttle" />
}
export function Flaps(p: RangeProps) {
  return <Range props={p} kind="flaps" />
}

export type HoldPowerProps = SwitchProps & { holdMs?: number }
export function HoldPower(p: HoldPowerProps) {
  const [on, setOn] = useState(p.defaultChecked ?? false)
  const [holding, setHolding] = useState(false)
  const active = p.checked ?? on
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const latest = useRef(p)
  latest.current = p
  const ms = Math.max(150, p.holdMs ?? 750)
  function cancel() {
    clearTimeout(timer.current)
    timer.current = undefined
    setHolding(false)
  }
  useEffect(() => {
    if (p.disabled) cancel()
    return () => clearTimeout(timer.current)
  }, [p.disabled])
  function begin() {
    if (p.disabled || timer.current !== undefined) return
    if (p.sound) play('plunger')
    setHolding(true)
    timer.current = setTimeout(() => {
      const current = latest.current
      if (current.disabled) return
      const next = !(current.checked ?? on)
      setOn(next)
      if (current.sound) play(next ? 'boot' : 'shutdown')
      current.onChange?.(next)
    }, ms)
  }
  function release() {
    if (timer.current !== undefined && p.sound) play('spring', 1, 0.56)
    cancel()
  }
  return (
    <button
      type="button"
      {...base(p, 'ck-hold', '#52ff87')}
      disabled={p.disabled}
      role="switch"
      aria-checked={active}
      aria-description={'Hold for ' + ms + ' milliseconds to toggle power'}
      data-holding={holding}
      onPointerDown={(e) => {
        if (e.button === 0 && e.isPrimary) begin()
      }}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onPointerUp={release}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          if (!e.repeat) begin()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') release()
      }}
      onBlur={cancel}
    >
      <span className="ck-top" style={{ animationDuration: ms + 'ms' }}>
        <span aria-hidden="true">⏻</span>
      </span>
    </button>
  )
}

export type CassetteMode = 'rewind' | 'play' | 'stop' | 'pause'
export type CassetteProps = ControlProps & {
  value?: CassetteMode
  defaultValue?: CassetteMode
  onChange?: (mode: CassetteMode) => void
}
export function Cassette(p: CassetteProps) {
  const [mode, select] = useState<CassetteMode>(p.defaultValue ?? 'stop')
  const current = p.value ?? mode
  const motor = useRef<(() => void) | undefined>(undefined)
  useEffect(() => {
    if (!p.sound || p.disabled) motor.current?.()
    return () => motor.current?.()
  }, [p.sound, p.disabled])
  return (
    <span {...base(p, 'ck-tape', '#f1e9ce')} role="group">
      {(['rewind', 'play', 'stop', 'pause'] as const).map((m, i) => (
        <button
          key={m}
          type="button"
          disabled={p.disabled}
          aria-label={m}
          aria-pressed={current === m}
          onClick={() => {
            if (m === current) return
            motor.current?.()
            if (p.sound) motor.current = play(m === 'play' ? 'tape' : m === 'stop' ? 'tapeStop' : m)
            select(m)
            p.onChange?.(m)
          }}
        >
          <span aria-hidden="true">{['◀◀', '▶', '■', 'Ⅱ'][i]}</span>
        </button>
      ))}
    </span>
  )
}

export type PointStickProps = ControlProps & {
  onMove?: (x: number, y: number) => void
  onPress?: () => void
}
export function PointStick(p: PointStickProps) {
  const [pos, set] = useState([0, 0])
  const start = useRef<{ x: number; y: number; id: number } | null>(null)
  const moved = useRef(false)
  function move(x: number, y: number) {
    if (p.disabled) return
    const k = Math.max(1, Math.hypot(x, y))
    set([x / k, y / k])
    p.onMove?.(x / k, y / k)
  }
  function reset() {
    start.current = null
    set([0, 0])
    if (moved.current) p.onMove?.(0, 0)
  }
  return (
    <button
      {...base(p, 'ck-stick', '#dc182d')}
      type="button"
      disabled={p.disabled}
      aria-description="Drag or use the arrows to tilt. Release to center."
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || p.disabled) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
        moved.current = false
      }}
      onPointerMove={(e) => {
        const initial = start.current
        if (!initial || initial.id !== e.pointerId) return
        const dx = e.clientX - initial.x,
          dy = e.clientY - initial.y
        if (!moved.current && Math.hypot(dx, dy) < 3) return
        if (!moved.current && p.sound) play('tilt')
        moved.current = true
        const radius = e.currentTarget.offsetWidth * 0.28
        move(dx / radius, dy / radius)
      }}
      onLostPointerCapture={reset}
      onBlur={reset}
      onKeyDown={(e) => {
        const directions: Record<string, number[]> = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }
        if (Object.hasOwn(directions, e.key)) {
          e.preventDefault()
          moved.current = true
          if (!e.repeat && p.sound) play('tilt')
          const [x, y] = directions[e.key]
          move(x, y)
        }
      }}
      onKeyUp={(e) => {
        if (e.key.startsWith('Arrow')) reset()
      }}
      onClick={(e) => {
        if (e.detail && moved.current) return
        if (p.sound) play('stick')
        p.onPress?.()
      }}
    >
      <span
        className="ck-top"
        style={{ transform: 'translate(' + pos[0] * 32 + '%,' + pos[1] * 32 + '%)' }}
      />
    </button>
  )
}

export type ClickWheelProps = RangeProps & {
  onAction?: (action: 'menu' | 'next' | 'previous' | 'play' | 'select') => void
}
export function ClickWheel(p: ClickWheelProps) {
  const [internal, set] = useState(p.defaultValue ?? 50)
  const value = clamp(p.value ?? internal)
  const start = useRef<{ angle: number; level: number; id: number } | null>(null)
  const moved = useRef(false)
  const tick = useRef(-Infinity)
  function change(n: number) {
    const v = clamp(n)
    if (v === value || p.disabled) return
    if (p.sound && performance.now() - tick.current > 38) {
      play('wheel', 1, v % 10 === 0 ? 1 : 0.76)
      tick.current = performance.now()
    }
    set(v)
    p.onChange?.(v)
  }
  function angle(e: PointerEvent<HTMLSpanElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    return Math.atan2(e.clientY - rect.top - rect.height / 2, e.clientX - rect.left - rect.width / 2)
  }
  return (
    <span
      {...base(p, 'ck-ipod', '#fafaf8')}
      role="group"
      onPointerDown={(e) => {
        if (p.disabled || e.button !== 0 || !e.isPrimary) return
        moved.current = false
        const target = e.target as HTMLElement
        if (target.closest('button[aria-label="select"]')) return
        target.setPointerCapture(e.pointerId)
        start.current = { angle: angle(e), level: value, id: e.pointerId }
      }}
      onLostPointerCapture={() => {
        start.current = null
      }}
      onPointerMove={(e) => {
        const s = start.current
        if (!s || s.id !== e.pointerId) return
        const a = angle(e),
          delta = a - s.angle
        const amount = (Math.atan2(Math.sin(delta), Math.cos(delta)) * 50) / Math.PI
        if (!moved.current && Math.abs(amount) < 1.5) return
        moved.current = true
        s.level = Math.max(0, Math.min(100, s.level + amount))
        s.angle = a
        change(s.level)
      }}
    >
      <span
        className="ck-ring"
        style={{ '--angle': value * 3.6 + 'deg' } as CSSProperties}
        role="slider"
        tabIndex={p.disabled ? -1 : 0}
        aria-disabled={p.disabled}
        aria-label={p.label + ' level'}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            Home: 0,
            End: 100,
            ArrowRight: value + 1,
            ArrowUp: value + 1,
            ArrowLeft: value - 1,
            ArrowDown: value - 1,
            PageUp: value + 10,
            PageDown: value - 10,
          }
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault()
            change(keys[e.key])
          }
        }}
      ></span>
      {(['menu', 'next', 'play', 'previous', 'select'] as const).map((action, i) => (
        <button
          key={action}
          type="button"
          disabled={p.disabled}
          aria-label={action}
          onPointerDown={() => {
            moved.current = false
          }}
          onClick={(e) => {
            if (e.detail && moved.current) return
            if (p.sound) play(action)
            p.onAction?.(action)
          }}
        >
          <span aria-hidden="true">{['MENU', '▶▶', '▶Ⅱ', '◀◀', ''][i]}</span>
        </button>
      ))}
    </span>
  )
}

export const webButtonColors = {
  prism: '#393939',
  trace: '#181922',
  'liquid-glass': '#86bfea',
  magnetic: '#3457f8',
  aqua: '#40b2fc',
  graphite: '#303036',
  chrome: '#c2c9d3',
  jelly: '#fa568c',
  console: '#ece9e0',
  candy: '#ffab0a',
} as const

export type WebButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: keyof typeof webButtonColors
  size?: number | string
  sound?: boolean
}

export const WebButton = forwardRef<HTMLButtonElement, WebButtonProps>(function WebButton(
  {
    variant = 'liquid-glass',
    type = 'button',
    color,
    size = 44,
    sound,
    children,
    className,
    style,
    onClick,
    onKeyDown,
    onKeyUp,
    onBlur,
    onPointerMove,
    onPointerEnter,
    onFocus,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const [held, setHeld] = useState(false)
  const face = useRef<HTMLSpanElement>(null)
  const wave = useRef<HTMLSpanElement>(null)
  const motion = () =>
    typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches
  function track(e: PointerEvent<HTMLButtonElement>) {
    if (
      e.pointerType === 'touch' ||
      e.currentTarget.disabled ||
      !['prism', 'liquid-glass', 'magnetic', 'graphite', 'chrome'].includes(variant) ||
      !motion()
    )
      return
    const box = e.currentTarget.getBoundingClientRect()
    // Keep the hit target still while its reflections and label follow the pointer.
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    const style = e.currentTarget.style
    style.setProperty('--ck-x', x * 100 + '%')
    style.setProperty('--ck-y', y * 100 + '%')
    if (variant === 'magnetic' || variant === 'liquid-glass') {
      const force = variant === 'magnetic' ? 10 : 4
      style.setProperty('--ck-dx', (x - 0.5) * force + 'px')
      style.setProperty('--ck-dy', (y - 0.5) * force + 'px')
    }
  }
  function animateAccent() {
    if (props.disabled || !motion()) return
    const accent = face.current?.querySelector('.ck-web-accent')
    if (!accent?.animate) return
    if (variant === 'trace') {
      accent.getAnimations().forEach((a) => a.cancel())
      accent.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 890,
        easing: 'ease-in-out',
      })
    }
    if (variant === 'prism') {
      // Travel once around the diffuser, with a small overlap between adjacent lights.
      Array.from(accent.children).forEach((light, index) => {
        light.getAnimations().forEach((a) => a.cancel())
        light.animate([{ opacity: 0.76 }, { opacity: 1, offset: 0.32 }, { opacity: 0.76 }], {
          duration: 530,
          delay: index * 44,
          easing: 'ease-in-out',
        })
      })
    }
  }
  function release() {
    if (!motion() || !face.current?.animate) return
    if (variant === 'trace' || variant === 'prism') {
      animateAccent()
      face.current.animate(
        [{ scale: variant === 'trace' ? '.94' : '.978' }, { scale: '1.007' }, { scale: '1' }],
        { duration: 240, easing: 'ease-out' },
      )
      return
    }
    const bounce = variant === 'jelly' || variant === 'candy'
    const fluid = variant === 'liquid-glass' || variant === 'aqua'
    const squash = bounce ? '1.065 .83' : fluid ? '1.04 .89' : '.985 .96'
    const rebound = bounce ? '.95 1.12' : fluid ? '.98 1.06' : '1.01 1.02'
    face.current.animate(
      [
        { scale: squash },
        { scale: rebound, offset: 0.38 },
        { scale: bounce ? '1.02 .96' : '1', offset: 0.7 },
        { scale: '1' },
      ],
      { duration: bounce ? 440 : fluid ? 360 : 210, easing: 'ease-out' },
    )
  }
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={['ck', 'ck-web', className].filter(Boolean).join(' ')}
      style={
        {
          '--ck-color': color ?? webButtonColors[variant],
          '--ck-height': typeof size === 'number' ? size + 'px' : size,
          ...style,
        } as CSSProperties
      }
      data-material={variant}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (!e.defaultPrevented && e.pointerType === 'mouse') animateAccent()
      }}
      onFocus={(e) => {
        onFocus?.(e)
        if (!e.defaultPrevented && e.currentTarget.matches(':focus-visible')) animateAccent()
      }}
      data-held={held && !props.disabled}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (!e.defaultPrevented) track(e)
      }}
      onPointerLeave={(e) => {
        for (const name of ['--ck-x', '--ck-y', '--ck-dx', '--ck-dy'])
          e.currentTarget.style.removeProperty(name)
        onPointerLeave?.(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (!e.defaultPrevented && (e.key === ' ' || e.key === 'Enter')) setHeld(true)
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') setHeld(false)
        onKeyUp?.(e)
      }}
      onBlur={(e) => {
        setHeld(false)
        onBlur?.(e)
      }}
      onClick={(e) => {
        release()
        const ring = wave.current
        if (ring?.animate && motion()) {
          const box = e.currentTarget.getBoundingClientRect()
          ring.style.left = e.detail ? e.clientX - box.left + 'px' : '50%'
          ring.style.top = e.detail ? e.clientY - box.top + 'px' : '50%'
          ring.animate(
            [
              { transform: 'translate(-50%, -50%) scale(.03)', opacity: 1 },
              { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
            ],
            { duration: 650, easing: 'cubic-bezier(.17,.63,.35,1)' },
          )
        }
        if (sound) play(variant, 1, 0.89)
        onClick?.(e)
      }}
    >
      <span className="ck-web-face" ref={face}>
        {variant === 'prism' && (
          <svg
            className="ck-web-accent"
            aria-hidden="true"
            viewBox="0 0 824 324"
            preserveAspectRatio="none"
          >
            <ellipse cx="149" cy="30" rx="137" ry="28" fill="#8e6bff" />
            <ellipse cx="391" cy="26" rx="177" ry="30" fill="#e874f5" />
            <ellipse cx="647" cy="33" rx="159" ry="32" fill="#8aabff" />
            <ellipse cx="787" cy="145" rx="37" ry="111" fill="#46efe3" />
            <ellipse cx="722" cy="279" rx="98" ry="35" fill="#acff82" />
            <ellipse cx="540" cy="298" rx="158" ry="28" fill="#ffd551" />
            <ellipse cx="294" cy="297" rx="158" ry="30" fill="#ff9877" />
            <ellipse cx="104" cy="282" rx="102" ry="37" fill="#ff797f" />
            <ellipse cx="32" cy="144" rx="29" ry="111" fill="#8590ff" />
          </svg>
        )}

        {(variant === 'liquid-glass' || variant === 'aqua') && (
          <span className="ck-web-wave" aria-hidden="true" ref={wave} />
        )}
        <span className="ck-web-label">{children}</span>
        {variant === 'trace' && <span className="ck-web-accent" aria-hidden="true" />}
        {variant === 'magnetic' && (
          <svg
            aria-hidden="true"
            width="1.05em"
            height="1.05em"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        )}
      </span>
    </button>
  )
})
