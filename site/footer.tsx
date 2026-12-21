// Adapted from Samiran De's Stick It Up, components/landing/footer.tsx (MIT).
import { useEffect, useState, useRef } from 'react'
import { MotionBlur, useInView } from './reveal'
import type { CSSProperties } from 'react'
import { Control, getPreset, galleryUrl, docsUrl, offline, archive, componentUrl } from './controls'
import license from '../LICENSE?raw'
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
const GRAIN = 'radial-gradient(rgba(0,0,0,0.18) 0.6px, transparent 0.7px)'
const titles = { privacy: 'Privacy Policy', about: 'About the Design', license: 'MIT License' }
type LegalModalTab = keyof typeof titles
const columns: { title: string; links: [string, string, string, number][] }[] = [
  {
    title: 'Product',
    links: [
      ['Controls', galleryUrl, 'cherry', 12],
      ['Docs', docsUrl, 'mint', -8],
      ['npm', 'https://www.npmjs.com/package/@mushe/clicky', 'command', 6],
      ['Download', archive, 'return', -10],
    ],
  },
  {
    title: 'Resources',
    links: [
      ['Examples', offline ? '#examples' : '/#examples', 'studio', -10],
      ['Props', offline ? '#props' : '/controls/#props', 'shift', 8],
      ['Sound check', offline ? '#sound-check' : '/#sound-check', 'bell', 6],
      [
        'shadcn registry',
        offline ? 'https://clicky.umesh.lol/r/registry.json' : '/r/registry.json',
        'grape',
        -8,
      ],
      ['Copy source', componentUrl('keycap') + '#source', 'escape', -6],
    ],
  },
  {
    title: 'Connect',
    links: [
      ['GitHub', 'https://github.com/21H2/clicky', 'sunshine', 8],
      ['Umesh Sharma', 'https://umesh.lol', 'gamepad', -8],
      ['Email', 'mailto:hi@umesh.lol', 'power', 10],
      ['Stick It Up', 'https://github.com/Sam721166/stick-it-up', 'gel', 10],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy Policy', 'privacy', 'gamepad', 8],
      ['About the Design', 'about', 'studio', -10],
      ['MIT License', 'license', 'cherry', -8],
    ],
  },
]
function InlineControl({ src }: { src: string }) {
  const [turns, setTurns] = useState(0)
  const [hover, setHover] = useState(false)

  return (
    <span
      data-piece
      onClick={(e) => {
        e.stopPropagation()
        setTurns((t) => t + 1)
      }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="mx-1 inline-flex items-center justify-center h-[0.95em] w-[0.95em] cursor-pointer select-none align-[-0.1em]"
      style={{
        transformOrigin: '50% 50%',
        rotate: `${turns * 360 + (hover ? 14 : 0)}deg`,
        scale: hover ? 1.12 : 1,
        transition: `rotate 650ms ${SPRING}, scale 300ms ${SPRING}`,
        willChange: 'transform',
      }}
    >
      <Control name={src} size="0.95em" />
    </span>
  )
}

/* ------------------------------------------------------------------
   draggable sticker (sits on top of the wordmark)
------------------------------------------------------------------- */
function DraggableControl({
  src,
  size,
  left,
  top,
  rot = 0,
  inView,
  delay = 0,
}: {
  src: string
  size: number
  left: string
  top: string
  rot?: number
  inView: boolean
  delay?: number
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [hover, setHover] = useState(false)
  const [drag, setDrag] = useState(false)
  const moved = useRef(false)
  const start = useRef({ px: 0, py: 0, x: 0, y: 0 })

  return (
    // layer 1: placement + entrance pop
    <div
      className="absolute"
      style={{
        left,
        top,
        width: `clamp(36px, ${size / 10.24}vw, ${size}px)`,
        zIndex: drag ? 30 : 20,
        opacity: inView ? 1 : 0,
        transform: inView ? 'scale(1) rotate(0deg)' : 'scale(0) rotate(-20deg)',
        transition: `transform 650ms ${SPRING} ${delay}ms, opacity 300ms ease-out ${delay}ms`,
      }}
    >
      {/* layer 2: drag, hover, tilt */}
      <div
        data-piece
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return
          const handle = e.currentTarget.querySelector('button')
          handle?.setPointerCapture(e.pointerId)
          moved.current = false
          start.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y }
          setDrag(true)
        }}
        onPointerMove={(e) => {
          if (!drag) return
          if (Math.hypot(e.clientX - start.current.px, e.clientY - start.current.py) > 4)
            moved.current = true
          setPos({
            x: start.current.x + e.clientX - start.current.px,
            y: start.current.y + e.clientY - start.current.py,
          })
        }}
        onClickCapture={(e) => {
          if (e.detail && moved.current) e.stopPropagation()
        }}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        className="touch-none select-none"
        style={{
          translate: `${pos.x}px ${pos.y}px`,
          rotate: `${rot + (drag ? -5 : hover ? 8 : 0)}deg`,
          scale: drag ? 1.14 : hover ? 1.08 : 1,
          cursor: drag ? 'grabbing' : 'grab',
          filter: drag ? 'drop-shadow(0 14px 12px rgba(10,40,100,0.28))' : 'none',
          transition: drag ? 'scale 200ms ease-out' : `scale 450ms ${SPRING}, rotate 450ms ${SPRING}`,
        }}
      >
        <Control name={src} size={`clamp(36px, ${size / 10.24}vw, ${size}px)`} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   footer
------------------------------------------------------------------- */
export default function Footer() {
  const [ref, inView] = useInView({ animateOnLoad: false })
  const [modalTab, setModalTab] = useState<LegalModalTab | null>(null)

  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!modalTab) return
    const el = dialog.current!
    if (!el.open) el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = old
    }
  }, [modalTab])
  return (
    <>
      <footer
        ref={ref}
        className="relative z-10 overflow-hidden px-6 pt-14 sm:px-12 sm:pt-16"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #e6f2ff 26%, #8cc7fb 62%, #52aef9 100%)',
        }}
      >
        {/* paper grain */}
        <div
          className="pointer-events-none absolute inset-0 mask-t-from-10% to-100%"
          style={{ backgroundImage: GRAIN, backgroundSize: '3px 3px', opacity: 0.06 }}
        />

        {/* top: tagline + links */}
        <div className="relative z-10 mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.85fr] lg:gap-14">
          <MotionBlur
            inView={inView}
            delay={0}
            className="text-center lg:text-left flex flex-col justify-between mb-8"
          >
            <div>
              <p className="font-sans text-3xl font-normal leading-[1.1] tracking-tight text-zinc-900 sm:text-4xl">
                Click it.
                <br />
                Feel it.
                <InlineControl src="sunshine" />
              </p>
            </div>

            {/* Super minimal copyright & made by */}
            <div className="mt-5 text-[11px] leading-relaxed text-zinc-700">
              <p>&copy; {new Date().getFullYear()} Clicky.</p>
              <p className="mt-0.5">
                Made with care by{' '}
                <a
                  href="https://umesh.lol"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-zinc-700 transition-colors hover:text-zinc-600 "
                >
                  Umesh Sharma
                </a>
              </p>
              <p>
                Design adapted from{' '}
                <a className="underline" href="https://github.com/Sam721166/stick-it-up">
                  Stick It Up
                </a>{' '}
                by Samiran De.
              </p>
            </div>
          </MotionBlur>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 text-center sm:grid-cols-4 sm:text-left">
            {columns.map((col, ci) => (
              <MotionBlur key={col.title} inView={inView} delay={140 + ci * 80}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map(([label, href, control, rot]) => {
                    const props = {
                      className:
                        'group relative inline-flex items-center py-0.5 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:text-zinc-900',
                    }
                    const content = (
                      <>
                        <span>{label}</span>
                        <span
                          inert
                          aria-hidden="true"
                          className="pointer-events-none absolute left-full top-1/2 ml-2 -translate-y-1/2 opacity-0 scale-0 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100"
                          style={{ transitionTimingFunction: SPRING, rotate: rot + 'deg' }}
                        >
                          <span
                            className={
                              'ck ck-' +
                              (getPreset(control).type === 'Keycap'
                                ? 'key'
                                : getPreset(control).type === 'ArcadeButton'
                                  ? 'arcade'
                                  : control === 'power'
                                    ? 'rocker'
                                    : control === 'mint'
                                      ? 'toggle'
                                      : control === 'studio'
                                        ? 'sensor'
                                        : control)
                            }
                            style={
                              { fontSize: 24, '--ck-color': getPreset(control).color } as CSSProperties
                            }
                          >
                            <span className="ck-top">
                              <span />
                            </span>
                          </span>
                        </span>
                      </>
                    )
                    return (
                      <li key={label}>
                        {href in titles ? (
                          <button
                            type="button"
                            {...props}
                            onClick={() => setModalTab(href as LegalModalTab)}
                          >
                            {content}
                          </button>
                        ) : (
                          <a
                            {...props}
                            href={href}
                            download={href === archive ? 'clicky.tgz' : undefined}
                          >
                            {content}
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </MotionBlur>
            ))}
          </div>
        </div>
        {/* full-bleed wordmark + live stickers */}
        <MotionBlur inView={inView} delay={380} className="relative z-10 -mx-6 mt-14 sm:-mx-12 sm:mt-20">
          <div className="relative select-none" style={{ containerType: 'inline-size' }}>
            <div
              aria-hidden
              className="overflow-hidden whitespace-nowrap text-center font-bold leading-[0.8] tracking-[-0.055em] text-white"
              style={{
                fontSize: '35.5cqw',
                height: '24.5cqw',
                marginBottom: '-3.38cqw',
                textShadow: '0 0.02em 0 rgba(20,90,190,0.25)',
              }}
            >
              Clicky
            </div>
            <span className="sr-only">Clicky</span>

            <DraggableControl
              inView={inView}
              delay={640}
              src="return"
              size={84}
              left="4%"
              top="-6%"
              rot={-12}
            />
            <DraggableControl
              inView={inView}
              delay={720}
              src="cherry"
              size={92}
              left="28%"
              top="52%"
              rot={8}
            />
            <DraggableControl
              inView={inView}
              delay={800}
              src="command"
              size={65}
              left="46%"
              top="-10%"
              rot={-6}
            />
            <DraggableControl
              inView={inView}
              delay={880}
              src="sunshine"
              size={70}
              left="66%"
              top="32%"
              rot={14}
            />
            <DraggableControl
              inView={inView}
              delay={960}
              src="gamepad"
              size={86}
              left="84%"
              top="-4%"
              rot={-10}
            />
          </div>
        </MotionBlur>
      </footer>
      {modalTab && (
        <dialog
          ref={dialog}
          aria-label="Clicky information"
          className="m-auto max-h-[85vh] w-[94%] max-w-xl rounded-3xl border border-zinc-200 bg-white shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-xs"
          onClose={() => setModalTab(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close()
          }}
        >
          <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(titles) as LegalModalTab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={t === modalTab}
                  onClick={() => setModalTab(t)}
                  className="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 aria-pressed:bg-zinc-900 aria-pressed:text-white"
                >
                  {titles[t]}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Close"
              className="size-8 rounded-full text-xl hover:bg-zinc-100"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div className="p-6 text-sm leading-relaxed text-zinc-700">
            {modalTab === 'privacy' ? (
              <p>
                Clicky remembers your sound setting in this browser. The download total combines npm
                reports with website archives and shadcn component requests. To group retries, the
                server uses a salted fingerprint of the network address, client and file for 30 seconds.
                Clicky stores no raw addresses in its counter. Using controls sends no interaction events. Hosting providers
                may process request data such as IP addresses.
              </p>
            ) : modalTab === 'about' ? (
              <p>
                Clicky is a tactile React library by{' '}
                <a className="underline" href="https://umesh.lol">
                  Umesh Sharma
                </a>
                . This site adapts the layout and motion of{' '}
                <a className="underline" href="https://github.com/Sam721166/stick-it-up">
                  Stick It Up by Samiran De
                </a>{' '}
                under the MIT license.
              </p>
            ) : (
              <pre className="whitespace-pre-wrap text-xs">{license}</pre>
            )}
          </div>
        </dialog>
      )}
    </>
  )
}
