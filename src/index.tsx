'use client'
import {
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
  micro: ['#d8351f', ''],
  plunger: ['#242424', ''],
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
function Hardware({ kind }: { kind: string }) {
  const id = 'ck' + useId().replace(/[^a-z0-9_-]/gi, '')
  const paint = (name: string) => 'url(#' + id + name + ')'
  const metal = paint('metal'),
    face = paint('face'),
    resin = paint('resin'),
    shaft = paint('shaft'),
    brass = paint('brass'),
    cap = paint('cap')
  const rivet = (x: number, y: number, r = 3.4) => (
    <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ') scale(' + r + ' ' + r * 0.64 + ')'}>
      <circle r="1.25" fill="#ffffff" opacity=".75" />
      <circle cy="-.22" r="1.24" fill="#272623" />
      <circle cy="-.45" r=".92" fill={metal} />
      <circle cy="-.4" r=".48" fill="#262626" />
    </g>
  )
  const pin = (x: number, y: number, length = 27) => (
    <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
      <path
        fill={metal}
        stroke="#5a4e3e"
        strokeWidth=".6"
        d={'M-5 0H5V10L3 13V' + length + 'H-2V13L-5 10Z'}
      />
      <path fill="#28241f" d="M-2 3h4v6h-4z" />
      <path stroke="#fff" strokeWidth=".9" d={'M-1 13v' + (length - 14)} />
    </g>
  )
  const board = kind === 'pcb'
  const colors: Record<string, string[]> = {
    metal: ['#665f57', '#eee9dc', '#a59f94', '#fffef2', '#b1aba1', '#736e67'],
    face: ['#a8a5a1', '#fdfcf3', '#dedbd6', '#928e8b', '#f0eee3'],
    resin: ['#393a3d', '#252528', '#29292c', '#16171a'],
    shaft: ['#242426', '#6a696a', '#383739', '#29282b', '#111114'],
    brass: ['#6c451b', '#e6be6b', '#fff1bc', '#a97935', '#e2b768', '#633e12'],
    cap: ['var(--deep)', 'var(--c)', 'var(--hi)', 'var(--c)', 'var(--lo)', 'var(--deep)'],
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
      </defs>
      {board || kind === 'plunger' ? (
        <g transform={board ? 'translate(0 -6)' : 'translate(5 6) scale(.92)'}>
          {/* Formed gull-wing leads. Far leads sit behind the moulded shell. */}
          {[0, 54].map((x) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <path fill={metal} stroke="#575450" strokeWidth="1" d="M37 49h9l5 9v23l-6 3-2-21-6-4Z" />
              <path
                d="M19 76l-1 15-8 5v10l7 2v-9l8-5 1-16Z"
                stroke="#575450"
                strokeWidth=".9"
                fill={metal}
                transform={'translate(0 ' + x * 0.17 + ')'}
              />
            </g>
          ))}
          <path d="M11 58l32-19 65 11v32L77 103 11 91Z" fill="#111114" />
          <path d="M11 59l68 12-2 31-66-12Z" fill={resin} />
          <path d="M77 72l31-21v30L77 102Z" fill="#202023" />
          <path
            d="M11 74l66 12 31-20M36 80l17 3m29-3 19-12"
            fill="none"
            stroke="#09090a"
            strokeWidth="2"
          />
          <path d="M11 77l65 12 31-20" fill="none" stroke="#ffffff" opacity=".18" />
          <path fill={metal} d="M9 56l33-21 69 12v7L78 76 9 64Z" />
          <path fill={face} stroke="#e6e4de" strokeWidth=".8" d="M9 56l33-21 69 12-33 22Z" />
          <path fill={metal} d="M31 60l15 3v12l-4 4-11-2Zm54 5 13-9v13l-13 9Z" />
          <path fill="#242327" d="M34 66l9 1v7l-9-1Zm54 2 7-5v5l-7 5Z" />
          {rivet(22, 55)}
          {rivet(45, 41)}
          {rivet(97, 49)}
          {rivet(75, 63)}
          <ellipse cx="60" cy="53" rx="25" ry="12.5" fill="#fff" opacity=".68" />
          <ellipse cx="60" cy="51.5" rx="25" ry="12.5" fill="#19191b" />
          <ellipse cx="60" cy="50.5" rx="22" ry="10.6" fill={shaft} />
          <g className="ck-actuator">
            {board ? (
              <>
                <path d="M41 33h38v17a19 9 0 0 1-38 0Z" fill={cap} />
                <ellipse cx="60" cy="33" rx="19" ry="9.5" fill="#858589" />
                <ellipse cx="60" cy="34.5" rx="18.7" ry="9" fill="var(--c)" />
                <ellipse cx="60" cy="34" rx="15" ry="7" fill="#fff" opacity=".078" />
                <path d="M46 31q10-7 24-2" stroke="#fff" opacity=".34" fill="none" />
              </>
            ) : (
              <>
                <path d="M44 8l11-7 22 4v46l-10 7-23-4Z" fill={cap} />
                <path d="M44 8l11-7 22 4-10 8Z" fill="#58595b" />
                <path d="M67 13l10-8v46l-10 7Z" fill="#111216" />
                <path d="M46 10l19 4v38" stroke="#ffffff" strokeWidth="1" opacity=".4" fill="none" />
              </>
            )}
          </g>
        </g>
      ) : kind === 'micro' ? (
        <>
          {pin(21, 77, 32)}
          {pin(58, 80, 30)}
          {pin(95, 83, 30)}
          <path d="M5 38l13-8 98 6v51l-14 8L5 89Z" fill="#131316" />
          <path d="M5 38l13-8 98 6-14 8Z" fill="#555659" />
          <path d="M6 39l96 5v50L6 88Z" fill={resin} stroke="#353539" />
          <path d="M8 42l91 6v42L8 84Z" fill="none" stroke="#111114" strokeWidth="1.5" />
          <path d="M11 44l86 6m7-5 10-6" fill="none" stroke="#fff" opacity=".24" />
          {[22, 83].map((x) => (
            <g key={x} transform={'translate(' + x + ' ' + (x === 22 ? 66 : 70) + ')'}>
              <circle r="9" fill="#0a0a0d" />
              <circle r="7" fill={shaft} />
              <circle cy="1" r="4.9" fill="#050507" stroke="#55565a" />
            </g>
          ))}
          <path
            d="M39 59h6l14-7m-13 9h17m-21 17h25"
            stroke="#808184"
            fill="none"
            strokeWidth="1.7"
            opacity=".67"
          />
          <path d="M13 39V28l10 2v9" fill={shaft} />
          <g className="ck-contact">
            <path d="M36 38V26q0-5 7-5t7 5v13Z" fill={cap} />
          </g>
          <g className="ck-leaf">
            <path d="M13 30l5-6 91-18 5 2-2 4-93 21Z" fill={face} stroke="#726f6c" strokeWidth=".9" />
            <path d="M16 30l96-21" stroke="white" strokeWidth="1.5" />
            <path d="M17 33l95-21" stroke="#494746" />
          </g>
        </>
      ) : kind === 'slide' ? (
        <>
          {pin(20, 75, 31)}
          {pin(55, 79, 32)}
          {pin(90, 83, 33)}
          <path d="M8 48l17-12 90 8v39L99 95 8 87Z" fill={brass} />
          <path d="M8 49l90 8v38L8 87Z" fill={face} />
          <path d="M8 48l17-12 90 8-17 13Z" fill="#f6f3e9" />
          <path d="M26 47l9-8 61 6-9 8Z" fill="#111115" />
          <path d="M10 79l88 8 16-11v7L98 95 10 87Z" fill="#302e2c" />
          {[14, 79].map((x) => (
            <g key={x} transform={'translate(' + x + ' ' + (x === 14 ? 51 : 57) + ')'}>
              <path d="M0 0h13v15l-3 3H3l-3-3Z" fill={metal} stroke="#8e8677" />
              <circle cx="6.5" cy="10" r="3.2" fill="#38332c" />
            </g>
          ))}
          <path d="M31 73l40 3" stroke="#8b877d" strokeWidth="2" />
          <g className="ck-actuator">
            <path d="M46 17l8-6 21 2v31l-9 8-20-3Z" fill={cap} />
            <path d="M46 17l8-6 21 2-9 6Z" fill="#656568" />
            <path d="M66 19l9-6v31l-9 8Z" fill="#101012" />
            {[49, 53, 57, 61, 65].map((x) => (
              <path key={x} d={'M' + x + ' 20v27'} stroke="#0c0c0d" strokeWidth="2" />
            ))}
          </g>
        </>
      ) : (
        <>
          {pin(34, 93, 21)}
          {pin(60, 95, 22)}
          {pin(85, 98, 21)}
          <path d="M22 70l22-10 56 7v31l-20 11-58-8Z" fill={resin} />
          <path d="M80 78l20-11v31l-20 11Z" fill="#121215" />
          <path d="M22 70l22-10 56 7-20 11Z" fill={face} />
          <path d="M25 72l52 7v23l-52-6Z" fill={kind === 'pull' ? '#25262a' : '#dad9cc'} />
          <path d="M25 72l52 7m6 1 15-9" fill="none" stroke="#fff" opacity=".5" />
          <path d="M40 77v15l7 1V78m13 2v15l8 1V81" fill={metal} />
          <ellipse cx="61" cy="68" rx="29" ry="9" fill="#100a0444" />
          <path
            d="M32 62l13-7h32l13 7v7l-12 6H45l-13-7Z"
            fill={kind === 'pull' ? brass : metal}
            stroke="#585148"
          />
          <path d="M32 62l13-7h32l13 7-13 6H45Z" fill={face} />
          <path d="M45 48h32v14a16 4 0 0 1-32 0Z" fill={metal} />
          {[48, 52, 56, 60].map((y) => (
            <path key={y} d={'M45 ' + y + 'q14 6 32 0'} stroke="#5a554e" strokeWidth="1.6" fill="none" />
          ))}
          <ellipse cx="61" cy="48" rx="16" ry="5" fill={face} />
          <ellipse cx="61" cy="48" rx="11" ry="3.7" fill="#191918" />
          <g className="ck-actuator">
            <path d="M54 48V15h14v33Z" fill={metal} />
            {kind === 'pull' ? (
              <>
                <path d="M37 12h48l-5 12q-20 10-38 0Z" fill={cap} />
                <ellipse cx="61" cy="12" rx="24" ry="8" fill="#37373a" />
                <ellipse cx="61" cy="12" rx="13" ry="5.4" fill={brass} />
                <ellipse cx="61" cy="12" rx="8.5" ry="3.7" fill="#1a1918" />
              </>
            ) : (
              <>
                <rect x="51" y="3" width="20" height="32" rx="6" fill={cap} />
                <path d="M55 28V9q0-4 7-4" stroke="#fff" opacity=".46" fill="none" strokeWidth="2" />
              </>
            )}
          </g>
        </>
      )}
    </svg>
  )
}

function Press({ props: p, kind }: { props: PressProps; kind: keyof typeof surfaces }) {
  const [pressed, setPressed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const active = useRef(false)
  const sounded = useRef(false)
  const accent = typeof p.children === 'string' && p.children.length ? p.children.charCodeAt(0) % 9 : 4
  const pitch = kind === 'key' || kind === 'gamepad' ? 0.81 + accent * 0.05 : 1
  function down() {
    if (p.disabled || active.current) return
    active.current = true
    sounded.current = true
    if (p.sound) play(kind, pitch)
  }
  function up() {
    if (!active.current) return
    active.current = false
    if (!p.sound || p.disabled) return
    if (['micro', 'plunger', 'pcb', 'call', 'hangup'].includes(kind))
      play('lift', kind === 'micro' ? 1.74 : 1.06, 0.65)
    else if (['horn', 'floppy', 'doorbell', 'crt'].includes(kind))
      play('spring', kind === 'crt' ? 0.77 : 1.14, 0.73)
    else if (kind === 'arcade' || kind === 'emergency' || kind === 'transport' || kind === 'ignition')
      play('spring', kind === 'emergency' ? 0.71 : 1, 0.8)
    else if (kind === 'pop') play('pop', 1.55, 0.6)
    else if (kind === 'home' || kind === 'sensor' || kind === 'eject')
      play('lift', kind === 'sensor' ? 1.36 : 0.7, 0.5)
    else if (kind === 'key' || kind === 'power' || kind === 'gamepad')
      play('lift', pitch, kind === 'key' ? 0.77 : 0.45)
  }
  return (
    <button
      type="button"
      {...base(p, 'ck-' + kind, surfaces[kind][0])}
      disabled={p.disabled}
      data-pulse={pressed}
      data-travel={p.travel}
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
        if (!sounded.current && p.sound) play(kind, pitch)
        sounded.current = false
        clearTimeout(timer.current)
        setPressed(true)
        timer.current = setTimeout(() => setPressed(false), kind === 'pad' ? 175 : 85)
        p.onPress?.()
      }}
    >
      {['micro', 'pcb', 'plunger'].includes(kind) ? (
        <>
          <Hardware kind={kind} />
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
export function Keycap(p: PressProps) {
  return <Press props={p} kind="key" />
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
  kind?: 'rocker' | 'toggle' | 'silent' | 'flight' | 'latch' | 'turbo' | 'pull' | 'hazard'
}) {
  const start = useRef<number | null>(null)
  const dragged = useRef(false)
  const colors = {
    toggle: '#42dc68',
    rocker: '#ff541c',
    silent: '#ff600d',
    flight: '#ff3621',
    latch: '#58fa83',
    turbo: '#65ec44',
    pull: '#26262a',
    hazard: '#fe3a24',
  }
  const [on, setOn] = useState(p.defaultChecked ?? false)
  const checked = p.checked ?? on
  function commit(next: boolean) {
    if (p.disabled || next === checked) return
    if (p.sound) play(kind, checked ? 0.79 : 1.1, checked ? 0.82 : 1)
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
        if (
          (kind !== 'silent' && kind !== 'flight' && kind !== 'pull') ||
          !e.isPrimary ||
          e.button !== 0 ||
          p.disabled
        )
          return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = kind === 'silent' ? e.clientX : -e.clientY
        dragged.current = false
      }}
      onPointerUp={(e) => {
        if (start.current === null || !e.isPrimary) return
        const dx = (kind === 'silent' ? e.clientX : -e.clientY) - start.current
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
      {kind === 'pull' ? <Hardware kind={kind} /> : <span className="ck-top" />}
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
export function FlightSwitch(p: SwitchProps) {
  return <Switch props={p} kind="flight" />
}

export function Latch(p: SwitchProps) {
  return <Switch props={p} kind="latch" />
}

export function TurboSwitch(p: SwitchProps) {
  return <Switch props={p} kind="turbo" />
}
export function HazardSwitch(p: SwitchProps) {
  return <Switch props={p} kind="hazard" />
}
export function PullSwitch(p: SwitchProps) {
  return <Switch props={p} kind="pull" />
}
export type MicroSwitchProps = PressProps & { variant?: 'micro' | 'plunger' }
export function MicroSwitch(p: MicroSwitchProps) {
  return <Press props={p} kind={p.variant ?? 'micro'} />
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
  const lastTick = useRef(0)
  const drag = useRef<{ id: number; x: number; y: number; value: number } | null>(null)
  function change(n: number) {
    const v = snap(n)
    if (v === value || p.disabled) return
    if (p.sound && (kind === 'flaps' || performance.now() - lastTick.current > (dial ? 48 : 76))) {
      play(finish === 'studio' ? kind : finish, 0.86 + v * 0.003, v % 10 === 0 ? 0.85 : 0.56)
      lastTick.current = performance.now()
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
        else if (p.sound) play(finish === 'studio' ? 'dial' : finish, 0.75, 0.75)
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
    if (p.sound) play('power', 0.74)
    setHolding(true)
    timer.current = setTimeout(() => {
      const current = latest.current
      if (current.disabled) return
      const next = !(current.checked ?? on)
      setOn(next)
      if (current.sound) play('boot', next ? 1 : 0.68)
      current.onChange?.(next)
    }, ms)
  }
  function release() {
    if (timer.current !== undefined && p.sound) play('spring', 0.78, 0.65)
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

export type PhonePadProps = ControlProps & { onPress?: (key: string) => void }
export function PhonePad(p: PhonePadProps) {
  return (
    <span {...base(p, 'ck-phone', '#313849')} role="group">
      {['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', '', '+', ''].map((text, i) => {
        const key = '123456789*0#'[i]
        return (
          <button
            type="button"
            key={key}
            disabled={p.disabled}
            onClick={() => {
              if (p.sound) play('phone', 0.79 + i * 0.037)
              p.onPress?.(key)
            }}
          >
            {key}
            <small>{text}</small>
          </button>
        )
      })}
    </span>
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
            if (p.sound) play('tape', 0.8 + i * 0.096)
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
        if (!moved.current && p.sound) play('stick', 0.88)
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
          if (!e.repeat && p.sound) play('stick')
          const [x, y] = directions[e.key]
          move(x, y)
        }
      }}
      onKeyUp={(e) => {
        if (e.key.startsWith('Arrow')) reset()
      }}
      onClick={(e) => {
        if (e.detail && moved.current) return
        if (p.sound) play('stick', 1.23)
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
  const tick = useRef(0)
  function change(n: number) {
    const v = clamp(n)
    if (v === value || p.disabled) return
    if (p.sound && performance.now() - tick.current > 38) {
      play('wheel', 0.91 + v * 0.002)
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
            if (p.sound) play('home', 0.85 + i * 0.08)
            p.onAction?.(action)
          }}
        >
          <span aria-hidden="true">{['MENU', '▶▶', '▶Ⅱ', '◀◀', ''][i]}</span>
        </button>
      ))}
    </span>
  )
}

function Selector({ p, kind }: { p: RangeProps; kind: 'lever' | 'slide' | 'three' }) {
  const [state, set] = useState(p.defaultValue ?? 50)
  const snap = (v: number) => Math.max(0, Math.min(100, Math.round(v / 50) * 50))
  const position = snap(p.value ?? state)
  const active = useRef<number | null>(null)
  function change(v: number) {
    const next = snap(v)
    if (next === position || p.disabled) return
    if (p.sound) play(kind, 0.83 + next * 0.003)
    set(next)
    p.onChange?.(next)
  }
  function point(e: PointerEvent<HTMLSpanElement>) {
    if (e.pointerId !== active.current) return
    const b = e.currentTarget.getBoundingClientRect()
    const t = kind === 'lever' ? (b.bottom - e.clientY) / b.height : (e.clientX - b.left) / b.width
    change((t - 0.16) * 147)
  }
  return (
    <span
      {...base(p, 'ck-' + kind, kind === 'lever' ? '#e63920' : kind === 'three' ? '#bc1917' : '#262526')}
      role="slider"
      aria-orientation={kind === 'lever' ? 'vertical' : 'horizontal'}
      tabIndex={p.disabled ? -1 : 0}
      aria-disabled={p.disabled}
      aria-valuenow={position}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={['I', 'Off', 'II'][position / 50]}
      data-position={position}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || p.disabled) return
        active.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        point(e)
      }}
      onPointerMove={point}
      onLostPointerCapture={() => {
        active.current = null
      }}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          Home: 0,
          End: 100,
          ArrowUp: position + 50,
          ArrowRight: position + 50,
          ArrowDown: position - 50,
          ArrowLeft: position - 50,
          PageUp: 100,
          PageDown: 0,
          ' ': position === 100 ? 0 : position + 50,
        }
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault()
          change(keys[e.key])
        }
      }}
    >
      {kind === 'three' ? (
        <span className="ck-top">
          <span aria-hidden="true">I　0　II</span>
        </span>
      ) : (
        <Hardware kind={kind} />
      )}
    </span>
  )
}
export function SlideSwitch(p: RangeProps) {
  return <Selector p={p} kind="slide" />
}
export function LeverSwitch(p: RangeProps) {
  return <Selector p={p} kind="lever" />
}
export function ThreeWayRocker(p: RangeProps) {
  return <Selector p={p} kind="three" />
}

export type DPadProps = ControlProps & {
  onPress?: (direction: 'up' | 'right' | 'down' | 'left') => void
}
export function DPad(p: DPadProps) {
  return (
    <span role="group" {...base(p, 'ck-dpad', '#35353a')}>
      {(['up', 'right', 'down', 'left'] as const).map((d, i) => (
        <button
          key={d}
          type="button"
          aria-label={d}
          disabled={p.disabled}
          onKeyDown={(e) => {
            const index = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key)
            if (index !== -1) {
              e.preventDefault()
              const target = e.currentTarget.parentElement!.querySelectorAll('button')[index]
              target.focus()
              target.click()
            }
          }}
          onClick={() => {
            if (p.sound) play('dpad', 0.86 + i * 0.09)
            p.onPress?.(d)
          }}
        >
          <span aria-hidden="true">{['▲', '▶', '▼', '◀'][i]}</span>
        </button>
      ))}
    </span>
  )
}
