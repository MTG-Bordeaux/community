<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { callForSpeakersUrl } from '#shared/utils/site'

const route = useRoute()
const searchOpen = useSearchOpen()

const links = computed<NavigationMenuItem[]>(() => [
  { label: 'Accueil', to: '/', icon: 'i-lucide-home' },
  { label: 'Événements', to: '/events', icon: 'i-lucide-calendar', active: route.path.startsWith('/events') },
  { label: 'Talks', to: '/talks', icon: 'i-lucide-presentation', active: route.path.startsWith('/talks') },
  { label: 'Speakers', to: '/speakers', icon: 'i-lucide-users', active: route.path.startsWith('/speakers') }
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
      <UButton
        icon="i-lucide-search"
        color="neutral"
        variant="outline"
        aria-label="Rechercher"
        class="lg:w-48 lg:justify-start lg:text-muted"
        @click="searchOpen = true"
      >
        <span class="hidden lg:inline">Rechercher…</span>
        <span class="ml-auto hidden items-center gap-0.5 lg:flex" aria-hidden="true">
          <UKbd value="meta" size="sm" />
          <UKbd value="K" size="sm" />
        </span>
      </UButton>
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
