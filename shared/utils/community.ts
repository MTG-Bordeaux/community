// The joined model of the site content: events, talks and speakers, with their relations.
// Pure functions only, shared by the pages, the WebMCP catalog route and the tests.

export interface Partner {
  name: string
  link?: string
  logo?: string
}

export interface Company {
  name: string
  link?: string
  logo?: string
}

export interface Social {
  type: string
  link: string
}

export interface MeetupEvent {
  id: number
  name: string
  /** `YYYY-MM-DD` */
  date: string
  location?: string
  url?: string
  replay?: string
  partners: Partner[]
  talkIds: number[]
}

export interface Talk {
  id: number
  title: string
  abstract?: string
  replay?: string
  eventId?: number
  speakerSlugs: string[]
}

export interface Speaker {
  slug: string
  firstname: string
  lastname: string
  name: string
  photo?: string
  role?: string
  company?: Company
  socials: Social[]
  talkIds: number[]
}

export interface Community {
  /** Most recent first. */
  events: MeetupEvent[]
  /** Most recent event first, then in the order of the event's programme. */
  talks: Talk[]
  /** By last name. */
  speakers: Speaker[]
}

export interface RawContent {
  events?: any[] | null
  talks?: any[] | null
  speakers?: any[] | null
}

const text = (value: unknown): string | undefined => {
  const s = value == null ? '' : String(value).trim()
  return s || undefined
}

// YAML dates reach us as `Date` objects or ISO strings; keep the calendar day only.
export function toIsoDay(value: unknown): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : value.toISOString().slice(0, 10)
  return String(value ?? '').slice(0, 10)
}

const stemOf = (item: any): string => String(item?.stem ?? '').split('/').pop() ?? ''

// Content files are named `<id>.<slug>.yml`.
export function numericId(item: any): number {
  return Number.parseInt(stemOf(item).split('.')[0] ?? '', 10)
}

export function speakerSlug(item: any): string {
  if (item?.slug) return String(item.slug)
  const stem = stemOf(item)
  const dot = stem.indexOf('.')
  return dot >= 0 ? stem.slice(dot + 1) : stem
}

function toPartner(raw: any): Partner {
  return { name: String(raw?.name ?? ''), link: text(raw?.link ?? raw?.url), logo: text(raw?.logo) }
}

export function buildCommunity(raw: RawContent): Community {
  const events: MeetupEvent[] = (raw.events ?? []).map(e => ({
    id: Number(e.id),
    name: String(e.name ?? ''),
    date: toIsoDay(e.date),
    location: text(e.location),
    url: text(e.url),
    replay: text(e.replay),
    partners: (e.partners ?? []).map(toPartner).filter((p: Partner) => p.name),
    talkIds: (e.talks ?? []).map(Number).filter(Number.isFinite)
  })).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const speakers: Speaker[] = (raw.speakers ?? []).map((s) => {
    const firstname = String(s.firstname ?? '').trim()
    const lastname = String(s.lastname ?? '').trim()
    return {
      slug: speakerSlug(s),
      firstname,
      lastname,
      name: `${firstname} ${lastname}`.trim(),
      photo: text(s.photo),
      role: text(s.role),
      company: s.company?.name
        ? { name: String(s.company.name), link: text(s.company.link), logo: text(s.company.logo) }
        : undefined,
      socials: (s.socials ?? []).filter((x: any) => x?.link).map((x: any) => ({ type: String(x.type ?? ''), link: String(x.link) })),
      talkIds: (s.talks ?? []).map(Number).filter(Number.isFinite)
    }
  }).sort((a, b) => a.lastname.localeCompare(b.lastname, 'fr') || a.firstname.localeCompare(b.firstname, 'fr'))

  const eventRank = new Map(events.map((e, index) => [e.id, index]))
  const programmeRank = (talk: Talk) => {
    const order = events.find(e => e.id === talk.eventId)?.talkIds ?? []
    const index = order.indexOf(talk.id)
    return index === -1 ? order.length : index
  }

  const talks: Talk[] = (raw.talks ?? []).map((t) => {
    const id = numericId(t)
    const eventId = Number(t.meetup)
    return {
      id,
      title: String(t.title ?? ''),
      abstract: text(t.abstract),
      replay: text(t.replay),
      eventId: Number.isFinite(eventId) && eventRank.has(eventId) ? eventId : undefined,
      speakerSlugs: speakers.filter(s => s.talkIds.includes(id)).map(s => s.slug)
    }
  }).filter(t => Number.isFinite(t.id))

  talks.sort((a, b) =>
    (eventRank.get(a.eventId ?? -1) ?? events.length) - (eventRank.get(b.eventId ?? -1) ?? events.length)
    || programmeRank(a) - programmeRank(b)
    || a.id - b.id
  )

  return { events, talks, speakers }
}

export interface CommunityLookup {
  event: (id: number | undefined) => MeetupEvent | undefined
  talk: (id: number) => Talk | undefined
  speaker: (slug: string) => Speaker | undefined
  talksOfEvent: (id: number) => Talk[]
  talksOfSpeaker: (slug: string) => Talk[]
  speakersOfTalk: (talk: Talk) => Speaker[]
  speakersOfEvent: (id: number) => Speaker[]
}

export function createLookup(community: Community): CommunityLookup {
  const events = new Map(community.events.map(e => [e.id, e]))
  const talks = new Map(community.talks.map(t => [t.id, t]))
  const speakers = new Map(community.speakers.map(s => [s.slug, s]))

  const talksOfEvent = (id: number) => community.talks.filter(t => t.eventId === id)
  const speakersOfTalk = (talk: Talk) =>
    talk.speakerSlugs.map(slug => speakers.get(slug)).filter((s): s is Speaker => !!s)

  return {
    event: id => (id == null ? undefined : events.get(id)),
    talk: id => talks.get(id),
    speaker: slug => speakers.get(slug),
    talksOfEvent,
    talksOfSpeaker: slug => community.talks.filter(t => t.speakerSlugs.includes(slug)),
    speakersOfTalk,
    speakersOfEvent: id => [...new Set(talksOfEvent(id).flatMap(speakersOfTalk))]
  }
}

// The partners of all events, each once, most recent first.
export function allPartners(community: Community): Partner[] {
  const byName = new Map<string, Partner>()
  for (const event of community.events) {
    for (const partner of event.partners) {
      if (!byName.has(partner.name)) byName.set(partner.name, partner)
    }
  }
  return [...byName.values()]
}

// Case- and accent-insensitive text, for search.
export function normalizeText(value: unknown): string {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036F]/g, '').toLowerCase()
}

// True when every word of `query` appears in one of `fields`.
export function matchesQuery(query: string | undefined, ...fields: unknown[]): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return true
  const haystack = normalizeText(fields.filter(Boolean).join(' '))
  return terms.every(term => haystack.includes(term))
}
