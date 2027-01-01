import { localDay } from '~/utils/format'

// "Upcoming" badges are prerendered with the build day: refresh it once the page is interactive.
export default defineNuxtPlugin(() => {
  const today = useToday()
  onNuxtReady(() => {
    today.value = localDay()
  })
})
