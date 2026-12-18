import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import App from '../App'
import { saveSession } from '../auth/session'
import { demoUser } from '../mocks/auth'
import { createCatalogHandlers } from '../mocks/catalog'
import { createEventHandlers } from '../mocks/events'
import { demoOrganizer } from '../mocks/organizer'

const base = import.meta.env.VITE_API_URL!
const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  server.resetHandlers(...createCatalogHandlers(base), ...createEventHandlers(base))
  localStorage.clear()
  saveSession({ access_token: 'participant', user: demoUser })
})
afterAll(() => server.close())

function openPage(path: string) {
  window.history.replaceState({}, '', path)
  return render(<App />)
}

it('ajoute un favori depuis le catalogue, le retrouve après rechargement et le retire depuis la fiche', async () => {
  const user = userEvent.setup()
  const catalog = openPage('/')
  await user.click(
    await screen.findByRole('button', { name: 'Ajouter Soirée jazz au Studio aux favoris' }),
  )
  expect(
    await screen.findByRole('button', { name: 'Retirer Soirée jazz au Studio des favoris' }),
  ).toHaveAttribute('aria-pressed', 'true')
  catalog.unmount()
  openPage('/me/favorites')
  await user.click(await screen.findByRole('link', { name: /Voir le détail : Soirée jazz/ }))
  await user.click(
    await screen.findByRole('button', { name: 'Retirer Soirée jazz au Studio des favoris' }),
  )
  await user.click(screen.getByRole('link', { name: 'Retour à mes favoris' }))
  expect(await screen.findByText('Aucun favori pour le moment')).toBeInTheDocument()
})

it('isole la sélection par compte et permet le retrait depuis la liste', async () => {
  const user = userEvent.setup()
  const catalog = openPage('/')
  await user.click(
    await screen.findByRole('button', { name: 'Ajouter Atelier aquarelle aux favoris' }),
  )
  await screen.findByRole('button', { name: 'Retirer Atelier aquarelle des favoris' })
  catalog.unmount()
  saveSession({ access_token: 'organizer', user: demoOrganizer })
  const other = openPage('/me/favorites')
  expect(await screen.findByText('Aucun favori pour le moment')).toBeInTheDocument()
  other.unmount()
  saveSession({ access_token: 'participant', user: demoUser })
  openPage('/me/favorites')
  await user.click(
    await screen.findByRole('button', { name: 'Retirer Atelier aquarelle des favoris' }),
  )
  expect(await screen.findByText('Aucun favori pour le moment')).toBeInTheDocument()
})

it('permet de réessayer après une erreur et conserve le favori si le retrait échoue', async () => {
  const user = userEvent.setup()
  server.use(http.get(base + '/users/me/favorites', () => HttpResponse.error(), { once: true }))
  openPage('/me/favorites')
  await user.click(await screen.findByRole('button', { name: 'Réessayer' }))
  await screen.findByText('Aucun favori pour le moment')
  await user.click(screen.getByRole('link', { name: 'Explorer le catalogue' }))
  await user.click(
    await screen.findByRole('button', { name: 'Ajouter Atelier aquarelle aux favoris' }),
  )
  server.use(http.delete(base + '/users/me/favorites/:id', () => HttpResponse.error()))
  const remove = await screen.findByRole('button', {
    name: 'Retirer Atelier aquarelle des favoris',
  })
  await user.click(remove)
  expect(await screen.findByText('Impossible d’enregistrer ce changement.')).toBeInTheDocument()
  expect(remove).toHaveAttribute('aria-pressed', 'true')
})

it('redirige les visiteurs vers la connexion', async () => {
  localStorage.clear()
  openPage('/me/favorites')
  expect(await screen.findByLabelText('E-mail')).toBeInTheDocument()
  expect(window.location.pathname).toBe('/login')
})
