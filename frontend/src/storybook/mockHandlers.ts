import type { RequestHandler } from 'msw'
import { createAuthHandlers } from '../mocks/auth'
import { createBookingHandlers, demoBookings } from '../mocks/bookings'
import { createCatalogHandlers, demoEvents } from '../mocks/catalog'
import { createEventHandlers } from '../mocks/events'
import { createOrganizerHandlers, demoOrganizer, demoOrganizerEvents } from '../mocks/organizer'
import { createEventStore } from '../mocks/store'

export const STORY_API_URL = import.meta.env.VITE_API_URL!

export const apiUrl = (path: string) => `${STORY_API_URL}${path}`

// Même ordre que main.tsx : le mock organisateur répond en premier sur GET /events/:id.
export function createStoryHandlers(): RequestHandler[] {
  const store = createEventStore(demoEvents)
  return [
    ...createOrganizerHandlers(STORY_API_URL, demoOrganizerEvents, demoOrganizer, store),
    ...createAuthHandlers(STORY_API_URL),
    ...createBookingHandlers(STORY_API_URL, demoBookings, store),
    ...createEventHandlers(STORY_API_URL, store),
    ...createCatalogHandlers(STORY_API_URL, store),
  ]
}
