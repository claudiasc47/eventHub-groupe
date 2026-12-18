import type { Event, EventSummary } from '../api/types'
import { eventCover } from './eventCovers'

export function EventPhoto({
  event,
  hero = false,
}: {
  event: Event | EventSummary
  hero?: boolean
}) {
  const photo = eventCover(event)
  return (
    <img
      className="event-photo"
      alt=""
      src={photo.thumb}
      srcSet={`${photo.thumb} 640w, ${photo.full} 1600w`}
      sizes={
        hero
          ? '(max-width: 900px) 100vw, 950px'
          : '(max-width: 680px) 96vw, (max-width: 980px) 46vw, 390px'
      }
      loading={hero ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
