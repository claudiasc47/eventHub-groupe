import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Event } from '../api/types'
import { paris, storyEvent, workshops } from '../storybook/fixtures'
import { CalendarGrid } from './CalendarGrid'
import { currentMonth, groupByDay, monthLabel, monthWeeks } from './calendarMonth'

const TITLE_ID = 'story-calendar-month'

function gridArgs(month: string, events: Event[] = []) {
  return { month, weeks: monthWeeks(month), eventsByDay: groupByDay(events), labelledBy: TITLE_ID }
}

const at = (day: string, hour: string, overrides: Partial<Event> = {}) =>
  storyEvent({
    startDate: `${day}T${hour}:00.000Z`,
    endDate: `${day}T${hour}:00.000Z`,
    ...overrides,
  })

const march = [
  at('2030-02-26', '17:00', { name: 'Conférence UX' }),
  at('2030-03-05', '18:00', { name: 'Apéro des organisateurs', location: paris }),
  at('2030-03-14', '18:00'),
  at('2030-03-21', '09:00', { name: 'Atelier aquarelle', category: workshops }),
  at('2030-03-29', '19:00', { name: 'Concert de fin de mois' }),
  at('2030-04-02', '18:00', { name: 'Marché d’avril' }),
]

const meta = {
  title: 'Composants/CalendarGrid',
  component: CalendarGrid,
  args: gridArgs('2030-03', march),
  argTypes: {
    weeks: { control: false },
    eventsByDay: { control: false },
  },
  render: (args) => (
    <section style={{ maxWidth: '64rem' }}>
      <h2 id={args.labelledBy} style={{ textTransform: 'capitalize' }}>
        {monthLabel(args.month)}
      </h2>
      <CalendarGrid {...args} />
    </section>
  ),
} satisfies Meta<typeof CalendarGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Les jours des mois voisins sont grisés mais gardent leurs événements. */
export const MoisRempli: Story = {
  name: 'Mois rempli',
}

export const PlusieursLeMemeJour: Story = {
  name: 'Plusieurs événements le même jour',
  args: gridArgs('2030-03', [
    at('2030-03-14', '08:00', { name: 'Petit-déjeuner réseau' }),
    at('2030-03-14', '12:00', { name: 'Déjeuner conférence', location: paris }),
    at('2030-03-14', '18:00'),
    at('2030-03-14', '20:00', { name: 'After-work', category: workshops }),
  ]),
}

/** Nom tronqué à l'écran ; nom complet au survol et pour les lecteurs d'écran. */
export const NomLong: Story = {
  name: 'Nom long',
  args: gridArgs('2030-03', [
    at('2030-03-14', '18:00', {
      name: 'Rencontres créatives autour du design, de l’illustration et de la photographie',
    }),
  ]),
}

export const MoisVide: Story = {
  name: 'Mois vide',
  args: gridArgs('2030-06'),
}

export const SixSemaines: Story = {
  name: 'Mois sur six semaines',
  args: gridArgs('2030-09', [at('2030-09-30', '18:00', { name: 'Clôture de saison' })]),
}

/** Le jour courant est mis en avant (`aria-current="date"`). */
export const MoisEnCours: Story = {
  name: 'Mois en cours',
  args: gridArgs(currentMonth()),
}

export const Mobile: Story = {
  args: gridArgs('2030-03', march),
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
