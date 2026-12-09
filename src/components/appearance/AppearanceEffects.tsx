/**
 * Ascendant - Appearance effects
 *
 * Applies layout, glass and display preferences to <html> as data
 * attributes and CSS variables, so plain CSS can react to them.
 * Renders nothing.
 */

import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'
import { useAppearanceStore } from '@/store/appearance-store'
import { useSettingsStore } from '@/store/settings-store'

const FONT_SIZES = { sm: '14px', md: '16px', lg: '17px', xl: '18px' } as const

export function AppearanceEffects({ children }: { children: ReactNode }) {
  const layout = useAppearanceStore((s) => s.layout)
  const glass = useAppearanceStore((s) => s.glass)
  const hasImage = useAppearanceStore((s) => Boolean(s.background.imageUrl))
  const fontSize = useSettingsStore((s) => s.settings.fontSize)
  const compact = useSettingsStore((s) => s.settings.compactMode)
  const animations = useSettingsStore((s) => s.settings.animations)
  const reducedMotion = useSettingsStore((s) => s.settings.reducedMotion)

  const motion = reducedMotion ? 'reduced' : animations

  useEffect(() => {
    const root = document.documentElement
    root.dataset.layout = layout
    root.dataset.glass = String(glass)
    root.dataset.compact = String(compact)
    root.dataset.motion = motion

    // Chrome (sidebar / top bar) frosts over an image; cards only in glass mode
    root.style.setProperty('--chrome-alpha', glass ? '0.55' : hasImage ? '0.78' : '1')
    root.style.setProperty('--chrome-blur', glass || hasImage ? '18px' : '0px')
    root.style.setProperty('--surface-alpha', glass ? '0.62' : hasImage ? '0.9' : '1')
    root.style.setProperty('--app-font-size', FONT_SIZES[fontSize] ?? FONT_SIZES.md)
  }, [layout, glass, hasImage, compact, motion, fontSize])

  return (
    <MotionConfig reducedMotion={motion === 'full' ? 'never' : 'always'}>{children}</MotionConfig>
  )
}
