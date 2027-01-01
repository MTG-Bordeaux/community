<script setup lang="ts">
import type { Speaker } from '#shared/utils/community'

defineProps<{ speaker: Speaker }>()
</script>

<template>
  <UUser
    :name="speaker.name"
    :description="[speaker.role, speaker.company?.name].filter(Boolean).join(' · ')"
    :avatar="{ src: speaker.photo, alt: speaker.name, loading: 'lazy' }"
    :to="`/speakers/${speaker.slug}`"
  />
</template>
