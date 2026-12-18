import { SuccessNotice } from '../components/SuccessNotice'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { api } from '../api/client'
import { getApiError } from '../api/errors'
import type { Booking } from '../api/types'
import { clearSession, useSessionToken } from '../auth/session'
import { usePageTitle } from '../components/usePageTitle'
import { EventPhoto } from '../components/EventPhoto'

const dates = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
const filters = [
  ['all', 'Toutes'],
  ['upcoming', 'À venir et en cours'],
  ['past', 'Historique'],
  ['cancelled', 'Annulées'],
] as const
type BookingFilter = (typeof filters)[number][0]

function period(booking: Booking, now: number) {
  if (booking.status === 'CANCELLED') return 'cancelled'
  return Date.parse(booking.event.endDate) <= now ? 'past' : 'upcoming'
}

export function BookingsPage() {
  usePageTitle('Mes réservations')
  const token = useSessionToken()
  return token ? <Bookings key={token} /> : <Navigate to="/login" replace />
}

function Bookings() {
  const [filter, setFilter] = useState<BookingFilter>('all')
  const [now, setNow] = useState(Date.now)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Booking | null>(null)
  const [pending, setPending] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [notice, setNotice] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const cancelLock = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const visible = bookings.filter((booking) => filter === 'all' || period(booking, now) === filter)
  if (filter === 'past') {
    visible.sort((a, b) => Date.parse(b.event.endDate) - Date.parse(a.event.endDate))
  } else if (filter === 'upcoming') {
    visible.sort((a, b) => Date.parse(a.event.startDate) - Date.parse(b.event.startDate))
  }

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    api.get<Booking[]>('/me/bookings', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setBookings([...data].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)))
        }
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        const parsed = getApiError(failure)
        if (parsed.status === 401) clearSession()
        else setError(parsed.message)
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (selected) dialog.current?.showModal()
  }, [selected])

  function closeDialog() {
    if (cancelLock.current) return
    dialog.current?.close()
    setSelected(null)
    setCancelError('')
  }

  async function cancelBooking() {
    if (!selected || cancelLock.current) return
    if (period(selected, Date.now()) === 'past') {
      setNow(Date.now())
      setCancelError('Cet événement est terminé.')
      return
    }
    cancelLock.current = true
    setPending(true)
    setCancelError('')
    try {
      const { data } = await api.patch<Booking>(`/bookings/${selected.id}/cancel`)
      if (!mounted.current) return
      setBookings((current) => current.map((booking) => booking.id === data.id ? data : booking))
      setNotice(`La réservation pour « ${selected.event.name} » est annulée.`)
      dialog.current?.close()
      setSelected(null)
    } catch (failure) {
      if (!mounted.current) return
      const parsed = getApiError(failure)
      if (parsed.status === 401) clearSession()
      else setCancelError(parsed.message)
    } finally {
      cancelLock.current = false
      if (mounted.current) setPending(false)
    }
  }

  return (
    <section className="bookings-page">
      <header className="bookings-hero">
        <div>
          <p className="eyebrow">Votre prochain rendez-vous</p>
          <h1>Mes réservations</h1>
          <p>Retrouvez vos événements et gérez vos places en toute simplicité.</p>
          <Link className="button-link" to="/">Explorer le catalogue</Link>
        </div>
      </header>
      {import.meta.env.DEV && import.meta.env.VITE_MOCK_BOOKINGS === 'true' && (
        <p className="demo-notice">Mode démonstration : ces réservations sont simulées.</p>
      )}
      {notice && <SuccessNotice key={notice} message={notice} />}
      {loading ? <p role="status">Chargement des réservations…</p> : error ? (
        <div className="state-panel"><p role="alert">{error}</p>
          <button onClick={() => {
            setLoading(true)
            setError('')
            setAttempt((value) => value + 1)
          }}>Réessayer</button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="state-panel"><h2>Votre agenda commence ici</h2>
          <p>Vous n’avez pas encore de réservation. Découvrez les événements du catalogue.</p>
          <Link to="/">Voir les événements</Link>
        </div>
      ) : (
        <>
        <div className="event-filters" role="group" aria-label="Filtrer mes réservations">
          {filters.map(([key, label]) => (
            <button type="button" className="secondary-button" key={key}
              aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
          ))}
        </div>
        {visible.length === 0 ? (
          <div className="state-panel">
            <h2>{filter === 'past' ? 'Aucun événement passé' : filter === 'cancelled' ? 'Aucune réservation annulée' : 'Aucun événement à venir ou en cours'}</h2>
            <button type="button" className="secondary-button" onClick={() => setFilter('all')}>Toutes les réservations</button>
          </div>
        ) : (
        <ul className="booking-list" aria-label="Vos réservations">
          {visible.map((booking) => (
            <li key={booking.id} className="booking-card">
              <EventPhoto event={booking.event} />
              <div className="booking-card-heading">
                <span className={`booking-badge ${booking.status === 'CANCELLED' ? 'cancelled' : ''}`}>
                  {booking.status === 'CANCELLED' ? 'Annulée' : period(booking, now) === 'past' ? 'Événement terminé' : 'Confirmée'}
                </span>
                <span>{booking.quantity} {booking.quantity > 1 ? 'places' : 'place'}</span>
              </div>
              <h2>{booking.event.name}</h2>
              <p><time dateTime={booking.event.startDate}>{dates.format(new Date(booking.event.startDate))}</time></p>
              <p>Jusqu’au <time dateTime={booking.event.endDate}>{dates.format(new Date(booking.event.endDate))}</time></p>
              <p>{booking.event.location.name}</p>
              <p className="booking-created">Réservée le {dates.format(new Date(booking.createdAt))}</p>
              {period(booking, now) === 'upcoming' && (
                <button className="secondary-button" onClick={() => {
                  setCancelError('')
                  setSelected(booking)
                }} aria-label={`Annuler la réservation pour ${booking.event.name}`}>Annuler la réservation</button>
              )}
            </li>
          ))}
        </ul>
        )}
        </>
      )}
      <dialog ref={dialog} aria-labelledby="cancel-title" aria-describedby="cancel-description"
        onCancel={(event) => { event.preventDefault(); closeDialog() }}>
        <h2 id="cancel-title">Annuler cette réservation ?</h2>
        <p id="cancel-description">{selected?.event.name} : les places réservées seront libérées. Cette action est définitive.</p>
        {cancelError && <p role="alert">{cancelError}</p>}
        <div className="dialog-actions">
          <button className="secondary-button" autoFocus disabled={pending} onClick={closeDialog}>Conserver ma réservation</button>
          <button disabled={pending} onClick={() => { void cancelBooking() }}>
            {pending ? 'Annulation…' : 'Confirmer l’annulation'}
          </button>
        </div>
      </dialog>
    </section>
  )
}
