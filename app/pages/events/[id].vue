<script setup lang="ts">
import { formatDateFr, isUpcoming, talkNumericId, youtubeThumbnail } from '~/utils/format'

const route = useRoute()
const id = Number(route.params.id)

const [events, { data: allTalks }, { data: allSpeakers }] = await Promise.all([
  useEvents(),
  useAsyncData('talks', () => queryCollection('talks').all()),
  useAsyncData('speakers', () => queryCollection('speakers').all())
])

const event = computed(() => events.value.find(e => e.id === id))

if (!event.value) {
  throw createError({ statusCode: 404, message: 'Événement introuvable', fatal: true })
}

const upcoming = computed(() => !!event.value && isUpcoming(event.value.date))
const replayThumbnail = computed(() => youtubeThumbnail(event.value?.replay))

const talks = computed(() => {
  const orderedIds = event.value?.talks ?? []
  // Order by the YAML `talks: [..]` sequence in events.yml when possible.
  const rank = (t: any) => {
    const index = orderedIds.indexOf(talkNumericId(t))
    return index === -1 ? orderedIds.length : index
  }
  return (allTalks.value ?? []).filter(t => t.meetup === id).sort((a, b) => rank(a) - rank(b))
})

function speakersOf(talkId: number) {
  return (allSpeakers.value ?? []).filter(s => s.talks.includes(talkId))
}

useSeoMeta({
  title: () => event.value ? `${event.value.name} — MTG Bordeaux` : 'Événement — MTG Bordeaux'
})
</script>

<template>
  <div v-if="event">
    <PageBanner :title="event.name">
      <template #top>
        <UButton to="/events" icon="i-lucide-arrow-left" variant="link" color="neutral" class="mb-4 px-0">
          Tous les événements
        </UButton>
        <UBadge v-if="upcoming" color="success" variant="subtle" class="mb-3 flex w-fit">À venir</UBadge>
      </template>

      <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-muted">
        <span class="flex items-center gap-1.5">
          <UIcon name="i-lucide-calendar" class="size-5" />{{ formatDateFr(event.date) }}
        </span>
        <span v-if="event.location" class="flex items-center gap-1.5">
          <UIcon name="i-lucide-map-pin" class="size-5" />{{ event.location }}
        </span>
      </div>

      <div class="mt-6 flex flex-wrap gap-2">
        <UButton v-if="event.replay" :to="event.replay" target="_blank" icon="i-lucide-play" size="lg">
          Voir le replay
        </UButton>
        <UButton
          v-if="event.url"
          :to="event.url"
          target="_blank"
          icon="i-simple-icons-meetup"
          size="lg"
          :variant="event.replay ? 'outline' : 'solid'"
          :color="event.replay ? 'neutral' : 'primary'"
        >
          {{ upcoming ? "S'inscrire sur Meetup" : 'Page Meetup' }}
        </UButton>
      </div>
    </PageBanner>

    <UContainer class="grid gap-10 py-10 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <h2 class="mb-6 flex items-center gap-3 text-2xl font-bold text-highlighted">
          Programme
          <UBadge v-if="talks.length" variant="subtle">{{ talks.length }} talk{{ talks.length > 1 ? 's' : '' }}</UBadge>
        </h2>
        <div v-if="talks.length" class="space-y-6">
          <TalkItem
            v-for="t in talks"
            :key="talkNumericId(t)"
            :talk="t"
            :speakers="speakersOf(talkNumericId(t))"
          />
        </div>
        <UEmpty
          v-else
          icon="i-lucide-presentation"
          :title="upcoming ? 'Programme à venir' : 'Programme non renseigné'"
          description="Aucun talk n'est renseigné pour cet événement."
          variant="subtle"
        />
      </div>

      <aside class="space-y-6">
        <a
          v-if="event.replay && replayThumbnail"
          :href="event.replay"
          target="_blank"
          rel="noopener"
          class="group relative block overflow-hidden rounded-lg ring ring-default"
          aria-label="Voir le replay sur YouTube"
        >
          <img :src="replayThumbnail" alt="" class="aspect-video w-full object-cover transition group-hover:scale-105">
          <span class="absolute inset-0 flex items-center justify-center bg-black/30 transition group-hover:bg-black/40">
            <span class="flex size-14 items-center justify-center rounded-full bg-white/90 text-mtg-red shadow-lg">
              <UIcon name="i-lucide-play" class="size-6" />
            </span>
          </span>
        </a>

        <UCard v-if="event.partners?.length">
          <h2 class="mb-4 font-semibold text-highlighted">Partenaires</h2>
          <div class="flex flex-wrap gap-3">
            <PartnerLogo v-for="p in event.partners" :key="p.name" :partner="p" />
          </div>
        </UCard>
      </aside>
    </UContainer>
  </div>
</template>
