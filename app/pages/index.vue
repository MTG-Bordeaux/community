<script setup lang="ts">
import { allPartners } from '#shared/utils/community'
import { callForSpeakersUrl, communityLinks, meetupUrl, siteFullName } from '#shared/utils/site'
import { formatDateFr, isUpcoming, plural } from '~/utils/format'

const { community, lookup } = await useCommunity()
const today = useToday()

const upcoming = computed(() => community.value.events.filter(e => isUpcoming(e.date, today.value)))
const past = computed(() => community.value.events.filter(e => !isUpcoming(e.date, today.value)))

// The upcoming event that comes first, if any.
const nextEvent = computed(() => upcoming.value.at(-1))
const latest = computed(() => past.value.slice(0, 3))
// The latest replay, preferably of an event whose programme is detailed.
const replays = computed(() => past.value.filter(e => e.replay))
const featured = computed(() =>
  replays.value.find(e => lookup.value.talksOfEvent(e.id).length) ?? replays.value[0]
)
const featuredTalks = computed(() => (featured.value ? lookup.value.talksOfEvent(featured.value.id) : []))

const partners = computed(() => allPartners(community.value))

// The most active speakers who have a photo, for the hero.
const faces = computed(() =>
  community.value.speakers
    .filter(s => s.photo)
    .sort((a, b) => b.talkIds.length - a.talkIds.length)
    .slice(0, 5)
)

const stats = computed(() => [
  { value: community.value.events.length, label: 'meetups', to: '/events', color: 'bg-mtg-yellow' },
  { value: community.value.talks.length, label: 'talks', to: '/talks', color: 'bg-mtg-green' },
  { value: community.value.speakers.length, label: 'speakers', to: '/speakers', color: 'bg-mtg-blue' },
  { value: partners.value.length, label: 'partenaires', to: '#partenaires', color: 'bg-mtg-red' }
])

const topics = [
  { title: 'Azure & Cloud', description: 'Architectures, services managés, FinOps et retours d\'expérience.', icon: 'i-lucide-cloud' },
  { title: '.NET & développement', description: 'Langages, frameworks, tests et outillage du quotidien.', icon: 'i-lucide-code-xml' },
  { title: 'GitHub & DevOps', description: 'GitHub Copilot, Infrastructure as Code et livraison continue.', icon: 'i-simple-icons-github' },
  { title: 'IA & Data', description: 'Agents, LLM, gouvernance et valorisation des données.', icon: 'i-lucide-sparkles' }
]

const allEventsLinks = [
  { label: 'Tous les événements', to: '/events', trailingIcon: 'i-lucide-arrow-right', color: 'neutral' as const, variant: 'outline' as const }
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative isolate overflow-hidden bg-linear-to-b from-primary/8 to-transparent">
      <UContainer class="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
        <div>
          <UBadge variant="subtle" size="lg" icon="i-simple-icons-microsoft">Microsoft Tech Group</UBadge>
          <h1 class="mt-5 text-4xl font-bold tracking-tight text-highlighted text-balance sm:text-6xl">
            La communauté tech Microsoft à <span class="text-primary">Bordeaux</span>
          </h1>
          <p class="mt-5 max-w-xl text-lg text-pretty text-muted">
            Des meetups gratuits, des talks et des échanges entre passionné·e·s du Cloud, du développement
            et de l'écosystème Microsoft.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <UButton to="/events" icon="i-lucide-calendar" size="xl">Voir les événements</UButton>
            <UButton :to="callForSpeakersUrl" target="_blank" icon="i-lucide-mic" size="xl" color="neutral" variant="outline">
              Proposer un talk
            </UButton>
          </div>
          <NuxtLink
            v-if="faces.length"
            to="/speakers"
            class="mt-8 inline-flex items-center gap-3 rounded-full py-1 pr-3 text-sm text-muted transition hover:text-default"
          >
            <UAvatarGroup size="sm">
              <UAvatar v-for="s in faces" :key="s.slug" :src="s.photo" :alt="s.name" />
            </UAvatarGroup>
            <span>
              <strong class="font-semibold text-highlighted">{{ plural(community.speakers.length, 'speaker') }}</strong>
              ont déjà pris la parole
            </span>
            <UIcon name="i-lucide-arrow-right" class="size-4" />
          </NuxtLink>
        </div>

        <div class="relative mx-auto w-52 sm:w-72">
          <div class="absolute inset-x-8 -bottom-3 h-8 rounded-[50%] bg-black/20 blur-xl dark:bg-black/60" aria-hidden="true" />
          <img
            src="/coonele.svg"
            alt="Coonelé, la mascotte du MTG Bordeaux : un raton laveur qui tient un canelé"
            width="792"
            height="1034"
            class="animate-float relative w-full"
          >
        </div>
      </UContainer>
    </section>

    <!-- Stats -->
    <section class="border-y border-default bg-elevated/40">
      <UContainer>
        <dl class="grid grid-cols-2 gap-y-8 py-8 md:grid-cols-4">
          <div v-for="s in stats" :key="s.label" class="group relative flex flex-col-reverse items-center gap-1">
            <dt class="flex items-center gap-2 text-sm text-muted group-hover:text-default">
              <span class="size-2 rounded-full" :class="s.color" aria-hidden="true" />
              <NuxtLink :to="s.to" class="after:absolute after:inset-0">{{ s.label }}</NuxtLink>
            </dt>
            <dd class="text-4xl font-bold tracking-tight text-highlighted tabular-nums">{{ s.value }}</dd>
          </div>
        </dl>
      </UContainer>
    </section>

    <!-- Next event -->
    <UContainer class="pt-12 sm:pt-16">
      <div class="relative overflow-hidden rounded-2xl bg-default ring ring-default">
        <div class="mtg-stripe absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <div class="flex flex-col gap-6 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div v-if="nextEvent" class="min-w-0">
            <UBadge color="success" variant="subtle" size="lg">Prochain événement</UBadge>
            <h2 class="mt-4 text-2xl font-bold tracking-tight text-highlighted text-balance sm:text-3xl">{{ nextEvent.name }}</h2>
            <p class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-muted">
              <span class="flex items-center gap-1.5">
                <UIcon name="i-lucide-calendar" class="size-5" />
                <time :datetime="nextEvent.date" class="first-letter:uppercase">{{ formatDateFr(nextEvent.date, true) }}</time>
              </span>
              <span v-if="nextEvent.location" class="flex items-center gap-1.5">
                <UIcon name="i-lucide-map-pin" class="size-5" />{{ nextEvent.location }}
              </span>
            </p>
          </div>
          <div v-else class="min-w-0">
            <UBadge color="neutral" variant="subtle" size="lg">Prochain événement</UBadge>
            <h2 class="mt-4 text-2xl font-bold tracking-tight text-highlighted sm:text-3xl">Le prochain meetup arrive bientôt</h2>
            <p class="mt-3 max-w-2xl text-muted">
              Rejoignez le groupe Meetup pour être prévenu·e dès l'ouverture des inscriptions, ou proposez
              un sujet pour une prochaine soirée.
            </p>
          </div>

          <div class="flex shrink-0 flex-wrap gap-2">
            <template v-if="nextEvent">
              <UButton v-if="nextEvent.url" :to="nextEvent.url" target="_blank" icon="i-simple-icons-meetup" size="lg">
                S'inscrire sur Meetup
              </UButton>
              <UButton :to="`/events/${nextEvent.id}`" color="neutral" variant="outline" size="lg">Voir le détail</UButton>
            </template>
            <template v-else>
              <UButton :to="meetupUrl" target="_blank" icon="i-simple-icons-meetup" size="lg">Rejoindre le groupe</UButton>
              <UButton :to="callForSpeakersUrl" target="_blank" icon="i-lucide-mic" color="neutral" variant="outline" size="lg">
                Proposer un talk
              </UButton>
            </template>
          </div>
        </div>
      </div>
    </UContainer>

    <!-- Latest replay -->
    <UPageSection
      v-if="featured?.replay"
      headline="Dernier replay"
      :title="featured.name"
      :ui="{ container: 'lg:grid-cols-1', title: 'text-balance' }"
    >
      <template #description>
        <time :datetime="featured.date">{{ formatDateFr(featured.date) }}</time>
        <template v-if="featured.location"> · {{ featured.location }}</template>
      </template>

      <div class="grid gap-8 lg:grid-cols-5">
        <ReplayPlayer :url="featured.replay" :title="featured.name" class="lg:col-span-3" />
        <div class="flex flex-col lg:col-span-2">
          <h3 class="text-sm font-semibold text-muted">Au programme</h3>
          <ul v-if="featuredTalks.length" class="mt-3 divide-y divide-default">
            <li v-for="t in featuredTalks" :key="t.id" class="py-3">
              <NuxtLink :to="`/talks/${t.id}`" class="group block">
                <span class="font-medium text-highlighted group-hover:text-primary">{{ t.title }}</span>
                <span v-if="lookup.speakersOfTalk(t).length" class="mt-0.5 block text-sm text-muted">
                  {{ lookup.speakersOfTalk(t).map(s => s.name).join(', ') }}
                </span>
              </NuxtLink>
            </li>
          </ul>
          <p v-else class="mt-3 text-sm text-muted">Le programme de cette soirée n'est pas détaillé.</p>
          <div class="mt-auto pt-4">
            <UButton :to="`/events/${featured.id}`" trailing-icon="i-lucide-arrow-right" variant="soft">
              Voir l'événement
            </UButton>
          </div>
        </div>
      </div>
    </UPageSection>

    <!-- Latest events -->
    <UPageSection
      v-if="latest.length"
      title="Derniers événements"
      description="Les meetups les plus récents organisés à Bordeaux, avec leurs replays."
      :links="allEventsLinks"
      class="border-t border-default"
    >
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <EventCard
          v-for="ev in latest"
          :key="ev.id"
          :event="ev"
          :talks="lookup.talksOfEvent(ev.id)"
          :speakers="lookup.speakersOfEvent(ev.id)"
        />
      </div>
    </UPageSection>

    <!-- About -->
    <UPageSection title="À propos du groupe" class="border-y border-default bg-elevated/40">
      <template #description>
        Le <strong class="text-default">{{ siteFullName }}</strong> est un groupe d'utilisateurs basé à
        Bordeaux, dédié aux technologies Microsoft. Nous organisons régulièrement des meetups gratuits avec des
        talks de la communauté et des replays accessibles à tous. Le groupe est membre de
        <a href="https://www.mtg-france.org/" target="_blank" rel="noopener" class="text-primary hover:underline">MTG:France</a>,
        le réseau national des Microsoft Tech Groups.
      </template>

      <UPageGrid class="lg:grid-cols-4">
        <UPageCard
          v-for="t in topics"
          :key="t.title"
          :title="t.title"
          :description="t.description"
          :icon="t.icon"
          variant="outline"
        />
      </UPageGrid>
    </UPageSection>

    <!-- Community -->
    <UPageSection
      title="Rejoindre la communauté"
      description="Participez aux meetups, proposez un talk ou suivez l'actualité du groupe."
    >
      <UPageGrid class="lg:grid-cols-4">
        <UPageCard
          v-for="l in communityLinks"
          :key="l.label"
          :title="l.label"
          :description="l.description"
          :icon="l.icon"
          :to="l.to"
          :target="l.to.startsWith('http') ? '_blank' : undefined"
          variant="subtle"
        />
      </UPageGrid>
    </UPageSection>

    <!-- Partners -->
    <UPageSection
      v-if="partners.length"
      id="partenaires"
      title="Nos partenaires"
      description="Merci aux entreprises et communautés qui nous accueillent et nous soutiennent."
      class="border-t border-default bg-elevated/40"
    >
      <div class="flex flex-wrap justify-center gap-4">
        <BrandLogo v-for="p in partners" :key="p.name" :name="p.name" :logo="p.logo" :link="p.link" size="lg" />
      </div>
    </UPageSection>
  </div>
</template>
