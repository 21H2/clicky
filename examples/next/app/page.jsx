'use client'
import { useState } from 'react'
import { Keycap, ArcadeButton, PushButton, Rocker } from '@mushe/clicky'
export default function Counter() {
  const [n, set] = useState(0)
  const [sound, enable] = useState(false)
  return (
    <main style={{ padding: 28, fontFamily: 'system-ui' }}>
      <h1>Score {n}</h1>
      <Keycap label="Add one" sound={sound} onPress={() => set(n + 1)}>
        +
      </Keycap>{' '}
      <ArcadeButton label="Add five" sound={sound} onPress={() => set(n + 5)} />{' '}
      <PushButton variant="emergency" label="Reset" sound={sound} onPress={() => set(0)}>
        Reset
      </PushButton>
      <p>
        Sound <Rocker size={54} label="Sound" checked={sound} onChange={enable} />
      </p>
    </main>
  )
}
