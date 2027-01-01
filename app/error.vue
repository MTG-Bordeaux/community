<script setup lang="ts">
import type { NuxtError } from '#app'
import { fr } from '@nuxt/ui/locale'

const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

// Pages set their own message ("Événement introuvable"); the router's default is in English.
const message = computed(() => {
  if (!notFound.value) return 'Réessayez dans un instant.'
  const custom = props.error.statusMessage
  return custom && !custom.startsWith('Page not found') ? custom : 'Le lien est peut-être erroné, ou la page a été déplacée.'
})

useHead({ title: () => (notFound.value ? 'Page introuvable — MTG Bordeaux' : 'Erreur — MTG Bordeaux') })
</script>

<template>
  <UApp :locale="fr">
    <div class="mtg-stripe h-1" />
    <main class="flex min-h-[calc(100vh-0.25rem)] flex-col items-center justify-center gap-6 p-8 text-center">
      <img src="/coonele.svg" alt="" width="792" height="1034" class="w-36">
      <div>
        <p class="text-sm font-semibold text-primary">Erreur {{ error.statusCode || 500 }}</p>
        <h1 class="mt-2 text-3xl font-bold tracking-tight text-highlighted">
          {{ notFound ? 'Cette page est introuvable' : 'Une erreur est survenue' }}
        </h1>
        <p class="mt-3 max-w-md text-muted">{{ message }}</p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <UButton icon="i-lucide-home" @click="clearError({ redirect: '/' })">Retour à l'accueil</UButton>
        <UButton icon="i-lucide-calendar" color="neutral" variant="outline" @click="clearError({ redirect: '/events' })">
          Voir les événements
        </UButton>
      </div>
    </main>
  </UApp>
</template>
