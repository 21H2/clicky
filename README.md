# Clicky

[![npm](https://img.shields.io/npm/v/@mushe/clicky)](https://www.npmjs.com/package/@mushe/clicky)
[![CI](https://github.com/21H2/clicky/actions/workflows/ci.yml/badge.svg)](https://github.com/21H2/clicky/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/21H2/clicky/blob/main/LICENSE)

Give a React interface the travel of a mechanical key, the snap of a phone switch or the resistance of a cockpit lever. **17 components, 61 presets** and optional Web Audio sounds. The [sound check](https://clicky.umesh.lol/#sound-check) lets you hear the difference between a key bottoming out, a shutter snapping and a desk bell ringing. Clicky synthesizes 74 sounds on demand. No samples, animation runtime or network requests in the library.

[Try the gallery](https://clicky.umesh.lol/controls/) · [Explore the source](https://clicky.umesh.lol/components/silent-switch/) · [npm](https://www.npmjs.com/package/@mushe/clicky)

[Watch the demo](https://x.com/mushecodes/status/2134754935749455908)

![Clicky gallery with glass, metal and silicone controls](https://raw.githubusercontent.com/21H2/clicky/main/public/screenshots/gallery.png)

Upgrading from 0.3.0? Review the [removed exports](./CHANGELOG.md#040) before upgrading. To test a local build in another project, run `npm install /absolute/path/to/clicky/public/clicky.tgz` there after building.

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
| Switch | [Toggle](https://clicky.umesh.lol/components/toggle/), [Rocker](https://clicky.umesh.lol/components/rocker/), [SilentSwitch](https://clicky.umesh.lol/components/silent-switch/) | `checked` or `defaultChecked` and `onChange(boolean)`. Click or press Space. SilentSwitch also accepts a swipe. |
| Continuous | [Dial](https://clicky.umesh.lol/components/dial/), [Fader](https://clicky.umesh.lol/components/fader/), [Throttle](https://clicky.umesh.lol/components/throttle/) | `value` or `defaultValue` and `onChange(number)`. Drag, use arrows or Page Up/Down. Home and End select 0 and 100. |
| Stepped | [Flaps](https://clicky.umesh.lol/components/flaps/) | Same range API, snapping to 0, 25, 50, 75 and 100. |
| Power | [Latch](https://clicky.umesh.lol/components/latch/), [HoldPower](https://clicky.umesh.lol/components/hold-power/) | Switch props. Latch stays down with an LED. HoldPower needs a sustained press for `holdMs` (default 750). Releasing early cancels. |
| Music | [ClickWheel](https://clicky.umesh.lol/components/click-wheel/), [Cassette](https://clicky.umesh.lol/components/cassette/) | Spin the wheel to change level. `onAction` reports select, previous, next, menu or play. The cassette accepts `value` or `defaultValue` and `onChange` with rewind, play, pause or stop. |
| Input | [PointStick](https://clicky.umesh.lol/components/point-stick/) | Drag to move, release to center or tap to press. |
| Web actions | [WebButton](https://clicky.umesh.lol/components/web-button/) | Choose from ten finishes. Accepts native button props, children and a ref. |
| Dashboard | [HazardSwitch](https://clicky.umesh.lol/components/hazard-switch/) | Use switch props for the hazard light. |

### Web buttons

```tsx
import { WebButton } from '@mushe/clicky'
import '@mushe/clicky/styles.css'

export function SaveChanges() {
  return <WebButton type="submit" variant="graphite" size={44} sound>Save changes</WebButton>
}
```

Press a sample to load its variant in the editor. A custom label stays in place while you compare styles.

```tsx
<WebButton variant="prism" size={72} onClick={addToCart}>+ Add to cart</WebButton>
```

Prism uses an original pixel typeface embedded in the stylesheet. The label is real text. Characters outside the font’s Latin set use the browser’s fallback font. The light moves around the rim when you hover, focus or activate the button. The demo is a visual control. Connect your own cart handler with `onClick`.

Available variants are `prism`, `trace`, `liquid-glass` (default), `graphite`, `magnetic`, `chrome`, `aqua`, `jelly`, `console` and `candy`.

Liquid glass blurs the backdrop and ripples from the point of contact. Magnetic pulls the label and arrow toward the pointer. Motion follows the device’s reduced-motion preference. WebButton defaults to `type="button"`. Use `onClick` for actions. The visible text provides its accessible name. Set `size` to a minimum height in pixels or a CSS length. The width follows the content. Check contrast if you customize the color.

In the [gallery](https://clicky.umesh.lol/controls/), each web button has its own tile. Other controls group related presets in a variant selector. Open the tile’s arrow to customize the selected preset and copy the example.

Use `<Keycap label="D" variant="sculpted">D</Keycap>` for the ivory key. Classic keys keep their centered legend.

Use `travel="short"`, `"medium"` or `"deep"` to tune button travel. The Dial variants are `studio`, `volume`, `radio` and `fan`. The fan uses six steps from off through speed five.

Hardware controls require a descriptive `label`. Include visible button text in the accessible name. Use `size` (80 by default, pixels or CSS length), `color`, `className`, `disabled` and `sound` (off by default). With controlled state, update the prop in your change handler. Sound needs browser support and a user gesture. Offer a mute option and keep feedback visible.

`PushButton` requires a `variant`. Choose `power`, `transport`, `emergency`, `bell`, `shutter`, `gamepad`, `pad`, `gel`, `sensor`, `ignition`, `eject`, `home`, `pop`, `horn`, `pcb`, `floppy`, `doorbell`, `call`, `hangup` or `crt`. These controls simulate hardware. The sensor has no biometric functionality and the silent switch only changes application state.

![Dials, switches and studio controls](https://raw.githubusercontent.com/21H2/clicky/main/public/screenshots/hardware.png)

## Run the examples

In a checkout with Node 24 and npm, run the following from the project root. The examples consume the locally packed archive.

```sh
npm ci
npm ci --prefix api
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
