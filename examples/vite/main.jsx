import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Dial, Fader, Toggle, WebButton } from '@mushe/clicky'
import '@mushe/clicky/styles.css'

function Mixer() {
  const [value, set] = useState(40)
  const [sound, enable] = useState(false)
  return (
    <main style={{ padding: 28, fontFamily: 'system-ui' }}>
      <h1>Gain {value}%</h1>
      <Dial label="Gain dial" value={value} onChange={set} sound={sound} />{' '}
      <Fader label="Gain fader" value={value} onChange={set} sound={sound} />
      <p>
        Sound <Toggle size={40} label="Sound" checked={sound} onChange={enable} />
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          set(40)
        }}
      >
        <WebButton variant="liquid-glass" type="submit" disabled={value === 40} sound={sound}>
          Reset gain
        </WebButton>
      </form>
    </main>
  )
}
createRoot(document.getElementById('app')).render(<Mixer />)
