/**
 * Ascendant - App background
 *
 * Fixed layers behind the whole app:
 *   1. the theme's background color
 *   2. an optional ambient glow in the theme's colors
 *   3. the user's image, with opacity / blur / contrast / saturation,
 *      blended into the layers below with a CSS blend mode
 *   4. a soft vignette that keeps text readable at the edges
 */

import { useAppearanceStore } from '@/store/appearance-store'

export function AppBackground() {
  const background = useAppearanceStore((s) => s.background)
  const { imageUrl, opacity, blur, contrast, saturation, blendMode, ambientGlow } = background

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {ambientGlow && (
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(60rem 40rem at 85% -10%, hsl(var(--primary) / 0.13), transparent 60%)',
              'radial-gradient(50rem 36rem at -10% 110%, hsl(var(--accent) / 0.10), transparent 60%)'
            ].join(', ')
          }}
        />
      )}

      {imageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${imageUrl}")`,
            opacity: opacity / 100,
            filter: `blur(${blur}px) contrast(${contrast}%) saturate(${saturation}%)`,
            mixBlendMode: blendMode,
            // Blur bleeds transparent edges; scale up slightly to hide them
            transform: blur > 0 ? 'scale(1.06)' : undefined
          }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 40%, transparent 55%, hsl(var(--background) / 0.65) 100%)'
        }}
      />
    </div>
  )
}
