import { http, HttpResponse } from 'msw/http'
import type { ApiError, Booking, BookingInput } from '../api/types'
import { demoOrganizerEvents } from './organizer'
import { createEventStore, type EventStore } from './store'

function dateInDays(days: number, hour: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

export const demoBookings: Booking[] = [
  {
    id: 'a1be1089-12ef-46d3-89ab-916db978cbb5',
    event: {
      id: 'b1be1089-12ef-46d3-89ab-916db978cbb5',
      name: 'Rencontres créatives',
      startDate: dateInDays(5, 18),
      endDate: dateInDays(5, 21),
      location: {
        id: 'c1be1089-12ef-46d3-89ab-916db978cbb5',
        name: 'La Maison des événements, Paris',
      },
      status: 'PUBLISHED',
    },
    quantity: 2,
    status: 'CONFIRMED',
    createdAt: dateInDays(-1, 8),
  },
  {
    id: 'a2be1089-12ef-46d3-89ab-916db978cbb5',
    event: {
      id: 'b2be1089-12ef-46d3-89ab-916db978cbb5',
      name: 'Atelier photographie',
      startDate: dateInDays(-2, 13),
      endDate: dateInDays(-2, 16),
      location: { id: 'c2be1089-12ef-46d3-89ab-916db978cbb5', name: 'Le Studio, Lyon' },
      status: 'PUBLISHED',
    },
    quantity: 1,
    status: 'CANCELLED',
    createdAt: dateInDays(-4, 10),
  },
  {
    id: 'a3be1089-12ef-46d3-89ab-916db978cbb5',
    event: {
      id: 'b3be1089-12ef-46d3-89ab-916db978cbb5',
      name: 'Concert acoustique',
      startDate: dateInDays(-7, 19),
      endDate: dateInDays(-7, 22),
      location: { id: 'c3be1089-12ef-46d3-89ab-916db978cbb5', name: 'Le Studio, Lyon' },
      status: 'PUBLISHED',
      cover: 'concert',
    },
    quantity: 1,
    status: 'CONFIRMED',
    createdAt: dateInDays(-11, 10),
  },
]

export function createBookingHandlers(
  baseURL: string,
  initial: Booking[] = demoBookings,
  store: EventStore = createEventStore(demoOrganizerEvents),
) {
  const base = baseURL.replace(/\/$/, '')
  const accounts = new Map<string, Booking[]>()
  function userBookings(request: Request) {
    const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1]
    if (!token) return null
    if (!accounts.has(token)) accounts.set(token, structuredClone(initial))
    return accounts.get(token)!
  }
  function error(statusCode: number, code: ApiError['code'], message: string) {
    return HttpResponse.json<ApiError>({ statusCode, code, message }, { status: statusCode })
  }
  const unauthenticated = () => error(401, 'UNAUTHENTICATED', 'Session invalide ou absente.')

  return [
    http.post(`${base}/events/:id/bookings`, async ({ request, params }) => {
      const bookings = userBookings(request)
      if (!bookings) return unauthenticated()

      const input = (await request.json().catch(() => null)) as Partial<BookingInput> | null
      const quantity = input?.quantity
      if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) {
        return HttpResponse.json<ApiError>(
          {
            statusCode: 400,
            code: 'VALIDATION_ERROR',
            message: 'La quantité doit être un entier positif.',
            details: [{ field: 'quantity', message: 'Saisissez un nombre entier de places.' }],
          },
          { status: 400 },
        )
      }

      const event = store.eventsFor(request).find((item) => item.id === params.id)
      if (!event || event.status !== 'PUBLISHED') {
        return error(404, 'NOT_FOUND', 'Événement introuvable.')
      }
      if (quantity > event.remainingSeats) {
        return error(409, 'INSUFFICIENT_SEATS', 'Il ne reste pas assez de places.')
      }

      const { id, name, startDate, endDate, location, status, cover } = event
      const booking: Booking = {
        id: crypto.randomUUID(),
        event: { id, name, startDate, endDate, location, status, cover },
        quantity,
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
      }
      event.remainingSeats -= quantity
      bookings.push(booking)
      return HttpResponse.json(booking, { status: 201 })
    }),
    http.get(`${base}/me/bookings`, ({ request }) => {
      const bookings = userBookings(request)
      return bookings ? HttpResponse.json(bookings) : unauthenticated()
    }),
    http.patch(`${base}/bookings/:id/cancel`, ({ request, params }) => {
      const bookings = userBookings(request)
      if (!bookings) return unauthenticated()
      const booking = bookings.find((item) => item.id === params.id)
      if (!booking) return error(404, 'NOT_FOUND', 'Réservation introuvable.')
      if (booking.status === 'CONFIRMED') {
        booking.status = 'CANCELLED'
        const event = store.eventsFor(request).find((item) => item.id === booking.event.id)
        if (event) event.remainingSeats += booking.quantity
      }
      return HttpResponse.json(booking)
    }),
  ]
}
