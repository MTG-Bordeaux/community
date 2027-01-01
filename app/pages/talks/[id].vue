<script setup lang="ts">
import { formatDateFr, youtubeThumbnail } from '~/utils/format'

const route = useRoute()
const { lookup } = await useCommunity()

const talk = computed(() => lookup.value.talk(Number(route.params.id)))

if (!talk.value) {
  throw createError({ statusCode: 404, statusMessage: 'Talk introuvable', fatal: true })
}

const event = computed(() => lookup.value.event(talk.value?.eventId))
const speakers = computed(() => (talk.value ? lookup.value.speakersOfTalk(talk.value) : []))
const others = computed(() =>
  event.value ? lookup.value.talksOfEvent(event.value.id).filter(t => t.id !== talk.value?.id) : []
)

// A talk without its own replay link falls back to the replay of the whole event.
const replay = computed(() => talk.value?.replay ?? event.value?.replay)

const breadcrumb = computed(() => [
  { label: 'Talks', to: '/talks', icon: 'i-lucide-presentation' },
  ...(event.value ? [{ label: event.value.name, to: `/events/${event.value.id}` }] : []),
  { label: talk.value?.title ?? '' }
])

const description = computed(() => {
  if (!talk.value) return undefined
  const by = speakers.value.map(s => s.name).join(', ')
  const intro = [by && `Par ${by}`, event.value && `${event.value.name}, ${formatDateFr(event.value.date)}`].filter(Boolean).join(' — ')
  return [intro, talk.value.abstract].filter(Boolean).join('. ').slice(0, 300)
})

useSeoMeta({
  title: () => talk.value?.title,
  description,
  ogTitle: () => talk.value?.title,
  ogDescription: description,
  ogImage: () => youtubeThumbnail(replay.value) ?? '/social-card.png'
})
</script>

<template>
  <div v-if="talk">
    <PageBanner :title="talk.title" :breadcrumb="breadcrumb">
      <p v-if="event" class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-muted">
        <NuxtLink :to="`/events/${event.id}`" class="flex items-center gap-1.5 hover:text-primary">
          <UIcon name="i-lucide-calendar" class="size-5" />
          <time :datetime="event.date">{{ formatDateFr(event.date) }}</time>
        </NuxtLink>
        <span v-if="event.location" class="flex items-center gap-1.5">
          <UIcon name="i-lucide-map-pin" class="size-5" />{{ event.location }}
        </span>
      </p>
      <div v-if="speakers.length" class="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        <SpeakerChip v-for="s in speakers" :key="s.slug" :speaker="s" />
      </div>
    </PageBanner>

    <UContainer class="grid gap-10 py-10 lg:grid-cols-3">
      <div class="space-y-10 lg:col-span-2">
        <section v-if="replay">
          <h2 class="mb-4 text-2xl font-bold text-highlighted">Replay</h2>
          <ReplayPlayer :url="replay" :title="talk.title" />
          <p v-if="!talk.replay" class="mt-2 text-sm text-muted">
            Ce talk n'a pas de chapitre dédié : la vidéo est le replay complet de la soirée.
          </p>
          <UButton
            :to="replay"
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
          <h2 class="mb-4 text-2xl font-bold text-highlighted">Résumé</h2>
          <p v-if="talk.abstract" class="max-w-prose text-base/7 whitespace-pre-line text-toned">{{ talk.abstract }}</p>
          <p v-else class="text-muted">Le résumé de ce talk n'est pas renseigné.</p>
        </section>
      </div>

      <aside class="space-y-6">
        <div v-if="speakers.length" class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">{{ speakers.length > 1 ? 'Speakers' : 'Speaker' }}</h2>
          <ul class="mt-4 space-y-4">
            <li v-for="s in speakers" :key="s.slug" class="flex items-center justify-between gap-3">
              <SpeakerChip :speaker="s" />
              <SocialLinks :socials="s.socials.slice(0, 2)" :name="s.name" class="shrink-0 flex-nowrap" />
            </li>
          </ul>
        </div>

        <div v-if="event" class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">Événement</h2>
          <p class="mt-3 font-medium text-default">{{ event.name }}</p>
          <p class="mt-1 text-sm text-muted">
            {{ [formatDateFr(event.date), event.location].filter(Boolean).join(' · ') }}
          </p>
          <UButton :to="`/events/${event.id}`" trailing-icon="i-lucide-arrow-right" variant="soft" size="sm" class="mt-4">
            Voir l'événement
          </UButton>

          <template v-if="others.length">
            <h3 class="mt-6 text-sm font-semibold text-muted">Aussi au programme</h3>
            <ul class="mt-2 divide-y divide-default">
              <li v-for="t in others" :key="t.id" class="py-2.5">
                <NuxtLink :to="`/talks/${t.id}`" class="text-sm font-medium text-default hover:text-primary">{{ t.title }}</NuxtLink>
              </li>
            </ul>
          </template>
        </div>
      </aside>
    </UContainer>
  </div>
</template>
