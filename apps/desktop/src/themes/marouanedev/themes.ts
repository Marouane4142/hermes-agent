import { EMOJI_FALLBACK, THAI_SANS_FALLBACK } from '../font-stacks'
import type { DesktopTheme } from '../types'

const MDV_MONO = `"MDV IBM Plex Mono", "JetBrains Mono", "DejaVu Sans Mono", "Liberation Mono", "Noto Sans Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace, ${EMOJI_FALLBACK}`

const sansStack = (primary: string, secondary?: string) =>
  [
    `"${primary}"`,
    secondary ? `"${secondary}"` : null,
    THAI_SANS_FALLBACK,
    'system-ui',
    '-apple-system',
    'sans-serif',
    EMOJI_FALLBACK
  ]
    .filter(Boolean)
    .join(', ')

interface OpticalVars {
  blur: string
  saturation: string
  opacity: string
  angle: string
  radiusControl: string
  radiusPanel: string
  radiusFrame: string
  displayFont: string
  editorialFont: string
  bodyFont: string
  accent: string
  accentLight: string
  groundDark: string
  surfaceDark: string
  groundLight: string
  surfaceLight: string
  extraDarkAmbient?: string
  extraLightAmbient?: string
}

function buildOpticalCSS(v: OpticalVars): string {
  const darkAmbient = v.extraDarkAmbient
    ? `${v.extraDarkAmbient}, radial-gradient(ellipse 72% 48% at 86% 2%, color-mix(in srgb, ${v.accent} 22%, transparent), transparent 58%), radial-gradient(ellipse 56% 42% at 10% 96%, color-mix(in srgb, ${v.accentLight} 14%, transparent), transparent 62%), linear-gradient(165deg, ${v.groundDark}, color-mix(in srgb, ${v.groundDark} 84%, ${v.surfaceDark}))`
    : `radial-gradient(ellipse 72% 48% at 86% 2%, color-mix(in srgb, ${v.accent} 22%, transparent), transparent 58%), radial-gradient(ellipse 56% 42% at 10% 96%, color-mix(in srgb, ${v.accentLight} 14%, transparent), transparent 62%), linear-gradient(165deg, ${v.groundDark}, color-mix(in srgb, ${v.groundDark} 84%, ${v.surfaceDark}))`

  const lightAmbient = v.extraLightAmbient
    ? `${v.extraLightAmbient}, radial-gradient(ellipse 70% 45% at 86% 2%, color-mix(in srgb, ${v.accent} 18%, transparent), transparent 60%), radial-gradient(ellipse 52% 40% at 8% 96%, color-mix(in srgb, ${v.accentLight} 16%, transparent), transparent 64%), linear-gradient(165deg, ${v.groundLight}, ${v.surfaceLight})`
    : `radial-gradient(ellipse 70% 45% at 86% 2%, color-mix(in srgb, ${v.accent} 18%, transparent), transparent 60%), radial-gradient(ellipse 52% 40% at 8% 96%, color-mix(in srgb, ${v.accentLight} 16%, transparent), transparent 64%), linear-gradient(165deg, ${v.groundLight}, ${v.surfaceLight})`

  return `
    :root {
      --mdv-glass-blur: ${v.blur};
      --mdv-glass-saturation: ${v.saturation};
      --mdv-glass-opacity: ${v.opacity};
      --mdv-glass-angle: ${v.angle};
      --mdv-accent: ${v.accent};
      --mdv-accent-light: ${v.accentLight};
      --mdv-action-gradient: linear-gradient(110deg, ${v.accent} 14%, ${v.accentLight});
      --mdv-action-ink: ${v.groundDark};
      --portal-raw-accent: ${v.accent};
      --portal-raw-accent-on: ${v.groundDark};
      --portal-raw-accent-ink-dark: ${v.accentLight};
      --portal-raw-accent-ink-light: ${v.accent};
      --portal-surface-brand: ${v.accent};
      --portal-text-on-brand: ${v.groundDark};
      --portal-text-brand: ${v.accentLight};
      --portal-composer-cta-fill: linear-gradient(110deg, ${v.accent} 14%, ${v.accentLight});
      --portal-composer-cta-ink: ${v.groundDark};
      --mdv-radius-control: ${v.radiusControl};
      --mdv-radius-panel: ${v.radiusPanel};
      --mdv-radius-frame: ${v.radiusFrame};
      --mdv-font-display: "${v.displayFont}", "${v.bodyFont}", system-ui, sans-serif;
      --mdv-font-editorial: "${v.editorialFont}", "${v.bodyFont}", system-ui, sans-serif;
      --portal-font-display: "${v.displayFont}", "${v.bodyFont}", system-ui, sans-serif;
      --portal-font-body: "${v.bodyFont}", system-ui, sans-serif;
      --portal-font-mono: "MDV IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;
      --dt-font-sans: "${v.bodyFont}", system-ui, sans-serif;
      --dt-font-mono: "MDV IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;
      --portal-radius-control: ${v.radiusControl};
      --portal-radius-panel: ${v.radiusPanel};
      --portal-radius-frame: ${v.radiusFrame};
      --portal-skin-window: ${v.groundLight};
      --mdv-ambient-paint: ${lightAmbient};
    }
    :root.dark {
      --portal-skin-window: ${v.groundDark};
      --mdv-ambient-paint: ${darkAmbient};
    }
  `
}

/**
 * 1. Obsidian Glass — Noir minéral et or doux (MarouaneDev flagship).
 */
export const mdvObsidianTheme: DesktopTheme = {
  name: 'mdv-obsidian',
  label: 'MarouaneDev · Obsidian Glass',
  description: 'Noir minéral, or doux et verre fumé — thème signature MarouaneDev',
  colors: {
    background: '#f5f3ee',
    foreground: '#151412',
    card: '#fbfaf7',
    cardForeground: '#151412',
    muted: '#eae6dc',
    mutedForeground: '#575248',
    popover: '#fcfbf8',
    popoverForeground: '#151412',
    primary: '#7d6026',
    primaryForeground: '#ffffff',
    secondary: '#ebe6dc',
    secondaryForeground: '#24211b',
    accent: '#e6dfd0',
    accentForeground: '#151412',
    border: '#d6cec0',
    input: '#c4baaa',
    ring: '#8f6f2e',
    midground: '#8f6f2e',
    destructive: '#a62b26',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#efece4',
    sidebarBorder: '#d8d0c2',
    userBubble: '#e7e0d0',
    userBubbleBorder: '#d2c7b1'
  },
  darkColors: {
    background: '#0b0b0c',
    foreground: '#f5f4f0',
    card: '#19191c',
    cardForeground: '#f5f4f0',
    muted: '#1f1f24',
    mutedForeground: '#aba8a0',
    popover: '#141417',
    popoverForeground: '#f5f4f0',
    primary: '#c8a96b',
    primaryForeground: '#0b0b0c',
    secondary: '#222227',
    secondaryForeground: '#f5f4f0',
    accent: '#28251f',
    accentForeground: '#f5f4f0',
    border: '#2d2d33',
    input: '#3a3a42',
    ring: '#dfc58a',
    midground: '#c8a96b',
    composerRing: '#dfc58a',
    destructive: '#ec9a94',
    destructiveForeground: '#140b0a',
    sidebarBackground: '#101012',
    sidebarBorder: '#26262b',
    userBubble: '#242018',
    userBubbleBorder: '#463b25'
  },
  typography: {
    fontSans: sansStack('MDV IBM Plex Sans', 'MDV Space Grotesk'),
    fontMono: MDV_MONO,
    lineHeight: '1.52',
    letterSpacing: '-0.005em'
  },
  customCSS: buildOpticalCSS({
    blur: '16px',
    saturation: '132%',
    opacity: '76%',
    angle: '155deg',
    radiusControl: '8px',
    radiusPanel: '12px',
    radiusFrame: '16px',
    displayFont: 'MDV Space Grotesk',
    editorialFont: 'MDV Space Grotesk',
    bodyFont: 'MDV IBM Plex Sans',
    accent: '#c8a96b',
    accentLight: '#dfc58a',
    groundDark: '#0b0b0c',
    surfaceDark: '#19191c',
    groundLight: '#f5f3ee',
    surfaceLight: '#eae5da',
    extraDarkAmbient:
      'repeating-linear-gradient(90deg, transparent 0 32px, rgba(223, 197, 138, 0.035) 32px 33px)'
  })
}

/**
 * 2. Orbital — Indigo nocturne, reflets pervenche et contrastes nets.
 */
export const mdvOrbitalTheme: DesktopTheme = {
  name: 'mdv-orbital',
  label: 'MarouaneDev · Orbital',
  description: 'Indigo nocturne, reflets pervenche et verre optique profond',
  colors: {
    background: '#f1f3fb',
    foreground: '#131725',
    card: '#f9faff',
    cardForeground: '#131725',
    muted: '#e4e8f6',
    mutedForeground: '#4b5370',
    popover: '#fafbff',
    popoverForeground: '#131725',
    primary: '#3c50c4',
    primaryForeground: '#ffffff',
    secondary: '#e3e8f7',
    secondaryForeground: '#1d243b',
    accent: '#dce3fa',
    accentForeground: '#131725',
    border: '#cad2ec',
    input: '#b5c0e3',
    ring: '#475cd4',
    midground: '#475cd4',
    destructive: '#b02a37',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#e9edf9',
    sidebarBorder: '#cdd5ee',
    userBubble: '#dde4fa',
    userBubbleBorder: '#bec9f0'
  },
  darkColors: {
    background: '#131725',
    foreground: '#eff1fb',
    card: '#20273e',
    cardForeground: '#eff1fb',
    muted: '#232a42',
    mutedForeground: '#a6b1d4',
    popover: '#191f33',
    popoverForeground: '#eff1fb',
    primary: '#8a9bff',
    primaryForeground: '#0e1220',
    secondary: '#262e49',
    secondaryForeground: '#eff1fb',
    accent: '#2c3556',
    accentForeground: '#eff1fb',
    border: '#323c60',
    input: '#3d4973',
    ring: '#bacbff',
    midground: '#8a9bff',
    composerRing: '#bacbff',
    destructive: '#f29aa3',
    destructiveForeground: '#1d0b0e',
    sidebarBackground: '#161b2d',
    sidebarBorder: '#2a3352',
    userBubble: '#242d4c',
    userBubbleBorder: '#3c4a7a'
  },
  typography: {
    fontSans: sansStack('MDV Manrope'),
    fontMono: MDV_MONO,
    lineHeight: '1.52',
    letterSpacing: '0'
  },
  customCSS: buildOpticalCSS({
    blur: '20px',
    saturation: '148%',
    opacity: '72%',
    angle: '139deg',
    radiusControl: '10px',
    radiusPanel: '16px',
    radiusFrame: '22px',
    displayFont: 'MDV Manrope',
    editorialFont: 'MDV Instrument Serif',
    bodyFont: 'MDV Manrope',
    accent: '#8a9bff',
    accentLight: '#bacbff',
    groundDark: '#131725',
    surfaceDark: '#232a42',
    groundLight: '#f1f3fb',
    surfaceLight: '#e3e8f7'
  })
}

/**
 * 3. Prisme — Violet et rose à travers un verre sombre et saturé.
 */
export const mdvPrismeTheme: DesktopTheme = {
  name: 'mdv-prisme',
  label: 'MarouaneDev · Prisme',
  description: 'Reflet violet-rose saturé sur verre obsidienne — esprit MarouaneDev AI',
  colors: {
    background: '#f9f2fc',
    foreground: '#190f26',
    card: '#fdf9ff',
    cardForeground: '#190f26',
    muted: '#efe2f7',
    mutedForeground: '#5b4470',
    popover: '#fefaff',
    popoverForeground: '#190f26',
    primary: '#7b39c4',
    primaryForeground: '#ffffff',
    secondary: '#ede0f6',
    secondaryForeground: '#29173d',
    accent: '#e9d6f5',
    accentForeground: '#190f26',
    border: '#d9c0ea',
    input: '#c7a6de',
    ring: '#8d43dc',
    midground: '#8d43dc',
    destructive: '#b52853',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#f3e8f9',
    sidebarBorder: '#dcc5ec',
    userBubble: '#ebd9f7',
    userBubbleBorder: '#d4b3eb'
  },
  darkColors: {
    background: '#100c1b',
    foreground: '#f9effb',
    card: '#231636',
    cardForeground: '#f9effb',
    muted: '#291a3e',
    mutedForeground: '#bfa9d6',
    popover: '#191128',
    popoverForeground: '#f9effb',
    primary: '#bb8afc',
    primaryForeground: '#120a1f',
    secondary: '#2f1f48',
    secondaryForeground: '#f9effb',
    accent: '#372352',
    accentForeground: '#f9effb',
    border: '#3e295c',
    input: '#4d3470',
    ring: '#f77cb5',
    midground: '#bb8afc',
    composerRing: '#f77cb5',
    destructive: '#f5a1b9',
    destructiveForeground: '#210a12',
    sidebarBackground: '#150f24',
    sidebarBorder: '#32204a',
    userBubble: '#2d1c45',
    userBubbleBorder: '#53347a'
  },
  typography: {
    fontSans: sansStack('MDV Manrope', 'MDV Space Grotesk'),
    fontMono: MDV_MONO,
    lineHeight: '1.52',
    letterSpacing: '0'
  },
  customCSS: buildOpticalCSS({
    blur: '18px',
    saturation: '175%',
    opacity: '68%',
    angle: '153deg',
    radiusControl: '9px',
    radiusPanel: '14px',
    radiusFrame: '18px',
    displayFont: 'MDV Space Grotesk',
    editorialFont: 'MDV Space Grotesk',
    bodyFont: 'MDV Manrope',
    accent: '#bb8afc',
    accentLight: '#f77cb5',
    groundDark: '#100c1b',
    surfaceDark: '#291a3e',
    groundLight: '#f9f2fc',
    surfaceLight: '#efe2f7'
  })
}

/**
 * 4. Onyx — Graphite technique et signal lime.
 */
export const mdvOnyxTheme: DesktopTheme = {
  name: 'mdv-onyx',
  label: 'MarouaneDev · Onyx',
  description: 'Graphite technique, jade fumé et signal lime haute précision',
  colors: {
    background: '#f2f5f2',
    foreground: '#141818',
    card: '#fafcfa',
    cardForeground: '#141818',
    muted: '#e4ebe6',
    mutedForeground: '#475752',
    popover: '#fbfdfb',
    popoverForeground: '#141818',
    primary: '#356614',
    primaryForeground: '#ffffff',
    secondary: '#e2eae5',
    secondaryForeground: '#1b2422',
    accent: '#d9e6dc',
    accentForeground: '#141818',
    border: '#c4d2c9',
    input: '#adc1b5',
    ring: '#3f7818',
    midground: '#3f7818',
    destructive: '#a92c28',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#eaf0ec',
    sidebarBorder: '#c9d6cd',
    userBubble: '#dce8dd',
    userBubbleBorder: '#b8cfb9'
  },
  darkColors: {
    background: '#141818',
    foreground: '#f2f6f0',
    card: '#1f2625',
    cardForeground: '#f2f6f0',
    muted: '#242c2b',
    mutedForeground: '#a2b5ae',
    popover: '#19201f',
    popoverForeground: '#f2f6f0',
    primary: '#c8f570',
    primaryForeground: '#101610',
    secondary: '#283230',
    secondaryForeground: '#f2f6f0',
    accent: '#2c3835',
    accentForeground: '#f2f6f0',
    border: '#323f3d',
    input: '#40504d',
    ring: '#c8f570',
    midground: '#c8f570',
    composerRing: '#c8f570',
    destructive: '#ec9a94',
    destructiveForeground: '#1c0b0a',
    sidebarBackground: '#171c1c',
    sidebarBorder: '#2b3634',
    userBubble: '#222d27',
    userBubbleBorder: '#3c5244'
  },
  typography: {
    fontSans: sansStack('MDV Manrope'),
    fontMono: MDV_MONO,
    lineHeight: '1.5',
    letterSpacing: '0'
  },
  customCSS: buildOpticalCSS({
    blur: '12px',
    saturation: '122%',
    opacity: '84%',
    angle: '144deg',
    radiusControl: '6px',
    radiusPanel: '10px',
    radiusFrame: '14px',
    displayFont: 'MDV Barlow Condensed',
    editorialFont: 'MDV Manrope',
    bodyFont: 'MDV Manrope',
    accent: '#c8f570',
    accentLight: '#7fad9e',
    groundDark: '#141818',
    surfaceDark: '#242c2b',
    groundLight: '#f2f5f2',
    surfaceLight: '#e4ebe6'
  })
}

/**
 * 5. Crépuscule — Prune éditorial, cuivre rosé et verre doux.
 */
export const mdvCrepusculeTheme: DesktopTheme = {
  name: 'mdv-crepuscule',
  label: 'MarouaneDev · Crépuscule',
  description: 'Verre prune velouté, reflets cuivre rosé et accents éditoriaux',
  colors: {
    background: '#fbf3f3',
    foreground: '#211723',
    card: '#fffafa',
    cardForeground: '#211723',
    muted: '#f2e3e6',
    mutedForeground: '#644a5c',
    popover: '#fffbfb',
    popoverForeground: '#211723',
    primary: '#9c4a35',
    primaryForeground: '#ffffff',
    secondary: '#f0e0e4',
    secondaryForeground: '#2e1f30',
    accent: '#ebd6db',
    accentForeground: '#211723',
    border: '#dec2c9',
    input: '#cca8b2',
    ring: '#ab533c',
    midground: '#ab533c',
    destructive: '#a82a38',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#f6eaec',
    sidebarBorder: '#e2c8cf',
    userBubble: '#f0dce0',
    userBubbleBorder: '#dab8c0'
  },
  darkColors: {
    background: '#211723',
    foreground: '#fcf1f1',
    card: '#332336',
    cardForeground: '#fcf1f1',
    muted: '#3c2a3e',
    mutedForeground: '#cbb2c9',
    popover: '#291c2b',
    popoverForeground: '#fcf1f1',
    primary: '#f0aa8f',
    primaryForeground: '#211216',
    secondary: '#422e45',
    secondaryForeground: '#fcf1f1',
    accent: '#4a334d',
    accentForeground: '#fcf1f1',
    border: '#503953',
    input: '#614665',
    ring: '#f0aa8f',
    midground: '#f0aa8f',
    composerRing: '#c496db',
    destructive: '#f4a3aa',
    destructiveForeground: '#230b0e',
    sidebarBackground: '#261a29',
    sidebarBorder: '#443047',
    userBubble: '#3e293d',
    userBubbleBorder: '#63435e'
  },
  typography: {
    fontSans: sansStack('MDV Manrope'),
    fontMono: MDV_MONO,
    lineHeight: '1.54',
    letterSpacing: '0'
  },
  customCSS: buildOpticalCSS({
    blur: '22px',
    saturation: '150%',
    opacity: '72%',
    angle: '125deg',
    radiusControl: '10px',
    radiusPanel: '16px',
    radiusFrame: '24px',
    displayFont: 'MDV Instrument Serif',
    editorialFont: 'MDV Manrope',
    bodyFont: 'MDV Manrope',
    accent: '#f0aa8f',
    accentLight: '#c496db',
    groundDark: '#211723',
    surfaceDark: '#3c2a3e',
    groundLight: '#fbf3f3',
    surfaceLight: '#f2e3e6'
  })
}

/**
 * 6. OLED Cosmos — Noir absolu OLED (#000000), étoiles minimalistes et verre monochrome blanc pur.
 */
export const mdvOledTheme: DesktopTheme = {
  name: 'mdv-oled',
  label: 'MarouaneDev · OLED Cosmos',
  description: 'Noir absolu OLED, ciel étoilé minimaliste et verre monochrome blanc pur — contraste infini',
  colors: {
    background: '#ffffff',
    foreground: '#08080a',
    card: '#fafafa',
    cardForeground: '#08080a',
    muted: '#f0f1f4',
    mutedForeground: '#4b4f58',
    popover: '#ffffff',
    popoverForeground: '#08080a',
    primary: '#111114',
    primaryForeground: '#ffffff',
    secondary: '#ededf0',
    secondaryForeground: '#08080a',
    accent: '#e8eaef',
    accentForeground: '#08080a',
    border: '#d6d9e0',
    input: '#c2c6d0',
    ring: '#111114',
    midground: '#111114',
    destructive: '#a61e24',
    destructiveForeground: '#ffffff',
    sidebarBackground: '#f7f8fa',
    sidebarBorder: '#dfe2e8',
    userBubble: '#ededf2',
    userBubbleBorder: '#d2d6e0'
  },
  darkColors: {
    background: '#000000',
    foreground: '#ffffff',
    card: '#0a0a0d',
    cardForeground: '#ffffff',
    muted: '#121216',
    mutedForeground: '#b2bac6',
    popover: '#08080b',
    popoverForeground: '#ffffff',
    primary: '#ffffff',
    primaryForeground: '#000000',
    secondary: '#141519',
    secondaryForeground: '#ffffff',
    accent: '#181a20',
    accentForeground: '#ffffff',
    border: '#252830',
    input: '#323642',
    ring: '#ffffff',
    midground: '#ffffff',
    composerRing: '#ffffff',
    destructive: '#ff8f96',
    destructiveForeground: '#1a0406',
    sidebarBackground: '#000000',
    sidebarBorder: '#1f222a',
    userBubble: '#111216',
    userBubbleBorder: '#2e323d'
  },
  typography: {
    fontSans: sansStack('MDV Manrope', 'MDV Space Grotesk'),
    fontMono: MDV_MONO,
    lineHeight: '1.52',
    letterSpacing: '-0.005em'
  },
  customCSS: buildOpticalCSS({
    blur: '20px',
    saturation: '112%',
    opacity: '64%',
    angle: '146deg',
    radiusControl: '10px',
    radiusPanel: '16px',
    radiusFrame: '20px',
    displayFont: 'MDV Space Grotesk',
    editorialFont: 'MDV Space Grotesk',
    bodyFont: 'MDV Manrope',
    accent: '#ffffff',
    accentLight: '#d6deeb',
    groundDark: '#000000',
    surfaceDark: '#0a0a0d',
    groundLight: '#ffffff',
    surfaceLight: '#f4f5f8',
    extraDarkAmbient:
      'radial-gradient(1.3px 1.3px at 14% 20%, rgba(255, 255, 255, 0.85), transparent 60%), radial-gradient(1px 1px at 32% 72%, rgba(214, 222, 235, 0.7), transparent 60%), radial-gradient(1.4px 1.4px at 58% 16%, rgba(255, 255, 255, 0.9), transparent 60%), radial-gradient(1px 1px at 78% 38%, rgba(255, 255, 255, 0.72), transparent 60%), radial-gradient(1.2px 1.2px at 88% 78%, rgba(214, 222, 235, 0.8), transparent 60%)'
  })
}

export type MarouaneDevAdminThemeId = 'obsidian' | 'orbital' | 'prisme' | 'onyx' | 'crepuscule' | 'oled'

export interface MarouaneDevThemeOptics {
  darkBase: string
  lightBase: string
  accent: string
  glow: string
  shape: number
  speed: number
}

/** Exact optical shader parameters from MarouaneDev/packages/ui/src/appearance/themes.json */
export const MDV_THEME_OPTICS: Record<string, MarouaneDevThemeOptics> = {
  'mdv-orbital': {
    darkBase: '#131725',
    lightBase: '#f3f5fc',
    accent: '#8a9bff',
    glow: '#bacbff',
    shape: 0,
    speed: 0.9
  },
  'mdv-prisme': {
    darkBase: '#100c1b',
    lightBase: '#faf4fc',
    accent: '#bb8afc',
    glow: '#f77cb5',
    shape: 1,
    speed: 1.36
  },
  'mdv-onyx': {
    darkBase: '#141818',
    lightBase: '#f2f6f3',
    accent: '#c8f570',
    glow: '#7fad9e',
    shape: 2,
    speed: 1.1
  },
  'mdv-crepuscule': {
    darkBase: '#211723',
    lightBase: '#fbf3f3',
    accent: '#f0aa8f',
    glow: '#c496db',
    shape: 3,
    speed: 0.67
  },
  'mdv-obsidian': {
    darkBase: '#0b0b0c',
    lightBase: '#f5f3ee',
    accent: '#c8a96b',
    glow: '#dfc58a',
    shape: 4,
    speed: 0.81
  },
  'mdv-oled': {
    darkBase: '#000000',
    lightBase: '#ffffff',
    accent: '#ffffff',
    glow: '#d6deeb',
    shape: 5,
    speed: 0.72
  }
}

export const MAROUANEDEV_THEMES: Record<string, DesktopTheme> = {
  'mdv-obsidian': mdvObsidianTheme,
  'mdv-orbital': mdvOrbitalTheme,
  'mdv-prisme': mdvPrismeTheme,
  'mdv-onyx': mdvOnyxTheme,
  'mdv-crepuscule': mdvCrepusculeTheme,
  'mdv-oled': mdvOledTheme
}

export const MAROUANEDEV_THEME_NAMES = new Set(Object.keys(MAROUANEDEV_THEMES))

export function isMarouaneDevTheme(name: string): boolean {
  return MAROUANEDEV_THEME_NAMES.has(name)
}
