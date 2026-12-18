import { http, HttpResponse } from 'msw/http'
import type { EventStore } from './store'

export function createFavoriteHandlers(base: string, store: EventStore) {
  const path = base.replace(/\/$/, '') + '/users/me/favorites'
  const selections = new Map<string, Set<string>>()
  function selection(request: Request) {
    const key = request.headers.get('Authorization')
    if (!key) return null
    const ids = selections.get(key) ?? new Set<string>()
    selections.set(key, ids)
    return ids
  }
  return [
    http.get(path, ({ request }) => {
      const ids = selection(request)
      if (!ids) return new HttpResponse(null, { status: 401 })
      const events = store.eventsFor(request)
      return HttpResponse.json(
        [...ids]
          .reverse()
          .flatMap((id) => events.filter((item) => item.id === id && item.status === 'PUBLISHED')),
      )
    }),
    http.put(path + '/:id', ({ request, params }) => {
      const ids = selection(request)
      if (!ids) return new HttpResponse(null, { status: 401 })
      const event = store
        .eventsFor(request)
        .find((item) => item.id === params.id && item.status === 'PUBLISHED')
      if (!event) return new HttpResponse(null, { status: 404 })
      ids.add(event.id)
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete(path + '/:id', ({ request, params }) => {
      const ids = selection(request)
      if (!ids) return new HttpResponse(null, { status: 401 })
      ids.delete(String(params.id))
      return new HttpResponse(null, { status: 204 })
    }),
  ]
}
