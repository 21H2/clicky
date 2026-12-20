import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import {
  Keycap,
  ArcadeButton,
  PushButton,
  Toggle,
  Rocker,
  Fader,
  Dial,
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
} from '@mushe/clicky'
import { writeFileSync, readFileSync } from 'node:fs'
const css = readFileSync(new URL(import.meta.resolve('@mushe/clicky/styles.css')), 'utf8')
const controls = [
  Keycap,
  ArcadeButton,
  PushButton,
  Toggle,
  Rocker,
  Fader,
  Dial,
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
]
const html = controls
  .map((component) =>
    renderToString(
      createElement(component, {
        label: component.name,
        variant: component === PushButton ? 'shutter' : undefined,
        defaultValue: 60,
        defaultChecked: true,
      }),
    ),
  )
  .join(' ')
writeFileSync(
  'build.html',
  '<!doctype html><html lang="en"><meta charset="utf-8"><title>Clicky server preview</title><style>' +
    css +
    '</style><h1>Server-rendered control previews</h1>' +
    html +
    '</html>',
)
console.log('Rendered all 25 controls in React 18')
