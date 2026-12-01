<script setup lang="ts">
import type { Partner } from '~/composables/useEvents'
import { isWhiteLogo, normalizeLogo } from '~/utils/format'

withDefaults(defineProps<{
  partner: Partner
  size?: 'sm' | 'md'
}>(), { size: 'md' })
</script>

<template>
  <a
    :href="partner.link || partner.url || '#'"
    target="_blank"
    rel="noopener"
    :title="partner.name"
    class="inline-flex items-center justify-center rounded-lg ring ring-default transition hover:-translate-y-0.5 hover:shadow-md"
    :class="[
      size === 'sm' ? 'h-9 w-20 p-1.5' : 'h-16 w-36 p-3',
      isWhiteLogo(partner.logo) ? 'bg-gray-900' : 'bg-white'
    ]"
  >
    <img
      v-if="partner.logo"
      :src="normalizeLogo(partner.logo)"
      :alt="partner.name"
      class="max-h-full max-w-full object-contain"
    >
    <span v-else class="text-xs text-gray-700">{{ partner.name }}</span>
  </a>
</template>
