<script setup lang="ts">
import { formatDateFr } from '~/utils/format'

const open = useSearchOpen()
const { community, lookup } = await useCommunity()

defineShortcuts({
  meta_k: () => {
    open.value = !open.value
  }
})

const groups = computed(() => [
  {
    id: 'pages',
    label: 'Pages',
    items: [
      { label: 'Accueil', icon: 'i-lucide-home', to: '/' },
      { label: 'Événements', icon: 'i-lucide-calendar', to: '/events' },
      { label: 'Talks', icon: 'i-lucide-presentation', to: '/talks' },
      { label: 'Speakers', icon: 'i-lucide-users', to: '/speakers' }
    ]
  },
  {
    id: 'events',
    label: 'Événements',
    items: community.value.events.map(event => ({
      label: event.name,
      suffix: [formatDateFr(event.date), event.location].filter(Boolean).join(' · '),
      icon: 'i-lucide-calendar',
      to: `/events/${event.id}`
    }))
  },
  // Before the talks, so that searching a name reaches the profile first.
  {
    id: 'speakers',
    label: 'Speakers',
    items: community.value.speakers.map(speaker => ({
      label: speaker.name,
      suffix: [speaker.role, speaker.company?.name].filter(Boolean).join(' · '),
      avatar: { src: speaker.photo, alt: speaker.name },
      to: `/speakers/${speaker.slug}`
    }))
  },
  {
    id: 'talks',
    label: 'Talks',
    items: community.value.talks.map(talk => ({
      label: talk.title,
      suffix: lookup.value.speakersOfTalk(talk).map(s => s.name).join(', '),
      icon: 'i-lucide-presentation',
      to: `/talks/${talk.id}`
    }))
  }
])

const fuse = {
  resultLimit: 12,
  fuseOptions: { ignoreLocation: true, ignoreDiacritics: true, threshold: 0.2, keys: ['label', 'suffix'] }
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Rechercher"
    description="Rechercher un événement, un talk ou un speaker"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <template #content>
      <UCommandPalette
        :groups="groups"
        :fuse="fuse"
        placeholder="Rechercher un événement, un talk, un speaker…"
        close
        class="h-[28rem] max-h-[80vh]"
        @update:model-value="open = false"
        @update:open="open = $event"
      />
    </template>
  </UModal>
</template>
