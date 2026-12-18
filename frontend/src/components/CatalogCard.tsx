import { Link, useLocation } from 'react-router'
import type { Event } from '../api/types'
import { EventCard } from './EventCard'
import { FavoriteButton } from './FavoriteButton'
import { toBackState } from './backLink'
import { Icon } from './Icon'

export function CatalogCard({ event }: { event: Event }) {
  const location = useLocation()
  return (
    <EventCard event={event} badge={<FavoriteButton compact event={event} />}>
      <Link
        className="button-link"
        to={`/events/${event.id}`}
        state={toBackState(location)}
        aria-label={`Voir le détail : ${event.name}`}
      >
        Voir le détail <Icon name="arrow" />
      </Link>
    </EventCard>
  )
}
