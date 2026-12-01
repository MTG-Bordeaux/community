<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <section class="relative isolate overflow-hidden border-b border-default bg-elevated/40">
    <div class="absolute -top-32 -right-16 -z-10 size-80 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
    <UContainer class="py-10 sm:py-14">
      <slot name="top" />
      <h1 class="text-3xl font-bold tracking-tight text-highlighted text-pretty sm:text-4xl">{{ title }}</h1>
      <p v-if="description" class="mt-3 max-w-2xl text-lg text-muted">{{ description }}</p>
      <slot />
    </UContainer>
  </section>
</template>
