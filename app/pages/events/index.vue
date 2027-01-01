<script setup lang="ts">
import { matchesQuery } from '#shared/utils/community'
import type { MeetupEvent } from '#shared/utils/community'
import { plural, yearOf } from '~/utils/format'

const { community, lookup } = await useCommunity()

const search = ref('')
const year = ref<number>()

const years = computed(() => [...new Set(community.value.events.map(e => yearOf(e.date)))])

const filtered = computed(() => community.value.events.filter(event =>
  (!year.value || yearOf(event.date) === year.value)
  && matchesQuery(
    search.value,
    event.name,
    event.location,
    ...event.partners.map(p => p.name),
    ...lookup.value.talksOfEvent(event.id).map(t => t.title),
    ...lookup.value.speakersOfEvent(event.id).map(s => s.name)
  )
))

const eventsByYear = computed(() => {
  const groups = new Map<number, MeetupEvent[]>()
  for (const event of filtered.value) {
    const y = yearOf(event.date)
    groups.set(y, [...(groups.get(y) ?? []), event])
  }
  return [...groups]
})

function reset() {
  search.value = ''
  year.value = undefined
}

useSeoMeta({
  title: 'Événements',
  description: 'Tous les meetups organisés par le MTG Bordeaux : programme, speakers, partenaires et replays.'
})
</script>

<template>
  <div>
    <PageBanner
      title="Événements"
      description="Tous les meetups organisés par le MTG Bordeaux, du plus récent au plus ancien."
    >
      <UBadge class="mt-5" variant="subtle" size="lg" icon="i-lucide-calendar">
        {{ plural(community.events.length, 'meetup') }}
      </UBadge>
    </PageBanner>

    <UContainer class="py-10">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          size="lg"
          placeholder="Filtrer par nom, lieu, talk, speaker…"
          aria-label="Filtrer les événements"
          class="w-full sm:max-w-sm"
        />
        <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par année">
          <UButton
            :variant="year ? 'outline' : 'solid'"
            color="neutral"
            :aria-pressed="!year"
            @click="year = undefined"
          >
            Toutes
          </UButton>
          <UButton
            v-for="y in years"
            :key="y"
            :variant="year === y ? 'solid' : 'outline'"
            color="neutral"
            :aria-pressed="year === y"
            @click="year = y"
          >
            {{ y }}
          </UButton>
        </div>
      </div>

      <p class="sr-only" aria-live="polite">{{ plural(filtered.length, 'événement') }}</p>

      <div v-if="filtered.length" class="mt-10 space-y-12">
        <section v-for="[y, yearEvents] in eventsByYear" :key="y">
          <div class="mb-6 flex items-center gap-4">
            <h2 class="text-2xl font-bold text-highlighted">{{ y }}</h2>
            <USeparator class="flex-1" />
            <span class="text-sm text-muted">{{ plural(yearEvents.length, 'meetup') }}</span>
          </div>
          <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <EventCard
              v-for="ev in yearEvents"
              :key="ev.id"
              :event="ev"
              :talks="lookup.talksOfEvent(ev.id)"
              :speakers="lookup.speakersOfEvent(ev.id)"
            />
          </div>
        </section>
      </div>
      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="Aucun événement trouvé"
        description="Essayez d'autres mots ou retirez les filtres."
        :actions="[{ label: 'Réinitialiser les filtres', color: 'neutral', variant: 'outline', onClick: reset }]"
        variant="naked"
        class="mt-10"
      />
    </UContainer>
  </div>
</template>
