import assert from 'node:assert/strict'
import test, { beforeEach } from 'node:test'
import { renderSound, soundNames } from '../dist/audio.js'

// Make the sequence of contacts and filtered noise reproducible in CI.
beforeEach((t) => {
  let seed = 41
  const original = Math.random
  t.after(() => {
    Math.random = original
  })
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
})

test('all sounds vary between strikes and decay to silence without clipping', () => {
  assert.equal(soundNames().length, 74)
  for (const voice of soundNames()) {
    for (const rate of [24000, 44100, 48000, 96000]) {
      const a = renderSound(voice, rate)
      const b = renderSound(voice, rate)
      const label = voice + ' at ' + rate
      assert.ok(
        a.every((v) => Number.isFinite(v) && Math.abs(v) < 1),
        label,
      )
      assert.ok(
        a.some((v) => Math.abs(v) > 0.02),
        label,
      )
      assert.ok(
        a.some((v, i) => Math.abs(v - b[i]) > 0.01),
        label,
      )
      assert.ok(Math.abs(a.at(-1)) < 0.001, label)
    }
  }
})

// Compare energy in 8ms windows so a simple gain or pitch change won't
// stand in for different attack, movement and decay patterns.
function envelope(name) {
  const energy = new Float64Array(125)
  for (let take = 0; take < 8; take++) {
    const data = renderSound(name, 24000)
    for (let i = 0; i < data.length; i++) energy[Math.floor(i / 192)] += data[i] ** 2
  }
  const total = energy.reduce((a, b) => a + b)
  return energy.map((e) => e / total)
}

test('web finishes and opposing mechanical actions have distinct envelopes', () => {
  for (const group of [
    [
      'prism',
      'trace',
      'liquid-glass',
      'graphite',
      'magnetic',
      'chrome',
      'aqua',
      'jelly',
      'console',
      'candy',
    ],
    ['tape', 'rewind', 'pause', 'tapeStop'],
    ['key', 'sculpted', 'returnKey', 'commandKey'],
    ['fader', 'stop'],
    ['boot', 'shutdown'],
    ['radio', 'volume', 'fan', 'dial'],
    ...['rocker', 'toggle', 'latch', 'hazard', 'silent'].map((name) => [name, name + 'Off']),
  ]) {
    const curves = group.map(envelope)
    curves.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const distance = a.reduce((sum, e, k) => sum + Math.abs(e - curves[j][k]), 0)
        assert.ok(distance > 0.2, group[i] + ' vs ' + group[j] + ' distance ' + distance)
      }
    })
  }
})
