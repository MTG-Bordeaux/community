import { localDay } from '~/utils/format'

// Today as `YYYY-MM-DD`. Prerendered pages carry the build day, which
// `plugins/today.client.ts` replaces with the visitor's day after hydration.
export function useToday() {
  return useState('today', () => localDay())
}

export function useSearchOpen() {
  return useState('search-open', () => false)
}
