<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { callForSpeakersUrl } from '~/utils/links'

const route = useRoute()

const links = computed<NavigationMenuItem[]>(() => [
  { label: 'Accueil', to: '/', icon: 'i-lucide-home' },
  { label: 'Événements', to: '/events', icon: 'i-lucide-calendar', active: route.path.startsWith('/events') },
  { label: 'Speakers', to: '/speakers', icon: 'i-lucide-users' }
])
</script>

<template>
  <UHeader to="/" :ui="{ title: 'items-center gap-2.5' }">
    <template #title>
      <img src="/logo.svg" alt="" class="size-7">
      <span>MTG<span class="text-mtg-red">:</span>Bordeaux</span>
    </template>

    <UNavigationMenu :items="links" variant="link" />

    <template #right>
      <UColorModeButton />
      <UButton :to="callForSpeakersUrl" target="_blank" icon="i-lucide-mic" class="hidden sm:inline-flex">
        Proposer un talk
      </UButton>
    </template>

    <template #body>
      <UNavigationMenu :items="links" orientation="vertical" class="-mx-2.5" />
      <UButton :to="callForSpeakersUrl" target="_blank" icon="i-lucide-mic" block class="mt-4 sm:hidden">
        Proposer un talk
      </UButton>
    </template>
  </UHeader>
</template>
