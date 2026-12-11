import type { Meta, StoryObj } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'
import { expect, fn, userEvent, within } from 'storybook/test'
import { demoCatalogEvents } from '../mocks/catalog'
import { apiUrl } from '../storybook/mockHandlers'
import { sessionAs, STORY_TOKEN } from '../storybook/session'
import { EventBookingForm } from './EventBookingForm'

const [jazz] = demoCatalogEvents
const token = `${STORY_TOKEN}-participant`

const meta = {
  title: 'Composants/EventBookingForm',
  component: EventBookingForm,
  args: { event: jazz, token, onSeatsChange: fn() },
  beforeEach: sessionAs('participant'),
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '36rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: { story: { inline: false, height: '320px' } },
  },
} satisfies Meta<typeof EventBookingForm>

export default meta
type Story = StoryObj<typeof meta>

export const Visiteur: Story = {
  args: { token: null },
  beforeEach: sessionAs(null),
}

export const Connecte: Story = {
  name: 'Connecté',
}

export const DernierePlace: Story = {
  name: 'Dernière place',
  args: { event: { ...jazz, remainingSeats: 1 } },
}

/** Rien n'est affiché : la page de détail indique déjà « Complet ». */
export const Complet: Story = {
  args: { event: { ...jazz, remainingSeats: 0 } },
}

export const ReservationConfirmee: Story = {
  name: 'Réservation confirmée',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const quantity = canvas.getByRole('spinbutton', { name: 'Nombre de places' })
    await userEvent.clear(quantity)
    await userEvent.type(quantity, '2')
    await userEvent.click(canvas.getByRole('button', { name: 'Réserver' }))
    await expect(await canvas.findByText('Réservation confirmée pour 2 places.')).toBeVisible()
    await expect(args.onSeatsChange).toHaveBeenCalled()
  },
}

export const QuantiteInvalide: Story = {
  name: 'Quantité invalide',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const quantity = canvas.getByRole('spinbutton', { name: 'Nombre de places' })
    await userEvent.clear(quantity)
    await userEvent.type(quantity, '0')
    await userEvent.click(canvas.getByRole('button', { name: 'Réserver' }))
    await expect(quantity).toHaveAttribute('aria-invalid', 'true')
  },
}

/** Les places ont été prises entre-temps : l'API répond 409 et le stock est relu. */
export const PlacesInsuffisantes: Story = {
  name: 'Places insuffisantes',
  parameters: {
    msw: {
      handlers: [
        http.post(apiUrl('/events/:id/bookings'), () =>
          HttpResponse.json(
            {
              statusCode: 409,
              code: 'INSUFFICIENT_SEATS',
              message: 'Il ne reste pas assez de places.',
            },
            { status: 409 },
          ),
        ),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Réserver' }))
    await expect(await canvas.findByText('Il ne reste pas assez de places.')).toBeVisible()
  },
}
