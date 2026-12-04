import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Events from '../pages/Events'
import EventDetails from '../pages/EventDetails'
import sampleEvents from './events.json'
import { loadEvents, parseEvents, type EventLoader } from './events'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

function loaderFor(records: unknown): EventLoader {
  return () => loadEvents(() => Promise.resolve(records))
}

function renderEvents(loader: EventLoader) {
  return render(
    <MemoryRouter>
      <Events loader={loader} />
    </MemoryRouter>,
  )
}

function renderDetails(loader: EventLoader, eventId = sampleEvents[0].id) {
  return render(
    <MemoryRouter initialEntries={[`/events/${eventId}`]}>
      <Routes>
        <Route path="/events/:eventId" element={<EventDetails loader={loader} />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('event data handling', () => {
  it('loads all valid local JSON sample events', async () => {
    const result = await loadEvents()

    expect(result.events).toHaveLength(6)
    expect(result.invalidCount).toBe(0)
    expect(new Set(result.events.map((event) => event.id)).size).toBe(6)
    renderEvents(loadEvents)
    expect((await screen.findAllByRole('article'))).toHaveLength(6)
    expect(document.title).toBe('Explore Events | EventConnect')
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('fictional sample events')
  })

  it('shows a useful empty state for an empty list', async () => {
    renderEvents(loaderFor([]))

    expect((await screen.findByRole('status')).textContent).toContain('No events are available right now.')
    expect(screen.getByRole('button', { name: 'Reload events' })).toBeTruthy()
  })

  it('skips invalid records, falls back for missing optional fields, and renders text safely', async () => {
    const unsafeText = '<img src=x onerror=alert(1)>'
    const records = [
      {
        ...sampleEvents[0],
        shortDescription: unsafeText,
        image: 'javascript:alert(1)',
        startTime: 12,
        endTime: null,
        format: 'Hybrid',
        price: -1,
        registrationNote: false,
      },
      { id: 'missing-required-fields' },
    ]
    const parsed = parseEvents(records)

    expect(parsed.events).toHaveLength(1)
    expect(parsed.invalidCount).toBe(1)
    expect(parsed.events[0].startTime).toBeUndefined()
    expect(parsed.events[0].format).toBeUndefined()
    expect(parsed.events[0].price).toBeUndefined()
    expect(parsed.events[0].registrationNote).toBeUndefined()
    renderEvents(loaderFor(records))

    expect(await screen.findByText(unsafeText)).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Web Development Workshop image unavailable' })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('1 invalid event record was skipped.')
    expect(document.querySelector('img[onerror]')).toBeNull()
  })

  it('does not offer registration when a valid event marks it unavailable', async () => {
    const records = [{ ...sampleEvents[0], registrationAvailable: false }]
    renderDetails(loaderFor(records))

    expect(await screen.findByText('Registration is currently unavailable for this sample event.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Register (demo)' })).toBeNull()
  })

  it('explains when browser storage is blocked instead of crashing event details', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })
    renderDetails(loadEvents)

    expect((await screen.findByRole('alert')).textContent).toContain('Browser storage is unavailable')
    expect(screen.queryByRole('button', { name: 'Register (demo)' })).toBeNull()
  })

  it('shows a save error if the browser blocks registration persistence', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'QuotaExceededError')
    })
    renderDetails(loadEvents)

    await screen.findByRole('heading', { name: 'Web Development Workshop' })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Demo Visitor' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'demo@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register (demo)' }))

    expect((await screen.findByRole('alert')).textContent).toContain('could not be saved')
    expect(screen.queryByText('You are registered for this demo event.')).toBeNull()
  })

  it('surfaces load failures and retries successfully', async () => {
    const loader = vi.fn<EventLoader>()
      .mockRejectedValueOnce(new Error('Simulated read failure'))
      .mockResolvedValueOnce(parseEvents(sampleEvents))
    renderEvents(loader)

    expect((await screen.findByRole('alert')).textContent).toContain('Simulated read failure')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findAllByRole('article')).toHaveLength(6)
    expect(loader).toHaveBeenCalledTimes(2)
  })

  it('shows loading while an asynchronous read is pending', () => {
    const loader: EventLoader = () => new Promise(() => undefined)
    renderEvents(loader)

    expect(screen.getByRole('status').textContent).toContain('Loading events')
  })

  it('preserves search, combined filters, and no-result recovery', async () => {
    renderEvents(loadEvents)

    expect(await screen.findAllByRole('article')).toHaveLength(6)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'no-such-event' } })
    expect(screen.getByRole('status').textContent).toContain('No events found')
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getAllByRole('article')).toHaveLength(6)

    fireEvent.click(screen.getByRole('button', { name: 'Technology' }))
    fireEvent.change(screen.getByLabelText('Format'), { target: { value: 'Online' } })
    fireEvent.change(screen.getByLabelText('Price'), { target: { value: 'Free' } })
    expect(screen.getByRole('status').textContent).toContain('No events found')
  })

  it('validates demo registration and restores the browser-local confirmation after remount', async () => {
    const loader = loaderFor(sampleEvents)
    const { unmount } = renderDetails(loader)

    await screen.findByRole('heading', { name: 'Web Development Workshop' })
    fireEvent.click(screen.getByRole('button', { name: 'Register (demo)' }))
    expect(screen.getByText('Enter your full name.')).toBeTruthy()
    expect(screen.getByText('Enter your email address.')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Demo Visitor' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'invalid-email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register (demo)' }))
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'demo@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register (demo)' }))
    expect((await screen.findByRole('status')).textContent).toContain('No registration is sent to a server.')
    expect(localStorage.getItem(`eventconnect-registration-${sampleEvents[0].id}`)).toContain('demo@example.com')

    unmount()
    renderDetails(loader)
    expect(await screen.findByText('Your name and email are saved in this browser only. No registration is sent to a server.')).toBeTruthy()
    expect(document.title).toBe('Web Development Workshop | EventConnect')
    expect(screen.queryByRole('button', { name: 'Register (demo)' })).toBeNull()
  })

  it('updates page title and description for a missing event route', async () => {
    renderDetails(loadEvents, 'not-a-real-event')

    expect(await screen.findByRole('heading', { name: 'We could not find that event.' })).toBeTruthy()
    await waitFor(() => {
      expect(document.title).toBe('Event not found | EventConnect')
      expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
        'View EventConnect event details and demo registration availability.',
      )
    })
  })
})
