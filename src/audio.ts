// All times below are milliseconds. No samples, network requests or audio on mount.
export type ButtonVariant =
  | 'power'
  | 'emergency'
  | 'pad'
  | 'transport'
  | 'bell'
  | 'shutter'
  | 'gamepad'
  | 'gel'
  | 'sensor'
  | 'eject'
  | 'ignition'
  | 'pop'
  | 'home'
  | 'horn'
  | 'pcb'
  | 'floppy'
  | 'doorbell'
  | 'call'
  | 'hangup'
  | 'crt'

const tau = 2 * Math.PI
const random = (spread: number) => 1 + (Math.random() * 2 - 1) * spread

function synth(rate: number, pitch: number, gain: number, touch: number) {
  const ms = rate / 1000
  let data = new Float32Array(Math.ceil(ms * 120))
  let length = 0
  // A firmer strike excites the rim and shortens the movement. Keep the
  // tuning of chimes and chords stable across consecutive presses.
  const strength = gain * (1 + touch * 0.075) * random(0.025)
  const surface = (1 + touch * 0.12) * random(0.055)
  const motion = 1 - touch * 0.09
  function span(at: number, duration: number) {
    const first = Math.round(at * ms)
    const n = Math.round(duration * ms)
    length = Math.max(length, first + n)
    if (length > data.length) {
      const larger = new Float32Array(Math.max(length, Math.round(ms * 480)))
      larger.set(data)
      data = larger
    }
    return [first, n]
  }

  // A pitched body, optionally flexing towards a second frequency. The pitch
  // envelope settles much faster than the amplitude, as on a struck membrane.
  function tone(
    at: number,
    hz: number,
    duration: number,
    volume: number,
    end = hz,
    attack = 0.45,
    shape: 'sine' | 'pulse' | 'reed' | 'bend' | 'motor' = 'sine',
  ) {
    const [start, n] = span(at * motion, hz === end ? duration : duration * motion)
    const fade = 1 / Math.max(1, attack * motion * ms)
    const step = (tau * pitch) / rate
    let angle = 0
    const amp = volume * random(0.07)
    for (let i = 0; i < n; i++) {
      const x = i / n
      const y = 1 - x
      const glide = shape === 'motor' ? y * y : y ** 6
      const wobble =
        shape === 'bend'
          ? 1 + 0.25 * Math.sin(x * 7 * Math.PI) * y * y
          : shape === 'motor'
            ? 1 + 0.035 * Math.sin(angle / 6) + 0.012 * Math.sin(angle / 1.7)
            : 1
      angle += step * (end + (hz - end) * glide) * wobble
      const sine = Math.sin(angle)
      let wave = sine
      if (shape === 'pulse') wave = 0.83 * sine + 0.26 * Math.sin(3 * angle) + 0.12 * Math.sin(5 * angle)
      if (shape === 'reed')
        wave += 0.46 * Math.sin(2 * angle) + 0.25 * Math.sin(3 * angle) + 0.14 * Math.sin(4 * angle)
      if (shape === 'motor') wave = (sine + 0.28 * Math.sin(3 * angle)) * (0.7 + 0.3 * Math.sin(angle / 9))
      data[start + i] += amp * Math.min(1, i * fade) * y * y * wave
    }
  }

  // Swept band-pass noise. A narrow resonator gives a brittle edge. A slow
  // attack and broad moving band give a brush, air valve or sliding rail.
  function air(
    at: number,
    from: number,
    duration: number,
    volume: number,
    to = from,
    attack = 0.1,
    q = 0.85,
  ) {
    const [start, n] = span(at * motion, duration * motion)
    const fade = 1 / Math.max(1, attack * motion * ms)
    const amp = volume * random(0.12) * Math.sqrt(rate / 48000)
    let z1 = 0,
      z2 = 0,
      a1 = 0,
      a2 = 0,
      b = 0
    for (let i = 0; i < n; i++) {
      const x = i / n
      if ((i & 15) === 0) {
        const w = tau * Math.min(0.41, ((from + x * (to - from)) * surface) / rate)
        const alpha = Math.sin(w) / (2 * q)
        b = alpha / (1 + alpha)
        a1 = (-2 * Math.cos(w)) / (1 + alpha)
        a2 = 1 - 2 * b
      }
      const noise = b * (Math.random() * 2 - 1)
      const v = noise + z1
      z1 = z2 - a1 * v
      z2 = -noise - a2 * v
      data[start + i] += v * amp * Math.min(1, i * fade) * (1 - x) ** 2
    }
  }

  // Short, dispersive delay line excited by a pick or spring snapping free.
  function spring(at: number, hz: number, duration: number, volume: number, damping = 0.44) {
    const [start, n] = span(at * motion, duration * motion)
    const period = Math.max(3, Math.round(rate / (pitch * hz * random(0.018))))
    const line = new Float32Array(period)
    for (let j = 0; j < period; j++) line[j] = Math.random() - 0.5
    let last = 0
    for (let i = 0; i < n; i++) {
      const k = i % period
      const next = line[k]
      line[k] = (next * (1 - damping) + last * damping) * 0.976
      last = next
      data[start + i] += volume * Math.min(1, i / (ms * 0.18)) * (1 - i / n) ** 2 * next
    }
  }

  // Contact, flex of the housing, and a faster inharmonic rim resonance.
  function hit(at: number, body: number, edge: number, volume: number, duration = 22) {
    const t = at * random(0.075)
    const f = body * random(0.026)
    air(t, edge, Math.min(duration * 0.58, 12), volume * 0.94 * surface)
    tone(t, f * 1.22, duration * random(0.12), volume * 0.47, f, 0.18)
    tone(t + 0.35, f * 2.72 * surface, duration * 0.43, volume * 0.22 * surface)
  }
  function drop(at: number, hz: number, duration: number, volume: number) {
    tone(at, hz * 0.39, duration, volume, hz, 1.5)
    tone(at, hz * 0.81, duration * 0.44, volume * 0.25, hz * 2.03)
    air(at, 1700, 19, volume * 0.35, 4800, 2)
  }
  function finish() {
    // Short room reflections add depth without keeping a reverb graph alive.
    const a = Math.round(ms * 5.3),
      b = Math.round(ms * 11.7)
    for (let i = length - 1; i >= 0; i--) {
      let sample = data[i]
      if (i >= a) sample += data[i - a] * 0.105
      if (i >= b) sample -= data[i - b] * 0.057
      data[i] = 0.88 * Math.tanh(sample * strength * 1.18) * Math.min(1, (length - i - 1) / (2 * ms))
    }
    return data.subarray(0, length)
  }
  return { hit, tone, air, spring, drop, finish }
}

type Instrument = (s: ReturnType<typeof synth>) => void
function bank<K extends string>(items: Record<K, Instrument>) {
  return items
}
const voices = bank({
  // Web surfaces. The transient follows the press and the tail follows the animation.
  prism({ hit, tone }) {
    hit(0, 340, 4200, 0.38)
    tone(5, 784, 52, 0.14, 784, 1, 'pulse')
    tone(46, 1175, 97, 0.13, 1175, 1, 'pulse')
    tone(53, 2349, 48, 0.035)
  },
  trace({ air, tone, hit }) {
    hit(0, 210, 3100, 0.32)
    air(0, 430, 200, 0.34, 7400, 54, 1.7)
    tone(4, 185, 160, 0.14, 740, 26, 'motor')
    tone(84, 1109, 215, 0.075, 1109, 9)
    tone(88, 1661, 154, 0.046, 1661, 10)
  },
  'liquid-glass'({ drop, tone }) {
    drop(0, 638, 86, 0.29)
    tone(10, 1914, 208, 0.065, 1914, 3)
    tone(11, 1922, 146, 0.047, 1922, 4)
    tone(14, 3030, 86, 0.022)
  },
  graphite({ hit, air, tone }) {
    air(0, 3400, 19, 0.27, 670)
    hit(4, 315, 1250, 0.55, 28)
    tone(5, 198, 76, 0.24, 95)
  },
  magnetic({ air, hit, spring }) {
    air(0, 590, 66, 0.54, 6100, 28, 1.4)
    hit(22, 651, 5700, 0.42, 16)
    hit(26, 227, 2140, 0.55, 32)
    spring(30, 790, 58, 0.125)
  },
  chrome({ hit, tone, air }) {
    hit(0, 580, 6000, 0.39, 16)
    air(2, 6500, 84, 0.28, 1250, 8, 2.6)
    tone(4, 2360, 114, 0.048)
    tone(5, 3660, 67, 0.034)
    hit(39, 333, 3200, 0.34, 29)
  },
  aqua({ drop, air }) {
    drop(0, 448, 76, 0.27)
    drop(39, 773, 72, 0.19)
    drop(81, 1160, 83, 0.105)
    air(0, 800, 160, 0.16, 4300, 12)
  },
  jelly({ tone, hit }) {
    hit(0, 273, 1410, 0.23)
    tone(0, 655, 207, 0.26, 218, 1, 'bend')
    tone(57, 175, 107, 0.13, 432, 3, 'bend')
  },
  console({ hit, spring, tone }) {
    hit(0, 865, 5860, 0.39, 12)
    spring(3, 370, 38, 0.27)
    hit(17, 233, 1870, 0.45, 34)
    tone(30, 988, 59, 0.08, 988, 2, 'pulse')
  },
  candy({ tone, hit }) {
    hit(0, 240, 4000, 0.37, 30)
    for (const [i, f] of [523, 659, 1047].entries()) {
      tone(i * 39, f * 1.08, 155, 0.17 - i * 0.02, f)
      tone(i * 39, f * 3.94, 36, 0.047)
    }
  },

  // Caps, plungers and their return mechanisms.
  key({ hit, spring }) {
    hit(0, 1140, 5900, 0.29, 9)
    hit(5, 382, 2360, 0.65, 25)
    spring(7, 1680, 51, 0.099)
  },
  sculpted({ air, hit, tone }) {
    air(0, 3750, 19, 0.31, 1100)
    hit(6, 221, 1450, 0.61, 41)
    tone(7, 490, 35, 0.16, 368)
    hit(11, 692, 2750, 0.18, 10)
  },
  returnKey({ hit, spring }) {
    hit(0, 896, 3730, 0.38, 12)
    spring(2, 584, 57, 0.29)
    hit(11, 272, 2130, 0.54, 36)
    hit(22, 429, 3100, 0.35, 16)
  },
  commandKey({ hit, air }) {
    hit(0, 747, 4750, 0.42, 14)
    air(2, 2900, 14, 0.36)
    hit(3, 410, 1820, 0.4, 23)
  },
  lift({ hit, spring }) {
    spring(0, 1120, 35, 0.17)
    hit(3, 633, 3930, 0.42, 17)
  },
  capUp({ air, hit }) {
    air(0, 970, 18, 0.29, 2950, 3)
    hit(8, 422, 2260, 0.41, 19)
    hit(13, 780, 3740, 0.16, 12)
  },
  arcade({ hit, tone, spring }) {
    hit(0, 303, 1920, 0.48, 28)
    tone(1, 198, 71, 0.28, 138)
    spring(6, 420, 52, 0.23)
    hit(14, 1040, 5960, 0.48, 12)
  },
  spring({ hit, spring }) {
    spring(0, 486, 92, 0.32, 0.21)
    hit(9, 365, 2440, 0.38, 21)
    hit(21, 752, 3970, 0.18, 11)
  },
  plunger({ hit, air }) {
    air(0, 1780, 42, 0.38, 670, 4)
    hit(13, 191, 1440, 0.49, 37)
  },
  micro({ hit }) {
    hit(0, 1770, 6250, 0.36, 7)
    hit(2.4, 811, 3830, 0.23, 9)
  },
  pcb({ hit, tone }) {
    hit(0, 1940, 7130, 0.43, 6)
    tone(1, 3080, 19, 0.071)
    hit(4, 1200, 4660, 0.23, 7)
  },
  home({ hit, tone }) {
    hit(0, 1066, 4800, 0.35, 9)
    tone(2, 470, 29, 0.22, 264)
  },
  sensor({ tone, air }) {
    air(0, 3900, 5, 0.29)
    tone(0, 241, 29, 0.32, 162)
    tone(4, 490, 18, 0.09, 376)
  },
  gamepad({ hit, air }) {
    air(0, 2500, 25, 0.43, 710)
    hit(2, 568, 1420, 0.55, 19)
    hit(7, 218, 1130, 0.28, 27)
  },
  domeUp({ tone, hit }) {
    tone(0, 261, 30, 0.17, 510)
    hit(4, 890, 2560, 0.23, 12)
  },
  gel({ tone, air }) {
    tone(0, 142, 92, 0.33, 451, 0.5, 'bend')
    air(1, 820, 31, 0.2, 2160)
  },
  pop({ tone, air }) {
    air(0, 5200, 8, 0.31, 1430)
    tone(0, 1580, 51, 0.36, 216, 0.18)
    tone(0, 2920, 24, 0.1, 524)
  },
  unpop({ drop }) {
    drop(0, 714, 54, 0.25)
  },
  pad({ tone, air }) {
    tone(0, 325, 212, 0.295, 79, 0.34)
    tone(0, 460, 68, 0.116, 163)
    air(0, 2190, 16, 0.39, 500)
    air(2, 710, 79, 0.29, 270, 3, 2)
  },
  bell({ hit, tone }) {
    hit(0, 382, 4160, 0.3, 22)
    tone(4, 1210, 780, 0.098)
    tone(4, 1215, 590, 0.048)
    tone(4, 1882, 380, 0.055)
    tone(4, 2684, 206, 0.029)
  },
  doorbell({ hit, tone }) {
    hit(0, 407, 2360, 0.34)
    for (const [time, hz] of [
      [9, 784],
      [184, 587],
    ]) {
      tone(time, hz, 468, 0.093, hz, 3)
      tone(time, hz * 2.01, 245, 0.04)
      tone(time, hz * 3.93, 109, 0.02)
    }
  },
  shutter({ hit, air, spring }) {
    hit(0, 876, 5600, 0.32, 10)
    air(4, 6700, 43, 0.52, 1680)
    spring(7, 679, 28, 0.23)
    hit(12, 326, 2480, 0.45, 27)
    air(54, 1420, 37, 0.48, 4970, 5)
    hit(64, 539, 3800, 0.48, 26)
    hit(73, 218, 1980, 0.31, 35)
  },

  // Powered hardware. Motors and relays are separate from the button itself.
  power({ hit, tone }) {
    hit(0, 543, 3480, 0.47)
    tone(7, 1330, 94, 0.054)
    tone(7, 1998, 52, 0.031)
  },
  boot({ tone, air }) {
    air(0, 510, 260, 0.2, 3300, 53)
    for (const [i, hz] of [330, 494, 659, 831].entries()) tone(i * 26, hz, 365 - i * 24, 0.107, hz, 13)
  },
  shutdown({ tone, hit }) {
    tone(0, 659, 148, 0.133, 659, 7)
    tone(57, 440, 209, 0.13, 329, 6)
    hit(138, 206, 1420, 0.27, 35)
  },
  crt({ hit, air, tone }) {
    hit(0, 261, 1840, 0.52, 34)
    hit(26, 541, 3790, 0.32)
    tone(32, 134, 268, 0.17, 65, 8, 'reed')
    air(42, 820, 264, 0.41, 5700, 29)
    for (let i = 1; i <= 6; i++) air(48 + i * i * 4, 6450, 5, 0.16)
  },
  horn({ hit, tone }) {
    hit(0, 253, 2480, 0.41)
    tone(7, 310, 196, 0.137, 394, 9, 'reed')
    tone(9, 358, 189, 0.124, 492, 10, 'reed')
  },
  ignition({ hit, air, tone }) {
    hit(0, 188, 1680, 0.57, 39)
    hit(15, 749, 5470, 0.34, 12)
    for (const t of [22, 87, 137, 173]) {
      air(t, 2070, 47, 0.34, 520)
      tone(t, 177, 60, 0.2, 73)
    }
    tone(158, 68, 330, 0.152, 147, 32, 'motor')
    tone(165, 138, 252, 0.081, 299, 26, 'motor')
  },
  emergency({ hit, air, tone }) {
    hit(0, 170, 920, 0.58, 62)
    air(7, 2880, 117, 0.39, 580, 4)
    hit(24, 408, 3250, 0.45, 26)
    tone(26, 149, 194, 0.14, 62, 1, 'reed')
    hit(53, 208, 1730, 0.26, 32)
  },
  call({ hit, tone }) {
    hit(0, 450, 1600, 0.33, 19)
    tone(9, 659, 79, 0.13, 659, 3, 'pulse')
    tone(72, 988, 131, 0.112, 988, 3, 'pulse')
  },
  hangup({ hit, tone }) {
    hit(0, 348, 1810, 0.35)
    for (const t of [9, 96]) {
      tone(t, 480, 72, 0.116, 480, 4)
      tone(t, 620, 72, 0.09, 620, 4)
    }
  },
  eject({ hit, tone, air }) {
    hit(0, 986, 3980, 0.35, 16)
    tone(13, 305, 224, 0.071, 682, 24, 'motor')
    air(13, 3100, 221, 0.29, 960, 21)
    hit(139, 218, 1370, 0.4, 36)
  },
  floppy({ hit, spring, air }) {
    hit(0, 510, 3760, 0.41)
    spring(11, 290, 110, 0.32)
    air(12, 1620, 100, 0.53, 4490, 17)
    hit(62, 214, 2100, 0.53, 42)
    hit(81, 481, 2980, 0.25, 25)
  },
  transport({ hit, spring }) {
    hit(0, 417, 2800, 0.42)
    spring(12, 747, 45, 0.26)
    hit(30, 240, 1740, 0.57, 36)
    hit(43, 574, 3120, 0.22)
  },

  // The other side of a switch hits a different stop. Releasing a latch
  // frees its return spring, while engaging it seats a second catch.
  toggle({ hit, drop }) {
    hit(0, 456, 2510, 0.31, 13)
    drop(8, 683, 52, 0.2)
  },
  toggleOff({ tone, hit }) {
    tone(0, 557, 51, 0.194, 235)
    hit(13, 275, 1720, 0.38)
  },
  rocker({ hit, spring }) {
    hit(0, 736, 3970, 0.44, 17)
    spring(3, 896, 46, 0.18)
    hit(12, 277, 2460, 0.59, 32)
  },
  rockerOff({ hit, air }) {
    air(0, 1560, 23, 0.35, 3800)
    hit(0, 194, 2030, 0.62, 33)
    hit(23, 616, 3250, 0.32, 13)
  },
  silent({ air, hit }) {
    air(0, 2400, 29, 0.3, 5720, 5)
    hit(11, 1530, 6730, 0.43, 9)
  },
  silentOff({ hit, air }) {
    hit(0, 1280, 5620, 0.29, 8)
    air(1, 3800, 21, 0.24, 1690)
    hit(8, 574, 3020, 0.33, 13)
  },
  latch({ hit, air }) {
    hit(0, 527, 3380, 0.37, 13)
    air(4, 1900, 42, 0.27)
    hit(17, 185, 1160, 0.57, 49)
    hit(29, 844, 4610, 0.31, 13)
  },
  latchOff({ spring, hit }) {
    spring(0, 358, 108, 0.39)
    hit(7, 729, 3210, 0.27, 16)
    hit(34, 373, 2180, 0.46, 23)
  },
  hazard({ hit, tone }) {
    hit(0, 334, 2340, 0.47, 31)
    hit(21, 960, 4300, 0.33, 13)
    tone(29, 1030, 91, 0.077, 1030, 3, 'pulse')
  },
  hazardOff({ hit, spring }) {
    hit(0, 817, 4130, 0.37, 11)
    spring(2, 598, 51, 0.23)
    hit(23, 235, 1760, 0.4, 28)
  },

  // Movement: short grains overlap during a drag. Each notch on the fan
  // or flap lever has its own positive mechanical stop.
  dial({ hit }) {
    hit(0, 838, 4680, 0.36, 12)
  },
  volume({ tone, air }) {
    tone(0, 576, 48, 0.17, 574, 1.5)
    air(0, 1110, 23, 0.19)
  },
  radio({ air, tone }) {
    air(0, 5600, 94, 0.32, 1200, 5)
    air(4, 830, 72, 0.2, 6200, 4, 3)
    tone(2, 1130, 66, 0.041, 444, 8)
  },
  fan({ hit, air, spring }) {
    hit(0, 494, 2680, 0.48, 24)
    spring(5, 367, 49, 0.21)
    hit(15, 173, 1420, 0.58, 39)
    air(17, 470, 185, 0.28, 1580, 32)
  },
  fader({ air }) {
    air(0, 820, 112, 0.48, 2380, 11)
    air(6, 4840, 89, 0.12, 2840, 13)
  },
  throttle({ tone, air }) {
    air(0, 560, 164, 0.56, 1290, 12)
    tone(0, 132, 142, 0.145, 223, 17, 'motor')
    air(8, 2420, 79, 0.14, 580)
  },
  flaps({ hit, spring, air }) {
    hit(0, 497, 3310, 0.39)
    spring(4, 273, 94, 0.27)
    air(4, 2690, 74, 0.34, 760)
    hit(26, 168, 1270, 0.55, 53)
  },
  stop({ hit, tone }) {
    hit(0, 248, 1470, 0.55, 38)
    tone(2, 145, 72, 0.16, 104)
  },
  stick({ hit, tone }) {
    hit(0, 314, 1400, 0.32, 26)
    tone(4, 199, 53, 0.15, 303, 3, 'bend')
  },
  tilt({ air, tone }) {
    air(0, 880, 65, 0.41, 2730, 6)
    tone(2, 278, 41, 0.085, 430)
  },

  // Wheel membrane and tape transport.
  wheel({ hit, tone }) {
    hit(0, 1610, 4760, 0.21, 6)
    tone(0, 2110, 14, 0.063)
  },
  menu({ hit, tone }) {
    hit(0, 592, 2780, 0.31, 14)
    tone(6, 960, 58, 0.082, 662)
  },
  next({ hit, tone }) {
    hit(0, 654, 2840, 0.31, 14)
    tone(4, 700, 35, 0.107)
    tone(31, 1050, 42, 0.08)
  },
  previous({ hit, tone }) {
    hit(0, 638, 2950, 0.31, 14)
    tone(3, 1050, 29, 0.08)
    tone(23, 700, 55, 0.107)
  },
  play({ hit, drop }) {
    hit(0, 455, 2290, 0.35, 17)
    drop(7, 827, 59, 0.13)
  },
  select({ hit, tone }) {
    hit(0, 817, 3900, 0.29, 10)
    tone(2, 593, 54, 0.16, 372)
    tone(4, 1173, 33, 0.055)
  },
  tape({ hit, tone, air }) {
    hit(0, 476, 3140, 0.42, 18)
    hit(19, 201, 1220, 0.55, 46)
    air(20, 3740, 255, 0.16, 1330, 32)
    tone(24, 96, 238, 0.089, 201, 16, 'motor')
  },
  rewind({ hit, tone, air }) {
    hit(0, 282, 1930, 0.44, 33)
    air(11, 1360, 330, 0.35, 3960, 33)
    air(3, 570, 230, 0.43, 1140, 13, 1.3)
    tone(8, 194, 337, 0.074, 543, 19, 'motor')
    // The reel teeth engage faster as the spool spins up.
    for (let i = 0; i < 10; i++) {
      const t = 19 + i * (30 - i)
      hit(t, 582, 3150, 0.235 - i * 0.012, 9)
      air(t, 4100, 12, 0.14, 1300)
    }
  },
  tapeStop({ hit, spring, tone }) {
    tone(0, 411, 89, 0.102, 85, 4, 'motor')
    hit(1, 232, 1910, 0.54, 36)
    spring(14, 385, 88, 0.28)
    hit(43, 482, 3310, 0.39, 22)
  },
  pause({ hit, air }) {
    air(0, 2990, 28, 0.224, 670)
    hit(2, 610, 2870, 0.32, 13)
    hit(10, 393, 2330, 0.34, 18)
  },
})

type Voice = keyof typeof voices
const contacts = new Map<Voice, number>()
export function soundNames() {
  return Object.keys(voices) as Voice[]
}

export function renderSound(voice: Voice, rate: number, pitch = 1, gain = 1) {
  // Choose a different contact for each repeat, even when switching controls.
  const last = contacts.get(voice) ?? Math.floor(Math.random() * 5)
  const contact = (last + 1 + Math.floor(Math.random() * 4)) % 5
  contacts.set(voice, contact)
  const s = synth(rate, pitch, gain, (contact - 2) / 2)
  voices[voice](s)
  return s.finish()
}

let context: AudioContext | undefined
let bus: DynamicsCompressorNode | undefined
const active = new Map<AudioBufferSourceNode, GainNode>()

function fade(source: AudioBufferSourceNode, now: number) {
  const level = active.get(source)
  if (!level) return
  active.delete(source)
  level.gain.setTargetAtTime(0, now, 0.003)
  source.stop(now + 0.018)
}
export function silence() {
  if (context) for (const source of active.keys()) fade(source, context.currentTime)
}

export function play(voice: Voice, pitch = 1, gain = 1) {
  if (typeof AudioContext === 'undefined') return
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext({ latencyHint: 'interactive' })
      bus = context.createDynamicsCompressor()
      bus.threshold.value = -9
      bus.knee.value = 6
      bus.ratio.value = 6
      bus.attack.value = 0.002
      bus.release.value = 0.085
      bus.connect(context.destination)
    }
    const ctx = context
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const data = renderSound(voice, ctx.sampleRate, pitch, gain)
    const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
    buffer.copyToChannel(data, 0)
    // Fade the oldest tail during fast rolls instead of cutting a waveform mid-cycle.
    if (active.size >= 8) fade(active.keys().next().value!, ctx.currentTime)
    const source = ctx.createBufferSource()
    const level = ctx.createGain()
    source.buffer = buffer
    source.connect(level)
    level.connect(bus!)
    source.onended = () => {
      active.delete(source)
      level.disconnect()
      source.disconnect()
    }
    active.set(source, level)
    source.start()
    return () => fade(source, ctx.currentTime)
  } catch {
    // Browsers can disallow audio in embedded views.
  }
}
