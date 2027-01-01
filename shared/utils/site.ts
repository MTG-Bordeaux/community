export const siteName = 'MTG Bordeaux'
export const siteFullName = 'Microsoft Tech Group: Bordeaux'
export const siteDescription = 'Communauté technique bordelaise autour des technologies Microsoft. Meetups gratuits, talks et replays.'

export const callForSpeakersUrl = 'https://sessionize.com/mtg/'
export const meetupUrl = 'https://www.meetup.com/mtg-bordeaux/'
export const contactEmail = 'bordeaux@mtg-france.org'

export interface CommunityLink {
  label: string
  description: string
  to: string
  icon: string
}

// Where to join and follow the group, shown on the home page, in the footer and in the WebMCP catalog.
export const communityLinks: CommunityLink[] = [
  { label: 'Meetup', description: 'Inscrivez-vous aux prochains événements.', to: meetupUrl, icon: 'i-simple-icons-meetup' },
  { label: 'Call for speakers', description: 'Proposez un talk sur Sessionize.', to: callForSpeakersUrl, icon: 'i-lucide-mic' },
  { label: 'LinkedIn', description: 'Suivez les annonces du groupe.', to: 'https://www.linkedin.com/company/mtg-bordeaux', icon: 'i-simple-icons-linkedin' },
  { label: 'Bluesky', description: 'Les actualités du groupe, en bref.', to: 'https://bsky.app/profile/mtgbordeaux.bsky.social', icon: 'i-simple-icons-bluesky' },
  { label: 'Discord MTG:France', description: 'Échangez avec les autres communautés MTG.', to: 'https://discord.gg/tsJJSwKAac', icon: 'i-simple-icons-discord' },
  { label: 'La Grappe Numérique', description: 'Les communautés tech bordelaises réunies.', to: 'https://www.lagrappenumerique.fr/#/mtg-bordeaux/', icon: 'i-lucide-grape' },
  { label: 'MTG:France', description: 'Le réseau national des Microsoft Tech Groups.', to: 'https://www.mtg-france.org/', icon: 'i-lucide-globe' },
  { label: 'Contact', description: contactEmail, to: `mailto:${contactEmail}`, icon: 'i-lucide-mail' }
]
