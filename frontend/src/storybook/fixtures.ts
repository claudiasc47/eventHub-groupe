import type { Event } from '../api/types'
import { demoCategories, demoLocations } from '../mocks/events'

export const [paris, lyon] = demoLocations
export const [meetups, workshops] = demoCategories

let sequence = 0

// Dates fixes : les stories ne changent pas d'un jour à l'autre.
export function storyEvent(overrides: Partial<Event> = {}): Event {
  sequence += 1
  return {
    id: `00000000-0000-4000-a000-${String(sequence).padStart(12, '0')}`,
    name: 'Soirée jazz au Studio',
    description: 'Trio jazz et jam session ouverte aux musiciens amateurs.',
    startDate: '2030-03-14T18:00:00.000Z',
    endDate: '2030-03-14T21:00:00.000Z',
    location: lyon,
    category: meetups,
    status: 'PUBLISHED',
    capacity: 60,
    remainingSeats: 24,
    organizerId: '7c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
    ...overrides,
  }
}
