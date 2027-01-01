<script setup lang="ts">
import type { MeetupEvent, Speaker, Talk } from '#shared/utils/community'
import { dateParts, isUpcoming, plural, youtubeThumbnail } from '~/utils/format'

const props = defineProps<{
  event: MeetupEvent
  talks?: Talk[]
  speakers?: Speaker[]
}>()

const today = useToday()
const date = computed(() => dateParts(props.event.date))
const upcoming = computed(() => isUpcoming(props.event.date, today.value))
const thumbnail = computed(() => youtubeThumbnail(props.event.replay))
</script>

<template>
  <article class="card-lift group relative flex h-full flex-col overflow-hidden rounded-xl bg-default ring ring-default hover:ring-primary/50">
    <div class="relative aspect-video overflow-hidden bg-elevated">
      <img
        v-if="thumbnail"
        :src="thumbnail"
        alt=""
        loading="lazy"
        class="size-full object-cover transition duration-300 group-hover:scale-105"
      >
      <div v-else class="flex size-full items-center justify-center">
        <img src="/logo.svg" alt="" class="size-16 opacity-70">
      </div>

      <div class="absolute top-3 left-3 flex min-w-13 flex-col items-center rounded-lg bg-default px-2 py-1.5 shadow-md ring ring-default">
        <span class="text-xl leading-none font-bold text-highlighted">{{ date.day }}</span>
        <span class="mt-0.5 text-[0.7rem] font-semibold text-primary uppercase">{{ date.month }}</span>
        <span class="text-[0.7rem] leading-tight text-muted">{{ date.year }}</span>
      </div>

      <UBadge v-if="upcoming" color="success" variant="solid" class="absolute top-3 right-3">À venir</UBadge>
      <UBadge v-else-if="event.replay" color="neutral" variant="solid" icon="i-lucide-play" class="absolute right-3 bottom-3">
        Replay
      </UBadge>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="leading-snug font-semibold text-highlighted">
        <NuxtLink :to="`/events/${event.id}`" class="after:absolute after:inset-0 group-hover:text-primary">
          {{ event.name }}
        </NuxtLink>
      </h3>
      <p class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
        <span v-if="event.location" class="flex items-center gap-1">
          <UIcon name="i-lucide-map-pin" class="size-4 shrink-0" />{{ event.location }}
        </span>
        <span v-if="talks?.length" class="flex items-center gap-1">
          <UIcon name="i-lucide-presentation" class="size-4 shrink-0" />{{ plural(talks.length, 'talk') }}
        </span>
      </p>

      <ul v-if="talks?.length" class="mt-3 space-y-1.5 text-sm text-toned">
        <li v-for="t in talks.slice(0, 3)" :key="t.id" class="flex gap-2">
          <span class="mt-2 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span class="line-clamp-1">{{ t.title }}</span>
        </li>
      </ul>

      <div v-if="speakers?.length || event.partners.length" class="mt-auto flex items-center justify-between gap-3 pt-5">
        <UAvatarGroup v-if="speakers?.length" :max="4" size="sm">
          <UAvatar v-for="s in speakers" :key="s.slug" :src="s.photo" :alt="s.name" loading="lazy" />
        </UAvatarGroup>
        <div class="relative ml-auto flex flex-wrap justify-end gap-1.5">
          <BrandLogo
            v-for="p in event.partners.slice(0, 2)"
            :key="p.name"
            :name="p.name"
            :logo="p.logo"
            :link="p.link"
            size="sm"
          />
        </div>
      </div>
    </div>
  </article>
</template>
