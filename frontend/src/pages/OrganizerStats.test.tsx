import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { demoUser } from '../mocks/auth'
import { createOrganizerHandlers, demoOrganizerEvents } from '../mocks/organizer'

const base = import.meta.env.VITE_API_URL!
const [published, draft] = demoOrganizerEvents
const server = setupServer()

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('token', 'organizer-token')
  localStorage.setItem('role', 'organizer')
  server.resetHandlers(...createOrganizerHandlers(base))
})
afterEach(() => server.resetHandlers())

function openStats(path = '/me/stats') {
  window.history.replaceState({}, '', path)
  return { user: userEvent.setup(), ...render(<App />) }
}

const tile = (name: string) => screen.getByText(name, { selector: 'dt' }).parentElement!

describe('Statistiques organisateur', () => {
  it('résume les ventes de tous les événements publiés', async () => {
    openStats()

    const summary = await screen.findByLabelText('Statistiques de tous vos événements')
    expect(within(summary).getAllByRole('term')).toHaveLength(4)
    expect(tile('Billets vendus')).toHaveTextContent('48')
    expect(tile('Taux de remplissage')).toHaveTextContent(/60\s?%/)
    expect(tile('Places restantes')).toHaveTextContent('32')
    expect(tile('Capacité totale')).toHaveTextContent('80')
    expect(screen.getByText('1 publié · 1 brouillon · 0 suspendu')).toBeInTheDocument()
    expect(document.title).toBe('Statistiques – EventHub')
  })

  it('filtre sur un événement et garde le choix dans l’adresse', async () => {
    const { user } = openStats()

    await user.selectOptions(await screen.findByLabelText('Événement'), published.id)

    expect(screen.getByLabelText(`Statistiques de ${published.name}`)).toBeInTheDocument()
    expect(new URLSearchParams(window.location.search).get('event')).toBe(published.id)
    expect(screen.queryByText(/publié ·/)).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Événement'), '')
    expect(window.location.search).toBe('')
  })

  it('détaille les ventes et le remplissage de chaque événement', async () => {
    openStats()

    const table = await screen.findByRole('table')
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent(published.name)
    expect(rows[0]).toHaveTextContent('Publié')
    expect(rows[0]).toHaveTextContent('48 / 80')
    expect(rows[0]).toHaveTextContent(/60\s?%/)
    expect(rows[1]).toHaveTextContent(draft.name)
    expect(rows[1]).toHaveTextContent('Pas encore en vente')
    expect(screen.getByRole('region', { name: 'Par événement' })).toHaveAttribute('tabindex', '0')
  })

  it('masque le tableau quand un événement est choisi', async () => {
    openStats(`/me/stats?event=${published.id}`)

    expect(await screen.findByLabelText(`Statistiques de ${published.name}`)).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('ouvre le détail d’un événement et revient aux statistiques', async () => {
    const { user } = openStats()

    await user.click(await screen.findByRole('link', { name: published.name }))
    await user.click(await screen.findByRole('link', { name: 'Retour aux statistiques' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Statistiques' }),
    ).toBeInTheDocument()
  })

  it('explique qu’un brouillon n’a pas encore de ventes', async () => {
    openStats(`/me/stats?event=${draft.id}`)

    expect(
      await screen.findByRole('heading', { name: 'Brouillon : pas encore en vente' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: `Modifier ou publier ${draft.name}` })).toHaveAttribute(
      'href',
      `/events/${draft.id}/edit`,
    )
  })

  it('revient à tous les événements si celui de l’adresse est inconnu', async () => {
    openStats('/me/stats?event=inconnu')

    expect(await screen.findByLabelText('Statistiques de tous vos événements')).toBeInTheDocument()
    expect(screen.getByLabelText('Événement')).toHaveValue('')
  })

  it('invite à créer un premier événement', async () => {
    server.resetHandlers(...createOrganizerHandlers(base, []))
    openStats()

    expect(
      await screen.findByRole('heading', { name: 'Aucun événement pour le moment' }),
    ).toBeInTheDocument()
  })

  it('refuse un compte qui n’est pas organisateur', async () => {
    server.resetHandlers(...createOrganizerHandlers(base, demoOrganizerEvents, demoUser))
    openStats()

    expect(
      await screen.findByRole('heading', { name: 'Accès réservé aux organisateurs' }),
    ).toBeInTheDocument()
  })

  it('signale une erreur de chargement et permet de réessayer', async () => {
    let calls = 0
    server.use(
      http.get(`${base}/me/events`, () => {
        calls += 1
        if (calls === 1) {
          return HttpResponse.json(
            { statusCode: 503, code: 'INTERNAL_ERROR', message: 'Service indisponible.' },
            { status: 503 },
          )
        }
      }),
    )
    const { user } = openStats()

    expect(await screen.findByRole('alert')).toHaveTextContent('Service indisponible.')
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    await waitFor(() => expect(tile('Billets vendus')).toHaveTextContent('48'))
  })

  it('renvoie vers la connexion sans session', async () => {
    localStorage.clear()
    openStats()

    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  })
})
