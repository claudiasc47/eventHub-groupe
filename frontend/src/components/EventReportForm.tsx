import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api, readToken } from '../api/client'
import { getApiError } from '../api/errors'
import { clearSession } from '../auth/session'

export function EventReportForm({ eventId, token }: { eventId: string; token: string | null }) {
  const navigate = useNavigate()
  const { state: backState } = useLocation()
  const pending = useRef<AbortController | null>(null)
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const loginState = { bookingEventId: eventId, backState }

  useEffect(() => () => pending.current?.abort(), [])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || readToken() !== token || pending.current || notice) return
    const value = reason.trim()
    if (!value || value.length > 500) {
      setError('Saisissez un motif entre 1 et 500 caractères.')
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    pending.current = controller
    setSubmitting(true)
    setError('')
    try {
      await api.post(
        `/events/${encodeURIComponent(eventId)}/reports`,
        { reason: value },
        { signal },
      )
      if (signal.aborted) return
      setNotice('Votre signalement a été transmis à la modération.')
      setOpen(false)
      setReason('')
    } catch (failure) {
      if (signal.aborted) return
      const { status, message } = getApiError(failure)
      if (status === 401 && readToken() === token) {
        clearSession()
        navigate('/login', { replace: true, state: loginState })
      } else if (status === 409) {
        setNotice('Vous avez déjà signalé cet événement.')
        setOpen(false)
        setReason('')
      } else {
        setError(status === 404 ? 'Cet événement ne peut plus être signalé.' : message)
      }
    } finally {
      pending.current = null
      if (!signal.aborted) setSubmitting(false)
    }
  }

  return (
    <section className="state-panel event-report" aria-label="Signalement">
      {notice ? (
        <p role="status" className="success-notice">
          {notice}
        </p>
      ) : !token ? (
        <Link to="/login" state={loginState}>
          Se connecter pour signaler cet événement
        </Link>
      ) : (
        <>
          <button
            type="button"
            className="secondary-button"
            aria-expanded={open}
            aria-controls="event-report-form"
            onClick={() => setOpen((value) => !value)}
            disabled={submitting}
          >
            Signaler cet événement
          </button>
          <div id="event-report-form" hidden={!open}>
            <form className="auth-form" onSubmit={send} noValidate>
              <div>
                <label htmlFor="report-reason">Motif du signalement</label>
                <textarea
                  id="report-reason"
                  name="reason"
                  rows={4}
                  maxLength={500}
                  required
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  disabled={submitting}
                  aria-describedby="report-length"
                />
                <p id="report-length">{reason.length} / 500 caractères</p>
              </div>
              {error && <p role="alert">{error}</p>}
              <div className="dialog-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={submitting}
                  onClick={() => {
                    setOpen(false)
                    setReason('')
                    setError('')
                  }}
                >
                  Annuler
                </button>
                <button type="submit" disabled={submitting}>
                  {submitting ? 'Envoi en cours…' : 'Envoyer le signalement'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </section>
  )
}
