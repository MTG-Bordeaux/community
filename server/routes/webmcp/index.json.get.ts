import { buildCommunity } from '#shared/utils/community'
import { buildCatalog } from '#shared/webmcp/catalog'

// Prerendered to the static file `/webmcp/index.json`: the public catalog behind the WebMCP tools.
export default defineEventHandler(async (event) => {
  const [meetups, talks, speakers] = await Promise.all([
    queryCollection(event, 'meetups').first(),
    queryCollection(event, 'talks').all(),
    queryCollection(event, 'speakers').all()
  ])
  return buildCatalog(buildCommunity({ events: meetups?.events, talks, speakers }))
})
