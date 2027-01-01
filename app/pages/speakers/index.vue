<script setup lang="ts">
import { matchesQuery } from '#shared/utils/community'
import { plural } from '~/utils/format'

const { community } = await useCommunity()

const search = ref('')

const filtered = computed(() => community.value.speakers.filter(speaker =>
  matchesQuery(search.value, speaker.name, speaker.role, speaker.company?.name)
))

useSeoMeta({
  title: 'Speakers',
  description: 'Les intervenant·e·s qui ont partagé leur expertise lors des meetups MTG Bordeaux.'
})
</script>

<template>
  <div>
    <PageBanner
      title="Speakers"
      description="Les intervenant·e·s qui ont partagé leur expertise lors des meetups MTG Bordeaux."
    >
      <UBadge class="mt-5" variant="subtle" size="lg" icon="i-lucide-users">
        {{ plural(community.speakers.length, 'speaker') }}
      </UBadge>
    </PageBanner>

    <UContainer class="py-10">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          size="lg"
          placeholder="Filtrer par nom, rôle, entreprise…"
          aria-label="Filtrer les speakers"
          class="w-full sm:max-w-sm"
        />
        <p class="text-sm text-muted sm:ml-auto" aria-live="polite">{{ plural(filtered.length, 'speaker') }}</p>
      </div>

      <div v-if="filtered.length" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <SpeakerCard v-for="s in filtered" :key="s.slug" :speaker="s" />
      </div>
      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="Aucun speaker trouvé"
        description="Essayez un autre nom, rôle ou entreprise."
        :actions="[{ label: 'Effacer la recherche', color: 'neutral', variant: 'outline', onClick: () => { search = '' } }]"
        variant="naked"
        class="mt-10"
      />
    </UContainer>
  </div>
</template>
