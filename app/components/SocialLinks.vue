<script setup lang="ts">
import type { Social } from '#shared/utils/community'
import { socialInfo } from '~/utils/format'

withDefaults(defineProps<{
  socials: Social[]
  /** Whose links these are, for the accessible names. */
  name: string
  size?: 'sm' | 'md' | 'lg'
  labels?: boolean
}>(), { size: 'sm' })
</script>

<template>
  <div v-if="socials.length" class="flex flex-wrap gap-1">
    <UButton
      v-for="s in socials"
      :key="s.link"
      :to="s.link"
      :icon="socialInfo(s.type).icon"
      :label="labels ? socialInfo(s.type).label : undefined"
      target="_blank"
      :variant="labels ? 'subtle' : 'ghost'"
      color="neutral"
      :size="size"
      :aria-label="`${socialInfo(s.type).label} de ${name}`"
    />
  </div>
</template>
