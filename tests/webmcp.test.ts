import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCommunity } from '../shared/utils/community.ts'
import { buildCatalog } from '../shared/webmcp/catalog.ts'
import type { Catalog } from '../shared/webmcp/catalog.ts'
import { createCatalogLoader, registerWebMCPTools } from '../shared/webmcp/register.ts'
import { createTools, MAX_LIMIT, RESPONSE_CHAR_CAP } from '../shared/webmcp/tools.ts'
import type { WebMCPTool } from '../shared/webmcp/tools.ts'

const longAbstract = 'Un retour d\'expérience détaillé sur la plateforme. '.repeat(30)

// 3 events (one upcoming relative to TODAY), 14 talks, 3 speakers.
function fixture(): Catalog {
  const talks = Array.from({ length: 12 }, (_, i) => ({
    stem: `talks/${i + 10}.bulk-${i}`,
    title: `Atelier Azure numéro ${i}`,
    meetup: 1,
    abstract: longAbstract,
    replay: i % 2 ? `https://www.youtube.com/live/abcdefghijk?t=${i}s` : undefined
  }))
  return buildCatalog(buildCommunity({
    events: [
      { id: 1, name: 'Meetup n°1', date: new Date('2024-02-01'), location: 'Le Wagon', talks: [11, 10], partners: [{ name: 'Microsoft', url: 'https://example.com' }] },
      { id: 2, name: 'Soirée Données', date: '2025-06-03', location: 'Betclic', talks: [1], replay: 'https://www.youtube.com/live/abcdefghijk' },
      { id: 3, name: 'Meetup à venir', date: '2030-01-15', talks: [] }
    ],
    talks: [
      ...talks,
      { stem: 'talks/1.cafe', title: 'Sécurité des données à l\'échelle', meetup: 2, abstract: 'Gouvernance et anonymisation.' },
      { stem: 'talks/2.orphan', title: 'Talk sans événement connu', meetup: 99 }
    ],
    speakers: [
      { stem: 'speakers/1.zoe-martin', firstname: 'Zoé', lastname: 'Martin', role: 'Architecte', company: { name: 'Contoso' }, talks: [1, 10], socials: [{ type: 'LINKEDIN', link: 'https://example.com/zoe' }] },
      { stem: 'speakers/2.whatever', slug: 'ali-benali', firstname: 'Ali', lastname: 'Benali', talks: [11] },
      { stem: 'speakers/3.lea-durand', firstname: 'Léa', lastname: 'Durand', talks: [] }
    ]
  }), '2026-01-01T00:00:00.000Z')
}

const TODAY = '2026-06-01'

function setup(overrides: { loadCatalog?: (signal?: AbortSignal) => Promise<Catalog>, path?: string } = {}) {
  const catalog = fixture()
  const tools = createTools({
    loadCatalog: overrides.loadCatalog ?? (async () => catalog),
    resolveUrl: path => `https://site.test/base${path}`,
    getPage: () => ({ path: overrides.path ?? '/', title: 'Titre' }),
    today: () => TODAY
  })
  const byName = new Map(tools.map(tool => [tool.name, tool]))
  const call = async (name: string, input?: unknown, client?: unknown) => {
    const text = await byName.get(name)!.execute(input, client)
    assert.ok(text.length <= RESPONSE_CHAR_CAP, `${name} response is ${text.length} characters`)
    return JSON.parse(text)
  }
  return { catalog, tools, call }
}

test('the catalog joins talks, speakers and events', () => {
  const catalog = fixture()

  assert.deepEqual(catalog.events.map(e => e.id), [3, 2, 1], 'most recent first')
  assert.equal(catalog.events[2]!.date, '2024-02-01', 'YAML dates become calendar days')
  // The programme order of the event wins over file order, unlisted talks follow.
  assert.deepEqual(catalog.events[2]!.talkIds.slice(0, 3), [11, 10, 12])

  const talk = catalog.talks.find(t => t.id === 1)!
  assert.deepEqual(talk.speakers, [{ slug: 'zoe-martin', name: 'Zoé Martin' }])
  assert.equal(talk.eventName, 'Soirée Données')
  assert.equal(talk.path, '/talks/1')

  assert.equal(catalog.talks.find(t => t.id === 2)!.eventId, undefined, 'unknown events are not referenced')
  assert.deepEqual(catalog.speakers.map(s => s.slug), ['ali-benali', 'lea-durand', 'zoe-martin'], 'explicit slug wins, sorted by last name')
})

test('every tool is read-only with a closed input schema', () => {
  const { tools } = setup()
  assert.equal(new Set(tools.map(t => t.name)).size, tools.length)
  for (const tool of tools) {
    assert.deepEqual(tool.annotations, { readOnlyHint: true }, tool.name)
    assert.equal(tool.inputSchema.additionalProperties, false, tool.name)
    for (const key of tool.inputSchema.required) assert.ok(tool.inputSchema.properties[key], `${tool.name}.${key}`)
  }
})

test('invalid input is an explicit error, not an empty result', async () => {
  const { call } = setup()
  const cases: [string, unknown][] = [
    ['search-talks', { nope: 1 }],
    ['search-talks', { query: 42 }],
    ['search-talks', { limit: MAX_LIMIT + 1 }],
    ['search-talks', { offset: -1 }],
    ['search-talks', { limit: 1.5 }],
    ['search-talks', 'azure'],
    ['list-events', { status: 'soon' }],
    ['get-event', {}],
    ['get-speaker', { slug: '   ' }],
    ['search-talks', { query: null }],
    ['search-talks', { limit: null }],
    ['get-community-info', { constructor: true }],
    ['get-community-info', { ['x'.repeat(5000)]: 1 }]
  ]
  for (const [name, input] of cases) {
    const result = await call(name, input)
    assert.equal(result.ok, false, `${name} ${JSON.stringify(input)}`)
    assert.equal(result.error.code, 'invalid_input')
    assert.ok(result.error.message)
  }
})

test('an unknown id is not_found while a search without match is an empty success', async () => {
  const { call } = setup()
  assert.equal((await call('get-event', { id: 999 })).error.code, 'not_found')
  assert.equal((await call('get-talk', { id: 999 })).error.code, 'not_found')
  assert.equal((await call('get-speaker', { slug: 'nobody' })).error.code, 'not_found')

  const empty = await call('search-talks', { query: 'kubernetes' })
  assert.deepEqual(
    { ok: empty.ok, total: empty.total, count: empty.count, hasMore: empty.hasMore, nextOffset: empty.nextOffset, items: empty.items },
    { ok: true, total: 0, count: 0, hasMore: false, nextOffset: null, items: [] }
  )
})

test('following nextOffset returns every item once, within the size cap', async () => {
  const { call, catalog } = setup()
  const seen: number[] = []
  let offset = 0
  let sawTrimmed = false

  for (let guard = 0; guard < 50; guard++) {
    const page = await call('search-talks', { limit: MAX_LIMIT, offset })
    assert.equal(page.total, catalog.talks.length)
    assert.equal(page.count, page.items.length)
    assert.ok(page.count > 0)
    seen.push(...page.items.map((item: { id: number }) => item.id))
    sawTrimmed ||= page.trimmed
    if (!page.hasMore) {
      assert.equal(page.nextOffset, null)
      break
    }
    assert.equal(page.nextOffset, offset + page.count)
    offset = page.nextOffset
  }

  assert.deepEqual(seen, catalog.talks.map(t => t.id))
  assert.ok(sawTrimmed, 'long abstracts force trimming, which is reported')
})

test('search ignores case and accents and honors filters', async () => {
  const { call } = setup()
  const ids = async (name: string, input: unknown) =>
    (await call(name, input)).items.map((item: { id?: number, slug?: string }) => item.id ?? item.slug)

  assert.deepEqual(await ids('search-talks', { query: 'SECURITE donnees' }), [1])
  assert.deepEqual(await ids('search-talks', { query: 'anonymisation' }), [1], 'abstracts are searched')
  assert.deepEqual(await ids('search-talks', { speaker: 'ali-benali' }), [11])
  assert.deepEqual(await ids('search-talks', { speaker: 'zoe', year: 2025 }), [1])
  assert.equal((await call('search-talks', { withReplay: true })).total, 6)

  assert.deepEqual(await ids('list-events', { status: 'upcoming' }), [3])
  assert.deepEqual(await ids('list-events', { status: 'past' }), [2, 1])
  assert.deepEqual(await ids('list-events', { query: 'microsoft' }), [1], 'partners are searched')
  assert.deepEqual(await ids('list-events', { year: 2025 }), [2])

  assert.deepEqual(await ids('list-speakers', { company: 'contoso' }), ['zoe-martin'])
  assert.deepEqual(await ids('list-speakers', { query: 'lea' }), ['lea-durand'])
})

test('detail tools resolve URLs against the site base and stay within the cap', async () => {
  const { call } = setup()

  const { event, trimmed } = await call('get-event', { id: 1 })
  assert.equal(event.url, 'https://site.test/base/events/1')
  assert.equal(event.status, 'past')
  assert.equal(event.talks.length, 12)
  assert.equal(trimmed, true, '12 long abstracts cannot fit untrimmed')

  const { talk } = await call('get-talk', { id: 1 })
  assert.equal(talk.abstract, 'Gouvernance et anonymisation.')
  assert.deepEqual(talk.speakers[0], { slug: 'zoe-martin', name: 'Zoé Martin', role: 'Architecte', company: 'Contoso', url: 'https://site.test/base/speakers/zoe-martin' })

  const { speaker } = await call('get-speaker', { slug: 'zoe-martin' })
  assert.deepEqual(speaker.talks.map((t: { id: number }) => t.id), [1, 10])

  const { community } = await call('get-community-info')
  assert.deepEqual(community.counts, { events: 3, talks: 14, speakers: 3 })
  assert.equal(community.nextEvent.id, 3)
  assert.equal(community.latestEvent.id, 2)
})

test('get-current-page describes the open page', async () => {
  const home = await setup({ path: '/' }).call('get-current-page')
  assert.deepEqual(home.page, { url: 'https://site.test/base/', title: 'Titre', type: 'home' })

  const talk = await setup({ path: '/talks/1/' }).call('get-current-page')
  assert.equal(talk.page.type, 'talk')
  assert.equal(talk.talk.title, 'Sécurité des données à l\'échelle')

  const missing = await setup({ path: '/speakers/nobody' }).call('get-current-page')
  assert.equal(missing.page.type, 'speaker')
  assert.equal(missing.speaker, undefined)
})

test('the catalog is loaded once, lazily, and a failed download can be retried', async () => {
  let requests = 0
  let online = false
  const loader = createCatalogLoader('/webmcp/index.json', async () => {
    requests++
    return online
      ? { ok: true, status: 200, json: async () => fixture() }
      : { ok: false, status: 503, json: async () => ({}) }
  })
  const { call } = setup({ loadCatalog: loader })
  assert.equal(requests, 0, 'nothing is fetched before the first call')

  assert.equal((await call('list-events')).error.code, 'catalog_unavailable')
  online = true
  const [a, b] = await Promise.all([call('list-events'), call('list-speakers')])
  assert.equal(a.ok && b.ok, true)
  assert.equal(requests, 2, 'one failed request, then one shared by concurrent calls')

  const bad = createCatalogLoader('/x', async () => ({ ok: true, status: 200, json: async () => ({ version: 0 }) }))
  await assert.rejects(bad(), /Unexpected catalog format/)
})

test('cancelling one caller does not disturb another sharing the load', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  const loader = createCatalogLoader('/c', async () => {
    await gate
    return { ok: true, status: 200, json: async () => fixture() }
  })
  const { tools } = setup({ loadCatalog: loader })
  const listEvents = tools.find(t => t.name === 'list-events')!

  const controller = new AbortController()
  const cancelled = listEvents.execute({}, { signal: controller.signal })
  const kept = listEvents.execute({})
  controller.abort()
  release()

  await assert.rejects(cancelled, { name: 'AbortError' })
  assert.equal(JSON.parse(await kept).ok, true)
})

test('a registration failure removes the tools already registered', async () => {
  const options = { catalogUrl: '/c', resolveUrl: (p: string) => p, getPage: () => ({ path: '/', title: '' }) }
  const signals: AbortSignal[] = []

  const registered: WebMCPTool[] = []
  const ok = await registerWebMCPTools({ registerTool: (tool, o) => { registered.push(tool); signals.push(o!.signal!) } }, options)
  assert.deepEqual(ok.tools, registered.map(t => t.name))
  assert.ok(ok.tools.includes('search-talks'))
  assert.ok(signals.every(s => !s.aborted))
  ok.unregister()
  assert.ok(signals.every(s => s.aborted))

  let count = 0
  let signal: AbortSignal | undefined
  await assert.rejects(registerWebMCPTools({
    registerTool: async (_tool, o) => {
      signal = o!.signal
      if (++count === 3) throw new Error('boom')
    }
  }, options), /boom/)
  assert.equal(signal!.aborted, true)
})
