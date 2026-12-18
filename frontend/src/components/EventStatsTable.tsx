import { Link, useLocation } from 'react-router'
import type { Event } from '../api/types'
import { toBackState } from './backLink'
import type { EventStatsRow } from './organizerStats'

const dates = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
const numbers = new Intl.NumberFormat('fr-FR')
const percents = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

const STATUS_LABELS: Record<Event['status'], string> = {
  PUBLISHED: 'Publié',
  DRAFT: 'Brouillon',
  SUSPENDED: 'Suspendu',
}

/** Ventes et remplissage par événement ; chaque nom mène au détail. */
export function EventStatsTable({ rows }: { rows: EventStatsRow[] }) {
  const location = useLocation()
  return (
    <div className="state-panel stats-table">
      <h2 id="stats-table-title">Par événement</h2>
      <div
        className="stats-table-scroll"
        role="region"
        tabIndex={0}
        aria-labelledby="stats-table-title"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Événement</th>
              <th scope="col">Statut</th>
              <th scope="col">Billets vendus</th>
              <th scope="col">Remplissage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ event, sold, fillRate }) => (
              <tr key={event.id}>
                <th scope="row">
                  <Link to={`/events/${event.id}`} state={toBackState(location)}>
                    {event.name}
                  </Link>
                  <time dateTime={event.startDate}>{dates.format(new Date(event.startDate))}</time>
                </th>
                <td>
                  <span
                    className={`booking-badge ${event.status === 'PUBLISHED' ? '' : 'cancelled'}`}
                  >
                    {STATUS_LABELS[event.status]}
                  </span>
                </td>
                {event.status === 'DRAFT' ? (
                  <td colSpan={2} className="stats-not-on-sale">
                    Pas encore en vente
                  </td>
                ) : (
                  <>
                    <td className="stats-number" data-label="Billets vendus">
                      {numbers.format(sold)} / {numbers.format(event.capacity)}
                    </td>
                    <td className="stats-meter-cell" data-label="Remplissage">
                      <span className="stats-meter">
                        <span className="stats-meter-track" aria-hidden="true">
                          <span
                            className="stats-meter-fill"
                            style={{ width: `${Math.round(fillRate * 100)}%` }}
                          />
                        </span>
                        <span className="stats-number">{percents.format(fillRate)}</span>
                      </span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
