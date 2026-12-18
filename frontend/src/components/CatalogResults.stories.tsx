import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Event } from '../api/types'
import type { EventSearchState } from '../api/useEventSearch'
import { meetups, paris, storyEvent, workshops } from '../storybook/fixtures'
import { CATALOG_PAGE_SIZE } from './catalogQuery'
import { CatalogResults } from './CatalogResults'

const events = [
  storyEvent(),
  storyEvent({
    name: 'Rencontres créatives',
    startDate: '2030-03-16T18:00:00.000Z',
    endDate: '2030-03-16T21:00:00.000Z',
    location: paris,
  }),
  storyEvent({
    name: 'Atelier aquarelle',
    description: 'Initiation à l’aquarelle, matériel fourni.',
    startDate: '2030-03-21T09:00:00.000Z',
    endDate: '2030-03-21T12:00:00.000Z',
    category: workshops,
    remainingSeats: 0,
  }),
]

function ready(items: Event[], total = items.length): EventSearchState {
  return { status: 'ready', result: { items, total, page: 1, pageSize: CATALOG_PAGE_SIZE } }
}

const meta = {
  title: 'Composants/CatalogResults',
  component: CatalogResults,
  args: {
    state: ready(events),
    isUpdating: false,
    isFiltered: false,
    page: 1,
    onRetry: fn(),
    onPage: fn(),
    onReset: fn(),
  },
} satisfies Meta<typeof CatalogResults>

export default meta
type Story = StoryObj<typeof meta>

export const Resultats: Story = {
  name: 'Résultats',
}

export const Chargement: Story = {
  args: { state: { status: 'loading' } },
}

export const Erreur: Story = {
  args: { state: { status: 'error', message: 'Le service est momentanément indisponible.' } },
}

/** Les résultats précédents restent affichés pendant le rechargement. */
export const MiseAJour: Story = {
  name: 'Mise à jour en cours',
  args: { isUpdating: true, isFiltered: true },
}

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { state: ready(events, 30), page: 2 },
}

export const CatalogueVide: Story = {
  name: 'Catalogue vide',
  args: { state: ready([]) },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat pour les filtres',
  args: { state: ready([]), isFiltered: true },
}

/** Adresse partagée avec un numéro de page qui n'existe plus. */
export const PageHorsLimite: Story = {
  name: 'Page hors limite',
  args: { state: ready([], 5), page: 3 },
}

export const UnSeulResultat: Story = {
  name: 'Un seul résultat',
  args: { state: ready([storyEvent({ category: meetups })]), isFiltered: true },
}
