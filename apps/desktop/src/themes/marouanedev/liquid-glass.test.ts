import { contrastRatio } from '@hermes/shared/color'
import { describe, expect, it } from 'vitest'

import { BUILTIN_THEMES, defaultSkinName, skinInShell } from '../presets'
import { isMarouaneDevTheme, MAROUANEDEV_THEMES } from './themes'

const ALL_MDV = Object.values(MAROUANEDEV_THEMES)

describe('MarouaneDev Liquid Glass themes', () => {
  it('registers all 6 MarouaneDev themes in BUILTIN_THEMES across both Classic and Portal shells', () => {
    const expected = ['mdv-obsidian', 'mdv-orbital', 'mdv-prisme', 'mdv-onyx', 'mdv-crepuscule', 'mdv-oled']
    for (const id of expected) {
      expect(BUILTIN_THEMES[id]).toBeDefined()
      expect(isMarouaneDevTheme(id)).toBe(true)
      expect(skinInShell(id, true)).toBe(true)
      expect(skinInShell(id, false)).toBe(true)
    }
    expect(defaultSkinName(true)).toBe('mdv-obsidian')
    expect(defaultSkinName(false)).toBe('mdv-obsidian')
  })

  it.each(ALL_MDV.flatMap(t => [
    [`${t.name} (light)`, t.colors],
    [`${t.name} (dark)`, t.darkColors!]
  ]))('%s keeps WCAG AA legibility (>= 4.5) on every foreground/background pair', (_label, colors) => {
    const pairs = [
      [colors.foreground, colors.background],
      [colors.cardForeground, colors.card],
      [colors.mutedForeground, colors.background],
      [colors.mutedForeground, colors.card],
      [colors.primaryForeground, colors.primary],
      [colors.popoverForeground, colors.popover],
      [colors.secondaryForeground, colors.secondary],
      [colors.destructiveForeground, colors.destructive]
    ]

    for (const [fg, bg] of pairs) {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(ALL_MDV)('$name supplies Liquid Glass optical CSS variables', theme => {
    expect(theme.customCSS).toContain('--mdv-glass-blur:')
    expect(theme.customCSS).toContain('--mdv-glass-saturation:')
    expect(theme.customCSS).toContain('--mdv-ambient-paint:')
    expect(theme.customCSS).toContain('--portal-skin-window:')
  })
})
