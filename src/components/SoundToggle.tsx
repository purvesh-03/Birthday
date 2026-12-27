import { useState } from 'react'
import { sound } from '../lib/audio'

export default function SoundToggle() {
  const [on, setOn] = useState(false)
  return (
    <button className="sound" aria-pressed={on} onClick={() => { void sound.setEnabled(!on); setOn(!on) }}>
      <span className={on ? 'bars on' : 'bars'} aria-hidden="true"><i /><i /><i /><i /></span>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  )
}
