// The read-only WebMCP tools of the site. Framework-free so they can be tested offline:
// the browser plugin supplies the catalog loader, URL resolution and current page.
import { matchesQuery } from '../utils/community.ts'
import type { Catalog, CatalogEvent, CatalogSpeaker, CatalogTalk } from './catalog.ts'

/** Maximum length of a serialized tool response, in JavaScript string characters (not tokens). */
export const RESPONSE_CHAR_CAP = 4000
export const DEFAULT_LIMIT = 5
export const MAX_LIMIT = 10

export interface PageInfo {
  /** Route path relative to the site base, e.g. `/events/3`. */
  path: string
  title: string
}

export interface ToolContext {
  loadCatalog: (signal?: AbortSignal) => Promise<Catalog>
  /** Turns a site path (`/events/3`) into an absolute URL, honoring the site base. */
  resolveUrl: (path: string) => string
  getPage: () => PageInfo
  /** Today as `YYYY-MM-DD`, in the visitor's timezone. */
  today?: () => string
}

interface Property {
  type: 'string' | 'integer' | 'boolean'
  description: string
  enum?: readonly string[]
  minimum?: number
  maximum?: number
  maxLength?: number
}

export interface WebMCPTool {
  name: string
  description: string
  inputSchema: {
    type: 'object'
    properties: Record<string, Property>
    required: string[]
    additionalProperties: false
  }
  annotations: { readOnlyHint: true }
  execute: (input?: unknown, client?: unknown) => Promise<string>
}

type Args = Record<string, any>

class ToolError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

const fail = (code: string, message: string) => JSON.stringify({ ok: false, error: { code, message } })

const MAX_TEXT = 200
// Unknown input names are echoed in errors, which must stay within the response cap.
const MAX_KEY_ECHO = 60

function validate(input: unknown, properties: Record<string, Property>, required: string[]): Args {
  if (input == null) input = {}
  if (typeof input !== 'object' || Array.isArray(input)) {
    throw new ToolError('invalid_input', 'Input must be a JSON object.')
  }
  const args: Args = {}
  for (const [key, value] of Object.entries(input as Args)) {
    const property = Object.hasOwn(properties, key) ? properties[key] : undefined
    if (!property) {
      const allowed = Object.keys(properties).join(', ') || 'none'
      const name = key.length > MAX_KEY_ECHO ? `…` : key
      throw new ToolError('invalid_input', `Unknown input "${name}". Allowed inputs: ${allowed}.`)
    }
    // An omitted optional input is fine; an explicit null is not a valid value of any declared type.
    if (value === undefined) continue
    if (property.type === 'string') {
      if (typeof value !== 'string') throw new ToolError('invalid_input', `"${key}" must be a string.`)
      const trimmed = value.trim()
      const maxLength = property.maxLength ?? MAX_TEXT
      if (trimmed.length > maxLength) throw new ToolError('invalid_input', `"${key}" must be at most ${maxLength} characters.`)
      if (property.enum && !property.enum.includes(trimmed)) {
        throw new ToolError('invalid_input', `"${key}" must be one of: ${property.enum.join(', ')}.`)
      }
      if (trimmed) args[key] = trimmed
    }
    else if (property.type === 'integer') {
      if (typeof value !== 'number' || !Number.isInteger(value)) throw new ToolError('invalid_input', `"${key}" must be an integer.`)
      if (property.minimum != null && value < property.minimum) throw new ToolError('invalid_input', `"${key}" must be at least ${property.minimum}.`)
      if (property.maximum != null && value > property.maximum) throw new ToolError('invalid_input', `"${key}" must be at most ${property.maximum}.`)
      args[key] = value
    }
    else {
      if (typeof value !== 'boolean') throw new ToolError('invalid_input', `"${key}" must be a boolean.`)
      args[key] = value
    }
  }
  for (const key of required) {
    if (args[key] == null) throw new ToolError('invalid_input', `"${key}" is required.`)
  }
  return args
}

// The browser passes `{ signal }` as the second argument of `execute`; accept a bare signal too.
function signalOf(client: unknown): AbortSignal | undefined {
  if (typeof AbortSignal === 'undefined') return undefined
  if (client instanceof AbortSignal) return client
  const signal = (client as { signal?: unknown } | null | undefined)?.signal
  return signal instanceof AbortSignal ? signal : undefined
}

function excerpt(value: string | undefined, max: number): string | undefined {
  if (!value) return undefined
  const flat = value.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 40)).trimEnd()}…`
}

// Response levels: 0 is complete, higher levels drop optional fields to fit the cap.
const LEVELS = [0, 1, 2]

function listResponse<T>(all: T[], args: Args, render: (item: T, level: number) => object): string {
  const offset: number = args.offset ?? 0
  const limit: number = args.limit ?? DEFAULT_LIMIT
  const page = all.slice(offset, offset + limit)

  const attempt = (count: number, level: number) => {
    const next = offset + count
    const hasMore = next < all.length
    return JSON.stringify({
      ok: true,
      total: all.length,
      offset,
      count,
      hasMore,
      nextOffset: hasMore ? next : null,
      trimmed: level > 0 || count < page.length,
      items: page.slice(0, count).map(item => render(item, level))
    })
  }

  // Prefer dropping optional fields over returning fewer items, then shorten the page.
  for (const level of [0, 1]) {
    const response = attempt(page.length, level)
    if (response.length <= RESPONSE_CHAR_CAP) return response
  }
  for (let count = page.length - 1; count >= 1; count--) {
    const response = attempt(count, 1)
    if (response.length <= RESPONSE_CHAR_CAP) return response
  }
  const minimal = attempt(Math.min(page.length, 1), 2)
  return minimal.length <= RESPONSE_CHAR_CAP ? minimal : fail('response_too_large', 'The result does not fit the response size limit.')
}

function detailResponse(render: (level: number) => object): string {
  for (const level of LEVELS) {
    const response = JSON.stringify({ ok: true, trimmed: level > 0, ...render(level) })
    if (response.length <= RESPONSE_CHAR_CAP) return response
  }
  return fail('response_too_large', 'The result does not fit the response size limit.')
}

const pagination: Record<string, Property> = {
  limit: { type: 'integer', minimum: 1, maximum: MAX_LIMIT, description: `Maximum number of items to return (default ${DEFAULT_LIMIT}, at most ${MAX_LIMIT}).` },
  offset: { type: 'integer', minimum: 0, description: 'Position of the first item. Pass back the `nextOffset` of the previous response unchanged, with the same filters.' }
}

const query: Property = { type: 'string', description: 'Words to look for; all of them must match. Case and accents are ignored. Content is in French.' }
const year: Property = { type: 'integer', minimum: 2000, maximum: 2100, description: 'Only items of this calendar year.' }

function localToday(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function pageType(path: string): { type: string, id?: string } {
  const clean = path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  if (clean === '/') return { type: 'home' }
  const [, section, id] = clean.match(/^\/(events|talks|speakers)(?:\/([^/]+))?$/) ?? []
  if (!section) return { type: 'other' }
  return id ? { type: section.slice(0, -1), id: decodeURIComponent(id) } : { type: section }
}

export function createTools(context: ToolContext): WebMCPTool[] {
  const today = context.today ?? localToday
  const url = context.resolveUrl

  const catalog = async (signal?: AbortSignal) => {
    try {
      return await context.loadCatalog(signal)
    }
    catch (error) {
      if (signal?.aborted) throw error
      throw new ToolError('catalog_unavailable', 'The site catalog could not be loaded. Try again later.')
    }
  }

  const tool = (
    name: string,
    description: string,
    properties: Record<string, Property>,
    required: string[],
    handler: (args: Args, signal?: AbortSignal) => Promise<string>
  ): WebMCPTool => ({
    name,
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    annotations: { readOnlyHint: true },
    async execute(input, client) {
      const signal = signalOf(client)
      try {
        signal?.throwIfAborted()
        return await handler(validate(input, properties, required), signal)
      }
      catch (error) {
        // A cancellation is not a tool result: let the caller see its own abort.
        if (signal?.aborted) throw error
        if (error instanceof ToolError) return fail(error.code, error.message)
        return fail('internal_error', 'The tool failed unexpectedly.')
      }
    }
  })

  const status = (event: { date?: string }) => (event.date && event.date >= today() ? 'upcoming' : 'past')

  const eventItem = (event: CatalogEvent, data: Catalog, level: number) => ({
    id: event.id,
    name: event.name,
    date: event.date,
    status: status(event),
    location: event.location,
    url: url(event.path),
    replayUrl: event.replayUrl,
    talkCount: event.talkIds.length,
    ...(level === 0 && {
      meetupUrl: event.meetupUrl,
      talks: data.talks.filter(talk => talk.eventId === event.id).map(talk => talk.title),
      partners: event.partners.map(partner => partner.name)
    })
  })

  const talkItem = (talk: CatalogTalk, level: number, abstractLength = 240) => ({
    id: talk.id,
    title: talk.title,
    speakers: talk.speakers.map(speaker => speaker.name),
    url: url(talk.path),
    ...(level < 2 && {
      date: talk.date,
      event: talk.eventId == null ? undefined : { id: talk.eventId, name: talk.eventName },
      replayUrl: talk.replayUrl
    }),
    ...(level === 0 && { abstract: excerpt(talk.abstract, abstractLength) })
  })

  const speakerItem = (speaker: CatalogSpeaker, level: number) => ({
    slug: speaker.slug,
    name: speaker.name,
    role: speaker.role,
    company: speaker.company,
    talkCount: speaker.talkIds.length,
    url: url(speaker.path),
    ...(level === 0 && { links: speaker.links })
  })

  const talksById = (data: Catalog, ids: number[]) =>
    ids.map(id => data.talks.find(talk => talk.id === id)).filter((talk): talk is CatalogTalk => !!talk)

  const eventDetail = (event: CatalogEvent, data: Catalog, level: number) => ({
    event: {
      id: event.id,
      name: event.name,
      date: event.date,
      status: status(event),
      location: event.location,
      url: url(event.path),
      meetupUrl: event.meetupUrl,
      replayUrl: event.replayUrl,
      partners: level < 2 ? event.partners : event.partners.map(partner => ({ name: partner.name })),
      talks: talksById(data, event.talkIds).map(talk => talkItem(talk, level))
    }
  })

  const talkDetail = (talk: CatalogTalk, data: Catalog, level: number) => ({
    talk: {
      id: talk.id,
      title: talk.title,
      abstract: level === 0 ? talk.abstract : excerpt(talk.abstract, level === 1 ? 1500 : 300),
      url: url(talk.path),
      replayUrl: talk.replayUrl,
      event: talk.eventId == null ? undefined : { id: talk.eventId, name: talk.eventName, date: talk.date, url: url(`/events/${talk.eventId}`) },
      speakers: talk.speakers.map((ref) => {
        const speaker = data.speakers.find(s => s.slug === ref.slug)
        return { slug: ref.slug, name: ref.name, role: speaker?.role, company: speaker?.company, url: url(`/speakers/${ref.slug}`) }
      })
    }
  })

  const speakerDetail = (speaker: CatalogSpeaker, data: Catalog, level: number) => ({
    speaker: {
      ...speakerItem(speaker, 0),
      talks: talksById(data, speaker.talkIds).map(talk => talkItem(talk, Math.max(level, 1)))
    }
  })

  return [
    tool(
      'list-events',
      'List the MTG Bordeaux meetups (Microsoft tech community events in Bordeaux, France), most recent first, with date, venue, talk titles, partners and replay link. Filter by words, year or upcoming/past status.',
      {
        query,
        year,
        status: { type: 'string', enum: ['all', 'upcoming', 'past'], description: 'Upcoming events have not happened yet. Defaults to all.' },
        ...pagination
      },
      [],
      async (args, signal) => {
        const data = await catalog(signal)
        const events = data.events.filter(event =>
          (!args.year || event.date.startsWith(`${args.year}-`))
          && (!args.status || args.status === 'all' || status(event) === args.status)
          && matchesQuery(
            args.query,
            event.name,
            event.location,
            ...event.partners.map(partner => partner.name),
            ...data.talks.filter(talk => talk.eventId === event.id).map(talk => talk.title)
          )
        )
        return listResponse(events, args, (event, level) => eventItem(event, data, level))
      }
    ),
    tool(
      'get-event',
      'Get one MTG Bordeaux meetup by its numeric id: date, venue, partners, registration and replay links, and its programme of talks with speakers.',
      { id: { type: 'integer', minimum: 1, description: 'Event id, as returned by list-events.' } },
      ['id'],
      async (args, signal) => {
        const data = await catalog(signal)
        const event = data.events.find(e => e.id === args.id)
        if (!event) throw new ToolError('not_found', `No event has the id ${args.id}.`)
        return detailResponse(level => eventDetail(event, data, level))
      }
    ),
    tool(
      'search-talks',
      'Search the talks given at MTG Bordeaux meetups by words found in their title, abstract, speaker names or event name. Returns title, speakers, event, date and replay link. Matches text only: it does not search video transcripts.',
      {
        query,
        speaker: { type: 'string', description: 'Only talks of this speaker: a speaker slug or part of the name.' },
        year,
        withReplay: { type: 'boolean', description: 'When true, only talks that have a replay video.' },
        ...pagination
      },
      [],
      async (args, signal) => {
        const data = await catalog(signal)
        const talks = data.talks.filter(talk =>
          (!args.year || talk.date?.startsWith(`${args.year}-`))
          && (!args.withReplay || !!talk.replayUrl)
          && (!args.speaker || talk.speakers.some(s => s.slug === args.speaker || matchesQuery(args.speaker, s.name)))
          && matchesQuery(args.query, talk.title, talk.abstract, talk.eventName, ...talk.speakers.map(s => s.name))
        )
        return listResponse(talks, args, (talk, level) => talkItem(talk, level))
      }
    ),
    tool(
      'get-talk',
      'Get one talk by its numeric id: full abstract, speakers, event and replay link.',
      { id: { type: 'integer', minimum: 1, description: 'Talk id, as returned by search-talks or get-event.' } },
      ['id'],
      async (args, signal) => {
        const data = await catalog(signal)
        const talk = data.talks.find(t => t.id === args.id)
        if (!talk) throw new ToolError('not_found', `No talk has the id ${args.id}.`)
        return detailResponse(level => talkDetail(talk, data, level))
      }
    ),
    tool(
      'list-speakers',
      'List the people who spoke at MTG Bordeaux meetups, by last name, with role, company, number of talks and profile links. Filter by words or company.',
      {
        query,
        company: { type: 'string', description: 'Only speakers whose company name contains these words.' },
        ...pagination
      },
      [],
      async (args, signal) => {
        const data = await catalog(signal)
        const speakers = data.speakers.filter(speaker =>
          matchesQuery(args.company, speaker.company)
          && (!args.company || !!speaker.company)
          && matchesQuery(args.query, speaker.name, speaker.role, speaker.company)
        )
        return listResponse(speakers, args, speakerItem)
      }
    ),
    tool(
      'get-speaker',
      'Get one speaker by slug: role, company, profile links and the talks they gave at MTG Bordeaux.',
      { slug: { type: 'string', description: 'Speaker slug, as returned by list-speakers (e.g. "alexandre-nedelec").' } },
      ['slug'],
      async (args, signal) => {
        const data = await catalog(signal)
        const speaker = data.speakers.find(s => s.slug === args.slug.toLowerCase())
        if (!speaker) throw new ToolError('not_found', `No speaker has the slug "${args.slug}". Use list-speakers to find one.`)
        return detailResponse(level => speakerDetail(speaker, data, level))
      }
    ),
    tool(
      'get-community-info',
      'Get what MTG Bordeaux is and how to take part: description, how to register for meetups, propose a talk, contact the organizers, follow the group, plus content counts and the next and latest events.',
      {},
      [],
      async (_args, signal) => {
        const data = await catalog(signal)
        const upcoming = data.events.filter(event => status(event) === 'upcoming')
        const past = data.events.filter(event => status(event) === 'past')
        const next = upcoming.at(-1)
        const latest = past[0]
        return detailResponse(level => ({
          community: {
            name: data.site.fullName,
            description: data.site.description,
            language: data.site.language,
            url: url('/'),
            registerUrl: data.site.meetupUrl,
            callForSpeakersUrl: data.site.callForSpeakersUrl,
            contactEmail: data.site.contactEmail,
            links: level === 0 ? data.site.links : data.site.links.map(({ label, url }) => ({ label, url })),
            counts: { events: data.events.length, talks: data.talks.length, speakers: data.speakers.length },
            nextEvent: next ? eventItem(next, data, 1) : null,
            latestEvent: latest ? eventItem(latest, data, 1) : null,
            catalogGeneratedAt: data.generatedAt
          }
        }))
      }
    ),
    tool(
      'get-current-page',
      'Describe the page currently open in this tab: its URL, title, kind (home, events, event, talks, talk, speakers, speaker) and, on a detail page, the event, talk or speaker it shows.',
      {},
      [],
      async (_args, signal) => {
        const page = context.getPage()
        const { type, id } = pageType(page.path)
        const base = { page: { url: url(page.path), title: page.title, type } }
        if (!id) return detailResponse(() => base)

        const data = await catalog(signal)
        const event = type === 'event' ? data.events.find(e => String(e.id) === id) : undefined
        const talk = type === 'talk' ? data.talks.find(t => String(t.id) === id) : undefined
        const speaker = type === 'speaker' ? data.speakers.find(s => s.slug === id) : undefined
        return detailResponse(level => ({
          ...base,
          ...(event && eventDetail(event, data, level)),
          ...(talk && talkDetail(talk, data, level)),
          ...(speaker && speakerDetail(speaker, data, level))
        }))
      }
    )
  ]
}
