<script setup lang="ts">
import { formatDateFr, isUpcoming, plural, youtubeThumbnail } from '~/utils/format'

const route = useRoute()
const { community, lookup } = await useCommunity()
const today = useToday()

const event = computed(() => lookup.value.event(Number(route.params.id)))

if (!event.value) {
  throw createError({ statusCode: 404, statusMessage: 'Événement introuvable', fatal: true })
}

const upcoming = computed(() => !!event.value && isUpcoming(event.value.date, today.value))
const talks = computed(() => (event.value ? lookup.value.talksOfEvent(event.value.id) : []))
const speakers = computed(() => (event.value ? lookup.value.speakersOfEvent(event.value.id) : []))

// Events are listed most recent first.
const index = computed(() => community.value.events.findIndex(e => e.id === event.value?.id))
const newer = computed(() => community.value.events[index.value - 1])
const older = computed(() => community.value.events[index.value + 1])

const breadcrumb = computed(() => [
  { label: 'Événements', to: '/events', icon: 'i-lucide-calendar' },
  { label: event.value?.name ?? '' }
])

const description = computed(() => {
  if (!event.value) return undefined
  const parts = [`Meetup du ${formatDateFr(event.value.date)}`]
  if (event.value.location) parts.push(`chez ${event.value.location}`)
  const titles = talks.value.map(t => t.title).join(' · ')
  return `${parts.join(' ')}.${titles ? ` Au programme : ${titles}` : ''}`
})

useSeoMeta({
  title: () => event.value?.name,
  description,
  ogTitle: () => event.value?.name,
  ogDescription: description,
  ogImage: () => youtubeThumbnail(event.value?.replay) ?? '/social-card.png'
})
</script>

<template>
  <div v-if="event">
    <PageBanner :title="event.name" :breadcrumb="breadcrumb">
      <template #top>
        <UBadge v-if="upcoming" color="success" variant="subtle" class="mb-3">À venir</UBadge>
      </template>

      <p class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-muted">
        <span class="flex items-center gap-1.5">
          <UIcon name="i-lucide-calendar" class="size-5" />
          <time :datetime="event.date" class="first-letter:uppercase">{{ formatDateFr(event.date, true) }}</time>
        </span>
        <span v-if="event.location" class="flex items-center gap-1.5">
          <UIcon name="i-lucide-map-pin" class="size-5" />{{ event.location }}
        </span>
      </p>

      <div class="mt-6 flex flex-wrap gap-2">
        <UButton v-if="event.replay" to="#replay" icon="i-lucide-play" size="lg">Voir le replay</UButton>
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
      <div class="space-y-10 lg:col-span-2">
        <section v-if="event.replay" id="replay">
          <h2 class="mb-4 text-2xl font-bold text-highlighted">Replay</h2>
          <ReplayPlayer :url="event.replay" :title="`Replay : ${event.name}`" />
          <UButton
            :to="event.replay"
            target="_blank"
            icon="i-simple-icons-youtube"
            variant="link"
            color="neutral"
            class="mt-2 px-0"
          >
            Ouvrir sur YouTube
          </UButton>
        </section>

        <section>
          <h2 class="mb-4 flex items-center gap-3 text-2xl font-bold text-highlighted">
            Programme
            <UBadge v-if="talks.length" variant="subtle">{{ plural(talks.length, 'talk') }}</UBadge>
          </h2>
          <div v-if="talks.length" class="space-y-5">
            <TalkCard v-for="t in talks" :key="t.id" :talk="t" :speakers="lookup.speakersOfTalk(t)" />
          </div>
          <UEmpty
            v-else
            icon="i-lucide-presentation"
            :title="upcoming ? 'Programme à venir' : 'Programme non renseigné'"
            :description="upcoming ? 'Les talks seront annoncés prochainement.' : 'Aucun talk n\'est renseigné pour cet événement.'"
            variant="subtle"
          />
        </section>
      </div>

      <aside class="space-y-6">
        <div class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">En bref</h2>
          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex gap-3">
              <dt class="flex w-24 shrink-0 items-center gap-2 text-muted"><UIcon name="i-lucide-calendar" class="size-4" />Date</dt>
              <dd class="text-default">{{ formatDateFr(event.date) }}</dd>
            </div>
            <div v-if="event.location" class="flex gap-3">
              <dt class="flex w-24 shrink-0 items-center gap-2 text-muted"><UIcon name="i-lucide-map-pin" class="size-4" />Lieu</dt>
              <dd class="text-default">{{ event.location }}</dd>
            </div>
            <div class="flex gap-3">
              <dt class="flex w-24 shrink-0 items-center gap-2 text-muted"><UIcon name="i-lucide-presentation" class="size-4" />Talks</dt>
              <dd class="text-default">{{ talks.length || '—' }}</dd>
            </div>
            <div class="flex gap-3">
              <dt class="flex w-24 shrink-0 items-center gap-2 text-muted"><UIcon name="i-lucide-users" class="size-4" />Speakers</dt>
              <dd class="text-default">{{ speakers.length || '—' }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="speakers.length" class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">Speakers</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="s in speakers" :key="s.slug"><SpeakerChip :speaker="s" /></li>
          </ul>
        </div>

        <div v-if="event.partners.length" class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">Partenaires</h2>
          <div class="mt-4 flex flex-wrap gap-3">
            <BrandLogo v-for="p in event.partners" :key="p.name" :name="p.name" :logo="p.logo" :link="p.link" />
          </div>
        </div>
      </aside>
    </UContainer>

    <UContainer v-if="newer || older" class="pb-4">
      <nav class="grid gap-4 border-t border-default pt-8 sm:grid-cols-2" aria-label="Autres événements">
        <NuxtLink
          v-if="older"
          :to="`/events/${older.id}`"
          class="group rounded-xl p-4 ring ring-default transition hover:ring-primary/50"
        >
          <span class="flex items-center gap-1.5 text-sm text-muted"><UIcon name="i-lucide-arrow-left" class="size-4" />Événement précédent</span>
          <span class="mt-1 block font-medium text-highlighted group-hover:text-primary">{{ older.name }}</span>
        </NuxtLink>
        <NuxtLink
          v-if="newer"
          :to="`/events/${newer.id}`"
          class="group rounded-xl p-4 text-right ring ring-default transition hover:ring-primary/50 sm:col-start-2"
        >
          <span class="flex items-center justify-end gap-1.5 text-sm text-muted">Événement suivant<UIcon name="i-lucide-arrow-right" class="size-4" /></span>
          <span class="mt-1 block font-medium text-highlighted group-hover:text-primary">{{ newer.name }}</span>
        </NuxtLink>
      </nav>
    </UContainer>
  </div>
</template>
