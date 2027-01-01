<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

defineProps<{
  title: string
  description?: string
  breadcrumb?: BreadcrumbItem[]
}>()
</script>

<template>
  <section class="relative isolate overflow-hidden border-b border-default bg-elevated/40">
    <!-- The logo as a watermark. -->
    <img
      src="/logo.svg"
      alt=""
      aria-hidden="true"
      class="pointer-events-none absolute -top-14 -right-10 -z-10 size-72 rotate-12 opacity-[0.07]"
    >
    <UContainer class="py-10 sm:py-14">
      <UBreadcrumb v-if="breadcrumb?.length" :items="breadcrumb" class="mb-5" />
      <div class="flex flex-col gap-6 sm:flex-row sm:items-center">
        <slot name="leading" />
        <div class="min-w-0 flex-1">
          <slot name="top" />
          <h1 class="text-3xl font-bold tracking-tight text-highlighted text-balance sm:text-4xl">{{ title }}</h1>
          <p v-if="description" class="mt-3 max-w-2xl text-lg text-muted">{{ description }}</p>
          <slot />
        </div>
      </div>
    </UContainer>
  </section>
</template>
