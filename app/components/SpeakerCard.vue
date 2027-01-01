<script setup lang="ts">
import type { Speaker } from '#shared/utils/community'
import { plural } from '~/utils/format'

defineProps<{ speaker: Speaker }>()
</script>

<template>
  <article class="card-lift relative flex h-full flex-col items-center rounded-xl bg-default p-6 text-center ring ring-default hover:ring-primary/50">
    <UAvatar
      :src="speaker.photo"
      :alt="speaker.name"
      loading="lazy"
      class="size-24 text-3xl ring-2 ring-default"
    />
    <h3 class="mt-4 font-semibold text-highlighted">
      <NuxtLink :to="`/speakers/${speaker.slug}`" class="after:absolute after:inset-0">{{ speaker.name }}</NuxtLink>
    </h3>
    <p v-if="speaker.role" class="mt-0.5 line-clamp-2 text-sm text-muted">{{ speaker.role }}</p>
    <UBadge v-if="speaker.talkIds.length" color="neutral" variant="subtle" size="sm" class="mt-2">
      {{ plural(speaker.talkIds.length, 'talk') }}
    </UBadge>

    <div class="relative mt-auto flex flex-col items-center gap-3 pt-4">
      <BrandLogo
        v-if="speaker.company?.logo"
        :name="speaker.company.name"
        :logo="speaker.company.logo"
        :link="speaker.company.link"
        size="sm"
      />
      <p v-else-if="speaker.company" class="text-sm font-medium text-toned">{{ speaker.company.name }}</p>
      <SocialLinks :socials="speaker.socials" :name="speaker.name" class="justify-center" />
    </div>
  </article>
</template>
