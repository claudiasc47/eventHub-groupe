import { EventPhoto } from './EventPhoto'
import { Icon } from './Icon'
import type { ReactNode } from 'react'
import type { Event } from '../api/types'

const dates = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' })

type EventCardProps = {
  event: Event
  /** Pastille au-dessus du titre, par exemple le statut. */
  badge?: ReactNode
  /** Actions en bas de carte : liens ou boutons. */
  children: ReactNode
}

/** Carte d'un événement, à placer dans une liste (`ul`). */
export function EventCard({ event, badge, children }: EventCardProps) {
  const { remainingSeats, capacity } = event
  return (
    <li className="booking-card event-card">
      <div className="card-cover">
        <EventPhoto event={event} />
        <time className="date-stamp" dateTime={event.startDate} aria-hidden="true">
          <b>{String(new Date(event.startDate).getDate()).padStart(2, '0')}</b>
          {new Date(event.startDate)
            .toLocaleDateString('fr-FR', { month: 'short' })
            .replace('.', '')}
        </time>
        {badge}
      </div>
      <span className="category-label">{event.category.name}</span>
      <h2>{event.name}</h2>
      {event.description && <p className="event-description">{event.description}</p>}
      <p className="event-meta">
        <Icon name="calendar" />
        <time dateTime={event.startDate}>{dates.format(new Date(event.startDate))}</time>
      </p>
      <p className="event-end">
        Jusqu’au <time dateTime={event.endDate}>{dates.format(new Date(event.endDate))}</time>
      </p>
      <p className="event-meta">
        <Icon name="pin" />
        {event.location.name}
      </p>
      <p className={remainingSeats ? 'availability' : 'availability full'}>
        {remainingSeats === 0 ? (
          <strong>Complet</strong>
        ) : (
          <>
            <strong>{remainingSeats}</strong>{' '}
            {remainingSeats > 1 ? 'places disponibles' : 'place disponible'} sur {capacity}
          </>
        )}
      </p>
      <div className="event-card-actions">{children}</div>
    </li>
  )
}
