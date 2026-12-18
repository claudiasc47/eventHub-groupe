import { useState } from 'react'
import type { Event } from '../api/types'
import { useFavorites } from '../useFavorites'
import { Icon } from './Icon'

export function FavoriteButton({ event, compact = false }: { event: Event; compact?: boolean }) {
  const favorites = useFavorites()
  const [failed, setFailed] = useState(false)
  if (favorites?.status !== 'ready') return null
  const { id, name } = event
  const selected = favorites.items.some((item) => item.id === id)
  const label = selected ? 'Retirer des favoris' : 'Ajouter aux favoris'
  return (
    <>
      <button
        className={compact ? 'favorite compact' : 'favorite'}
        type="button"
        aria-pressed={selected}
        aria-label={selected ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
        title={label}
        disabled={favorites.pending.includes(id)}
        onClick={async () => {
          setFailed(false)
          setFailed(!(await favorites.toggle(event)))
        }}
      >
        <Icon name="heart" />
        {!compact && label}
      </button>
      {failed && (
        <span className="favorite-error" role="alert">
          Impossible d’enregistrer ce changement.
        </span>
      )}
    </>
  )
}
