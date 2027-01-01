<script setup lang="ts">
import { fr } from '@nuxt/ui/locale'
import { siteDescription, siteName } from '#shared/utils/site'

useHead({
  titleTemplate: title => (title ? `${title} — ${siteName}` : `${siteName} — Microsoft Tech Group`)
})

useSeoMeta({
  description: siteDescription,
  ogSiteName: siteName,
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogDescription: siteDescription,
  ogImage: '/social-card.png',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp :locale="fr">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-inverted"
    >
      Aller au contenu
    </a>
    <div class="mtg-stripe h-1" />
    <AppHeader />
    <UMain id="main">
      <NuxtPage />
    </UMain>
    <AppFooter />
    <AppSearch />
  </UApp>
</template>
