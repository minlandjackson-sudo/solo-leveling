/**
 * SOLO LEVELING - Theme Provider
 *
 * React context provider that manages theme application.
 * Applies theme CSS variables to the document root element
 * and provides smooth animated transitions between themes.
 *
 * Usage:
 * ```tsx
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 * ```
 */

import { useEffect, type ReactNode } from 'react'
import { useThemeStore } from '@/store/theme-store'
import { getThemeDefinition } from '@/config/themes'
import type { ThemeTokens } from '@/config/themes'

interface ThemeProviderProps {
  /** Child components */
  children: ReactNode
}

/**
 * Apply theme tokens as CSS custom properties on the root element.
 */
function applyThemeTokens(tokens: ThemeTokens): void {
  const root = document.documentElement
  const properties: Record<string, string> = {
    '--background': tokens.background,
    '--foreground': tokens.foreground,
    '--card': tokens.card,
    '--card-foreground': tokens.cardForeground,
    '--popover': tokens.popover,
    '--popover-foreground': tokens.popoverForeground,
    '--primary': tokens.primary,
    '--primary-foreground': tokens.primaryForeground,
    '--secondary': tokens.secondary,
    '--secondary-foreground': tokens.secondaryForeground,
    '--muted': tokens.muted,
    '--muted-foreground': tokens.mutedForeground,
    '--accent': tokens.accent,
    '--accent-foreground': tokens.accentForeground,
    '--destructive': tokens.destructive,
    '--destructive-foreground': tokens.destructiveForeground,
    '--border': tokens.border,
    '--input': tokens.input,
    '--ring': tokens.ring,
    '--radius': tokens.radius
  }

  for (const [key, value] of Object.entries(properties)) {
    root.style.setProperty(key, value)
  }
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { theme } = useThemeStore()

  useEffect(() => {
    const definition = getThemeDefinition(theme)

    // Add the theme class to root
    const root = document.documentElement

    // Remove all theme classes
    root.className = root.className
      .split(' ')
      .filter((cls) => !cls.startsWith('theme-'))
      .join(' ')

    // Add the current theme class
    root.classList.add(`theme-${theme}`)

    // Set dark/light class
    if (definition.isDark) {
      root.classList.remove('light')
      root.classList.add('dark')
      document.documentElement.style.colorScheme = 'dark'
    } else {
      root.classList.remove('dark')
      root.classList.add('light')
      document.documentElement.style.colorScheme = 'light'
    }

    // Apply the theme tokens as CSS variables
    applyThemeTokens(definition.tokens)
  }, [theme])

  return <>{children}</>
}