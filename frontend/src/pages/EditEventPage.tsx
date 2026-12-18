import { SuccessNotice } from '../components/SuccessNotice'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { api } from '../api/client'
import { getApiError } from '../api/errors'
import type { Event, EventUpdate, NamedRef, User } from '../api/types'
import { clearSession, useSessionToken } from '../auth/session'
import { EventFormFields } from '../components/EventFormFields'
import { toEventFormValues as toForm, toEventInput, validateEventForm, type EventFormErrors, type EventFormValues as Form } from '../components/eventForm'
import { usePageTitle } from '../components/usePageTitle'

type Data = { event: Event; locations: NamedRef[]; categories: NamedRef[] }

export function EditEventPage() {
  usePageTitle('Modifier un événement')
  const token = useSessionToken()
  const { id = '' } = useParams()
  return token ? <EditEvent key={`${token}:${id}`} id={id} /> : <Navigate to="/login" replace />
}

function EditEvent({ id }: { id: string }) {
  const navigate = useNavigate()
  const [data, setData] = useState<Data | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [access, setAccess] = useState<'forbidden' | 'missing' | 'suspended' | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [errors, setErrors] = useState<EventFormErrors>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [confirming, setConfirming] = useState<'publish' | 'delete' | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const lock = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          setAccess('missing')
          return
        }
        const { data: user } = await api.get<User>('/users/me', { signal: controller.signal })
        if (controller.signal.aborted) return
        if (user.role !== 'organizer') { setAccess('forbidden'); return }
        const { data: event } = await api.get<Event>(`/events/${id}`, { signal: controller.signal })
        if (controller.signal.aborted) return
        if (event.organizerId !== user.id) { setAccess('forbidden'); return }
        if (event.status === 'SUSPENDED') { setAccess('suspended'); return }
        const [locations, categories] = await Promise.all([
          api.get<NamedRef[]>('/locations', { signal: controller.signal }),
          api.get<NamedRef[]>('/categories', { signal: controller.signal }),
        ])
        if (!controller.signal.aborted) {
          setData({ event, locations: locations.data, categories: categories.data })
          setForm(toForm(event))
        }
      } catch (failure) {
        if (controller.signal.aborted) return
        const parsed = getApiError(failure)
        if (parsed.status === 401) clearSession()
        else if (parsed.status === 403) setAccess('forbidden')
        else if (parsed.status === 404) setAccess('missing')
        else setLoadError(parsed.message)
      } finally { if (!controller.signal.aborted) setLoading(false) }
    }
    void load()
    return () => controller.abort()
  }, [id, attempt])

  useEffect(() => { if (confirming) dialog.current?.showModal() }, [confirming])

  function closeConfirmation() {
    if (lock.current) return
    dialog.current?.close()
    setConfirming(null)
  }

  async function removeEvent() {
    if (lock.current || !data || confirming !== 'delete') return
    lock.current = true
    setPending(true)
    setDeleteError('')
    try {
      await api.delete(`/events/${id}`)
      if (!mounted.current) return
      navigate('/me/events', { replace: true, state: { deletedEvent: data.event.name } })
    } catch (failure) {
      if (!mounted.current) return
      const { status, message } = getApiError(failure)
      if (status === 401) clearSession()
      else if (status === 403) setAccess('forbidden')
      else if (status === 404) setAccess('missing')
      else setDeleteError(status === 409
        ? 'Des réservations sont liées à cet événement. Il ne peut pas être supprimé.'
        : message)
    } finally {
      lock.current = false
      if (mounted.current) setPending(false)
    }
  }

  function changes(): EventUpdate | null {
    if (!form || !data) return null
    const invalid = validateEventForm(form)
    setErrors(invalid)
    if (Object.keys(invalid).length) return null
    const next = toEventInput(form)
    const original = toForm(data.event)
    const patch: EventUpdate = {}
    if (form.cover !== original.cover) patch.cover = next.cover ?? null
    if (next.name !== original.name) patch.name = next.name
    if (form.description !== original.description) patch.description = form.description || null
    if (form.startDate !== original.startDate) patch.startDate = next.startDate
    if (form.endDate !== original.endDate) patch.endDate = next.endDate
    if (form.locationId !== original.locationId) patch.locationId = form.locationId
    if (form.categoryId !== original.categoryId) patch.categoryId = form.categoryId
    if (next.capacity !== data.event.capacity) patch.capacity = next.capacity
    return patch
  }

  async function submit(publish: boolean) {
    if (lock.current || !data) return
    setError('')
    setNotice('')
    const patch = changes()
    if (!patch) return
    if (!publish && !Object.keys(patch).length) { setNotice('Aucune modification à enregistrer.'); return }
    lock.current = true
    setPending(true)
    try {
      const { data: updated } = await api.patch<Event>(`/events/${id}`, publish ? { ...patch, status: 'PUBLISHED' } : patch)
      if (!mounted.current) return
      setData((current) => current ? { ...current, event: updated } : null)
      setForm(toForm(updated))
      setNotice(publish ? 'Votre événement est publié.' : 'Vos modifications sont enregistrées.')
      dialog.current?.close()
      setConfirming(null)
    } catch (failure) {
      if (!mounted.current) return
      const parsed = getApiError(failure)
      if (parsed.status === 401) clearSession()
      else {
        setErrors(parsed.fieldErrors)
        setError(parsed.code === 'CAPACITY_BELOW_RESERVED' ? 'La capacité ne peut pas être inférieure au nombre de places déjà réservées.' : parsed.message)
        dialog.current?.close()
        setConfirming(null)
      }
    } finally {
      lock.current = false
      if (mounted.current) setPending(false)
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(false)
  }

  return (
    <section className="edit-event-page">
      <Link to="/me/events">← Mes événements</Link>
      <h1>Modifier un événement</h1>
      {import.meta.env.DEV && import.meta.env.VITE_MOCK_ORGANIZER === 'true' && <p className="demo-notice">Mode démonstration : les modifications sont simulées et réinitialisées au rechargement.</p>}
      {loading ? <p role="status">Chargement de l’événement…</p> : access ? (
        <div className="state-panel">
          <h2>{access === 'missing' ? 'Événement introuvable' : access === 'suspended' ? 'Événement suspendu par la modération' : 'Accès non autorisé'}</h2>
          <p>Vous ne pouvez pas modifier ou supprimer cet événement.</p>
        </div>
      ) : loadError ? (
        <div className="state-panel"><p role="alert">{loadError}</p><button onClick={() => { setLoading(true); setLoadError(''); setAttempt((value) => value + 1) }}>Réessayer</button></div>
      ) : data && form && (
        <>
          <p className="booking-badge">{data.event.status === 'DRAFT' ? 'Brouillon' : 'Publié'}</p>
          <p>Les horaires sont affichés dans votre fuseau local : {Intl.DateTimeFormat().resolvedOptions().timeZone}.</p>
          {notice && <SuccessNotice key={notice} message={notice} />}
          {error && <p role="alert">{error}</p>}
          <form className="auth-form edit-event-form" onSubmit={save} noValidate>
            <fieldset disabled={pending}>
              <EventFormFields values={form} errors={errors} locations={data.locations} categories={data.categories}
                current={{ location: data.event.location, category: data.event.category }}
                onChange={(name, value) => setForm((current) => current && { ...current, [name]: value })} />

              <div className="dialog-actions">
                <button type="submit">{pending ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>
                {data.event.status === 'DRAFT' && <button type="button" className="secondary-button" onClick={() => {
                  setNotice(''); setError(''); if (changes()) setConfirming('publish')
                }}>Publier l’événement</button>}
              </div>
            </fieldset>
          </form>
          {data.event.status === 'PUBLISHED' && <p>Un événement publié reste modifiable et ne peut pas revenir en brouillon.</p>}
          <section className="event-removal" aria-labelledby="removal-title">
            <h2 id="removal-title">Suppression définitive</h2>
            {data.event.remainingSeats < data.event.capacity ? (
              <p>Des places sont déjà réservées. Vous ne pouvez pas supprimer cet événement.</p>
            ) : (
              <>
                <p>Les modifications non enregistrées seront perdues.</p>
                <button type="button" className="admin-danger-button" disabled={pending}
                  onClick={() => { setDeleteError(''); setConfirming('delete') }}>
                  {data.event.status === 'DRAFT' ? 'Supprimer le brouillon' : 'Annuler l’événement'}
                </button>
              </>
            )}
          </section>
          {confirming && (
            <dialog ref={dialog} aria-labelledby="confirmation-title" aria-describedby="confirmation-description"
              onCancel={(event) => { event.preventDefault(); closeConfirmation() }}>
              <h2 id="confirmation-title">
                {confirming === 'delete' ? `Supprimer « ${data.event.name} » ?` : 'Publier cet événement ?'}
              </h2>
              <p id="confirmation-description">
                {confirming === 'delete'
                  ? 'Cette action est irréversible. L’événement sera définitivement supprimé.'
                  : 'Les modifications saisies seront enregistrées et l’événement deviendra visible dans le catalogue. Le retour en brouillon ne sera plus possible.'}
              </p>
              {confirming === 'delete' && deleteError && <p role="alert">{deleteError}</p>}
              <div className="dialog-actions">
                <button type="button" className="secondary-button" disabled={pending} autoFocus onClick={closeConfirmation}>
                  {confirming === 'delete' ? 'Conserver l’événement' : 'Continuer à modifier'}
                </button>
                {confirming === 'delete' ? (
                  <button type="button" className="admin-danger-button" disabled={pending} onClick={removeEvent}>
                    {pending ? 'Suppression…' : 'Confirmer la suppression'}
                  </button>
                ) : (
                  <button type="button" disabled={pending} onClick={() => { void submit(true) }}>
                    {pending ? 'Publication…' : 'Confirmer la publication'}
                  </button>
                )}
              </div>
            </dialog>
          )}
        </>
      )}
    </section>
  )
}
