import type { Meta, StoryObj } from '@storybook/react-vite'
import { delay, http, HttpResponse } from 'msw'
import { fn } from 'storybook/test'
import { apiUrl } from '../storybook/mockHandlers'
import { lyon, workshops } from '../storybook/fixtures'
import { CatalogFilters } from './CatalogFilters'
import type { Filters } from './catalogQuery'

const noFilters: Filters = {
  q: '',
  categoryId: '',
  locationId: '',
  dateFrom: '2030-03-01',
  dateTo: '',
  sort: 'startDate:asc',
}

const meta = {
  title: 'Composants/CatalogFilters',
  component: CatalogFilters,
  args: { filters: noFilters, onChange: fn() },
  parameters: {
    // Chaque story a ses propres mocks : une iframe par story dans la page Docs.
    docs: { story: { inline: false, height: '260px' } },
  },
} satisfies Meta<typeof CatalogFilters>

export default meta
type Story = StoryObj<typeof meta>

export const SansFiltre: Story = {
  name: 'Sans filtre',
}

export const AvecFiltres: Story = {
  name: 'Avec filtres',
  args: {
    filters: {
      q: 'aquarelle',
      categoryId: workshops.id,
      locationId: lyon.id,
      dateFrom: '2030-03-01',
      dateTo: '2030-03-31',
      sort: 'startDate:desc',
    },
  },
}

/** Catégories et lieux en cours de chargement : les listes n'ont que « Tous ». */
export const ChargementDesListes: Story = {
  name: 'Chargement des listes',
  parameters: {
    msw: { handlers: [http.get(apiUrl('/locations'), () => delay('infinite'))] },
  },
}

export const ErreurDesListes: Story = {
  name: 'Erreur de chargement des listes',
  parameters: {
    msw: {
      handlers: [
        http.get(apiUrl('/locations'), () =>
          HttpResponse.json(
            {
              statusCode: 503,
              code: 'INTERNAL_ERROR',
              message: 'Le service est momentanément indisponible.',
            },
            { status: 503 },
          ),
        ),
      ],
    },
  },
}
