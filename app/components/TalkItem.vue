<script setup lang="ts">
defineProps<{
  talk: {
    title: string
    abstract?: string
    replay?: string
  }
  speakers?: { firstname: string, lastname: string, photo?: string, role?: string }[]
}>()
</script>

<template>
  <UCard>
    <h3 class="text-lg leading-snug font-semibold text-highlighted">{{ talk.title }}</h3>

    <div v-if="speakers?.length" class="mt-3 flex flex-wrap gap-x-6 gap-y-3">
      <UUser
        v-for="s in speakers"
        :key="`${s.firstname}-${s.lastname}`"
        :name="`${s.firstname} ${s.lastname}`"
        :description="s.role"
        :avatar="{ src: s.photo, alt: `${s.firstname} ${s.lastname}` }"
      />
    </div>

    <p v-if="talk.abstract" class="mt-4 text-sm/6 whitespace-pre-line text-muted">{{ talk.abstract }}</p>

    <UButton
      v-if="talk.replay"
      :to="talk.replay"
      target="_blank"
      icon="i-lucide-play"
      variant="outline"
      color="neutral"
      size="sm"
      class="mt-4"
    >
      Voir ce talk
    </UButton>
  </UCard>
</template>
