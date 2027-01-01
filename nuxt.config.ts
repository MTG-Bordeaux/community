// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@nuxt/content'],
  css: ['~/assets/css/main.css'],
  // Every page is prerendered to static HTML; the output of `nuxt generate` needs no server.
  nitro: {
    preset: 'static',
    prerender: {
      crawlLinks: true,
      failOnError: true,
      // `/webmcp/index.json` is the public catalog queried by the WebMCP tools.
      routes: ['/', '/webmcp/index.json']
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  ui: {
    colorMode: true
  }
})
