# Changelog

## 0.4.1

- Rebuilt the Web Audio engine with 74 synthesized sounds. Each WebButton finish has its own sound, from Prism’s pixel chime to Liquid Glass’s droplet and ringing rim.
- Added distinct switch directions, key releases, cassette actions and slider stops. Repeated hits vary in timing, contact and resonance.
- Smoothed rapid presses and made the gallery mute control fade out active sounds. The React API is unchanged and sound remains opt-in.

## 0.4.0

- Added WebButton with ten individually browsable finishes, a live label editor, optional sound and native form support. Prism includes the original Clicky Pixel typeface.
- Added the sculpted Keycap variant and refreshed the gallery with 61 presets across 17 React components.
- **Breaking change** Removed DPad, FlightSwitch, LeverSwitch, MicroSwitch, PhonePad, PullSwitch, SlideSwitch, ThreeWayRocker and TurboSwitch from the package and shadcn registry. Projects using those imports should stay on 0.3.0 until they migrate.

## 0.3.0

- Added SilentSwitch, FlightSwitch, Throttle and Flaps, plus sensor, eject, ignition and pop variants for PushButton. The gallery now has 60 presets.
- Added ClickWheel, PhonePad, Cassette, PointStick, Latch, HoldPower, a home key, and three dial finishes. Added adjustable travel, LEDs, 34 new synthesized sound profiles, directional switch gestures and a stepped vertical slider.
- Added exposed-pin microswitches, three-way selectors, a pull knob, D-pad, PC Turbo and dashboard hazard switches. New push button variants include a horn, PCB switch, floppy disk eject, doorbell, phone keys and CRT power.
- Added individual shadcn installs, copyable source, typed ESM consumption examples and package checks.
- Prerendered the gallery and individual guides. Added social cards, search metadata, a sitemap and accessibility checks.
- Routed global demo counts through a same-origin server endpoint with rate handling. The published library has no counter integration.
- Retained the original MIT notice and documented third-party licenses.

## 0.2.4

Previous npm release. See the [published package](https://www.npmjs.com/package/@mushe/clicky/v/0.2.4) for that version.
