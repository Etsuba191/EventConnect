import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import EventDataState from '../components/EventDataState'
import EventImage from '../components/EventImage'
import { getEventById, loadEvents, type EventLoader } from '../data/events'
import { useEventData } from '../hooks/useEventData'
import { usePageMetadata } from '../hooks/usePageMetadata'

type Registration = { name: string; email: string }
type FormErrors = Partial<Record<keyof Registration, string>>
type EventDetailsProps = { loader?: EventLoader }

function readRegistration(key: string) {
  try {
    return { status: 'available' as const, registered: Boolean(window.localStorage.getItem(key)) }
  } catch {
    return { status: 'unavailable' as const, registered: false }
  }
}

function EventDetails({ loader = loadEvents }: EventDetailsProps) {
  const { eventId } = useParams()
  const { state, retry } = useEventData(loader)
  const [form, setForm] = useState<Registration>({ name: '', email: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [storageError, setStorageError] = useState<string>()
  const event = state.status === 'success' && eventId ? getEventById(state.events, eventId) : undefined
  const pageTitle = state.status === 'error'
    ? 'Events unavailable | EventConnect'
    : state.status === 'success'
      ? event ? `${event.title} | EventConnect` : 'Event not found | EventConnect'
      : 'Loading event | EventConnect'
  const pageDescription = state.status === 'success' && event
    ? event.description
    : 'View EventConnect event details and demo registration availability.'
  usePageMetadata(pageTitle, pageDescription)

  if (state.status !== 'success') {
    return (
      <section className="details-page">
        <EventDataState state={state} onRetry={retry} />
      </section>
    )
  }

  if (!event) {
    return (
      <section className="details-page not-found">
        <span className="section-label">EVENT NOT FOUND</span>
        <h1>We could not find that event.</h1>
        <p>The event may have been removed or the link may be incorrect.</p>
        <Link to="/events" className="primary-button">Back to events</Link>
      </section>
    )
  }

  const registrationKey = `eventconnect-registration-${event.id}`
  const registrationState = readRegistration(registrationKey)

  const validate = () => {
    const nextErrors: FormErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Enter your full name.'
    if (!form.email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault()
    if (!validate()) return
    try {
      window.localStorage.setItem(registrationKey, JSON.stringify({ name: form.name.trim(), email: form.email.trim() }))
    } catch {
      setStorageError('This browser blocked local storage, so the demo registration could not be saved.')
      return
    }
    setSubmitted(true)
  }

  return (
    <section className="details-page">
      <Link to="/events" className="back-link">← Back to all events</Link>
      <div className="details-layout">
        <div>
          <EventImage className="details-image" src={event.image} alt={event.title} />
          <div className="details-copy">
            <span className="event-category static-category">{event.category}</span>
            <h1>{event.title}</h1>
            <p>{event.description}</p>
          </div>
        </div>
        <aside className="registration-panel">
          <h2>Event information</h2>
          <dl className="details-list">
            <div><dt>Date</dt><dd>{event.date}</dd></div>
            <div><dt>Time</dt><dd>{event.startTime || event.endTime ? `${event.startTime ?? ''}${event.startTime && event.endTime ? ' – ' : ''}${event.endTime ?? ''}` : 'Time not specified'}</dd></div>
            <div><dt>Location</dt><dd>{event.location} ({event.format ?? 'Format not specified'})</dd></div>
            <div><dt>Organizer</dt><dd>{event.organizer}</dd></div>
            <div><dt>Price</dt><dd>{event.price === undefined ? 'Price not specified' : event.price === 0 ? 'Free' : `$${event.price}`}</dd></div>
          </dl>
          {event.registrationNote && <div className="demo-note">{event.registrationNote}</div>}
          {registrationState.status === 'unavailable' ? (
            <div className="storage-error" role="alert">Browser storage is unavailable. The demo registration cannot be saved on this device.</div>
          ) : storageError ? (
            <div className="storage-error" role="alert">{storageError}</div>
          ) : !event.registrationAvailable ? (
            <div className="success-message" role="status">Registration is currently unavailable for this sample event.</div>
          ) : registrationState.registered || submitted ? (
            <div className="success-message" role="status">
              <strong>You are registered for this demo event.</strong>
              <span>Your name and email are saved in this browser only. No registration is sent to a server.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2>Register for this event</h2>
              <label htmlFor="name">Full name</label>
              <input id="name" value={form.name} onChange={(inputEvent) => setForm({ ...form, name: inputEvent.target.value })} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
              {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" value={form.email} onChange={(inputEvent) => setForm({ ...form, email: inputEvent.target.value })} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
              {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
              <button type="submit" className="primary-button">Register (demo)</button>
            </form>
          )}
        </aside>
      </div>
    </section>
  )
}

export default EventDetails
