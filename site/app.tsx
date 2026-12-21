import Footer from './footer'
import githubMark from './github.svg'
import { useEffect, useState } from 'react'
import Downloads from './downloads'
import { galleryUrl, docsUrl, homeUrl, offline } from './controls'
import { ComponentPage, type RegistryFile } from './component'
import { Links } from './links'
import { Volume2, VolumeX, Menu, X } from 'lucide-react'
import { Control, CopyButton, DownloadLink, Explore, Session, presets } from './controls'
import Folder from './folder'
import Bento from './bento'
import Gallery, { tileCount } from './gallery'

const pieces = [
  ['escape', -20, 76, 16],
  ['power', -24, 90, 26],
  ['mix', -12, 62, 20],
  ['studio', 16, 84, 14],
  ['gamepad', 17, 81, 28],
  ['bell', 10, 83, 18],
] as const
const headline = [
  'Give',
  'your',
  'website',
  { name: 'command', size: '.8em' },
  'the',
  'kind',
  'of',
  { name: 'mint', size: '.71em' },
  'controls',
  'that',
  'people',
  'can’t',
  'stop',
]
function Hero() {
  return (
    <div
      className="hero relative w-full overflow-hidden"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || e.buttons || (e.target as HTMLElement).closest('.ck')) return
        const b = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', String((e.clientX - b.x) / b.width - 0.5))
        e.currentTarget.style.setProperty('--my', String((e.clientY - b.y) / b.height - 0.5))
      }}
    >
      <div className="pieces pointer-events-none absolute inset-0 z-20">
        {pieces.map(([name, rotate, size, depth], i) => (
          <div
            key={name}
            className={'piece ' + name}
            style={{
              translate: 'calc(var(--mx, 0) * ' + depth + 'px) calc(var(--my, 0) * ' + depth + 'px)',
              animationDelay: 400 + (i % 3) * 100 + 'ms',
            }}
          >
            <div style={{ animationDelay: i * 0.6 + 's', animationDuration: 5 + (i % 3) + 's' }}>
              <div style={{ rotate: rotate + 'deg' }}>
                <Control name={name} size={'clamp(43px, ' + size / 14.4 + 'vw, ' + size + 'px)'} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <section className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 pb-24 pt-16 mt-15 text-center md:pt-24">
        <h1
          aria-label="Give your website the kind of controls that people can’t stop clicking."
          className="font-sans font-normal leading-[1.1] tracking-tight text-zinc-900"
        >
          {headline.map((token, i) => (
            <span
              key={i}
              className={typeof token === 'string' ? 'word' : 'inline-piece'}
              style={{ animationDelay: 80 + i * 48 + 'ms' }}
            >
              {typeof token === 'string' ? token : <Control {...token} />}
            </span>
          ))}
          <span className="word whitespace-nowrap" style={{ animationDelay: '710ms' }}>
            clicking.{' '}
            <span className="inline-piece" style={{ animationDelay: '770ms' }}>
              <Control name="cherry" size=".81em" />
            </span>
          </span>
        </h1>
        <div className="actions mt-14">
          <CopyButton />
          <Explore />
        </div>
        <a className="mt-[78px] text-xs text-neutral-500" href={galleryUrl}>
          <div className="mini-keys" aria-hidden="true">
            {['C', 'L', 'K'].map((k) => (
              <span key={k}>{k}</span>
            ))}
          </div>
          <strong className="text-neutral-800 font-medium text-sm">{presets.length}</strong> tactile
          presets for React
        </a>
      </section>
    </div>
  )
}
function ViewSource({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={compact ? 'source-link source-compact' : 'source-link'}
      href="https://github.com/21H2/clicky"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="View source on GitHub (opens in a new tab)"
      title="View source on GitHub"
    >
      <img src={githubMark} width="17" height="17" alt="" />
      {!compact && 'View source'}
    </a>
  )
}

function Header({
  sound,
  toggle,
  home,
}: {
  sound: boolean
  toggle: () => void
  home: boolean
}) {
  const [open, setOpen] = useState(false)
  const [scroll, setScroll] = useState(0)
  useEffect(() => {
    let last = scrollY
    function move() {
      setScroll(scrollY < 25 ? 0 : scrollY > last && scrollY > 95 ? 2 : 1)
      last = scrollY
    }
    window.addEventListener('scroll', move)
    return () => window.removeEventListener('scroll', move)
  }, [])
  return (
    <header
      className={
        (scroll && !open ? 'scrolled ' : '') +
        (scroll === 2 && !open ? 'away ' : '') +
        (!home ? 'bordered' : '')
      }
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between">
        <a
          href={homeUrl}
          className="brand flex items-center gap-2.5 text-lg font-semibold tracking-tight"
          onClick={() => {
            setOpen(false)
            window.scrollTo(0, 0)
          }}
        >
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="8" fill="#d6ff45" />
            <path
              fill="#131313"
              d="M11 10h3v2h3v2h3v2h3v2h3v2h-8l5 8-4 2-5-9-4 5V10zM5 13h3v2H5zM7 6h2v2H7zM13 4h2v4h-2zM18 8h3v2h-3zM5 18h3v2H5z"
            />
          </svg>
          Clicky
        </a>
        <div className={'nav-links ' + (open ? 'open' : '')} onClick={() => setOpen(false)}>
          {!home && <a href={homeUrl}>Home</a>}
          <a className={!home ? 'selected' : ''} href={galleryUrl}>
            Controls {!home && <small>{tileCount}</small>}
          </a>
          <a href={docsUrl}>Docs</a>
          <DownloadLink>Download</DownloadLink>
          <ViewSource />
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5">
          {!offline && <Downloads />}
          <ViewSource compact />
          <button className="dark-button sound" onClick={toggle} aria-pressed={sound}>
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Sound {sound ? 'on' : 'off'}
          </button>
          <button
            className="md:hidden p-1"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
    </header>
  )
}
function SoundCheck({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  return (
    <section id="sound-check" className="mx-auto max-w-6xl px-6 pt-12 pb-24 text-center scroll-mt-12">
      <h2 className="text-4xl sm:text-5xl tracking-tight">Sound check.</h2>
      <p className="mx-auto max-w-xl mt-5 text-lg sm:text-xl text-zinc-600">
        Try a soft drum pad, a double shutter click and a ringing desk bell. Hold a key to hear the
        spring when you let go.
      </p>
      <div className="flex flex-wrap gap-y-6 my-10 max-w-[840px] mx-auto justify-center">
        {[
          'escape',
          'cherry',
          'pilot',
          'mint',
          'gain',
          'balance',
          'standby',
          'play',
          'emergency',
          'bell',
          'shutter',
          'gamepad',
          'drum-pad',
          'gel',
          'silent',
          'touch-id',
          'eject',
          'engine-start',
          'bubble',
          'sculpted',
          'throttle',
          'flaps',
        ].map((name, i) => (
          <div className="w-1/3 sm:w-1/4 md:w-[14.285%]" key={name}>
            <div className="grid place-items-center h-20">
              <Control
                name={name}
                size={
                  i === 5
                    ? 'clamp(34px,7vw,48px)'
                    : i === 3 || ['gel', 'silent', 'throttle', 'flaps'].includes(name)
                      ? 42
                      : 58
                }
              />
            </div>
            <span className="text-xs text-zinc-600">
              {
                [
                  'Keycap',
                  'Arcade',
                  'Rocker',
                  'Toggle',
                  'Dial',
                  'Fader',
                  'Standby',
                  'Play',
                  'Stop',
                  'Bell',
                  'Shutter',
                  'Gamepad',
                  'Drum pad',
                  'Gel',
                  'Silent',
                  'Sensor',
                  'Eject',
                  'Ignition',
                  'Bubble',
                  'Flight',
                  'Throttle',
                  'Flaps',
                ][i]
              }
            </span>
          </div>
        ))}
      </div>
      <button className="dark-button" onClick={toggle}>
        {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        {sound ? 'Mute sounds' : 'Enable sounds'}
      </button>
    </section>
  )
}
export function App({ path, files = [] }: { path: string; files?: RegistryFile[] }) {
  const [page, navigate] = useState('')
  const [sound, setSound] = useState(true)
  const component = path.startsWith('/components/') ? path.split('/')[2] : ''
  const gallery =
    path === '/controls/' || (offline && ['#controls', '#docs', '#props', '#license'].includes(page))
  const home = !component && !gallery
  useEffect(() => {
    try {
      setSound((localStorage.getItem('clicky-sound') ?? localStorage.getItem('clicki-sound')) !== 'off')
    } catch {}
    function update() {
      const hash = location.hash
      if (!offline && path === '/' && ['#controls', '#docs', '#license', '#props'].includes(hash)) {
        location.replace('/controls/' + (hash === '#controls' ? '' : hash))
        return
      }
      navigate(hash)
    }
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [path])
  useEffect(() => {
    if (!page) return
    if (offline)
      document.title = home ? 'Clicky — Tactile presets for React' : 'Controls & Docs — Clicky'
    const dest = document.getElementById(page.slice(1))
    if (dest) dest.scrollIntoView()
    else if (offline) window.scrollTo(0, 0)
  }, [page, home])
  const toggle = () => {
    try {
      localStorage.setItem('clicky-sound', sound ? 'off' : 'on')
    } catch {}
    setSound(!sound)
  }
  return (
    <Session.Provider value={{ sound }}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header home={home} sound={sound} toggle={toggle} />
      <main id="main" tabIndex={-1} className="overflow-x-clip">
        {home ? (
          <>
            <Hero />
            <Folder />
            <Bento />
            <Links />
            <SoundCheck sound={sound} toggle={toggle} />
            <section className="end-section">
              <h2>Ready to make your UI click?</h2>
              <div className="actions mt-10">
                <Explore />
                <CopyButton />
              </div>
              {['standby', 'shutter', 'drum-pad', 'play'].map((name) => (
                <div className="end-control" key={name}>
                  <Control name={name} size="clamp(40px,6vw,80px)" />
                </div>
              ))}
            </section>
          </>
        ) : component ? (
          <ComponentPage slug={component} files={files} />
        ) : (
          <Gallery />
        )}
      </main>
      <Footer />
    </Session.Provider>
  )
}
