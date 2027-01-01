<script setup lang="ts">
import type { MeetupEvent, Speaker, Talk } from '#shared/utils/community'
import { formatDateFr } from '~/utils/format'

defineProps<{
  talk: Talk
  speakers?: Speaker[]
  /** Shown above the title when the card is listed outside of its event. */
  event?: MeetupEvent
  /** Shorten long abstracts, for lists. */
  clamp?: boolean
}>()
</script>

<template>
  <article class="group relative flex h-full flex-col rounded-xl bg-default p-5 ring ring-default transition hover:ring-primary/50 sm:p-6">
    <p v-if="event" class="relative z-10 mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
      <NuxtLink :to="`/events/${event.id}`" class="font-medium text-toned hover:text-primary">{{ event.name }}</NuxtLink>
      <span aria-hidden="true">·</span>
      <time :datetime="event.date">{{ formatDateFr(event.date) }}</time>
    </p>

    <h3 class="text-lg leading-snug font-semibold text-highlighted">
      <NuxtLink :to="`/talks/${talk.id}`" class="after:absolute after:inset-0 group-hover:text-primary">
        {{ talk.title }}
      </NuxtLink>
    </h3>

    <div v-if="speakers?.length" class="relative mt-4 flex flex-wrap gap-x-6 gap-y-3">
      <SpeakerChip v-for="s in speakers" :key="s.slug" :speaker="s" />
    </div>

    <p
      v-if="talk.abstract"
      class="mt-4 text-sm/6 whitespace-pre-line text-muted"
      :class="clamp && 'line-clamp-3'"
    >
      {{ talk.abstract }}
    </p>

    <div class="relative mt-auto flex flex-wrap gap-2 pt-4">
      <UButton :to="`/talks/${talk.id}`" trailing-icon="i-lucide-arrow-right" variant="soft" size="sm">
        Détail du talk
      </UButton>
      <UButton
        v-if="talk.replay"
        :to="talk.replay"
        target="_blank"
        icon="i-lucide-play"
        variant="outline"
        color="neutral"
        size="sm"
      >
        Replay
      </UButton>
    </div>
  </article>
</template>
