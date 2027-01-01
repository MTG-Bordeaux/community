<script setup lang="ts">
import { formatDuration, youtubeEmbedUrl, youtubeStart, youtubeThumbnail } from '~/utils/format'

const props = defineProps<{
  url: string
  title: string
}>()

// The YouTube player is only loaded once the visitor asks for it.
const playing = ref(false)
watch(() => props.url, () => {
  playing.value = false
})

const thumbnail = computed(() => youtubeThumbnail(props.url))
const embedUrl = computed(() => youtubeEmbedUrl(props.url))
const start = computed(() => youtubeStart(props.url))
</script>

<template>
  <div v-if="embedUrl" class="overflow-hidden rounded-xl bg-black ring ring-default">
    <div class="relative aspect-video">
      <iframe
        v-if="playing"
        :src="embedUrl"
        :title="title"
        class="absolute inset-0 size-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      />
      <button
        v-else
        type="button"
        class="group absolute inset-0 size-full cursor-pointer"
        :aria-label="`Lire la vidéo : ${title}`"
        @click="playing = true"
      >
        <img v-if="thumbnail" :src="thumbnail" alt="" class="size-full object-cover transition duration-300 group-hover:scale-[1.02]">
        <span class="absolute inset-0 bg-black/25 transition group-hover:bg-black/35" />
        <span class="absolute inset-0 flex items-center justify-center">
          <span class="flex size-16 items-center justify-center rounded-full bg-white text-mtg-red shadow-xl transition group-hover:scale-110 sm:size-20">
            <UIcon name="i-lucide-play" class="ml-1 size-7 sm:size-9" />
          </span>
        </span>
        <span v-if="start" class="absolute bottom-3 left-3 rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white">
          Démarre à {{ formatDuration(start) }}
        </span>
      </button>
    </div>
  </div>
</template>
