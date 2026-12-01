<script setup lang="ts">
import { socialIcon, isWhiteLogo } from '~/utils/format'

defineProps<{
  speaker: {
    firstname: string
    lastname: string
    photo?: string
    role?: string
    company?: { name: string, link?: string, logo?: string } | null
    talks?: number[]
    socials?: { type: string, link: string }[]
  }
}>()
</script>

<template>
  <UCard class="h-full transition hover:shadow-lg" :ui="{ body: 'flex h-full flex-col items-center text-center' }">
    <UAvatar
      :src="speaker.photo"
      :alt="`${speaker.firstname} ${speaker.lastname}`"
      class="size-24 text-3xl ring-2 ring-primary/20"
    />
    <h3 class="mt-4 font-semibold text-highlighted">{{ speaker.firstname }} {{ speaker.lastname }}</h3>
    <p v-if="speaker.role" class="mt-0.5 line-clamp-2 text-sm text-muted">{{ speaker.role }}</p>
    <UBadge v-if="speaker.talks?.length" color="neutral" variant="subtle" size="sm" class="mt-2">
      {{ speaker.talks.length }} talk{{ speaker.talks.length > 1 ? 's' : '' }}
    </UBadge>

    <div class="mt-auto flex flex-col items-center gap-3 pt-4">
      <!-- Fixed height, width follows the logo's aspect ratio (capped), so wide wordmarks stay legible. -->
      <a
        v-if="speaker.company?.logo"
        :href="speaker.company.link || undefined"
        :target="speaker.company.link ? '_blank' : undefined"
        :rel="speaker.company.link ? 'noopener' : undefined"
        :title="speaker.company.name"
        :aria-label="speaker.company.name"
        class="flex h-10 max-w-28 min-w-10 items-center justify-center rounded-md p-1.5 ring ring-default"
        :class="isWhiteLogo(speaker.company.logo) ? 'bg-gray-900' : 'bg-white'"
      >
        <img
          :src="speaker.company.logo"
          :alt="speaker.company.name"
          class="h-full w-auto max-w-full min-w-0 object-contain"
        >
      </a>
      <div v-if="speaker.socials?.length" class="flex gap-1">
        <UButton
          v-for="s in speaker.socials"
          :key="s.link"
          :to="s.link"
          :icon="socialIcon(s.type)"
          target="_blank"
          variant="ghost"
          color="neutral"
          size="sm"
          :aria-label="s.type"
        />
      </div>
    </div>
  </UCard>
</template>
