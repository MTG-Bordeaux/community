// The public metadata served at `/webmcp/index.json` and queried by the WebMCP tools.
// Everything in here is already published on the site: treat every field as public.
import { createLookup } from '../utils/community.ts'
import type { Community } from '../utils/community.ts'
import { callForSpeakersUrl, communityLinks, contactEmail, meetupUrl, siteDescription, siteFullName, siteName } from '../utils/site.ts'

export const CATALOG_VERSION = 1

export interface CatalogEvent {
  id: number
  name: string
  date: string
  location?: string
  /** Site path, relative to the site base. */
  path: string
  meetupUrl?: string
  replayUrl?: string
  partners: { name: string, url?: string }[]
  talkIds: number[]
}

export interface CatalogTalk {
  id: number
  title: string
  abstract?: string
  path: string
  replayUrl?: string
  eventId?: number
  eventName?: string
  date?: string
  speakers: { slug: string, name: string }[]
}

export interface CatalogSpeaker {
  slug: string
  name: string
  role?: string
  company?: string
  path: string
  links: { type: string, url: string }[]
  talkIds: number[]
}

export interface Catalog {
  version: number
  generatedAt: string
  site: {
    name: string
    fullName: string
    description: string
    language: string
    callForSpeakersUrl: string
    meetupUrl: string
    contactEmail: string
    links: { label: string, description: string, url: string }[]
  }
  events: CatalogEvent[]
  talks: CatalogTalk[]
  speakers: CatalogSpeaker[]
}

export function buildCatalog(community: Community, generatedAt = new Date().toISOString()): Catalog {
  const lookup = createLookup(community)

  return {
    version: CATALOG_VERSION,
    generatedAt,
    site: {
      name: siteName,
      fullName: siteFullName,
      description: siteDescription,
      language: 'fr',
      callForSpeakersUrl,
      meetupUrl,
      contactEmail,
      links: communityLinks
        .filter(link => link.to.startsWith('http'))
        .map(link => ({ label: link.label, description: link.description, url: link.to }))
    },
    events: community.events.map(event => ({
      id: event.id,
      name: event.name,
      date: event.date,
      location: event.location,
      path: `/events/${event.id}`,
      meetupUrl: event.url,
      replayUrl: event.replay,
      partners: event.partners.map(partner => ({ name: partner.name, url: partner.link })),
      talkIds: lookup.talksOfEvent(event.id).map(talk => talk.id)
    })),
    talks: community.talks.map((talk) => {
      const event = lookup.event(talk.eventId)
      return {
        id: talk.id,
        title: talk.title,
        abstract: talk.abstract,
        path: `/talks/${talk.id}`,
        replayUrl: talk.replay,
        eventId: event?.id,
        eventName: event?.name,
        date: event?.date,
        speakers: lookup.speakersOfTalk(talk).map(speaker => ({ slug: speaker.slug, name: speaker.name }))
      }
    }),
    speakers: community.speakers.map(speaker => ({
      slug: speaker.slug,
      name: speaker.name,
      role: speaker.role,
      company: speaker.company?.name,
      path: `/speakers/${speaker.slug}`,
      links: speaker.socials.map(social => ({ type: social.type.toLowerCase(), url: social.link })),
      talkIds: lookup.talksOfSpeaker(speaker.slug).map(talk => talk.id)
    }))
  }
}

export function isCatalog(value: unknown): value is Catalog {
  const catalog = value as Catalog | null
  return !!catalog
    && catalog.version === CATALOG_VERSION
    && Array.isArray(catalog.events)
    && Array.isArray(catalog.talks)
    && Array.isArray(catalog.speakers)
    && typeof catalog.site === 'object'
}
