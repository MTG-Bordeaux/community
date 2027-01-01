import { buildCommunity, createLookup } from '#shared/utils/community'
import type { Community } from '#shared/utils/community'

const empty: Community = { events: [], talks: [], speakers: [] }

// The whole site content (events, talks, speakers) with its relations, loaded once.
export async function useCommunity() {
  const { data } = await useAsyncData('community', async () => {
    const [meetups, talks, speakers] = await Promise.all([
      queryCollection('meetups').first(),
      queryCollection('talks').all(),
      queryCollection('speakers').all()
    ])
    return buildCommunity({ events: meetups?.events, talks, speakers })
  })

  const community = computed(() => data.value ?? empty)
  const lookup = computed(() => createLookup(community.value))
  return { community, lookup }
}
