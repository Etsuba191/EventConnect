import type { EventDataState as EventData } from '../hooks/useEventData'

type EventDataStateProps = {
  state: EventData
  onRetry: () => void
}

function EventDataState({ state, onRetry }: EventDataStateProps) {
  if (state.status === 'loading') {
    return <div className="data-state" role="status" aria-live="polite">Loading events…</div>
  }

  if (state.status === 'error') {
    return (
      <div className="data-state data-state-error" role="alert">
        <h2>We couldn’t load the events.</h2>
        <p>{state.message}</p>
        <button type="button" className="primary-button" onClick={onRetry}>Try again</button>
      </div>
    )
  }

  if (state.status === 'empty') {
    return (
      <div className="data-state" role="status">
        <h2>{state.invalidCount ? 'No valid events are available.' : 'No events are available right now.'}</h2>
        <p>{state.invalidCount ? 'The event records were incomplete or invalid.' : 'Please check back later.'}</p>
        <button type="button" className="primary-button" onClick={onRetry}>Reload events</button>
      </div>
    )
  }

  return state.invalidCount > 0
    ? <p className="data-warning" role="status">{state.invalidCount} invalid event {state.invalidCount === 1 ? 'record was' : 'records were'} skipped.</p>
    : null
}

export default EventDataState
