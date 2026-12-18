import type { Meta, StoryObj } from '@storybook/react-vite'
import { paris, storyEvent } from '../storybook/fixtures'
import { EventStatsTable } from './EventStatsTable'
import { eventStats } from './organizerStats'

const rows = eventStats([
  storyEvent({ capacity: 60, remainingSeats: 24 }),
  storyEvent({
    name: 'Rencontres créatives',
    startDate: '2030-03-16T18:00:00.000Z',
    location: paris,
    capacity: 80,
    remainingSeats: 0,
  }),
  storyEvent({
    name: 'Atelier aquarelle',
    startDate: '2030-03-21T09:00:00.000Z',
    capacity: 15,
    remainingSeats: 15,
  }),
  storyEvent({
    name: 'Conférence suspendue',
    startDate: '2030-04-02T18:00:00.000Z',
    status: 'SUSPENDED',
    capacity: 120,
    remainingSeats: 90,
  }),
  storyEvent({
    name: 'Brouillon de printemps',
    startDate: '2030-04-20T18:00:00.000Z',
    status: 'DRAFT',
    capacity: 40,
    remainingSeats: 40,
  }),
])

const meta = {
  title: 'Composants/EventStatsTable',
  component: EventStatsTable,
  args: { rows },
} satisfies Meta<typeof EventStatsTable>

export default meta
type Story = StoryObj<typeof meta>

/** Remplissage partiel, complet, nul, événement suspendu et brouillon. */
export const PlusieursEvenements: Story = {
  name: 'Plusieurs événements',
}

export const UnSeulEvenement: Story = {
  name: 'Un seul événement',
  args: { rows: rows.slice(0, 1) },
}

/** Chaque ligne devient une carte : la jauge passe sous le nom. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
