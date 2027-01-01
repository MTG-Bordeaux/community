// WebMCP: expose read-only site tools to in-browser agents through `document.modelContext`.
// Browsers without the native API load nothing: no tool module, no catalog.
export default defineNuxtPlugin(() => {
  const api = (document as any).modelContext
  if (!api || typeof api.registerTool !== 'function') return

  const base = useRuntimeConfig().app.baseURL.replace(/\/+$/, '')
  const router = useRouter()
  const withBase = (path: string) => `${base}/${path.replace(/^\/+/, '')}`

  const registration = import('#shared/webmcp/register')
    .then(({ registerWebMCPTools }) => registerWebMCPTools(api, {
      catalogUrl: withBase('webmcp/index.json'),
      resolveUrl: path => new URL(withBase(path), window.location.origin).href,
      getPage: () => ({ path: router.currentRoute.value.path, title: document.title })
    }))
    .catch(error => console.error('WebMCP registration failed', error))

  // Tell agents that tools are still being registered (Chrome 160+).
  if (typeof api.waitForToolsUntil === 'function') api.waitForToolsUntil(registration)
})
