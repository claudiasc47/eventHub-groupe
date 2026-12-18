import { useEffect, useState } from 'react'
import { clearSession } from '../auth/session'
import { api } from './client'
import { getApiError } from './errors'
import type { Event, User } from './types'

type Outcome =
  | { status: 'ready'; events: Event[] }
  | { status: 'forbidden' }
  | { status: 'error'; message: string }

export type OrganizerEventsState = { status: 'loading' } | Outcome

// Profil puis événements : un compte qui n'est pas organisateur est refusé sans second appel.
export function useOrganizerEvents(): { state: OrganizerEventsState; retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<{ attempt: number; outcome: Outcome } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const done = (outcome: Outcome) => {
      if (!signal.aborted) setLoaded({ attempt, outcome })
    }
    async function load() {
      try {
        const { data: user } = await api.get<User>('/users/me', { signal })
        if (user.role !== 'organizer') return done({ status: 'forbidden' })
        const { data } = await api.get<Event[]>('/me/events', { signal })
        done({ status: 'ready', events: data })
      } catch (failure) {
        if (signal.aborted) return
        const { status, message } = getApiError(failure)
        if (status === 401) clearSession()
        else done(status === 403 ? { status: 'forbidden' } : { status: 'error', message })
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  return {
    state: loaded?.attempt === attempt ? loaded.outcome : { status: 'loading' },
    retry: () => setAttempt((value) => value + 1),
  }
}
