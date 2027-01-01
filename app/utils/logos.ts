// How a company logo must be shown to stay legible in both color modes.
//
// - `any`: reads well on light and dark surfaces, the tile follows the theme.
// - `mono-light`: a white, single-color logo; shown as is in dark mode, darkened in light mode.
// - `mono-dark`: a black, single-color logo; shown as is in light mode, inverted in dark mode.
// - `light-ink`: light lettering with brand colors that cannot be recolored; always on a dark tile.
// - `dark-ink`: dark lettering with brand colors, or an opaque light background; always on a light tile.
//
// Logos that are not listed are `dark-ink`, the safe choice for a logo designed for a white page.
export type LogoTone = 'any' | 'mono-light' | 'mono-dark' | 'light-ink' | 'dark-ink'

const TONES: Record<string, LogoTone> = {
  '/companies/aperops.png': 'any',
  '/companies/Avanade.png': 'any',
  '/companies/betclic.png': 'any',
  '/companies/iter-org.svg': 'any',
  '/companies/packmind.svg': 'any',
  '/companies/pulsivit.png': 'any',
  // Light lettering, but paired with a dark-lettering version in `LIGHT_MODE_VARIANTS`.
  '/companies/pulumi.svg': 'any',
  '/companies/thelio.svg': 'any',
  '/companies/enseirb-matemca.svg': 'mono-light',
  '/companies/github.png': 'mono-light',
  '/companies/sfeir.svg': 'mono-light',
  '/companies/programisto.png': 'mono-dark',
  '/companies/hello-asso.png': 'light-ink',
  '/companies/wit-bordeaux.png': 'light-ink'
}

// Logos that have a separate official version for light backgrounds, used in light mode only.
const LIGHT_MODE_VARIANTS: Record<string, string> = {
  '/companies/pulumi.svg': '/companies/pulumi-light.svg'
}

export function lightModeLogo(path?: string): string | undefined {
  return path ? LIGHT_MODE_VARIANTS[path] : undefined
}

const THEMED_TILE = 'bg-white dark:bg-white/5'

const STYLES: Record<LogoTone, { tile: string, image: string }> = {
  'any': { tile: THEMED_TILE, image: '' },
  'mono-light': { tile: THEMED_TILE, image: 'brightness-0 dark:filter-none' },
  'mono-dark': { tile: THEMED_TILE, image: 'dark:invert' },
  'light-ink': { tile: 'bg-slate-900 dark:bg-white/5', image: '' },
  // `multiply` lets an opaque white background take the color of the tile.
  'dark-ink': { tile: 'bg-white dark:bg-slate-200', image: 'mix-blend-multiply' }
}

export function logoTone(path?: string): LogoTone {
  return (path && TONES[path]) || 'dark-ink'
}

export function logoStyle(path?: string) {
  return STYLES[logoTone(path)]
}
