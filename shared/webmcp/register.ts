// Registers the site tools with the browser's native WebMCP API (`document.modelContext`).
// Loaded on demand by `app/plugins/webmcp.client.ts`, only when that API exists.
import { isCatalog } from './catalog.ts'
import type { Catalog } from './catalog.ts'
import { createTools } from './tools.ts'
import type { PageInfo, WebMCPTool } from './tools.ts'

export interface ModelContextLike {
  registerTool: (tool: WebMCPTool, options?: { signal?: AbortSignal }) => unknown
}

export interface RegisterOptions {
  catalogUrl: string
  resolveUrl: (path: string) => string
  getPage: () => PageInfo
  fetch?: (url: string) => Promise<{ ok: boolean, status: number, json: () => Promise<unknown> }>
}

function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(signal.reason)
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason)
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort))
  })
}

// The catalog is fetched on the first tool call and shared by all callers. A caller that
// cancels only stops waiting; a failed download is forgotten so the next call retries.
export function createCatalogLoader(url: string, fetchImpl: NonNullable<RegisterOptions['fetch']> = u => fetch(u)) {
  let pending: Promise<Catalog> | undefined

  return (signal?: AbortSignal): Promise<Catalog> => {
    if (!pending) {
      const load: Promise<Catalog> = fetchImpl(url).then(async (response) => {
        if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}`)
        const data = await response.json()
        if (!isCatalog(data)) throw new Error('Unexpected catalog format')
        return data
      })
      pending = load
      load.catch(() => {
        if (pending === load) pending = undefined
      })
    }
    return withAbort(pending, signal)
  }
}

export async function registerWebMCPTools(api: ModelContextLike, options: RegisterOptions) {
  const controller = new AbortController()
  const tools = createTools({
    loadCatalog: createCatalogLoader(options.catalogUrl, options.fetch),
    resolveUrl: options.resolveUrl,
    getPage: options.getPage
  })

  try {
    for (const tool of tools) {
      await api.registerTool(tool, { signal: controller.signal })
    }
  }
  catch (error) {
    // Do not leave a partial tool set behind.
    controller.abort()
    throw error
  }

  return {
    tools: tools.map(tool => tool.name),
    unregister: () => controller.abort()
  }
}
