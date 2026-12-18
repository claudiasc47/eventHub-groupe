import { SuccessNotice } from '../components/SuccessNotice'
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { api } from '../api/client'
import { getApiError } from '../api/errors'
import type { Event, User } from '../api/types'
import { clearSession, useSessionToken } from '../auth/session'
import { toBackState } from '../components/backLink'
import { EventCard } from '../components/EventCard'
import { usePageTitle } from '../components/usePageTitle'

type Filter = 'ALL' | 'DRAFT' | 'PUBLISHED' | 'SUSPENDED'

export function OrganizerEventsPage() {
  usePageTitle('Mes événements')
  const token = useSessionToken()
  return token ? <OrganizerEvents key={token} /> : <Navigate to="/login" replace />
}

function OrganizerEvents() {
  const location = useLocation()
  const navigate = useNavigate()
  const [deletedEvent] = useState<string | undefined>(() => location.state?.deletedEvent)
  useEffect(() => {
    if (location.state?.deletedEvent) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [forbidden, setForbidden] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<Filter>('ALL')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const { data: user } = await api.get<User>('/users/me', { signal: controller.signal })
        if (controller.signal.aborted) return
        if (user.role !== 'organizer') {
          setForbidden(true)
          return
        }
        const { data } = await api.get<Event[]>('/me/events', { signal: controller.signal })
        if (!controller.signal.aborted) {
          setEvents([...data].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate) || a.id.localeCompare(b.id)))
        }
      } catch (failure) {
        if (controller.signal.aborted) return
        const parsed = getApiError(failure)
        if (parsed.status === 401) clearSession()
        else if (parsed.status === 403) setForbidden(true)
        else setError(parsed.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  const visible = events.filter((event) => filter === 'ALL' || event.status === filter)
  const drafts = events.filter((event) => event.status === 'DRAFT').length
  const published = events.filter((event) => event.status === 'PUBLISHED').length
  const suspended = events.filter((event) => event.status === 'SUSPENDED').length

  return (
    <section className="organizer-page">
      <header className="bookings-hero">
        <div>
          <p className="eyebrow">Espace organisateur</p>
          <h1>Mes événements</h1>
          <p>
            Retrouvez vos brouillons, vos événements publiés et ceux suspendus par la modération.
          </p>
          {!loading && !forbidden && !error && <Link className="button-link" to="/events/new">Créer un événement</Link>}
        </div>
      </header>
      {deletedEvent && <SuccessNotice message={`« ${deletedEvent} » a été supprimé.`} />}
      {import.meta.env.DEV && import.meta.env.VITE_MOCK_ORGANIZER === 'true' && (
        <p className="demo-notice">Mode démonstration : le compte organisateur et ses événements sont simulés.</p>
      )}
      {loading ? <p role="status">Chargement de vos événements…</p> : forbidden ? (
        <div className="state-panel"><h2>Accès réservé aux organisateurs</h2>
          <p>Votre compte ne permet pas d’accéder à cet espace.</p><Link to="/">Retour au catalogue</Link>
        </div>
      ) : error ? (
        <div className="state-panel"><p role="alert">{error}</p>
          <button onClick={() => { setLoading(true); setError(''); setForbidden(false); setAttempt((value) => value + 1) }}>Réessayer</button>
        </div>
      ) : events.length === 0 ? (
        <div className="state-panel"><h2>Votre premier événement commence ici</h2>
          <p>Vous n’avez pas encore créé d’événement. Préparez votre première rencontre.</p>
          <Link to="/events/new">Créer mon premier événement</Link>
        </div>
      ) : (
        <>
          <dl className="organizer-summary" aria-label="Bilan de vos événements">
            <div><dt>Au total</dt><dd>{events.length}</dd></div>
            <div><dt>Brouillons</dt><dd>{drafts}</dd></div>
            <div><dt>Publiés</dt><dd>{published}</dd></div>
            <div><dt>Suspendus</dt><dd>{suspended}</dd></div>
          </dl>
          <div className="event-filters" role="group" aria-label="Filtrer par statut">
            {([
              ['ALL', 'Tous'],
              ['DRAFT', 'Brouillons'],
              ['PUBLISHED', 'Publiés'],
              ['SUSPENDED', 'Suspendus'],
            ] as const).map(([value, label]) => (
              <button key={value} className="secondary-button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          <p role="status">{visible.length} {visible.length > 1 ? 'événements affichés' : 'événement affiché'}</p>
          {visible.length === 0 ? <div className="state-panel"><h2>Aucun événement pour ce statut</h2><p>Choisissez un autre filtre pour retrouver vos événements.</p></div> : (
            <ul className="booking-list" aria-label="Vos événements">
              {visible.map((event) => (
                <EventCard key={event.id} event={event}
                  badge={
                    <span
                      className={`booking-badge ${event.status === 'PUBLISHED' ? '' : 'cancelled'}`}
                    >
                      {event.status === 'DRAFT'
                        ? 'Brouillon'
                        : event.status === 'SUSPENDED'
                          ? 'Suspendu par la modération'
                          : 'Publié'}
                    </span>
                  }
                >
                  <Link to={`/events/${event.id}`} state={toBackState(location)}>Voir {event.name}</Link>
                  {event.status !== 'SUSPENDED' && (
                    <Link className="button-link" to={`/events/${event.id}/edit`}>
                      Modifier {event.name}
                    </Link>
                  )}
                </EventCard>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
