/**
 * SOLO LEVELING - Top Bar Theme Switcher Component
 *
 * Theme toggle button that cycles through available themes.
 * Shows current theme icon and tooltip with next theme name.
 */

import { Sun, Moon, Sparkles, Monitor, Palette } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useThemeStore } from '@/store/theme-store'
import { Theme } from '@/types'
import { THEME_DEFINITIONS } from '@/config/themes'

const THEME_ICONS: Record<string, typeof Sun> = {
  [Theme.Dark]: Moon,
  [Theme.Light]: Sun,
  [Theme.ShadowMonarch]: Sparkles,
  [Theme.Cyber]: Monitor,
  [Theme.Emerald]: Palette,
  [Theme.RoyalGold]: Palette
}

export function TopBarThemeSwitcher() {
  const { theme, toggleTheme, getNextThemeDefinition } = useThemeStore()
  const definition = THEME_DEFINITIONS[theme]
  const CurrentIcon = THEME_ICONS[theme] ?? Palette
  const nextDefinition = getNextThemeDefinition()
  const nextLabel = nextDefinition.name

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg',
        'text-muted-foreground hover:text-foreground hover:bg-secondary/80',
        'transition-all duration-200'
      )}
      title={`Switch theme to ${nextLabel}`}
      aria-label={`Current theme: ${definition?.name ?? 'Unknown'}. Click to switch to ${nextLabel}`}
    >
      <CurrentIcon className="h-4 w-4" />
    </button>
  )
}