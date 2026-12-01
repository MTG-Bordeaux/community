<script setup lang="ts">
const { data: speakers } = await useAsyncData('speakers', () =>
  queryCollection('speakers').all()
)

const sorted = computed(() =>
  [...(speakers.value ?? [])].sort((a, b) => a.lastname.localeCompare(b.lastname, 'fr'))
)

useSeoMeta({ title: 'Speakers — MTG Bordeaux' })
</script>

<template>
  <div>
    <PageBanner
      title="Speakers"
      description="Les intervenant·e·s qui ont partagé leur expertise lors des meetups MTG Bordeaux."
    >
      <UBadge class="mt-5" variant="subtle" size="lg" icon="i-lucide-users">{{ sorted.length }} speakers</UBadge>
    </PageBanner>

    <UContainer class="py-10">
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <SpeakerCard v-for="s in sorted" :key="`${s.firstname}-${s.lastname}`" :speaker="s" />
      </div>
    </UContainer>
  </div>
</template>
