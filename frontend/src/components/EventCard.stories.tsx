import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from 'react-router'
import { storyEvent } from '../storybook/fixtures'
import { EventCard } from './EventCard'

const meta = {
  title: 'Composants/EventCard',
  component: EventCard,
  decorators: [
    (Story) => (
      <ul className="booking-list" aria-label="Événements" style={{ maxWidth: '24rem' }}>
        <Story />
      </ul>
    ),
  ],
  args: {
    event: storyEvent(),
    children: (
      <Link className="button-link" to="/events/demo">
        Voir le détail
      </Link>
    ),
  },
} satisfies Meta<typeof EventCard>

export default meta
type Story = StoryObj<typeof meta>

export const PlacesDisponibles: Story = {
  name: 'Places disponibles',
}

export const DernierePlace: Story = {
  name: 'Dernière place',
  args: { event: storyEvent({ remainingSeats: 1 }) },
}

export const Complet: Story = {
  args: { event: storyEvent({ name: 'Atelier aquarelle', remainingSeats: 0 }) },
}

export const SansDescription: Story = {
  name: 'Sans description',
  args: { event: storyEvent({ description: null }) },
}

export const DescriptionLongue: Story = {
  name: 'Description longue',
  args: {
    event: storyEvent({
      name: 'Rencontres créatives autour du design, de l’illustration et de la photographie',
      description:
        'Une soirée pour partager vos projets en cours.\nPrésentations courtes, retours bienveillants, puis échanges libres autour d’un verre.\nOuvert à tous les niveaux.',
    }),
  },
}

/** Utilisée dans « Mes événements » : badge de statut et deux actions. */
export const Brouillon: Story = {
  args: {
    event: storyEvent({ status: 'DRAFT' }),
    badge: <span className="booking-badge cancelled">Brouillon</span>,
    children: (
      <>
        <Link to="/events/demo">Voir Soirée jazz au Studio</Link>
        <Link className="button-link" to="/events/demo/edit">
          Modifier Soirée jazz au Studio
        </Link>
      </>
    ),
  },
}
