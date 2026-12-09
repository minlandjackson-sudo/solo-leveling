/**
 * Ascendant - Theme Configuration
 *
 * Centralized theme definitions with all design tokens.
 * Each theme defines its own set of CSS variable values (HSL format).
 * Easy to extend: just add a new entry to THEME_DEFINITIONS.
 *
 * Architecture supports unlimited future themes.
 */

import { Theme } from '@/types'

/**
 * Design tokens for a theme.
 * All values are in HSL format (without the hsl() wrapper).
 */
export interface ThemeTokens {
  /** Base surface color */
  background: string
  /** Text color on background */
  foreground: string
  /** Card surface color */
  card: string
  /** Text color on card */
  cardForeground: string
  /** Popover/dropdown surface */
  popover: string
  /** Text color on popover */
  popoverForeground: string
  /** Primary brand color */
  primary: string
  /** Text color on primary */
  primaryForeground: string
  /** Secondary surface color */
  secondary: string
  /** Text color on secondary */
  secondaryForeground: string
  /** Muted/subtle surface */
  muted: string
  /** Text color on muted */
  mutedForeground: string
  /** Accent color */
  accent: string
  /** Text color on accent */
  accentForeground: string
  /** Destructive/error color */
  destructive: string
  /** Text color on destructive */
  destructiveForeground: string
  /** Border color */
  border: string
  /** Input field border */
  input: string
  /** Focus ring color */
  ring: string
  /** Border radius */
  radius: string
}

/**
 * Complete theme definition including metadata and tokens.
 */
export interface ThemeDefinition {
  /** Theme identifier */
  id: Theme
  /** Display name */
  name: string
  /** Short description */
  description: string
  /** Whether this is a dark theme */
  isDark: boolean
  /** Design tokens */
  tokens: ThemeTokens
  /** Gradient for the app logo/title */
  gradient: string
  /** Glow effect color (for special effects) */
  glowColor: string
}

/**
 * All theme definitions.
 * To add a new theme: add a new enum value to Theme, then add a definition here.
 */
export const THEME_DEFINITIONS: Record<string, ThemeDefinition> = {
  [Theme.Obsidian]: {
    id: Theme.Obsidian,
    name: 'Obsidian',
    description: 'Near-black with an electric cyan edge. The signature Ascendant look.',
    isDark: true,
    gradient: 'from-cyan-400 to-violet-500',
    glowColor: '189 94% 53%',
    tokens: {
      background: '228 24% 4%',
      foreground: '210 25% 98%',
      card: '228 20% 7%',
      cardForeground: '210 25% 98%',
      popover: '228 20% 8%',
      popoverForeground: '210 25% 98%',
      primary: '189 94% 53%',
      primaryForeground: '228 30% 6%',
      secondary: '228 14% 13%',
      secondaryForeground: '210 25% 98%',
      muted: '228 14% 11%',
      mutedForeground: '220 10% 62%',
      accent: '252 95% 70%',
      accentForeground: '0 0% 100%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '228 14% 15%',
      input: '228 14% 19%',
      ring: '189 94% 53%',
      radius: '0.75rem'
    }
  },

  [Theme.Aurum]: {
    id: Theme.Aurum,
    name: 'Aurum',
    description: 'Deep black and polished gold. Quietly luxurious.',
    isDark: true,
    gradient: 'from-amber-300 to-yellow-600',
    glowColor: '43 96% 56%',
    tokens: {
      background: '40 12% 4%',
      foreground: '45 30% 96%',
      card: '40 10% 7%',
      cardForeground: '45 30% 96%',
      popover: '40 10% 8%',
      popoverForeground: '45 30% 96%',
      primary: '43 96% 56%',
      primaryForeground: '40 30% 6%',
      secondary: '40 8% 13%',
      secondaryForeground: '45 30% 96%',
      muted: '40 8% 11%',
      mutedForeground: '40 10% 60%',
      accent: '28 92% 60%',
      accentForeground: '40 30% 6%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '40 10% 15%',
      input: '40 10% 19%',
      ring: '43 96% 56%',
      radius: '0.75rem'
    }
  },

  [Theme.Crimson]: {
    id: Theme.Crimson,
    name: 'Crimson',
    description: 'Graphite steel with a hot red accent. Intense and focused.',
    isDark: true,
    gradient: 'from-rose-500 to-orange-500',
    glowColor: '352 90% 58%',
    tokens: {
      background: '220 8% 5%',
      foreground: '0 0% 97%',
      card: '220 7% 8%',
      cardForeground: '0 0% 97%',
      popover: '220 7% 9%',
      popoverForeground: '0 0% 97%',
      primary: '352 90% 58%',
      primaryForeground: '0 0% 100%',
      secondary: '220 6% 14%',
      secondaryForeground: '0 0% 97%',
      muted: '220 6% 12%',
      mutedForeground: '220 6% 62%',
      accent: '16 95% 58%',
      accentForeground: '0 0% 100%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '220 6% 16%',
      input: '220 6% 20%',
      ring: '352 90% 58%',
      radius: '0.75rem'
    }
  },

  [Theme.VoidViolet]: {
    id: Theme.VoidViolet,
    name: 'Void Violet',
    description: 'Deep violet void with a magenta glow.',
    isDark: true,
    gradient: 'from-violet-500 to-fuchsia-500',
    glowColor: '265 92% 68%',
    tokens: {
      background: '258 38% 5%',
      foreground: '260 30% 98%',
      card: '258 30% 8%',
      cardForeground: '260 30% 98%',
      popover: '258 30% 9%',
      popoverForeground: '260 30% 98%',
      primary: '265 92% 68%',
      primaryForeground: '0 0% 100%',
      secondary: '258 22% 14%',
      secondaryForeground: '260 30% 98%',
      muted: '258 22% 12%',
      mutedForeground: '258 12% 66%',
      accent: '316 90% 66%',
      accentForeground: '0 0% 100%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '258 22% 17%',
      input: '258 22% 21%',
      ring: '265 92% 68%',
      radius: '0.75rem'
    }
  },

  [Theme.Emerald]: {
    id: Theme.Emerald,
    name: 'Emerald',
    description: 'Black forest with a vivid emerald signal.',
    isDark: true,
    gradient: 'from-emerald-400 to-teal-500',
    glowColor: '152 76% 48%',
    tokens: {
      background: '160 28% 4%',
      foreground: '150 20% 97%',
      card: '160 20% 7%',
      cardForeground: '150 20% 97%',
      popover: '160 20% 8%',
      popoverForeground: '150 20% 97%',
      primary: '152 76% 48%',
      primaryForeground: '160 40% 5%',
      secondary: '160 14% 13%',
      secondaryForeground: '150 20% 97%',
      muted: '160 14% 11%',
      mutedForeground: '155 10% 62%',
      accent: '172 80% 45%',
      accentForeground: '160 40% 5%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '160 14% 15%',
      input: '160 14% 19%',
      ring: '152 76% 48%',
      radius: '0.75rem'
    }
  },

  [Theme.Monochrome]: {
    id: Theme.Monochrome,
    name: 'Monochrome',
    description: 'Pure black and white. Maximum contrast, zero noise.',
    isDark: true,
    gradient: 'from-white to-zinc-400',
    glowColor: '0 0% 100%',
    tokens: {
      background: '0 0% 2%',
      foreground: '0 0% 100%',
      card: '0 0% 6%',
      cardForeground: '0 0% 100%',
      popover: '0 0% 7%',
      popoverForeground: '0 0% 100%',
      primary: '0 0% 100%',
      primaryForeground: '0 0% 4%',
      secondary: '0 0% 12%',
      secondaryForeground: '0 0% 100%',
      muted: '0 0% 10%',
      mutedForeground: '0 0% 62%',
      accent: '0 0% 82%',
      accentForeground: '0 0% 4%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      border: '0 0% 16%',
      input: '0 0% 20%',
      ring: '0 0% 100%',
      radius: '0.75rem'
    }
  },

  [Theme.Arctic]: {
    id: Theme.Arctic,
    name: 'Arctic',
    description: 'Crisp white with a deep royal blue. For bright rooms.',
    isDark: false,
    gradient: 'from-blue-600 to-cyan-500',
    glowColor: '221 90% 50%',
    tokens: {
      background: '220 30% 97%',
      foreground: '224 40% 8%',
      card: '0 0% 100%',
      cardForeground: '224 40% 8%',
      popover: '0 0% 100%',
      popoverForeground: '224 40% 8%',
      primary: '221 90% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '220 25% 93%',
      secondaryForeground: '224 40% 8%',
      muted: '220 25% 94%',
      mutedForeground: '222 12% 40%',
      accent: '190 90% 38%',
      accentForeground: '0 0% 100%',
      destructive: '0 72% 50%',
      destructiveForeground: '0 0% 100%',
      border: '220 20% 87%',
      input: '220 20% 82%',
      ring: '221 90% 50%',
      radius: '0.75rem'
    }
  }
}

/** Theme used when nothing (or an unknown id) is stored */
export const DEFAULT_THEME = Theme.Obsidian

/**
 * Get a theme definition by ID.
 */
export function getThemeDefinition(theme: Theme): ThemeDefinition {
  return THEME_DEFINITIONS[theme] ?? THEME_DEFINITIONS[DEFAULT_THEME]
}

/**
 * Get all available theme IDs.
 */
export function getAvailableThemes(): Theme[] {
  return Object.values(Theme)
}

/**
 * Get all theme definitions as an array.
 */
export function getThemeList(): ThemeDefinition[] {
  return Object.values(THEME_DEFINITIONS)
}