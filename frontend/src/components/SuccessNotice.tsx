import { useEffect, useState } from 'react'
import { Icon } from './Icon'

export function SuccessNotice({ message }: { message: string }) {
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || !visible) return
    const timeout = window.setTimeout(() => setVisible(false), 6500)
    return () => window.clearTimeout(timeout)
  }, [paused, visible])

  if (!visible) return null
  return (
    <div
      className="feedback-toast"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon name="check" />
      <p role="status">{message}</p>
      <button type="button" aria-label="Fermer la notification" onClick={() => setVisible(false)}>
        ×
      </button>
    </div>
  )
}
