import type { Role } from '../api/types'
import { TOKEN_STORAGE_KEY } from '../api/client'

const SESSION_CHANGE = 'eventhub:session-change'

export const STORY_TOKEN = 'storybook-token'

const emails: Record<Role, string> = {
  participant: 'demo@example.test',
  organizer: 'organizer@example.test',
  admin: 'admin@example.test',
}

function notify() {
  window.dispatchEvent(new Event(SESSION_CHANGE))
}

function clear() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem('role')
  localStorage.removeItem('email')
  notify()
}

// À utiliser dans `beforeEach` : ouvre la session avant la story et la ferme après.
export function sessionAs(role: Role | null) {
  return () => {
    clear()
    if (role) {
      localStorage.setItem(TOKEN_STORAGE_KEY, `${STORY_TOKEN}-${role}`)
      localStorage.setItem('role', role)
      localStorage.setItem('email', emails[role])
      notify()
    }
    return clear
  }
}
