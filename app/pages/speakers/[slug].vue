<script setup lang="ts">
import { plural } from '~/utils/format'

const route = useRoute()
const { lookup } = await useCommunity()

const speaker = computed(() => lookup.value.speaker(String(route.params.slug)))

if (!speaker.value) {
  throw createError({ statusCode: 404, statusMessage: 'Speaker introuvable', fatal: true })
}

const talks = computed(() => (speaker.value ? lookup.value.talksOfSpeaker(speaker.value.slug) : []))
const eventCount = computed(() => new Set(talks.value.map(t => t.eventId).filter(id => id != null)).size)

const breadcrumb = computed(() => [
  { label: 'Speakers', to: '/speakers', icon: 'i-lucide-users' },
  { label: speaker.value?.name ?? '' }
])

const tagline = computed(() => [speaker.value?.role, speaker.value?.company?.name].filter(Boolean).join(' · '))

const description = computed(() => {
  if (!speaker.value) return undefined
  const intro = tagline.value ? `${speaker.value.name}, ${tagline.value}` : speaker.value.name
  return `${intro} : ${plural(talks.value.length, 'talk')} au MTG Bordeaux.`
})

useSeoMeta({
  title: () => speaker.value?.name,
  description,
  ogTitle: () => speaker.value?.name,
  ogDescription: description,
  ogImage: () => speaker.value?.photo ?? '/social-card.png'
})
</script>

<template>
  <div v-if="speaker">
    <PageBanner :title="speaker.name" :description="tagline" :breadcrumb="breadcrumb">
      <template #leading>
        <UAvatar :src="speaker.photo" :alt="speaker.name" class="size-28 shrink-0 text-4xl ring-4 ring-default sm:size-32" />
      </template>

      <div class="mt-5 flex flex-wrap items-center gap-3">
        <BrandLogo
          v-if="speaker.company?.logo"
          :name="speaker.company.name"
          :logo="speaker.company.logo"
          :link="speaker.company.link"
        />
        <SocialLinks :socials="speaker.socials" :name="speaker.name" size="md" labels />
      </div>
    </PageBanner>

    <UContainer class="grid gap-10 py-10 lg:grid-cols-3">
      <section class="lg:col-span-2">
        <h2 class="mb-4 flex items-center gap-3 text-2xl font-bold text-highlighted">
          Talks
          <UBadge v-if="talks.length" variant="subtle">{{ talks.length }}</UBadge>
        </h2>
        <div v-if="talks.length" class="space-y-5">
          <TalkCard
            v-for="t in talks"
            :key="t.id"
            :talk="t"
            :speakers="lookup.speakersOfTalk(t).filter(s => s.slug !== speaker?.slug)"
            :event="lookup.event(t.eventId)"
            clamp
          />
        </div>
        <UEmpty
          v-else
          icon="i-lucide-presentation"
          title="Aucun talk renseigné"
          description="Les talks de ce speaker ne sont pas encore renseignés."
          variant="subtle"
        />
      </section>

      <aside class="space-y-6">
        <div class="rounded-xl bg-default p-5 ring ring-default">
          <h2 class="font-semibold text-highlighted">Au MTG Bordeaux</h2>
          <dl class="mt-4 grid grid-cols-2 gap-4">
            <div>
              <dd class="text-3xl font-bold text-highlighted tabular-nums">{{ talks.length }}</dd>
              <dt class="text-sm text-muted">talk{{ talks.length > 1 ? 's' : '' }}</dt>
            </div>
            <div>
              <dd class="text-3xl font-bold text-highlighted tabular-nums">{{ eventCount }}</dd>
              <dt class="text-sm text-muted">événement{{ eventCount > 1 ? 's' : '' }}</dt>
            </div>
          </dl>
        </div>
        <UButton to="/speakers" icon="i-lucide-arrow-left" color="neutral" variant="outline" block>
          Tous les speakers
        </UButton>
      </aside>
    </UContainer>
  </div>
</template>
