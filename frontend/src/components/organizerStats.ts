import type { Event } from '../api/types'

export type StatsSummary = {
  sold: number
  capacity: number
  remaining: number
  fillRate: number
  published: number
  drafts: number
  suspended: number
}

export type EventStatsRow = { event: Event; sold: number; fillRate: number }

export function soldSeats(event: Event): number {
  return Math.min(event.capacity, Math.max(0, event.capacity - event.remainingSeats))
}

const rate = (sold: number, capacity: number) => (capacity > 0 ? sold / capacity : 0)

// Un brouillon n'a jamais été réservable : il n'entre pas dans les ventes.
export function summarize(events: Event[]): StatsSummary {
  const onSale = events.filter((event) => event.status !== 'DRAFT')
  const sold = onSale.reduce((total, event) => total + soldSeats(event), 0)
  const capacity = onSale.reduce((total, event) => total + event.capacity, 0)
  const count = (status: Event['status']) =>
    events.filter((event) => event.status === status).length
  return {
    sold,
    capacity,
    remaining: capacity - sold,
    fillRate: rate(sold, capacity),
    published: count('PUBLISHED'),
    drafts: count('DRAFT'),
    suspended: count('SUSPENDED'),
  }
}

export function eventStats(events: Event[]): EventStatsRow[] {
  return [...events]
    .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate) || a.id.localeCompare(b.id))
    .map((event) => {
      const sold = soldSeats(event)
      return { event, sold, fillRate: rate(sold, event.capacity) }
    })
}

export function readSelectedEvent(params: URLSearchParams, events: Event[]): string {
  const id = params.get('event') ?? ''
  return events.some((event) => event.id === id) ? id : ''
}
