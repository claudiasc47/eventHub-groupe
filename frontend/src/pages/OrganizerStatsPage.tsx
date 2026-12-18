import { Link, Navigate, useSearchParams } from 'react-router'
import type { Event } from '../api/types'
import { useOrganizerEvents } from '../api/useOrganizerEvents'
import { useSessionToken } from '../auth/session'
import { EventStatsTable } from '../components/EventStatsTable'
import { eventStats, readSelectedEvent, summarize } from '../components/organizerStats'
import { StatsSummary } from '../components/StatsSummary'
import { usePageTitle } from '../components/usePageTitle'

const dates = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })

export function OrganizerStatsPage() {
  usePageTitle('Statistiques')
  const token = useSessionToken()
  return token ? <OrganizerStats key={token} /> : <Navigate to="/login" replace />
}

function OrganizerStats() {
  const { state, retry } = useOrganizerEvents()
  return (
    <section className="stats-page">
      <header className="bookings-hero">
        <div>
          <p className="eyebrow">Espace organisateur</p>
          <h1>Statistiques</h1>
          <p>Billets vendus et remplissage de vos événements.</p>
        </div>
      </header>
      {state.status === 'loading' && <p role="status">Chargement de vos statistiques…</p>}
      {state.status === 'forbidden' && (
        <div className="state-panel">
          <h2>Accès réservé aux organisateurs</h2>
          <p>Votre compte ne permet pas d’accéder à cet espace.</p>
          <Link to="/">Retour au catalogue</Link>
        </div>
      )}
      {state.status === 'error' && (
        <div className="state-panel">
          <p role="alert">{state.message}</p>
          <button type="button" onClick={retry}>
            Réessayer
          </button>
        </div>
      )}
      {state.status === 'ready' && <StatsContent events={state.events} />}
    </section>
  )
}

function StatsContent({ events }: { events: Event[] }) {
  const [params, setParams] = useSearchParams()
  const selectedId = readSelectedEvent(params, events)
  const selected = events.find((event) => event.id === selectedId)

  if (events.length === 0) {
    return (
      <div className="state-panel">
        <h2>Aucun événement pour le moment</h2>
        <p>Vos statistiques apparaîtront dès votre premier événement publié.</p>
        <Link to="/events/new">Créer un événement</Link>
      </div>
    )
  }

  const all = summarize(events)
  return (
    <>
      <div className="stats-toolbar">
        <div>
          <label htmlFor="stats-event">Événement</label>
          <select
            id="stats-event"
            value={selectedId}
            onChange={(change) =>
              setParams(change.target.value ? { event: change.target.value } : {})
            }
          >
            <option value="">Tous les événements</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} — {dates.format(new Date(event.startDate))}
              </option>
            ))}
          </select>
        </div>
        {!selected && (
          <p className="stats-counts">
            {plural(all.published, 'publié', 'publiés')} · {plural(all.drafts, 'brouillon')} ·{' '}
            {plural(all.suspended, 'suspendu')}
          </p>
        )}
      </div>
      {selected?.status === 'DRAFT' ? (
        <div className="state-panel">
          <h2>Brouillon : pas encore en vente</h2>
          <p>Publiez cet événement pour suivre ses réservations.</p>
          <Link to={`/events/${selected.id}/edit`}>Modifier ou publier {selected.name}</Link>
        </div>
      ) : (
        <StatsSummary
          summary={selected ? summarize([selected]) : all}
          label={
            selected ? `Statistiques de ${selected.name}` : 'Statistiques de tous vos événements'
          }
        />
      )}
      {!selected && <EventStatsTable rows={eventStats(events)} />}
    </>
  )
}

function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count > 1 ? pluralForm : singular}`
}
