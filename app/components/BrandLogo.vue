<script setup lang="ts">
import { lightModeLogo, logoStyle } from '~/utils/logos'

const props = withDefaults(defineProps<{
  name: string
  logo?: string
  link?: string
  size?: 'sm' | 'md' | 'lg'
}>(), { size: 'md' })

const style = computed(() => logoStyle(props.logo))
const lightLogo = computed(() => lightModeLogo(props.logo))

const sizes = {
  sm: 'h-9 w-20 p-1.5',
  md: 'h-12 w-28 p-2',
  lg: 'h-16 w-36 p-3'
}
</script>

<template>
  <component
    :is="link ? 'a' : 'span'"
    :href="link"
    :target="link ? '_blank' : undefined"
    :rel="link ? 'noopener' : undefined"
    :title="name"
    class="inline-flex shrink-0 items-center justify-center rounded-lg ring ring-default"
    :class="[sizes[size], style.tile, link && 'transition hover:-translate-y-0.5 hover:shadow-md hover:ring-accented']"
  >
    <UColorModeImage
      v-if="logo && lightLogo"
      :light="lightLogo"
      :dark="logo"
      :alt="name"
      loading="lazy"
      class="max-h-full max-w-full object-contain"
    />
    <img
      v-else-if="logo"
      :src="logo"
      :alt="name"
      loading="lazy"
      class="max-h-full max-w-full object-contain"
      :class="style.image"
    >
    <span v-else class="truncate text-xs font-medium text-slate-700">{{ name }}</span>
  </component>
</template>
