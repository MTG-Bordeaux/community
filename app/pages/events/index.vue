<script setup lang="ts">
import type { MeetupEvent } from '~/composables/useEvents'

const events = await useEvents()

const eventsByYear = computed(() => {
  const years = new Map<number, MeetupEvent[]>()
  for (const event of events.value) {
    const year = new Date(event.date).getFullYear()
    years.set(year, [...(years.get(year) ?? []), event])
  }
  return [...years]
})

useSeoMeta({ title: 'Événements — MTG Bordeaux' })
</script>

<template>
  <div>
    <PageBanner
      title="Événements"
      description="Tous les meetups organisés par le MTG Bordeaux, du plus récent au plus ancien."
    >
      <UBadge class="mt-5" variant="subtle" size="lg" icon="i-lucide-calendar">{{ events.length }} meetups</UBadge>
    </PageBanner>

    <UContainer class="space-y-12 py-10">
      <section v-for="[year, yearEvents] in eventsByYear" :key="year">
        <div class="mb-6 flex items-center gap-4">
          <h2 class="text-2xl font-bold text-highlighted">{{ year }}</h2>
          <USeparator class="flex-1" />
          <span class="text-sm text-muted">{{ yearEvents.length }} meetup{{ yearEvents.length > 1 ? 's' : '' }}</span>
        </div>
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <EventCard v-for="ev in yearEvents" :key="ev.id" :event="ev" />
        </div>
      </section>
    </UContainer>
  </div>
</template>
