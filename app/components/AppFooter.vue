<script setup lang="ts">
import { communityLinks, contactEmail } from '~/utils/links'

const columns = [
  {
    label: 'Le site',
    children: [
      { label: 'Accueil', to: '/' },
      { label: 'Événements', to: '/events' },
      { label: 'Speakers', to: '/speakers' }
    ]
  },
  {
    label: 'Communauté',
    children: communityLinks
      .filter(l => l.to.startsWith('http'))
      .map(({ label, to, icon }) => ({ label, to, icon, target: '_blank' }))
  }
]
</script>

<template>
  <UFooter class="mt-16 border-t border-default" :ui="{ top: 'border-b border-default' }">
    <template #top>
      <UContainer>
        <UFooterColumns :columns="columns">
          <template #left>
            <div class="flex items-center gap-2.5 text-lg font-bold text-highlighted">
              <img src="/logo.svg" alt="" class="size-6">
              <span>MTG<span class="text-mtg-red">:</span>Bordeaux</span>
            </div>
            <p class="mt-4 max-w-sm text-sm text-muted">
              Microsoft Tech Group: Bordeaux, la communauté technique bordelaise autour des technologies
              Microsoft. Membre de MTG:France.
            </p>
            <UButton
              :to="`mailto:${contactEmail}`"
              icon="i-lucide-mail"
              variant="link"
              color="neutral"
              class="mt-3 px-0"
            >
              {{ contactEmail }}
            </UButton>
          </template>
        </UFooterColumns>
      </UContainer>
    </template>

    <template #left>
      <p class="text-sm text-muted">© {{ new Date().getFullYear() }} MTG Bordeaux</p>
    </template>

    <template #right>
      <p class="text-sm text-muted">Built with Nuxt &amp; Nuxt UI</p>
    </template>
  </UFooter>
</template>
