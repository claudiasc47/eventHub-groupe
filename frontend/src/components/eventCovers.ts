import type { Event, EventSummary } from '../api/types'
import small0 from '../assets/web/concert-640.jpg'
import large0 from '../assets/web/concert-1600.jpg'
import small1 from '../assets/web/atelier_photo-640.jpg'
import large1 from '../assets/web/atelier_photo-1600.jpg'
import small2 from '../assets/web/atelier_sculpture-640.jpg'
import large2 from '../assets/web/atelier_sculpture-1600.jpg'
import small3 from '../assets/web/salle_conference-640.jpg'
import large3 from '../assets/web/salle_conference-1600.jpg'
import small4 from '../assets/web/salle_creativite-640.jpg'
import large4 from '../assets/web/salle_creativite-1600.jpg'
import small5 from '../assets/web/salle_reunion-640.jpg'
import large5 from '../assets/web/salle_reunion-1600.jpg'

export const covers = [
  { id: 'concert', label: 'Concert', thumb: small0, full: large0 },
  { id: 'atelier_photo', label: 'Photographie', thumb: small1, full: large1 },
  { id: 'atelier_sculpture', label: 'Sculpture', thumb: small2, full: large2 },
  { id: 'salle_conference', label: 'Conférence', thumb: small3, full: large3 },
  { id: 'salle_creativite', label: 'Créativité', thumb: small4, full: large4 },
  { id: 'salle_reunion', label: 'Réunion', thumb: small5, full: large5 },
] as const

export function findCover(value: unknown) {
  return covers.find(({ id }) => id === value)
}

export function eventCover(event: EventSummary | Event) {
  const selected = findCover(event.cover)
  if (selected) return selected
  const category = 'category' in event ? event.category.name : ''
  const subject = (event.name + ' ' + category).toLowerCase()
  if (/concert|jazz|musique|festival|rock|soirée|live|dj\b/.test(subject)) return covers[0]
  if (/photo|cinéma|tournage/.test(subject)) return covers[1]
  if (/sculpt|céramique|poterie|aquarelle|peinture/.test(subject)) return covers[2]
  if (/atelier|créativ|design|dessin/.test(subject)) return covers[4]
  if (/réunion|formation|entrepreneur|business|coaching/.test(subject)) return covers[5]
  return covers[3]
}
