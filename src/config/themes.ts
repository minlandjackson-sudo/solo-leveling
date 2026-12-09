/**
 * SOLO LEVELING - Theme Configuration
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
  [Theme.Dark]: {
    id: Theme.Dark,
    name: 'Dark',
    description: 'Default dark theme',
    isDark: true,
    gradient: 'from-violet-500 to-fuchsia-500',
    glowColor: '265 89% 66%',
    tokens: {
      background: '240 10% 4%',
      foreground: '0 0% 98%',
      card: '240 10% 6%',
      cardForeground: '0 0% 98%',
      popover: '240 10% 6%',
      popoverForeground: '0 0% 98%',
      primary: '265 89% 66%',
      primaryForeground: '0 0% 100%',
      secondary: '240 5% 14%',
      secondaryForeground: '0 0% 98%',
      muted: '240 5% 14%',
      mutedForeground: '240 5% 65%',
      accent: '265 89% 66%',
      accentForeground: '0 0% 100%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '240 5% 14%',
      input: '240 5% 18%',
      ring: '265 89% 66%',
      radius: '0.5rem'
    }
  },

  [Theme.Light]: {
    id: Theme.Light,
    name: 'Light',
    description: 'Clean light theme',
    isDark: false,
    gradient: 'from-violet-500 to-fuchsia-500',
    glowColor: '265 89% 56%',
    tokens: {
      background: '0 0% 100%',
      foreground: '240 10% 4%',
      card: '0 0% 100%',
      cardForeground: '240 10% 4%',
      popover: '0 0% 100%',
      popoverForeground: '240 10% 4%',
      primary: '265 89% 56%',
      primaryForeground: '0 0% 100%',
      secondary: '240 5% 96%',
      secondaryForeground: '240 10% 4%',
      muted: '240 5% 96%',
      mutedForeground: '240 5% 40%',
      accent: '265 89% 96%',
      accentForeground: '265 89% 56%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '240 5% 90%',
      input: '240 5% 90%',
      ring: '265 89% 56%',
      radius: '0.5rem'
    }
  },

  [Theme.ShadowMonarch]: {
    id: Theme.ShadowMonarch,
    name: 'Shadow Monarch',
    description: 'Dark purple theme inspired by the Shadow Monarch',
    isDark: true,
    gradient: 'from-purple-700 via-violet-600 to-purple-500',
    glowColor: '270 95% 60%',
    tokens: {
      background: '260 15% 3%',
      foreground: '270 10% 95%',
      card: '260 15% 5%',
      cardForeground: '270 10% 95%',
      popover: '260 15% 5%',
      popoverForeground: '270 10% 95%',
      primary: '270 95% 60%',
      primaryForeground: '0 0% 100%',
      secondary: '270 15% 12%',
      secondaryForeground: '270 10% 95%',
      muted: '270 15% 10%',
      mutedForeground: '270 10% 55%',
      accent: '280 80% 60%',
      accentForeground: '0 0% 100%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '270 15% 12%',
      input: '270 15% 16%',
      ring: '270 95% 60%',
      radius: '0.5rem'
    }
  },

  [Theme.Cyber]: {
    id: Theme.Cyber,
    name: 'Cyber',
    description: 'Neon cyberpunk theme with cyan accents',
    isDark: true,
    gradient: 'from-cyan-500 via-blue-500 to-purple-600',
    glowColor: '180 100% 50%',
    tokens: {
      background: '240 20% 8%',
      foreground: '180 10% 95%',
      card: '240 20% 10%',
      cardForeground: '180 10% 95%',
      popover: '240 20% 10%',
      popoverForeground: '180 10% 95%',
      primary: '180 100% 50%',
      primaryForeground: '240 20% 8%',
      secondary: '240 15% 16%',
      secondaryForeground: '180 10% 95%',
      muted: '240 15% 14%',
      mutedForeground: '180 10% 55%',
      accent: '160 100% 50%',
      accentForeground: '240 20% 8%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '240 15% 18%',
      input: '240 15% 22%',
      ring: '180 100% 50%',
      radius: '0.25rem'
    }
  },

  [Theme.Emerald]: {
    id: Theme.Emerald,
    name: 'Emerald',
    description: 'Nature-inspired green theme',
    isDark: true,
    gradient: 'from-emerald-500 via-green-500 to-teal-500',
    glowColor: '160 84% 39%',
    tokens: {
      background: '160 20% 6%',
      foreground: '150 10% 95%',
      card: '160 20% 8%',
      cardForeground: '150 10% 95%',
      popover: '160 20% 8%',
      popoverForeground: '150 10% 95%',
      primary: '160 84% 39%',
      primaryForeground: '0 0% 100%',
      secondary: '160 15% 14%',
      secondaryForeground: '150 10% 95%',
      muted: '160 15% 12%',
      mutedForeground: '150 10% 55%',
      accent: '140 70% 50%',
      accentForeground: '0 0% 100%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '160 15% 16%',
      input: '160 15% 20%',
      ring: '160 84% 39%',
      radius: '0.5rem'
    }
  },

  [Theme.RoyalGold]: {
    id: Theme.RoyalGold,
    name: 'Royal Gold',
    description: 'Luxurious gold and amber theme',
    isDark: true,
    gradient: 'from-amber-500 via-yellow-500 to-orange-500',
    glowColor: '45 100% 50%',
    tokens: {
      background: '30 15% 6%',
      foreground: '45 10% 95%',
      card: '30 15% 8%',
      cardForeground: '45 10% 95%',
      popover: '30 15% 8%',
      popoverForeground: '45 10% 95%',
      primary: '45 100% 50%',
      primaryForeground: '30 15% 6%',
      secondary: '35 15% 14%',
      secondaryForeground: '45 10% 95%',
      muted: '35 15% 12%',
      mutedForeground: '45 10% 55%',
      accent: '35 100% 60%',
      accentForeground: '30 15% 6%',
      destructive: '0 72% 51%',
      destructiveForeground: '0 0% 98%',
      border: '35 15% 16%',
      input: '35 15% 20%',
      ring: '45 100% 50%',
      radius: '0.5rem'
    }
  }
}

/**
 * Get a theme definition by ID.
 */
export function getThemeDefinition(theme: Theme): ThemeDefinition {
  return THEME_DEFINITIONS[theme] ?? THEME_DEFINITIONS[Theme.Dark]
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