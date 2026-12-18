import type { Meta, StoryObj } from '@storybook/react-vite'
import { storyEvent } from '../storybook/fixtures'
import { summarize } from './organizerStats'
import { StatsSummary } from './StatsSummary'

const meta = {
  title: 'Composants/StatsSummary',
  component: StatsSummary,
  args: {
    label: 'Statistiques de tous vos événements',
    summary: summarize([
      storyEvent({ capacity: 80, remainingSeats: 32 }),
      storyEvent({ capacity: 60, remainingSeats: 6 }),
      storyEvent({ status: 'DRAFT', capacity: 20, remainingSeats: 20 }),
    ]),
  },
} satisfies Meta<typeof StatsSummary>

export default meta
type Story = StoryObj<typeof meta>

export const TousLesEvenements: Story = {
  name: 'Tous les événements',
}

export const UnEvenement: Story = {
  name: 'Un événement',
  args: {
    label: 'Statistiques de Soirée jazz au Studio',
    summary: summarize([storyEvent({ capacity: 60, remainingSeats: 24 })]),
  },
}

export const Complet: Story = {
  args: { summary: summarize([storyEvent({ capacity: 60, remainingSeats: 0 })]) },
}

export const AucuneVente: Story = {
  name: 'Aucune vente',
  args: { summary: summarize([storyEvent({ capacity: 60, remainingSeats: 60 })]) },
}

/** Séparateur de milliers français : 12 845. */
export const GrandsNombres: Story = {
  name: 'Grands nombres',
  args: { summary: summarize([storyEvent({ capacity: 20000, remainingSeats: 7155 })]) },
}
