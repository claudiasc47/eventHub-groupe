import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api, readToken } from '../api/client'
import { getApiError } from '../api/errors'
import type { Event, EventPage, NamedRef } from '../api/types'
import { clearSession, useSessionToken } from '../auth/session'
import { usePageTitle } from '../components/usePageTitle'

const PAGE_SIZE = 20
const eventDate = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

type PageState =
  | { kind: 'loading' }
  | { kind: 'ready'; events: Event[]; categories: NamedRef[]; total: number }
  | { kind: 'error'; message: string; retryable: boolean }

type Feedback = { kind: 'status' | 'alert'; message: string }

export function AdminModerationPage() {
  usePageTitle('Modération et catégories')
  const token = useSessionToken()
  return token ? <AdminModeration token={token} key={token} /> : null
}

function AdminModeration({ token }: { token: string }) {
  const [state, setState] = useState<PageState>({ kind: 'loading' })
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [pendingEventId, setPendingEventId] = useState<string | null>(null)
  const [eventFeedback, setEventFeedback] = useState<Feedback | null>(null)
  const [categoryName, setCategoryName] = useState('')
  const [creatingCategory, setCreatingCategory] = useState(false)
  const [categoryFeedback, setCategoryFeedback] = useState<Feedback | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    Promise.all([
      api.get<EventPage>('/admin/events', {
        params: { page, pageSize: PAGE_SIZE },
        signal,
      }),
      api.get<NamedRef[]>('/categories', { signal }),
    ])
      .then(([events, categories]) => {
        if (!signal.aborted) {
          setState({
            kind: 'ready',
            events: events.data.items,
            categories: categories.data,
            total: events.data.total,
          })
        }
      })
      .catch((failure: unknown) => {
        if (signal.aborted) return
        const { status, message } = getApiError(failure)
        if (status === 401) {
          if (readToken() === token) clearSession()
          return
        }
        setState({
          kind: 'error',
          message: status === 403 ? 'Accès réservé aux administrateurs.' : message,
          retryable: status !== 403,
        })
      })

    return () => controller.abort()
  }, [attempt, page, token])

  async function toggleEventStatus(event: Event) {
    if (pendingEventId) return
    setPendingEventId(event.id)
    setEventFeedback(null)
    const isSuspended = event.status === 'SUSPENDED'
    try {
      const action = isSuspended ? 'unsuspend' : 'suspend'
      await api.patch<unknown>(`/events/${encodeURIComponent(event.id)}/${action}`)
      setEventFeedback({
        kind: 'status',
        message: isSuspended
          ? `« ${event.name} » a été rétabli et republié.`
          : `« ${event.name} » a été suspendu.`,
      })
      setState({ kind: 'loading' })
      setAttempt((value) => value + 1)
    } catch (failure) {
      const message = getAdminFailure(failure, token)
      if (message) setEventFeedback({ kind: 'alert', message })
    } finally {
      setPendingEventId(null)
    }
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = categoryName.trim()
    if (!name || creatingCategory) return
    setCreatingCategory(true)
    setCategoryFeedback(null)
    try {
      const { data } = await api.post<NamedRef>('/categories', { name })
      setState((current) =>
        current.kind === 'ready'
          ? {
              ...current,
              categories: [...current.categories, data].sort((a, b) =>
                a.name.localeCompare(b.name, 'fr'),
              ),
            }
          : current,
      )
      setCategoryName('')
      setCategoryFeedback({ kind: 'status', message: `La catégorie « ${data.name} » a été créée.` })
    } catch (failure) {
      const { fieldErrors } = getApiError(failure)
      const message = getAdminFailure(failure, token)
      if (message) setCategoryFeedback({ kind: 'alert', message: fieldErrors.name ?? message })
    } finally {
      setCreatingCategory(false)
    }
  }

  function updateCategory(updated: NamedRef) {
    setState((current) =>
      current.kind === 'ready'
        ? {
            ...current,
            categories: current.categories
              .map((category) => (category.id === updated.id ? updated : category))
              .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
          }
        : current,
    )
  }

  function removeCategory(id: string) {
    setState((current) =>
      current.kind === 'ready'
        ? { ...current, categories: current.categories.filter((category) => category.id !== id) }
        : current,
    )
  }

  if (state.kind === 'loading') {
    return <p role="status">Chargement de la modération…</p>
  }

  if (state.kind === 'error') {
    return (
      <section className="admin-moderation-page">
        <h1>Modération et catégories</h1>
        <div className="state-panel">
          <p role="alert">{state.message}</p>
          {state.retryable && (
            <button
              type="button"
              onClick={() => {
                setState({ kind: 'loading' })
                setAttempt((value) => value + 1)
              }}
            >
              Réessayer
            </button>
          )}
        </div>
      </section>
    )
  }

  const pageCount = Math.max(1, Math.ceil(state.total / PAGE_SIZE))

  return (
    <section className="admin-moderation-page">
      <header className="bookings-hero">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Modération et catégories</h1>
          <p>Gérez les événements publiés ou suspendus et les catégories proposées sur EventHub.</p>
        </div>
      </header>

      <section className="admin-moderation-section" aria-labelledby="moderation-heading">
        <div className="admin-moderation-heading">
          <div>
            <p className="eyebrow">Contenu publié et suspendu</p>
            <h2 id="moderation-heading">Modération des événements</h2>
          </div>
          <span className="booking-badge">{state.total} événement(s)</span>
        </div>
        {eventFeedback && <p role={eventFeedback.kind}>{eventFeedback.message}</p>}
        {state.events.length === 0 ? (
          <p className="state-panel">Aucun événement à modérer.</p>
        ) : (
          <>
            <ul className="admin-moderation-list">
              {state.events.map((event) => (
                <li className="admin-event-row state-panel" key={event.id}>
                  <div>
                    <h3>{event.name}</h3>
                    <span
                      className={`booking-badge ${event.status === 'SUSPENDED' ? 'cancelled' : ''}`}
                    >
                      {event.status === 'SUSPENDED' ? 'Suspendu' : 'Publié'}
                    </span>
                    <p>
                      {event.category.name} · {event.location.name}
                    </p>
                    <p>
                      <time dateTime={event.startDate}>
                        {eventDate.format(new Date(event.startDate))}
                      </time>
                    </p>
                  </div>
                  <div className="admin-event-actions">
                    {event.status === 'PUBLISHED' && (
                      <Link to={`/events/${event.id}`}>Voir l’événement</Link>
                    )}
                    <button
                      type="button"
                      className={
                        event.status === 'SUSPENDED'
                          ? 'secondary-button'
                          : 'admin-danger-button'
                      }
                      aria-label={`${event.status === 'SUSPENDED' ? 'Désuspendre' : 'Suspendre'} ${event.name}`}
                      disabled={pendingEventId !== null}
                      onClick={() => void toggleEventStatus(event)}
                    >
                      {pendingEventId === event.id
                        ? event.status === 'SUSPENDED'
                          ? 'Rétablissement…'
                          : 'Suspension…'
                        : event.status === 'SUSPENDED'
                          ? 'Désuspendre'
                          : 'Suspendre'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {pageCount > 1 && (
              <nav className="admin-moderation-pagination" aria-label="Pagination des événements">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={page === 1}
                  onClick={() => {
                    setState({ kind: 'loading' })
                    setPage((value) => value - 1)
                  }}
                >
                  Précédent
                </button>
                <span>
                  Page {page} sur {pageCount}
                </span>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={page === pageCount}
                  onClick={() => {
                    setState({ kind: 'loading' })
                    setPage((value) => value + 1)
                  }}
                >
                  Suivant
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      <section className="admin-moderation-section" aria-labelledby="categories-heading">
        <div className="admin-moderation-heading">
          <div>
            <p className="eyebrow">Référentiel</p>
            <h2 id="categories-heading">Gestion des catégories</h2>
          </div>
          <span className="booking-badge">{state.categories.length} catégorie(s)</span>
        </div>
        <form className="admin-category-create" onSubmit={(event) => void createCategory(event)}>
          <label htmlFor="new-category">Nouvelle catégorie</label>
          <input
            id="new-category"
            value={categoryName}
            required
            onChange={(event) => {
              setCategoryName(event.currentTarget.value)
              setCategoryFeedback(null)
            }}
          />
          <button type="submit" disabled={creatingCategory || !categoryName.trim()}>
            {creatingCategory ? 'Création…' : 'Ajouter'}
          </button>
        </form>
        {categoryFeedback && <p role={categoryFeedback.kind}>{categoryFeedback.message}</p>}
        {state.categories.length === 0 ? (
          <p className="state-panel">Aucune catégorie n’est encore créée.</p>
        ) : (
          <ul className="admin-moderation-list">
            {state.categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                token={token}
                onUpdate={updateCategory}
                onRemove={removeCategory}
              />
            ))}
          </ul>
        )}
      </section>
    </section>
  )
}

function CategoryRow({
  category,
  token,
  onUpdate,
  onRemove,
}: {
  category: NamedRef
  token: string
  onUpdate: (category: NamedRef) => void
  onRemove: (id: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName || trimmedName === category.name || pending) return
    setPending(true)
    setFeedback(null)
    try {
      const { data } = await api.patch<NamedRef>(`/categories/${encodeURIComponent(category.id)}`, {
        name: trimmedName,
      })
      onUpdate(data)
      setName(data.name)
      setEditing(false)
      setFeedback({ kind: 'status', message: 'Catégorie modifiée.' })
    } catch (failure) {
      const { fieldErrors } = getApiError(failure)
      const message = getAdminFailure(failure, token)
      if (message) setFeedback({ kind: 'alert', message: fieldErrors.name ?? message })
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    if (pending) return
    setPending(true)
    setFeedback(null)
    try {
      await api.delete(`/categories/${encodeURIComponent(category.id)}`)
      onRemove(category.id)
    } catch (failure) {
      const message = getAdminFailure(failure, token)
      if (message) {
        setFeedback({ kind: 'alert', message })
        setConfirmingDelete(false)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <li className="admin-category-row state-panel">
      {editing ? (
        <form className="admin-category-edit" onSubmit={(event) => void save(event)}>
          <label htmlFor={`category-${category.id}`}>Nom de la catégorie</label>
          <input
            id={`category-${category.id}`}
            value={name}
            required
            onChange={(event) => setName(event.currentTarget.value)}
          />
          <button type="submit" disabled={pending || !name.trim() || name.trim() === category.name}>
            Enregistrer
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setName(category.name)
              setEditing(false)
            }}
          >
            Annuler
          </button>
        </form>
      ) : confirmingDelete ? (
        <div className="admin-category-confirm">
          <p>Supprimer « {category.name} » ?</p>
          <button
            type="button"
            className="admin-danger-button"
            disabled={pending}
            onClick={() => void remove()}
          >
            {pending ? 'Suppression…' : 'Confirmer la suppression'}
          </button>
          <button
            type="button"
            className="secondary-button"
            disabled={pending}
            onClick={() => setConfirmingDelete(false)}
          >
            Annuler
          </button>
        </div>
      ) : (
        <>
          <h3>{category.name}</h3>
          <div className="admin-category-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setEditing(true)
                setFeedback(null)
              }}
            >
              Modifier {category.name}
            </button>
            <button
              type="button"
              className="admin-danger-button"
              onClick={() => {
                setConfirmingDelete(true)
                setFeedback(null)
              }}
            >
              Supprimer
            </button>
          </div>
        </>
      )}
      {feedback && <p role={feedback.kind}>{feedback.message}</p>}
    </li>
  )
}

function getAdminFailure(failure: unknown, token: string): string | null {
  const { status, message } = getApiError(failure)
  if (status === 401) {
    if (readToken() === token) clearSession()
    return null
  }
  return status === 403 ? 'Accès réservé aux administrateurs.' : message
}
