import { useCallback, useEffect, useState } from 'react'
import { loadEvents, type EventLoader } from '../data/events'

export type EventDataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty'; invalidCount: number }
  | { status: 'success'; events: Awaited<ReturnType<EventLoader>>['events']; invalidCount: number }

export function useEventData(loader: EventLoader = loadEvents) {
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState<{
    loader: EventLoader
    attempt: number
    state: EventDataState
  }>(() => ({ loader, attempt: 0, state: { status: 'loading' } }))

  useEffect(() => {
    let active = true

    loader()
      .then(({ events, invalidCount }) => {
        if (!active) return
        const state = events.length
          ? { status: 'success' as const, events, invalidCount }
          : { status: 'empty' as const, invalidCount }
        setSnapshot({ loader, attempt, state })
      })
      .catch((error: unknown) => {
        if (!active) return
        const message = error instanceof Error && error.message.trim()
          ? error.message
          : 'The event source returned an unknown error.'
        setSnapshot({ loader, attempt, state: { status: 'error', message } })
      })

    return () => {
      active = false
    }
  }, [attempt, loader])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])
  const state = snapshot.loader === loader && snapshot.attempt === attempt
    ? snapshot.state
    : { status: 'loading' as const }

  return { state, retry }
}
