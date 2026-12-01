<script setup lang="ts">
import type { Partner } from '~/composables/useEvents'
import { formatDateFr, isUpcoming } from '~/utils/format'
import { callForSpeakersUrl, communityLinks } from '~/utils/links'

const [events, { data: talkCount }, { data: speakerCount }] = await Promise.all([
  useEvents(),
  useAsyncData('talk-count', () => queryCollection('talks').count()),
  useAsyncData('speaker-count', () => queryCollection('speakers').count())
])

// The upcoming event that comes first, if any.
const nextEvent = computed(() => events.value.filter(e => isUpcoming(e.date)).at(-1))
const latest = computed(() => events.value.filter(e => !isUpcoming(e.date)).slice(0, 3))

const partners = computed(() => {
  const byName = new Map<string, Partner>()
  for (const event of events.value) {
    for (const partner of event.partners ?? []) {
      if (!byName.has(partner.name)) byName.set(partner.name, partner)
    }
  }
  return [...byName.values()]
})

const stats = computed(() => [
  { value: events.value.length, label: 'meetups' },
  { value: talkCount.value ?? 0, label: 'talks' },
  { value: speakerCount.value ?? 0, label: 'speakers' },
  { value: partners.value.length, label: 'partenaires' }
])

const nextEventLinks = computed(() => nextEvent.value
  ? [
      ...(nextEvent.value.url ? [{ label: 'S\'inscrire sur Meetup', to: nextEvent.value.url, target: '_blank', icon: 'i-simple-icons-meetup' }] : []),
      { label: 'Voir le détail', to: `/events/${nextEvent.value.id}`, color: 'neutral' as const, variant: 'outline' as const }
    ]
  : []
)

const allEventsLinks = [
  { label: 'Tous les événements', to: '/events', trailingIcon: 'i-lucide-arrow-right', color: 'neutral' as const, variant: 'outline' as const }
]

const heroLinks = [
  { label: 'Voir les événements', to: '/events', icon: 'i-lucide-calendar', size: 'xl' as const },
  { label: 'Proposer un talk', to: callForSpeakersUrl, target: '_blank', icon: 'i-lucide-mic', size: 'xl' as const, color: 'neutral' as const, variant: 'outline' as const }
]

const topics = [
  { title: 'Azure & Cloud', description: 'Architectures, services managés, FinOps et retours d\'expérience.', icon: 'i-lucide-cloud' },
  { title: '.NET & développement', description: 'Langages, frameworks, tests et outillage du quotidien.', icon: 'i-lucide-code-xml' },
  { title: 'GitHub & DevOps', description: 'GitHub Copilot, Infrastructure as Code et livraison continue.', icon: 'i-simple-icons-github' },
  { title: 'IA & Data', description: 'Agents, LLM, gouvernance et valorisation des données.', icon: 'i-lucide-sparkles' }
]
</script>

<template>
  <div>
    <UPageHero
      orientation="horizontal"
      :links="heroLinks"
      :ui="{ container: 'py-16 sm:py-20 lg:py-24 gap-12 sm:gap-y-12', title: 'sm:text-6xl' }"
    >
      <template #top>
        <div class="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div class="absolute -top-24 -left-24 size-96 rounded-full bg-mtg-blue/15 blur-3xl" />
          <div class="absolute top-1/4 right-0 size-80 rounded-full bg-mtg-yellow/15 blur-3xl" />
          <div class="absolute -bottom-32 left-1/3 size-80 rounded-full bg-mtg-red/10 blur-3xl" />
        </div>
      </template>
      <template #headline>
        <UBadge variant="subtle" size="lg" icon="i-simple-icons-microsoft">Microsoft Tech Group</UBadge>
      </template>
      <template #title>
        La communauté tech Microsoft à <span class="text-primary">Bordeaux</span>
      </template>
      <template #description>
        Des meetups gratuits, des talks et des échanges entre passionné·e·s du Cloud, du développement
        et de l'écosystème Microsoft.
      </template>

      <img
        src="/coonele.svg"
        alt="Coonelé, la mascotte du MTG Bordeaux : un raton laveur qui tient un canelé"
        width="792"
        height="1034"
        class="mx-auto w-52 sm:w-72"
      >
    </UPageHero>

    <!-- Stats -->
    <section class="border-y border-default bg-elevated/40">
      <UContainer>
        <dl class="grid grid-cols-2 gap-y-6 py-8 text-center md:grid-cols-4">
          <div v-for="s in stats" :key="s.label">
            <dd class="text-4xl font-bold tracking-tight text-highlighted">{{ s.value }}</dd>
            <dt class="mt-1 text-sm text-muted">{{ s.label }}</dt>
          </div>
        </dl>
      </UContainer>
    </section>

    <!-- Next event -->
    <UContainer v-if="nextEvent" class="pt-16">
      <UPageCTA
        :description="[formatDateFr(nextEvent.date), nextEvent.location].filter(Boolean).join(' · ')"
        variant="subtle"
        :links="nextEventLinks"
        :ui="{ container: 'py-10 sm:py-14 lg:py-14' }"
      >
        <template #title>
          <UBadge color="success" variant="subtle" size="lg" class="mb-4 tracking-normal">Prochain événement</UBadge>
          <span class="block">{{ nextEvent.name }}</span>
        </template>
      </UPageCTA>
    </UContainer>

    <!-- Latest events -->
    <UPageSection
      v-if="latest.length"
      title="Derniers événements"
      description="Les meetups les plus récents organisés à Bordeaux, avec leurs replays."
      :links="allEventsLinks"
    >
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <EventCard v-for="ev in latest" :key="ev.id" :event="ev" />
      </div>
    </UPageSection>

    <!-- About -->
    <UPageSection
      title="À propos du groupe"
      :features="topics"
      :ui="{ features: 'lg:grid-cols-4' }"
      class="border-y border-default bg-elevated/40"
    >
      <template #description>
        Le <strong class="text-default">Microsoft Tech Group: Bordeaux</strong> est un groupe d'utilisateurs basé à
        Bordeaux, dédié aux technologies Microsoft. Nous organisons régulièrement des meetups gratuits avec des
        talks de la communauté et des replays accessibles à tous. Le groupe est membre de
        <a href="https://www.mtg-france.org/" target="_blank" rel="noopener" class="text-primary hover:underline">MTG:France</a>,
        le réseau national des Microsoft Tech Groups.
      </template>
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
      title="Nos partenaires"
      description="Merci aux entreprises et communautés qui nous accueillent et nous soutiennent."
      class="border-t border-default bg-elevated/40"
    >
      <div class="flex flex-wrap justify-center gap-4">
        <PartnerLogo v-for="p in partners" :key="p.name" :partner="p" />
      </div>
    </UPageSection>
  </div>
</template>
