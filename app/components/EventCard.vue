<script setup lang="ts">
import type { MeetupEvent } from '~/composables/useEvents'
import { isUpcoming } from '~/utils/format'

const props = defineProps<{ event: MeetupEvent }>()

const date = computed(() => new Date(props.event.date))
const upcoming = computed(() => isUpcoming(props.event.date))
</script>

<template>
  <UCard
    class="flex h-full flex-col transition hover:shadow-lg hover:ring-primary/40"
    :ui="{ body: 'flex-1', footer: 'flex flex-wrap gap-2' }"
  >
    <div class="flex gap-4">
      <div class="flex w-14 shrink-0 flex-col items-center self-start rounded-lg bg-primary/10 py-2 text-primary">
        <span class="text-2xl leading-none font-bold">{{ date.getDate() }}</span>
        <span class="mt-1 text-xs font-medium uppercase">{{ date.toLocaleDateString('fr-FR', { month: 'short' }) }}</span>
        <span class="text-xs text-muted">{{ date.getFullYear() }}</span>
      </div>
      <div class="min-w-0">
        <UBadge v-if="upcoming" color="success" variant="subtle" size="sm" class="mb-1.5">À venir</UBadge>
        <h3 class="leading-snug font-semibold text-highlighted">
          <NuxtLink :to="`/events/${event.id}`" class="hover:text-primary">{{ event.name }}</NuxtLink>
        </h3>
        <p class="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
          <span v-if="event.location" class="flex items-center gap-1">
            <UIcon name="i-lucide-map-pin" class="size-4 shrink-0" />{{ event.location }}
          </span>
          <span v-if="event.talks?.length" class="flex items-center gap-1">
            <UIcon name="i-lucide-presentation" class="size-4 shrink-0" />
            {{ event.talks.length }} talk{{ event.talks.length > 1 ? 's' : '' }}
          </span>
        </p>
      </div>
    </div>

    <div v-if="event.partners?.length" class="mt-4 flex flex-wrap gap-2">
      <PartnerLogo v-for="p in event.partners" :key="p.name" :partner="p" size="sm" />
    </div>

    <template #footer>
      <UButton :to="`/events/${event.id}`" icon="i-lucide-arrow-right" trailing size="sm">
        Voir le détail
      </UButton>
      <UButton v-if="event.replay" :to="event.replay" target="_blank" icon="i-lucide-play" variant="outline" color="neutral" size="sm">
        Replay
      </UButton>
      <UButton v-if="event.url" :to="event.url" target="_blank" icon="i-simple-icons-meetup" variant="ghost" color="neutral" size="sm">
        {{ upcoming ? "S'inscrire" : 'Meetup' }}
      </UButton>
    </template>
  </UCard>
</template>
