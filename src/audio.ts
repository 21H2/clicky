// Frequency, decay time in ms and relative strength of a resonant mode.
type Mode = readonly [hz: number, decay: number, level: number]
// A strike excites the body and adds a short filtered burst of contact noise.
type Strike = readonly [delay: number, noise: number, decay: number, cutoff: number, ...modes: Mode[]]
const voices = {
  micro: [
    [0, 0.31, 1.6, 5900, [1700, 4, 0.13], [3040, 10, 0.08]],
    [5, 0.19, 1.7, 4800, [805, 5, 0.12]],
  ],
  plunger: [
    [0, 0.26, 3, 2900, [362, 7, 0.19]],
    [7, 0.22, 3, 4400, [948, 5, 0.13]],
  ],
  pcb: [[0, 0.34, 1, 6200, [1852, 2, 0.17], [3517, 4, 0.085]]],
  horn: [
    [0, 0.33, 3.5, 2700, [304, 8, 0.15]],
    [9, 0.37, 3.1, 1700, [192, 16, 0.2]],
  ],
  floppy: [
    [0, 0.33, 3, 3800, [631, 7, 0.11]],
    [18, 0.27, 11, 1400, [146, 14, 0.13]],
    [65, 0.34, 5, 3100, [295, 8, 0.16]],
  ],
  doorbell: [
    [0, 0.29, 3, 2100, [542, 6, 0.1]],
    [10, 0.09, 2, 5100, [880, 111, 0.14], [1757, 46, 0.05]],
    [154, 0.07, 2, 3200, [660, 165, 0.11], [1320, 65, 0.064]],
  ],
  call: [
    [0, 0.22, 2, 2350, [339, 6, 0.12]],
    [10, 0.04, 2, 3200, [739, 28, 0.08]],
    [62, 0.02, 2, 1100, [988, 39, 0.085]],
  ],
  hangup: [
    [0, 0.25, 3, 2700, [443, 6, 0.11]],
    [12, 0.06, 2, 2200, [554, 39, 0.09]],
    [67, 0.035, 2, 1800, [370, 34, 0.11]],
  ],
  crt: [
    [0, 0.47, 6, 1230, [147, 25, 0.26]],
    [27, 0.26, 6, 2550, [354, 10, 0.13]],
    [63, 0.16, 7, 870, [98, 25, 0.11]],
  ],
  lever: [
    [0, 0.29, 2, 4050, [854, 8, 0.13]],
    [13, 0.35, 3.2, 3300, [1240, 15, 0.18], [2540, 21, 0.045]],
  ],
  slide: [
    [0, 0.28, 8, 1500],
    [14, 0.29, 2, 3900, [611, 6, 0.15]],
  ],
  three: [
    [0, 0.37, 3, 1900, [414, 8, 0.16]],
    [9, 0.35, 3, 4100, [760, 5, 0.15]],
  ],
  pull: [
    [0, 0.25, 10, 1550],
    [24, 0.44, 4, 2500, [196, 20, 0.21], [882, 12, 0.11]],
  ],
  turbo: [
    [0, 0.37, 4, 2700, [326, 14, 0.14]],
    [13, 0.27, 3, 1400, [256, 9, 0.21]],
    [31, 0.17, 3, 3200],
  ],
  hazard: [
    [0, 0.31, 5, 1800, [385, 9, 0.16]],
    [19, 0.22, 2, 4600, [956, 8, 0.15]],
  ],
  dpad: [
    [0, 0.17, 3, 1600, [248, 8, 0.15]],
    [5, 0.13, 3, 3200, [762, 4, 0.08]],
  ],
  home: [
    [0, 0.27, 1.4, 5300, [1030, 4, 0.15]],
    [4, 0.19, 2.3, 3300, [461, 5, 0.12]],
  ],
  latch: [
    [0, 0.37, 2, 3300, [520, 9, 0.18]],
    [17, 0.32, 4, 2200, [245, 17, 0.19]],
    [29, 0.12, 2, 4200],
  ],
  boot: [
    [0, 0.28, 5, 1800, [144, 18, 0.22]],
    [38, 0.16, 3, 3200, [712, 36, 0.1]],
    [91, 0.07, 2, 6700, [1068, 22, 0.07]],
  ],
  wheel: [[0, 0.14, 1.3, 5300, [1660, 4, 0.095], [2280, 3, 0.045]]],
  phone: [
    [0, 0.24, 2, 2900, [370, 5, 0.14]],
    [8, 0.07, 1.6, 3100, [831, 38, 0.067], [1360, 37, 0.058]],
  ],
  tape: [
    [0, 0.47, 5, 1800, [216, 15, 0.19]],
    [19, 0.34, 4, 3500, [474, 9, 0.14]],
    [38, 0.21, 4, 1100, [168, 16, 0.14]],
  ],
  stick: [[0, 0.25, 3, 900, [279, 11, 0.16], [582, 6, 0.07]]],
  radio: [
    [0, 0.16, 5, 6200, [970, 3, 0.065]],
    [5, 0.13, 4, 4300],
  ],
  fan: [
    [0, 0.37, 3, 2400, [442, 9, 0.21]],
    [10, 0.25, 3, 1900, [211, 10, 0.12]],
  ],
  volume: [[0, 0.14, 1.5, 3900, [572, 5, 0.083]]],
  key: [
    [0, 0.46, 1.9, 5100, [830, 3, 0.118], [2170, 3, 0.11]],
    [5, 0.52, 4, 2630, [343, 7, 0.194], [954, 4, 0.065], [3640, 11, 0.013]],
  ],
  arcade: [
    [0, 0.36, 4, 1600, [178, 13, 0.26], [489, 10, 0.17]],
    [12, 0.46, 1, 6200, [1470, 5, 0.12]],
    [19, 0.12, 2, 2000, [280, 9, 0.13]],
  ],
  power: [
    [0, 0.31, 1, 6400, [1260, 7, 0.09]],
    [5, 0.24, 2, 3500, [545, 8, 0.21], [2047, 24, 0.054], [3420, 16, 0.03]],
  ],
  emergency: [
    [0, 0.52, 7, 850, [98, 42, 0.31], [235, 22, 0.16]],
    [18, 0.42, 5, 2300, [405, 13, 0.13]],
    [32, 0.18, 4, 1800, [187, 18, 0.11]],
  ],
  pad: [[0, 0.43, 9, 590, [154, 32, 0.37], [342, 14, 0.095], [685, 5, 0.04]]],
  transport: [
    [0, 0.33, 3, 2400, [380, 11, 0.2]],
    [17, 0.26, 3, 4900, [867, 6, 0.1]],
    [39, 0.43, 4, 2100, [216, 18, 0.23], [653, 10, 0.11]],
    [49, 0.18, 2, 3600],
  ],
  bell: [
    [0, 0.25, 2, 3800, [306, 13, 0.12]],
    [6, 0.12, 2, 6200, [1195, 148, 0.116], [1872, 85, 0.059], [2642, 56, 0.026], [1201, 95, 0.046]],
  ],
  shutter: [
    [0, 0.35, 1, 4200, [895, 5, 0.1]],
    [8, 0.45, 7, 5400, [380, 11, 0.13]],
    [21, 0.23, 8, 1500],
    [59, 0.56, 4, 3400, [610, 7, 0.16], [1720, 3, 0.12]],
    [74, 0.34, 6, 1500, [269, 14, 0.13]],
  ],
  gamepad: [
    [0, 0.32, 2, 2450, [626, 7, 0.18], [1268, 4, 0.14]],
    [3, 0.18, 2, 1400, [299, 8, 0.145]],
  ],
  gel: [[0, 0.18, 4, 700, [290, 23, 0.27], [555, 9, 0.06]]],
  sensor: [
    [0, 0.21, 1.8, 3600, [432, 6, 0.17], [1680, 3, 0.09]],
    [3, 0.13, 2, 1700, [233, 7, 0.1]],
  ],
  eject: [
    [0, 0.32, 2.8, 4500, [1190, 6, 0.12]],
    [24, 0.29, 7, 1300, [148, 18, 0.18]],
    [55, 0.14, 2.2, 2950],
  ],
  ignition: [
    [0, 0.42, 4, 1100, [165, 16, 0.25]],
    [14, 0.22, 1.5, 7100, [820, 4, 0.12]],
    [23, 0.28, 4, 2200, [286, 10, 0.19]],
  ],
  pop: [[0, 0.12, 2, 3700, [439, 19, 0.33], [930, 6, 0.08]]],
  silent: [
    [0, 0.19, 4, 4300],
    [7, 0.34, 1.3, 6300, [1512, 3, 0.18], [2980, 5, 0.05]],
  ],
  flight: [
    [0, 0.32, 2, 2900, [613, 8, 0.21]],
    [17, 0.46, 2, 6300, [870, 9, 0.15], [2620, 28, 0.08]],
    [23, 0.15, 3, 2400],
  ],
  throttle: [
    [0, 0.32, 9, 1700, [216, 7, 0.08]],
    [6, 0.1, 9, 540, [118, 16, 0.14]],
  ],
  flaps: [
    [0, 0.27, 6, 3500, [410, 8, 0.14]],
    [10, 0.4, 3, 1450, [174, 21, 0.25], [1280, 9, 0.07]],
  ],
  toggle: [
    [0, 0.22, 1.5, 5300, [1050, 3, 0.09]],
    [5, 0.23, 2, 2800, [580, 7, 0.17]],
  ],
  rocker: [
    [0, 0.31, 2, 3000, [550, 6, 0.13]],
    [11, 0.52, 3, 3600, [264, 8, 0.2], [1414, 7, 0.14]],
    [16, 0.24, 2, 4100],
  ],
  dial: [[0, 0.21, 1, 5300, [1240, 3, 0.11], [455, 6, 0.076]]],
  fader: [
    [0, 0.21, 12, 1100],
    [5, 0.095, 9, 2000, [210, 8, 0.037]],
  ],
  lift: [
    [0, 0.19, 2, 2800, [512, 6, 0.081]],
    [3, 0.36, 2.4, 3900, [1440, 4, 0.052], [716, 4, 0.08]],
  ],
  spring: [
    [0, 0.23, 3, 2300, [295, 6, 0.105]],
    [9, 0.16, 3, 3200, [633, 6, 0.059], [2061, 20, 0.02]],
  ],
} as const satisfies Record<string, readonly Strike[]>
type Voice = keyof typeof voices
export type ButtonVariant = Exclude<
  Voice,
  | 'key'
  | 'arcade'
  | 'toggle'
  | 'rocker'
  | 'dial'
  | 'fader'
  | 'spring'
  | 'lift'
  | 'silent'
  | 'flight'
  | 'throttle'
  | 'flaps'
  | 'latch'
  | 'micro'
  | 'plunger'
  | 'lever'
  | 'three'
  | 'slide'
  | 'turbo'
  | 'hazard'
  | 'pull'
  | 'dpad'
  | 'boot'
  | 'wheel'
  | 'phone'
  | 'tape'
  | 'stick'
  | 'radio'
  | 'fan'
  | 'volume'
>
const jitter = (amount: number) => 1 + (Math.random() * 2 - 1) * amount
const previous = new Map<Voice, number>()

export function renderSound(voice: Voice, rate: number, pitch = 1, gain = 1) {
  // Cycle between different contact points and vary the force of each strike.
  const position = ((previous.get(voice) ?? 0) + 1 + Math.floor(Math.random() * 4)) % 5
  previous.set(voice, position)
  const strike = (position - 2) / 2
  const tuning = pitch * (1 + strike * (voice === 'bell' ? 0.006 : 0.055)) * jitter(0.017)
  const level = voice === 'bell' || voice === 'emergency' || voice === 'gel' ? 0.78 : 1
  const strength = gain * level * jitter(0.13)
  const length = voice === 'bell' || voice === 'doorbell' ? 0.78 : voice === 'emergency' ? 0.25 : 0.17
  const out = new Float32Array(Math.ceil(length * rate))
  const events: readonly Strike[] = voices[voice]
  for (const [delay, noise, decay, cutoff, ...modes] of events) {
    const start = Math.round((delay * jitter(0.12) * rate) / 1000)
    const duration = jitter(0.15)
    const alpha = 1 - Math.exp((-2 * Math.PI * cutoff * (1 + 0.23 * strike)) / rate)
    let low = 0,
      slower = 0
    const step = Math.exp(-1000 / (rate * decay * duration))
    let amp = noise * jitter(0.18) * strength
    for (let i = start; i < out.length && amp > 0.0001; i++) {
      low += alpha * (Math.random() * 2 - 1 - low)
      slower += 0.12 * (low - slower)
      out[i] += amp * (low - 0.62 * slower)
      amp *= step
    }
    // Let the key housing resonate briefly with the random impact.
    if (
      voice === 'key' ||
      voice === 'rocker' ||
      voice === 'lift' ||
      voice === 'arcade' ||
      voice === 'gamepad'
    ) {
      let a = 0,
        b = 0
      const r = Math.exp(-1 / (rate * 0.0019))
      const feedback = 2 * r * Math.cos((2 * Math.PI * (voice === 'lift' ? 1540 : 730) * tuning) / rate)
      const end = Math.min(out.length, start + Math.ceil(rate * 0.023))
      for (let i = start; i < end; i++) {
        const t = (i - start) / rate
        const v =
          feedback * a -
          r * r * b +
          Math.sin((2 * Math.PI * 770) / rate) *
            Math.sqrt(48000 / rate) *
            0.032 *
            strength *
            noise *
            (Math.random() * 2 - 1) *
            Math.exp(-t * 170)
        b = a
        a = v
        out[i] += v
      }
    }
    for (const [hz, ms, level] of modes) {
      const fall = Math.exp(-1000 / (rate * ms * duration))
      const omega = (2 * Math.PI * hz * tuning) / rate
      let phase = 0
      let mag = level * strength * jitter(0.14)
      for (let i = start; i < out.length && mag > 0.0001; i++) {
        const t = (i - start) / rate
        // Rubber changes pitch as it deforms. Metal mostly holds its pitch.
        if (voice === 'pad') phase += omega * (1 + 1.5 * Math.exp(-t * 240))
        else if (voice === 'pop') phase += omega * (0.45 + 2.2 * Math.exp(-t * 170))
        else if (voice === 'gel') phase += omega * (1.85 - 1.2 * Math.exp(-t * 84))
        else phase += omega
        out[i] += mag * Math.sin(phase)
        mag *= fall
      }
    }
  }
  return out
}
let context: AudioContext | undefined
export function play(voice: Voice, pitch = 1, gain = 1) {
  if (typeof AudioContext === 'undefined') return
  try {
    const ctx = (context ??= new AudioContext({ latencyHint: 'interactive' }))
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const data = renderSound(voice, ctx.sampleRate, pitch, gain)
    const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
    buffer.copyToChannel(data, 0)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start()
  } catch {
    /* Audio can be unavailable in embedded web views. */
  }
}
