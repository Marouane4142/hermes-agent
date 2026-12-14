import { useEffect, useMemo, useRef } from 'react'

import { hermesApi } from '@/api/client'
import type { DesktopTheme } from '@/themes/types'

import { type BackdropOptics, MarouaneDevBackdrop } from './MarouaneDevBackdrop'
import { MDV_THEME_OPTICS, type MarouaneDevAdminThemeId } from './themes'

const VALID_ADMIN_THEMES = new Set<MarouaneDevAdminThemeId>([
  'obsidian',
  'orbital',
  'prisme',
  'onyx',
  'crepuscule',
  'oled'
])
const LAST_SYNCED_ADMIN_KEY = 'mdv.hermes.lastAdminTheme.v1'
const POLL_INTERVAL_MS = 3500

function parseAdminTheme(raw: unknown): MarouaneDevAdminThemeId | null {
  if (typeof raw !== 'string') return null
  const normalized = raw.trim().toLowerCase() as MarouaneDevAdminThemeId
  return VALID_ADMIN_THEMES.has(normalized) ? normalized : null
}

async function fetchAdminTheme(): Promise<MarouaneDevAdminThemeId | null> {
  // 1. Direct MarouaneDev CORE Rust API (works immediately in Webapp :9120 with CORS)
  const directEndpoints = ['http://127.0.0.1:4000/api/v1/appearance', 'http://localhost:4000/api/v1/appearance']
  for (const url of directEndpoints) {
    try {
      const response = await fetch(url, {
        credentials: 'omit',
        cache: 'no-store',
        signal: AbortSignal.timeout(1800)
      })
      if (response.ok) {
        const body = (await response.json()) as { data?: { theme?: unknown }; theme?: unknown }
        const parsed = parseAdminTheme(body?.data?.theme ?? body?.theme)
        if (parsed) return parsed
      }
    } catch {
      // Fall through to Hermes backend relay (Electron Desktop / remote VPS).
    }
  }

  // 2. Same-origin / Electron IPC relay via Hermes espace-ia-explorateur plugin
  try {
    const relay = await hermesApi<{ theme?: unknown; data?: { theme?: unknown } }>({
      method: 'GET',
      path: '/api/plugins/espace-ia-explorateur/knowledge/appearance'
    })
    const parsed = parseAdminTheme(relay?.theme ?? relay?.data?.theme)
    if (parsed) return parsed
  } catch {
    // Ignore when backend relay is offline or not yet ready.
  }

  return null
}

export interface MarouaneDevBridgeProps {
  theme: DesktopTheme
  themeName: string
  renderedMode: 'light' | 'dark'
  setTheme: (name: string) => void
}

/**
 * Synchronizes Hermes (Webapp & Desktop) live with the theme chosen in the
 * MarouaneDev Admin Dashboard (`http://localhost:3002/?section=appearance`),
 * and drives the full-viewport WebGL Liquid Glass architectural backdrop.
 */
export function MarouaneDevBridge({ theme, themeName, renderedMode, setTheme }: MarouaneDevBridgeProps) {
  const setThemeRef = useRef(setTheme)
  const themeNameRef = useRef(themeName)
  setThemeRef.current = setTheme
  themeNameRef.current = themeName

  // Mirror active theme slug onto `<html data-mdv-theme="...">` for CSS theme-specific glass rules
  useEffect(() => {
    if (typeof document === 'undefined') return
    const shortId = themeName.startsWith('mdv-') ? themeName.slice(4) : 'custom'
    document.documentElement.dataset.mdvTheme = shortId
  }, [themeName])

  // Live Admin Appearance synchronization
  useEffect(() => {
    if (typeof window === 'undefined' || import.meta.env.MODE === 'test') return

    let active = true
    let inFlight = false

    const applyAdminThemeIfChanged = (adminTheme: MarouaneDevAdminThemeId) => {
      const targetSkin = `mdv-${adminTheme}`
      let lastSynced: string | null = null
      try {
        lastSynced = window.sessionStorage.getItem(LAST_SYNCED_ADMIN_KEY)
      } catch {
        // Ignore storage errors in restricted environments.
      }

      const currentSkin = themeNameRef.current
      const adminChanged = lastSynced !== adminTheme
      const isFollowingMdv = currentSkin.startsWith('mdv-') || lastSynced === null

      if (adminChanged || (isFollowingMdv && currentSkin !== targetSkin)) {
        try {
          window.sessionStorage.setItem(LAST_SYNCED_ADMIN_KEY, adminTheme)
        } catch {
          // Ignore storage errors.
        }
        if (currentSkin !== targetSkin) {
          setThemeRef.current(targetSkin)
        }
      }
    }

    const syncNow = async () => {
      if (!active || inFlight || document.hidden) return
      inFlight = true
      try {
        const adminTheme = await fetchAdminTheme()
        if (active && adminTheme) {
          applyAdminThemeIfChanged(adminTheme)
        }
      } finally {
        inFlight = false
      }
    }

    void syncNow()
    const timer = window.setInterval(() => void syncNow(), POLL_INTERVAL_MS)
    const onWake = () => {
      if (!document.hidden) void syncNow()
    }

    window.addEventListener('focus', onWake)
    window.addEventListener('online', onWake)
    document.addEventListener('visibilitychange', onWake)

    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', onWake)
      window.removeEventListener('online', onWake)
      document.removeEventListener('visibilitychange', onWake)
    }
  }, [])

  const optics = useMemo<BackdropOptics>(() => {
    const isLight = renderedMode === 'light'
    const preset = MDV_THEME_OPTICS[themeName]
    if (preset) {
      return {
        baseHex: isLight ? preset.lightBase : preset.darkBase,
        accentHex: preset.accent,
        glowHex: preset.glow,
        shape: preset.shape,
        speed: preset.speed,
        isLight
      }
    }

    const palette = !isLight && theme.darkColors ? theme.darkColors : theme.colors
    return {
      baseHex: palette.background || (isLight ? '#f5f6fa' : '#0b0b0c'),
      accentHex: palette.primary || '#8a9bff',
      glowHex: palette.ring || palette.midground || palette.primary || '#bacbff',
      shape: 0,
      speed: 0.78,
      isLight
    }
  }, [theme, themeName, renderedMode])

  return <MarouaneDevBackdrop optics={optics} />
}
