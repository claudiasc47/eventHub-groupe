import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { createCatalogHandlers } from './mocks/catalog'
import { createEventHandlers } from './mocks/events'

const base = import.meta.env.VITE_API_URL!
const server = setupServer(...createCatalogHandlers(base), ...createEventHandlers(base))

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

describe('App', () => {
  beforeEach(() => localStorage.clear())

  it('affiche la navigation et la page demandée', () => {
    renderAt('/')

    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Catalogue' })).toBeInTheDocument()
  })

  it('mène au calendrier depuis la navigation', async () => {
    renderAt('/')

    await userEvent.click(screen.getByRole('link', { name: 'Calendrier' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Calendrier' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Calendrier' })).toHaveAttribute('aria-current', 'page')
  })

  it('donne à chaque page un titre qui la décrit', async () => {
    renderAt('/')
    await waitFor(() => expect(document.title).toBe('Catalogue – EventHub'))

    await userEvent.click(screen.getByRole('link', { name: 'Connexion' }))
    await waitFor(() => expect(document.title).toBe('Connexion – EventHub'))
  })

  it('titre le calendrier avec le mois affiché', async () => {
    renderAt('/calendar?month=2030-03')
    await waitFor(() => expect(document.title).toBe('Calendrier, mars 2030 – EventHub'))
  })

  it('titre la page introuvable', async () => {
    renderAt('/route-inexistante')
    await waitFor(() => expect(document.title).toBe('Page introuvable – EventHub'))
  })

  it('titre la page de modération', async () => {
    localStorage.setItem('token', 'admin-token')
    localStorage.setItem('role', 'admin')
    renderAt('/admin/moderation')
    await waitFor(() => expect(document.title).toBe('Modération et catégories – EventHub'))
  })

  it('titre l’accès refusé quand le rôle ne convient pas', async () => {
    localStorage.setItem('token', 'participant-token')
    localStorage.setItem('role', 'participant')
    renderAt('/events/new')
    await waitFor(() => expect(document.title).toBe('Accès refusé – EventHub'))
  })

  it('n’affiche « Créer un événement » qu’aux organisateurs', () => {
    renderAt('/')
    expect(screen.queryByRole('link', { name: 'Créer un événement' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Statistiques' })).not.toBeInTheDocument()
  })

  it('affiche « Créer un événement » à un organisateur connecté', () => {
    localStorage.setItem('token', 'organizer-token')
    localStorage.setItem('role', 'organizer')
    renderAt('/')

    expect(screen.getByRole('link', { name: 'Créer un événement' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Statistiques' })).toHaveAttribute('href', '/me/stats')
  })

  it('affiche la page introuvable pour une route inconnue', () => {
    renderAt('/route-inexistante')

    expect(screen.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
