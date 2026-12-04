import sampleEvents from './events.json'

export type EventCategory = 'Technology' | 'Education' | 'Business' | 'Arts & Culture' | 'Community'
export type EventFormat = 'Online' | 'In-person'

export type Event = {
  id: string
  title: string
  shortDescription: string
  description: string
  category: EventCategory
  date: string
  startTime?: string
  endTime?: string
  location: string
  format?: EventFormat
  price?: number
  image?: string
  organizer: string
  registrationAvailable: boolean
  registrationNote?: string
}

export type EventDataResult = {
  events: Event[]
  invalidCount: number
}

export type EventDataReader = () => Promise<unknown>
export type EventLoader = () => Promise<EventDataResult>

const categories = new Set<string>(['Technology', 'Education', 'Business', 'Arts & Culture', 'Community'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCategory(value: unknown): value is EventCategory {
  return typeof value === 'string' && categories.has(value)
}

function requiredText(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function safeImagePath(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined

  const image = value.trim()
  return /^https:\/\/[^\s]+$/i.test(image) || /^\/(?!\/)[^\s]*$/.test(image)
    ? image
    : undefined
}

function parseEvent(value: unknown): Event | undefined {
  if (!isRecord(value)) return undefined

  const id = requiredText(value, 'id')
  const title = requiredText(value, 'title')
  const description = requiredText(value, 'description')
  const category = value.category
  const date = requiredText(value, 'date')
  const location = requiredText(value, 'location')
  const organizer = requiredText(value, 'organizer')

  if (
    !id ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
    !title ||
    !description ||
    !isCategory(category) ||
    !date ||
    Number.isNaN(Date.parse(date)) ||
    !location ||
    !organizer ||
    typeof value.registrationAvailable !== 'boolean'
  ) {
    return undefined
  }

  const event: Event = {
    id,
    title,
    shortDescription: optionalText(value.shortDescription) ?? description,
    description,
    category,
    date,
    location,
    organizer,
    registrationAvailable: value.registrationAvailable,
  }

  const startTime = optionalText(value.startTime)
  const endTime = optionalText(value.endTime)
  const registrationNote = optionalText(value.registrationNote)
  if (startTime) event.startTime = startTime
  if (endTime) event.endTime = endTime
  if (registrationNote) event.registrationNote = registrationNote
  if (value.format === 'Online' || value.format === 'In-person') event.format = value.format
  if (typeof value.price === 'number' && Number.isFinite(value.price) && value.price >= 0) {
    event.price = value.price
  }

  const image = safeImagePath(value.image)
  if (image) event.image = image

  return event
}

export function parseEvents(value: unknown): EventDataResult {
  if (!Array.isArray(value)) {
    throw new Error('Event data must be a list of records.')
  }

  const events: Event[] = []
  const ids = new Set<string>()
  let invalidCount = 0

  for (const record of value) {
    const event = parseEvent(record)
    if (!event || ids.has(event.id)) {
      invalidCount += 1
      continue
    }

    ids.add(event.id)
    events.push(event)
  }

  return { events, invalidCount }
}

const readLocalSampleData: EventDataReader = async () => sampleEvents

export async function loadEvents(readData: EventDataReader = readLocalSampleData): Promise<EventDataResult> {
  return parseEvents(await readData())
}

export function getEventById(events: Event[], id: string): Event | undefined {
  return events.find((event) => event.id === id)
}
