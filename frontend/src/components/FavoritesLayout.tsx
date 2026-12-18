import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { api, readToken } from '../api/client'
import { getApiError } from '../api/errors'
import type { Event } from '../api/types'
import { clearSession, useSessionToken } from '../auth/session'
import { FavoritesContext, type Favorites } from '../useFavorites'

const path = '/users/me/favorites'

export function FavoritesLayout() {
  const token = useSessionToken()
  return token ? <Selection key={token} token={token} /> : <Outlet />
}

function Selection({ token }: { token: string }) {
  const [items, setItems] = useState<Event[]>([])
  const [status, setStatus] = useState<Favorites['status']>('loading')
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState<string[]>([])
  const { pathname } = useLocation()

  useEffect(() => {
    const controller = new AbortController()
    api
      .get<Event[]>(path, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        setItems(data)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (getApiError(error).status === 401 && readToken() === token) clearSession()
        else setStatus('error')
      })
    return () => controller.abort()
  }, [attempt, token])

  function retry() {
    setStatus('loading')
    setAttempt((value) => value + 1)
  }

  async function toggle(event: Event) {
    const id = event.id
    if (pending.includes(id) || readToken() !== token) return false
    const selected = items.some((item) => item.id === id)
    setPending((current) => [...current, id])
    try {
      const url = path + '/' + encodeURIComponent(id)
      if (selected) await api.delete(url)
      else await api.put(url)
      setItems((current) =>
        selected ? current.filter((item) => item.id !== id) : [event, ...current],
      )
      return true
    } catch (error) {
      if (getApiError(error).status === 401 && readToken() === token) clearSession()
      return false
    } finally {
      setPending((current) => current.filter((value) => value !== id))
    }
  }

  return (
    <FavoritesContext.Provider value={{ items, status, retry, pending, toggle }}>
      {status === 'error' && pathname !== '/me/favorites' && (
        <div className="state-panel">
          <p role="alert">Impossible de charger vos favoris.</p>
          <button type="button" onClick={retry}>
            Réessayer les favoris
          </button>
        </div>
      )}
      <Outlet />
    </FavoritesContext.Provider>
  )
}
