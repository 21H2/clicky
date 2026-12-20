# Clicky

[![npm](https://img.shields.io/npm/v/@mushe/clicky)](https://www.npmjs.com/package/@mushe/clicky)
[![CI](https://github.com/21H2/clicky/actions/workflows/ci.yml/badge.svg)](https://github.com/21H2/clicky/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/21H2/clicky/blob/main/LICENSE)

Give a React interface the travel of a mechanical key, the snap of a phone switch or the resistance of a cockpit lever. **25 components, 60 presets** and optional Web Audio sounds. Each sound is synthesized on interaction. No samples, animation runtime or network requests in the library.

[Try the gallery](https://clicky.umesh.lol/controls/) · [Explore the source](https://clicky.umesh.lol/components/silent-switch/) · [npm](https://www.npmjs.com/package/@mushe/clicky)

![Clicky gallery with glass, metal and silicone controls](https://raw.githubusercontent.com/21H2/clicky/main/public/screenshots/gallery.png)

This guide covers 0.3.0. While the [npm version](https://www.npmjs.com/package/@mushe/clicky) or hosted registry is older, use the local build below. To install the checkout in another project, run `npm install /absolute/path/to/clicky/public/clicky.tgz` there after building.

## Start with npm

Use React and React DOM 18 or 19, an ESM build and a bundler that supports CSS imports. TypeScript declarations are included.

```sh
npm install @mushe/clicky
```

```tsx
'use client'
import { useState } from 'react'
import { SilentSwitch, PushButton } from '@mushe/clicky'
import '@mushe/clicky/styles.css'

export default function Desk() {
  const [silent, setSilent] = useState(true)
  const [hits, setHits] = useState(0)
  return (
    <section>
      <SilentSwitch label="Silent mode" checked={silent} onChange={setSilent} />
      <PushButton variant="pop" label="Pop bubble" sound={!silent}
        onPress={() => setHits(n => n + 1)} />
      <output>{hits} pops</output>
    </section>
  )
}
```

In Next.js App Router, keep event handlers in a client component. You can import the CSS once from your root layout. In Vite, import it once from your entry point.

## Install one component with shadcn

From an initialized shadcn project, install by URL. Each item includes a component, shared CSS and the shared audio engine. If you already edited the shared files, review the CLI diff before overwriting them.

```sh
npx shadcn@latest add https://clicky.umesh.lol/r/throttle.json
```

```tsx
import { Throttle } from '@/components/clicky-throttle'

export default function Panel() {
  return <Throttle label="Thrust" defaultValue={40} color="#ffc800" />
}
```

Use your configured components alias. The local copy imports its stylesheet automatically. The [registry index](https://clicky.umesh.lol/r/registry.json) lists all item names. Each guide also lets you copy the files manually.

## Control guide

| Family | Guides | Behavior |
| --- | --- | --- |
| Press | [Keycap](https://clicky.umesh.lol/components/keycap/), [ArcadeButton](https://clicky.umesh.lol/components/arcade-button/), [PushButton](https://clicky.umesh.lol/components/push-button/) | `onPress()`, optional `children`. Space and Enter activate. |
| Switch | [Toggle](https://clicky.umesh.lol/components/toggle/), [Rocker](https://clicky.umesh.lol/components/rocker/), [SilentSwitch](https://clicky.umesh.lol/components/silent-switch/), [FlightSwitch](https://clicky.umesh.lol/components/flight-switch/) | `checked` or `defaultChecked` and `onChange(boolean)`. Click or press Space. The last two also accept a swipe. |
| Continuous | [Dial](https://clicky.umesh.lol/components/dial/), [Fader](https://clicky.umesh.lol/components/fader/), [Throttle](https://clicky.umesh.lol/components/throttle/) | `value` or `defaultValue` and `onChange(number)`. Drag, use arrows or Page Up/Down. Home and End select 0 and 100. |
| Stepped | [Flaps](https://clicky.umesh.lol/components/flaps/) | Same range API, snapping to 0, 25, 50, 75 and 100. |
| Power | [Latch](https://clicky.umesh.lol/components/latch/), [HoldPower](https://clicky.umesh.lol/components/hold-power/) | Switch props. Latch stays down with an LED. HoldPower needs a sustained press for `holdMs` (default 750). Releasing early cancels. |
| Music | [ClickWheel](https://clicky.umesh.lol/components/click-wheel/), [Cassette](https://clicky.umesh.lol/components/cassette/) | Spin the wheel to change level. `onAction` reports select, previous, next, menu or play. The cassette accepts `value` or `defaultValue` and `onChange` with rewind, play, pause or stop. |
| Input | [PhonePad](https://clicky.umesh.lol/components/phone-pad/), [PointStick](https://clicky.umesh.lol/components/point-stick/) | The pad sends one character to `onPress`. The stick reports a tap via `onPress` or an offset from −1 to 1 via `onMove(x,y)`. Release to center. |
| Mechanical keys | [MicroSwitch](https://clicky.umesh.lol/components/micro-switch/) | Choose the leaf lever or plunger and handle `onPress`. |
| Selectors | [LeverSwitch](https://clicky.umesh.lol/components/lever-switch/), [SlideSwitch](https://clicky.umesh.lol/components/slide-switch/), [ThreeWayRocker](https://clicky.umesh.lol/components/three-way-rocker/) | Three stops at 0, 50 (off) and 100. Space cycles. Use the range API. |
| Dashboard and PC | [PullSwitch](https://clicky.umesh.lol/components/pull-switch/), [TurboSwitch](https://clicky.umesh.lol/components/turbo-switch/), [HazardSwitch](https://clicky.umesh.lol/components/hazard-switch/) | Use switch props for the pull knob, PC turbo key and hazard light. |
| Gamepad | [DPad](https://clicky.umesh.lol/components/d-pad/) | `onPress` reports up, right, down or left. Arrow keys activate a direction. |

Use `travel="short"`, `"medium"` or `"deep"` to tune button travel. The Dial variants are `studio`, `volume`, `radio` and `fan`. The fan uses six steps from off through speed five.

All controls require a descriptive `label`. Include visible button text in the accessible name. Use `size` (80 by default, pixels or CSS length), `color`, `className`, `disabled` and `sound` (off by default). With controlled state, update the prop in your change handler. Sound needs browser support and a user gesture. Offer a mute option and keep feedback visible.

`PushButton` requires a `variant`. Choose `power`, `transport`, `emergency`, `bell`, `shutter`, `gamepad`, `pad`, `gel`, `sensor`, `ignition`, `eject`, `home`, `pop`, `horn`, `pcb`, `floppy`, `doorbell`, `call`, `hangup` or `crt`. These controls simulate hardware. The sensor has no biometric functionality and the silent switch only changes application state.

![Mechanical panel switches, PCB contacts and vintage computer buttons](https://raw.githubusercontent.com/21H2/clicky/main/public/screenshots/hardware.png)

## Run the examples

In a checkout with Node 24 and npm, run the following from the project root. The examples consume the locally packed archive.

```sh
npm ci
npm run build
npm run test:examples
npm run preview
```

- [React 18](https://github.com/21H2/clicky/tree/main/examples/react) renders every component into `examples/react/build.html` for a static preview.
- [Vite](https://github.com/21H2/clicky/tree/main/examples/vite) links a dial and fader. Run `npm --prefix examples/vite run dev`.
- [Next.js](https://github.com/21H2/clicky/tree/main/examples/next) uses client state and a sound switch. Run `npm --prefix examples/next run dev`.

![Clicky landing page](https://raw.githubusercontent.com/21H2/clicky/main/public/screenshots/home.png)

## Development and attribution

[Contributing](https://github.com/21H2/clicky/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/21H2/clicky/blob/main/CHANGELOG.md) · [Third-party notices](https://clicky.umesh.lol/notices.txt)

Clicky by [Umesh Sharma](https://umesh.lol). The showcase adapts [Stick It Up](https://github.com/Sam721166/stick-it-up) by Samiran De. [MIT license](https://github.com/21H2/clicky/blob/main/LICENSE), copyright © 2026 Samiran De and © 2026 Umesh Sharma for original contributions.
