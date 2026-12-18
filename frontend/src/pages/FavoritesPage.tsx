import { Link, Navigate } from 'react-router'
import { CatalogCard } from '../components/CatalogCard'
import { usePageTitle } from '../components/usePageTitle'
import { useFavorites } from '../useFavorites'

export function FavoritesPage() {
  usePageTitle('Mes favoris')
  const favorites = useFavorites()
  if (!favorites) return <Navigate to="/login" replace />
  const { items, status, retry } = favorites
  return (
    <section className="bookings-page">
      <header className="bookings-hero">
        <div>
          <h1>Mes favoris</h1>
          <p>
            Retrouvez les événements que vous avez sélectionnés, du plus récent ajout au plus
            ancien.
          </p>
          <Link className="button-link" to="/">
            Explorer le catalogue
          </Link>
        </div>
      </header>
      {status === 'loading' ? (
        <p role="status">Chargement de vos favoris…</p>
      ) : status === 'error' ? (
        <div className="state-panel">
          <p role="alert">Impossible de charger vos favoris.</p>
          <button type="button" onClick={retry}>
            Réessayer
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="state-panel">
          <h2>Aucun favori pour le moment</h2>
          <p>Sélectionnez le cœur sur un événement pour le retrouver ici.</p>
        </div>
      ) : (
        <div className="catalog-results">
          <ul className="booking-list" aria-label="Événements favoris">
            {items.map((event) => (
              <CatalogCard key={event.id} event={event} />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
