import { http, HttpResponse, type RequestHandler } from 'msw'
import type { Role, User } from '../api/types'
import { createAuthHandlers, demoAdmin, demoUser } from '../mocks/auth'
import { createBookingHandlers, demoBookings } from '../mocks/bookings'
import { createCatalogHandlers, demoEvents } from '../mocks/catalog'
import { createEventHandlers } from '../mocks/events'
import { createOrganizerHandlers, demoOrganizer, demoOrganizerEvents } from '../mocks/organizer'
import { createEventStore } from '../mocks/store'
import { STORY_TOKEN } from './session'

export const STORY_API_URL = import.meta.env.VITE_API_URL!

export const apiUrl = (path: string) => `${STORY_API_URL}${path}`

const storyUsers: Record<Role, User> = {
  participant: demoUser,
  organizer: demoOrganizer,
  admin: demoAdmin,
}

// Profil des sessions ouvertes par `sessionAs`, sans passer par la connexion.
const storySession = http.get(apiUrl('/users/me'), ({ request }) => {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /i, '') ?? ''
  const role = token.slice(STORY_TOKEN.length + 1) as Role
  if (token.startsWith(`${STORY_TOKEN}-`) && role in storyUsers) {
    return HttpResponse.json(storyUsers[role])
  }
})

// Même ordre que main.tsx : le mock organisateur répond en premier sur GET /events/:id.
export function createStoryHandlers(): RequestHandler[] {
  const store = createEventStore(demoEvents)
  return [
    storySession,
    ...createOrganizerHandlers(STORY_API_URL, demoOrganizerEvents, demoOrganizer, store),
    ...createAuthHandlers(STORY_API_URL),
    ...createBookingHandlers(STORY_API_URL, demoBookings, store),
    ...createEventHandlers(STORY_API_URL, store),
    ...createCatalogHandlers(STORY_API_URL, store),
  ]
}
