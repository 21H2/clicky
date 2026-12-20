// Adapted from Stick It Up by Samiran De (MIT). See LICENSE.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Control, CopyButton } from './controls'
import { useInView, MotionBlur } from './reveal'
const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const GRAIN = 'radial-gradient(rgba(0,0,0,0.18) 0.6px, transparent 0.7px)'

const TONES = {
  yellow: { from: '#fff0a0', to: '#ffd93d' },
  red: { from: '#ff8a92', to: '#f2535f' },
  green: { from: '#e6f9c9', to: '#b9ec8c' },
  blue: { from: '#e8f0ff', to: '#cfe0ff' },
} as const

type Tone = keyof typeof TONES

const cardShadow: CSSProperties = {
  boxShadow: [
    'inset 0 1px 0 rgba(255,255,255,0.85)',
    'inset 0 -2px 6px rgba(0,0,0,0.05)',
    '0 1px 1px rgba(0,0,0,0.06)',
    '0 6px 14px rgba(0,0,0,0.07)',
    '0 18px 36px rgba(0,0,0,0.06)',
  ].join(','),
}

/* ------------------------------------------------------------------
   shell + type
------------------------------------------------------------------- */
function Card({
  tone,
  className = '',
  children,
}: {
  tone: Tone
  className?: string
  children: ReactNode
}) {
  const t = TONES[tone]
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-[32px] p-6 sm:p-8 ${className}`}
      style={{
        background: `linear-gradient(180deg, ${t.from} 0%, ${t.to} 100%)`,
        border: '1px solid rgba(255,255,255,0.65)',
        ...cardShadow,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: GRAIN, backgroundSize: '3px 3px', opacity: 0.06 }}
      />
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  )
}

function Title({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <h3
      className={`font-sans text-2xl font-medium leading-[1.1] tracking-tight sm:text-[28px] ${
        light ? 'text-white' : 'text-zinc-900'
      }`}
      style={{ textShadow: light ? '0 1px 1px rgba(120,0,10,0.25)' : '0 1px 0 rgba(255,255,255,0.55)' }}
    >
      {children}
    </h3>
  )
}

function Lead({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={`mt-3 max-w-[18rem] text-sm leading-relaxed ${
        light ? 'text-white/85' : 'text-zinc-600/80'
      }`}
    >
      {children}
    </p>
  )
}

function Check() {
  return (
    <span
      className="grid h-6 w-6 shrink-0 place-items-center rounded-full"
      style={{
        background: 'linear-gradient(180deg,#ffffff,#f1ece0)',
        boxShadow: 'inset 0 1px 0 #fff, 0 1px 1px rgba(0,0,0,0.2), 0 2px 3px rgba(120,80,0,0.01)',
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="2.6" className="h-3.5 w-3.5">
        <path d="m6 12.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

function Phone() {
  const [level, setLevel] = useState(62)
  const [power, setPower] = useState(true)
  return (
    <div className="phone">
      <b className="text-xs">9:41</b>
      <h4 className="mt-8 text-xl font-semibold">Living room</h4>
      <div className="flex items-center justify-between p-4 bg-amber-100 rounded-3xl my-4 text-sm">
        Lights {power ? 'on' : 'off'}
        <Control name="mint" size={36} onValue={(v) => setPower(Boolean(v))} />
      </div>
      <div className="flex items-center justify-between p-4 bg-blue-100 rounded-3xl text-sm">
        Volume {level}
        <Control name="studio" size={62} onValue={(v) => setLevel(Number(v))} />
      </div>
    </div>
  )
}
function UiStack() {
  return (
    <div className="uistack">
      {['Master volume', 'Playback speed', 'Notifications'].map((t, i) => (
        <div key={t}>
          <b>{t}</b>
          <Control name={['studio', 'mix', 'sky'][i]} size={i === 0 ? 48 : 39} />
        </div>
      ))}
    </div>
  )
}
export default function Bento() {
  const [sectionRef, inView] = useInView({ loadDelay: 280 })
  return (
    <section
      ref={sectionRef}
      id="showcase"
      className="relative z-10 mx-4 mb-10 rounded-[40px] px-4 py-20 sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* heading */}
        <div className="mx-auto mb-14 flex max-w-3xl flex-col items-center text-center">
          <MotionBlur inView={inView} delay={0}>
            <h2 className="mt-5 font-sans text-4xl font-normal leading-[1.1] tracking-tight text-zinc-900 sm:text-5xl">
              Everything you need to get clicking.
            </h2>
          </MotionBlur>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* ---------- yellow: phone ---------- */}
          <MotionBlur inView={inView} delay={180} className="flex flex-col lg:col-span-4 lg:row-span-2">
            <Card tone="yellow" className="h-full min-h-[600px]">
              <Title>What&rsquo;s in the pack</Title>
              <ul className="mt-6 space-y-3.5">
                {[
                  '60 tactile presets',
                  'Custom colors and sizes',
                  'Optional mechanical sounds',
                  'React and TypeScript',
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px] font-medium text-zinc-800">
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-auto -mb-6 pt-10 sm:-mb-8">
                <div
                  style={{
                    transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 96px, 0)',
                    opacity: inView ? 1 : 0,
                    filter: inView ? 'blur(0px)' : 'blur(8px)',
                    transition: `transform 900ms cubic-bezier(0.16, 1, 0.3, 1) 220ms, opacity 800ms ${EASE_OUT} 220ms, filter 700ms ${EASE_OUT} 220ms`,
                  }}
                >
                  <Phone />
                </div>
              </div>
            </Card>
          </MotionBlur>

          {/* ---------- red: laptop ---------- */}
          <MotionBlur inView={inView} delay={260} className="flex flex-col lg:col-span-4">
            <Card tone="red" className="h-full min-h-[360px]">
              <Title light>Turn it up</Title>
              <Lead light>Drag a dial or slide a fader to fine-tune your mix.</Lead>

              <div className="mt-auto -mb-6 -mr-12 ml-12 flex justify-center pt-10 sm:-mb-8">
                <div
                  className="relative -mb-5 h-[180px] w-[92%]"
                  style={{
                    borderRadius: '12px 12px 0 0',
                    background: 'linear-gradient(180deg,#f4f6f9 0%,#d6dbe2 60%,#c5cbd4 100%)',
                    border: '1px solid rgba(255,255,255,0.9)',
                    boxShadow:
                      'inset 0 1px 0 #fff, inset 0 -6px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.12), 0 16px 28px rgba(120,0,15,0.35)',
                    transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(110px, 0, 0)',
                    opacity: inView ? 1 : 0,
                    filter: inView ? 'blur(0px)' : 'blur(8px)',
                    transition: `transform 900ms cubic-bezier(0.16, 1, 0.3, 1) 280ms, opacity 800ms ${EASE_OUT} 280ms, filter 700ms ${EASE_OUT} 280ms`,
                  }}
                >
                  <div className="flex justify-around pt-5">
                    <Control name="gain" size={62} />
                    <Control name="studio" size={62} />
                  </div>
                  <div className="flex justify-center pt-4">
                    <Control name="mix" size={52} />
                  </div>
                </div>
              </div>
            </Card>
          </MotionBlur>

          {/* ---------- green: keycaps ---------- */}
          <MotionBlur inView={inView} delay={340} className="flex flex-col lg:col-span-4">
            <Card tone="green" className="h-full min-h-[360px]">
              <Title>Light to ship. Fun to touch.</Title>
              <Lead>Press the keys. Everything on the page behaves like the real thing.</Lead>

              <div className="mt-auto flex items-end justify-between gap-2 px-1 pb-2 pt-10">
                {['escape', 'command', 'return'].map((name) => (
                  <Control key={name} name={name} size="clamp(45px,6vw,80px)" />
                ))}
              </div>
            </Card>
          </MotionBlur>

          {/* ---------- blue: developers ---------- */}
          <MotionBlur inView={inView} delay={420} className="flex flex-col lg:col-span-8">
            <Card tone="blue" className="h-full min-h-[340px]">
              <div className="flex flex-1 flex-col gap-10 md:flex-row md:items-center md:justify-between">
                <div className="max-w-sm">
                  <Title>
                    Designed
                    <br />
                    for developers
                  </Title>
                  <Lead>
                    Import a component, choose a color and connect it to your app. Clicky handles the
                    motion and sound.
                  </Lead>
                  <div className="mt-6">
                    <CopyButton />
                  </div>
                </div>

                <UiStack />
              </div>
            </Card>
          </MotionBlur>
        </div>
      </div>
    </section>
  )
}
