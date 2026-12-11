import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import App from '../App'
import type { Event, EventPage, NamedRef } from '../api/types'
import { demoOrganizerEvents } from '../mocks/organizer'

const base = import.meta.env.VITE_API_URL!
const server = setupServer()
const event: Event = { ...demoOrganizerEvents[0], status: 'PUBLISHED' }
const initialCategories: NamedRef[] = [
  { id: 'b6fba815-363e-4936-b01e-adcdbb78ac91', name: 'Rencontres' },
]
let events: Event[]
let categories: NamedRef[]

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  localStorage.clear()
  events = structuredClone([event])
  categories = structuredClone(initialCategories)
  server.resetHandlers(
    http.get(`${base}/admin/events`, ({ request }) => {
      const url = new URL(request.url)
      const page = Number(url.searchParams.get('page') ?? 1)
      const pageSize = Number(url.searchParams.get('pageSize') ?? 20)
      const items = events.slice((page - 1) * pageSize, page * pageSize)
      return HttpResponse.json<EventPage>({ items, page, pageSize, total: events.length })
    }),
    http.get(`${base}/categories`, () => HttpResponse.json(categories)),
    http.post(`${base}/categories`, async ({ request }) => {
      expect(request.headers.get('Authorization')).toBe('Bearer admin-test-token')
      const input = (await request.json()) as { name: string }
      const category = { id: crypto.randomUUID(), name: input.name }
      categories.push(category)
      return HttpResponse.json(category, { status: 201 })
    }),
    http.patch(`${base}/categories/:id`, async ({ request, params }) => {
      expect(request.headers.get('Authorization')).toBe('Bearer admin-test-token')
      const input = (await request.json()) as { name: string }
      const category = categories.find((item) => item.id === params.id)!
      category.name = input.name
      return HttpResponse.json(category)
    }),
    http.delete(`${base}/categories/:id`, ({ params }) => {
      categories = categories.filter((category) => category.id !== params.id)
      return new HttpResponse(null, { status: 204 })
    }),
    http.patch(`${base}/events/:id/suspend`, ({ request, params }) => {
      expect(request.headers.get('Authorization')).toBe('Bearer admin-test-token')
      const suspended = events.find((item) => item.id === params.id)!
      suspended.status = 'SUSPENDED'
      return HttpResponse.json(suspended)
    }),
    http.patch(`${base}/events/:id/unsuspend`, ({ request, params }) => {
      expect(request.headers.get('Authorization')).toBe('Bearer admin-test-token')
      const restored = events.find((item) => item.id === params.id)!
      restored.status = 'PUBLISHED'
      return HttpResponse.json(restored)
    }),
  )
})
afterAll(() => server.close())

function renderAt(path: string) {
  window.history.replaceState({}, '', path)
  return render(<App />)
}

function storeAdminSession() {
  localStorage.setItem('token', 'admin-test-token')
  localStorage.setItem('role', 'admin')
}

it('redirige les visiteurs vers la connexion', async () => {
  renderAt('/admin/moderation')
  expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
})

it('refuse la page aux participants sans charger les données', () => {
  localStorage.setItem('token', 'participant-token')
  localStorage.setItem('role', 'participant')
  renderAt('/admin/moderation')
  expect(screen.getByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Modération' })).not.toBeInTheDocument()
})

it('suspend un événement et permet de créer, renommer et supprimer une catégorie', async () => {
  storeAdminSession()
  const user = userEvent.setup()
  renderAt('/admin/moderation')

  expect(await screen.findByRole('heading', { name: 'Modération des événements' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Modération' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: event.name })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Rencontres' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: `Suspendre ${event.name}` }))
  expect(
    await screen.findByText(`« ${event.name} » a été suspendu.`, {
      selector: 'p[role="status"]',
    }),
  ).toBeInTheDocument()
  expect(
    await screen.findByRole('button', { name: `Désuspendre ${event.name}` }),
  ).toBeInTheDocument()
  expect(screen.getByText('Suspendu', { selector: 'span' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Voir l’événement' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: `Désuspendre ${event.name}` }))
  expect(
    await screen.findByText(`« ${event.name} » a été rétabli et republié.`, {
      selector: 'p[role="status"]',
    }),
  ).toBeInTheDocument()
  expect(
    await screen.findByRole('button', { name: `Suspendre ${event.name}` }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Voir l’événement' })).toBeInTheDocument()

  await user.type(screen.getByLabelText('Nouvelle catégorie'), 'Musique')
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))
  const newCategoryHeading = await screen.findByRole('heading', { name: 'Musique' })
  expect(newCategoryHeading).toBeInTheDocument()

  const categoryRow = newCategoryHeading.closest('li')
  expect(categoryRow).not.toBeNull()
  await user.click(within(categoryRow!).getByRole('button', { name: 'Modifier Musique' }))
  const nameInput = within(categoryRow!).getByLabelText('Nom de la catégorie')
  await user.clear(nameInput)
  await user.type(nameInput, 'Concerts')
  await user.click(within(categoryRow!).getByRole('button', { name: 'Enregistrer' }))
  expect(await screen.findByRole('heading', { name: 'Concerts' })).toBeInTheDocument()

  const renamedCategoryRow = screen.getByRole('heading', { name: 'Concerts' }).closest('li')
  await user.click(within(renamedCategoryRow!).getByRole('button', { name: 'Supprimer' }))
  await user.click(screen.getByRole('button', { name: 'Confirmer la suppression' }))
  expect(screen.queryByRole('heading', { name: 'Concerts' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Rencontres' })).toBeInTheDocument()
})

it('conserve une catégorie et affiche l’erreur si elle est encore utilisée', async () => {
  storeAdminSession()
  server.use(
    http.delete(`${base}/categories/:id`, () =>
      HttpResponse.json(
        { statusCode: 409, code: 'ACTIVE_BOOKINGS', message: 'Cette catégorie est utilisée.' },
        { status: 409 },
      ),
    ),
  )
  const user = userEvent.setup()
  renderAt('/admin/moderation')

  const row = (await screen.findByRole('heading', { name: 'Rencontres' })).closest('li')
  await user.click(within(row!).getByRole('button', { name: 'Supprimer' }))
  await user.click(screen.getByRole('button', { name: 'Confirmer la suppression' }))

  expect(await within(row!).findByRole('alert')).toHaveTextContent('Cette catégorie est utilisée.')
  expect(within(row!).getByRole('heading', { name: 'Rencontres' })).toBeInTheDocument()
})
