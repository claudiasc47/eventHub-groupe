import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { clearSession, useSessionRole, useSessionToken } from '../auth/session'
import { ThemeButton } from './ThemeButton'

/** Cadre commun : en-tête, navigation selon le rôle connecté, puis la page. */
export function Layout() {
  const token = useSessionToken()
  const role = useSessionRole()
  const navigate = useNavigate()

  function logout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div className="geometry" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="EventHub">
          <svg width="37" height="37" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect width="40" height="40" rx="12" fill="#1466ee" />
            <path d="M10 10h23l-5 6H10zm0 9h17l-5 5H10z" fill="#fff" />
            <path d="M10 27h11l-4 5h-7z" fill="#9fe7ff" />
          </svg>
          <strong>
            Event<span>Hub</span>
          </strong>
        </Link>
        <nav>
          <NavLink to="/" end>
            Catalogue
          </NavLink>
          <NavLink to="/calendar">Calendrier</NavLink>
          {token && role === 'organizer' && (
            <>
              <NavLink to="/me/events">Mes événements</NavLink>
              <NavLink to="/me/stats">Statistiques</NavLink>
              <NavLink to="/events/new">Créer un événement</NavLink>
            </>
          )}
          {token && role === 'admin' && (
            <>
              <NavLink to="/admin/moderation">Modération</NavLink>
              <NavLink to="/admin/users">Utilisateurs</NavLink>
            </>
          )}
          {token ? (
            <>
              <NavLink to="/me/favorites">Mes favoris</NavLink>
              <NavLink to="/me/bookings">Mes réservations</NavLink>
              <NavLink className="account-link" to="/profile">
                Profil
              </NavLink>
              <button className="logout" type="button" onClick={logout}>
                Se déconnecter
              </button>
            </>
          ) : (
            <>
              <NavLink className="account-link" to="/login">
                Connexion
              </NavLink>
              <NavLink className="signup" to="/register">
                Inscription
              </NavLink>
            </>
          )}
        </nav>
        <ThemeButton />
      </header>
      <main className="site-main">
        <Outlet />
      </main>
    </>
  )
}
