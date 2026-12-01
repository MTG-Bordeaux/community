export interface Partner {
  name: string
  link?: string
  url?: string
  logo?: string
}

export interface MeetupEvent {
  id: number
  name: string
  date: string
  location?: string
  url?: string
  replay?: string
  partners?: Partner[]
  talks?: number[]
}

// The meetups of `content/meetups/events.yml`, most recent first.
export async function useEvents() {
  const { data } = await useAsyncData('events', () => queryCollection('meetups').first())
  return computed<MeetupEvent[]>(() =>
    [...(data.value?.events ?? [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  )
}
