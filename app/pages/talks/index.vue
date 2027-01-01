<script setup lang="ts">
import { matchesQuery } from '#shared/utils/community'
import { plural } from '~/utils/format'

const { community, lookup } = await useCommunity()

const search = ref('')
const withReplay = ref(false)

const filtered = computed(() => community.value.talks.filter(talk =>
  (!withReplay.value || !!talk.replay)
  && matchesQuery(
    search.value,
    talk.title,
    talk.abstract,
    lookup.value.event(talk.eventId)?.name,
    ...lookup.value.speakersOfTalk(talk).map(s => s.name)
  )
))

function reset() {
  search.value = ''
  withReplay.value = false
}

useSeoMeta({
  title: 'Talks',
  description: 'Tous les talks donnés lors des meetups MTG Bordeaux : sujets, speakers et replays.'
})
</script>

<template>
  <div>
    <PageBanner
      title="Talks"
      description="Tous les sujets présentés lors des meetups, avec leur replay quand il existe."
    >
      <UBadge class="mt-5" variant="subtle" size="lg" icon="i-lucide-presentation">
        {{ plural(community.talks.length, 'talk') }}
      </UBadge>
    </PageBanner>

    <UContainer class="py-10">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          size="lg"
          placeholder="Filtrer par sujet, speaker, événement…"
          aria-label="Filtrer les talks"
          class="w-full sm:max-w-sm"
        />
        <USwitch v-model="withReplay" label="Avec replay" />
        <p class="text-sm text-muted sm:ml-auto" aria-live="polite">{{ plural(filtered.length, 'talk') }}</p>
      </div>

      <div v-if="filtered.length" class="mt-8 grid gap-6 lg:grid-cols-2">
        <TalkCard
          v-for="t in filtered"
          :key="t.id"
          :talk="t"
          :speakers="lookup.speakersOfTalk(t)"
          :event="lookup.event(t.eventId)"
          clamp
        />
      </div>
      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="Aucun talk trouvé"
        description="Essayez d'autres mots ou retirez les filtres."
        :actions="[{ label: 'Réinitialiser les filtres', color: 'neutral', variant: 'outline', onClick: reset }]"
        variant="naked"
        class="mt-10"
      />
    </UContainer>
  </div>
</template>
