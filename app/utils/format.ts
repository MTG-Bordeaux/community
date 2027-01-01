// Dates are calendar days (`YYYY-MM-DD`) and are always formatted in UTC so that
// prerendered and client-rendered output agree whatever the visitor's timezone.
const utc = (day: string) => new Date(`${day}T00:00:00Z`)

export function localDay(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// An event is upcoming until the end of its day.
export function isUpcoming(day: string, today: string): boolean {
  return !!day && day >= today
}

export function formatDateFr(day: string, weekday = false): string {
  const date = utc(day)
  if (Number.isNaN(date.getTime())) return day
  return date.toLocaleDateString('fr-FR', {
    weekday: weekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  })
}

export function dateParts(day: string) {
  const date = utc(day)
  return {
    day: date.getUTCDate(),
    month: date.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' }),
    year: date.getUTCFullYear()
  }
}

export const yearOf = (day: string) => Number(day.slice(0, 4))

export const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`

// The id of a YouTube video, from any of its URL forms (`/live/<id>`, `/watch?v=<id>`, `youtu.be/<id>`).
export function youtubeId(url?: string): string | undefined {
  return url?.match(/(?:youtu\.be\/|\/live\/|\/embed\/|[?&]v=)([\w-]{11})/)?.[1]
}

export function youtubeThumbnail(url?: string): string | undefined {
  const id = youtubeId(url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined
}

// The start offset of a replay link, in seconds (`?t=820s`, `?t=820`, `?start=820`).
export function youtubeStart(url?: string): number {
  const value = url?.match(/[?&](?:t|start)=(\d+)/)?.[1]
  return value ? Number(value) : 0
}

// A privacy-friendly embed URL: no cookie is set before the visitor presses play.
export function youtubeEmbedUrl(url?: string): string | undefined {
  const id = youtubeId(url)
  if (!id) return undefined
  const start = youtubeStart(url)
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start ? `&start=${start}` : ''}`
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

const SOCIALS: Record<string, { icon: string, label: string }> = {
  LINKEDIN: { icon: 'i-simple-icons-linkedin', label: 'LinkedIn' },
  GITHUB: { icon: 'i-simple-icons-github', label: 'GitHub' },
  BLUESKY: { icon: 'i-simple-icons-bluesky', label: 'Bluesky' },
  TWITTER: { icon: 'i-simple-icons-x', label: 'X' },
  X: { icon: 'i-simple-icons-x', label: 'X' },
  MASTODON: { icon: 'i-simple-icons-mastodon', label: 'Mastodon' },
  YOUTUBE: { icon: 'i-simple-icons-youtube', label: 'YouTube' },
  BLOG: { icon: 'i-lucide-rss', label: 'Blog' },
  WEBSITE: { icon: 'i-lucide-globe', label: 'Site web' }
}

export function socialInfo(type: string) {
  return SOCIALS[type.toUpperCase()] ?? { icon: 'i-lucide-link', label: 'Lien' }
}
