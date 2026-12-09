/**
 * Ascendant - Appearance settings: theme, layout, background and display.
 */

import { useState } from 'react'
import { Check, ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { THEME_DEFINITIONS, type ThemeDefinition } from '@/config/themes'
import { useThemeStore } from '@/store/theme-store'
import { useSettingsStore } from '@/store/settings-store'
import {
  BLEND_MODES,
  LAYOUT_OPTIONS,
  useAppearanceStore,
  type BlendMode,
  type LayoutId
} from '@/store/appearance-store'
import { toast } from '@/components/toast'
import type { Settings } from '@/types/settings'
import { cn } from '@/utils/cn'
import { SettingsSection } from './SettingsSection'
import { SettingsRow } from './SettingsRow'
import { SettingsButton, SettingsSelect, SettingsSlider, SettingsToggle } from './SettingsControls'

// -----------------------------------------------------------------------------
// Previews
// -----------------------------------------------------------------------------

/** A tiny mock of the app drawn in the theme's own colors */
function ThemePreview({ theme }: { theme: ThemeDefinition }) {
  const t = theme.tokens
  const c = (token: string, alpha = 1) => `hsl(${token} / ${alpha})`
  return (
    <div className="flex h-[72px] w-full overflow-hidden rounded-lg" style={{ background: c(t.background), border: `1px solid ${c(t.border)}` }}>
      <div className="w-5 space-y-1 p-1" style={{ borderRight: `1px solid ${c(t.border)}` }}>
        <div className="h-1.5 rounded-sm" style={{ background: c(t.primary) }} />
        <div className="h-1 rounded-sm" style={{ background: c(t.mutedForeground, 0.4) }} />
        <div className="h-1 rounded-sm" style={{ background: c(t.mutedForeground, 0.4) }} />
      </div>
      <div className="flex-1 space-y-1.5 p-1.5">
        <div className="h-1.5 w-2/3 rounded-sm" style={{ background: c(t.foreground, 0.85) }} />
        <div className="grid grid-cols-3 gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-7 rounded p-1" style={{ background: c(t.card), border: `1px solid ${c(t.border)}` }}>
              <div className="h-1 w-3/4 rounded-sm" style={{ background: c(t.mutedForeground, 0.5) }} />
              <div
                className="mt-1.5 h-1 rounded-full"
                style={{ background: `linear-gradient(90deg, ${c(t.primary)}, ${c(t.accent)})`, width: `${50 + i * 20}%` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Schematic of each layout's structure */
function LayoutPreview({ id }: { id: LayoutId }) {
  const bar = 'hsl(var(--primary) / 0.55)'
  const block = 'hsl(var(--muted-foreground) / 0.25)'
  const card = 'hsl(var(--muted-foreground) / 0.14)'
  const cards = (
    <div className="grid flex-1 grid-cols-3 gap-1 p-1.5">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="rounded-sm" style={{ background: card }} />
      ))}
    </div>
  )
  return (
    <div className="flex h-[72px] w-full overflow-hidden rounded-lg border border-border/60 bg-background">
      {id === 'classic' && (
        <>
          <div className="w-7 space-y-1 p-1" style={{ background: block }}>
            <div className="h-1.5 rounded-sm" style={{ background: bar }} />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-1 rounded-sm bg-foreground/20" />
            ))}
          </div>
          <div className="flex flex-1 flex-col">
            <div className="h-2.5 border-b border-border/60" />
            {cards}
          </div>
        </>
      )}
      {id === 'rail' && (
        <>
          <div className="flex w-3 flex-col items-center gap-1 py-1" style={{ background: block }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-1 w-1 rounded-full" style={{ background: i === 0 ? bar : 'hsl(var(--foreground) / 0.3)' }} />
            ))}
          </div>
          <div className="flex flex-1 flex-col">
            <div className="h-2.5 border-b border-border/60" />
            {cards}
          </div>
        </>
      )}
      {id === 'topnav' && (
        <div className="flex flex-1 flex-col">
          <div className="flex h-3 items-center gap-1 px-1.5" style={{ background: block }}>
            <div className="h-1 w-3 rounded-sm" style={{ background: bar }} />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-1 w-2 rounded-sm bg-foreground/25" />
            ))}
          </div>
          {cards}
        </div>
      )}
      {id === 'hud' && (
        <div className="relative flex flex-1 flex-col">
          <div className="flex h-3 items-center justify-between px-1.5" style={{ background: block }}>
            <div className="h-1 w-3 rounded-sm" style={{ background: bar }} />
            <div className="h-1 w-8 rounded-full" style={{ background: bar }} />
          </div>
          {cards}
          <div className="absolute bottom-1 left-1/2 flex h-2 w-12 -translate-x-1/2 items-center justify-center gap-0.5 rounded-sm border border-border/80 bg-card">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-0.5 w-0.5 rounded-full bg-foreground/50" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ChoiceCard({
  selected,
  onClick,
  title,
  description,
  children
}: {
  selected: boolean
  onClick: () => void
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'group relative flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-all',
        selected
          ? 'border-primary bg-primary/10 shadow-[0_0_0_1px_hsl(var(--primary))]'
          : 'border-border/50 hover:border-border hover:bg-secondary/40'
      )}
    >
      {children}
      <div className="px-0.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          {title}
          {selected && <Check className="h-3.5 w-3.5 text-primary" />}
        </div>
        <div className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">{description}</div>
      </div>
    </button>
  )
}

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export function AppearanceSettings() {
  const { settings, updateSetting } = useSettingsStore()
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)
  const layout = useAppearanceStore((s) => s.layout)
  const setLayout = useAppearanceStore((s) => s.setLayout)
  const background = useAppearanceStore((s) => s.background)
  const updateBackground = useAppearanceStore((s) => s.updateBackground)
  const resetAdjustments = useAppearanceStore((s) => s.resetBackgroundAdjustments)
  const glass = useAppearanceStore((s) => s.glass)
  const setGlass = useAppearanceStore((s) => s.setGlass)
  const [picking, setPicking] = useState(false)

  const hasImage = Boolean(background.imageUrl)

  const pickImage = async () => {
    if (!window.ascendant) return
    setPicking(true)
    try {
      const result = await window.ascendant.appearance.pickBackground()
      if (result) {
        updateBackground({ imageUrl: result.url, imageName: result.name })
        toast.success('Background updated')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message.replace(/^.*Error: /, '') : 'Could not load that image')
    } finally {
      setPicking(false)
    }
  }

  const removeImage = async () => {
    await window.ascendant?.appearance.clearBackground()
    updateBackground({ imageUrl: null, imageName: null })
  }

  return (
    <div className="space-y-6">
      <SettingsSection title="Theme" description="Color palette for the whole app">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Object.values(THEME_DEFINITIONS).map((def) => (
            <ChoiceCard
              key={def.id}
              selected={theme === def.id}
              onClick={() => {
                setTheme(def.id)
                updateSetting('theme', def.id)
              }}
              title={def.name}
              description={def.description}
            >
              <ThemePreview theme={def} />
            </ChoiceCard>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title="Layout" description="How navigation and content are arranged">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {LAYOUT_OPTIONS.map((option) => (
            <ChoiceCard
              key={option.id}
              selected={layout === option.id}
              onClick={() => setLayout(option.id)}
              title={option.name}
              description={option.description}
            >
              <LayoutPreview id={option.id} />
            </ChoiceCard>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title="Background" description="Put your own picture behind the app and blend it with the theme">
        <div className="flex items-center gap-4 py-2">
          <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-background">
            {hasImage ? (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url("${background.imageUrl}")`,
                  opacity: background.opacity / 100,
                  filter: `blur(${background.blur / 3}px) contrast(${background.contrast}%) saturate(${background.saturation}%)`,
                  mixBlendMode: background.blendMode
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[11px] text-muted-foreground">No image</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-foreground">{background.imageName ?? 'Theme background'}</div>
            <div className="text-xs text-muted-foreground">PNG, JPG, WebP, GIF or AVIF, up to 25 MB. A copy is kept in the app&rsquo;s data folder.</div>
            <div className="mt-2 flex gap-2">
              <SettingsButton onClick={pickImage} disabled={picking}>
                <span className="flex items-center gap-1.5">
                  {picking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                  {hasImage ? 'Change image' : 'Choose image'}
                </span>
              </SettingsButton>
              {hasImage && (
                <SettingsButton variant="outline" onClick={removeImage}>
                  <span className="flex items-center gap-1.5">
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </span>
                </SettingsButton>
              )}
            </div>
          </div>
        </div>

        <SettingsRow label="Opacity" description="How strongly the image shows through" disabled={!hasImage}>
          <SettingsSlider value={background.opacity} min={5} max={100} unit="%" disabled={!hasImage} onChange={(v) => updateBackground({ opacity: v })} />
        </SettingsRow>
        <SettingsRow label="Blend mode" description="How the image mixes with the theme color" disabled={!hasImage}>
          <SettingsSelect
            value={background.blendMode}
            options={BLEND_MODES}
            disabled={!hasImage}
            onChange={(v) => updateBackground({ blendMode: v as BlendMode })}
          />
        </SettingsRow>
        <SettingsRow label="Blur" description="Soften the image so text stays readable" disabled={!hasImage}>
          <SettingsSlider value={background.blur} min={0} max={20} unit="px" disabled={!hasImage} onChange={(v) => updateBackground({ blur: v })} />
        </SettingsRow>
        <SettingsRow label="Contrast" disabled={!hasImage}>
          <SettingsSlider value={background.contrast} min={50} max={150} unit="%" disabled={!hasImage} onChange={(v) => updateBackground({ contrast: v })} />
        </SettingsRow>
        <SettingsRow label="Saturation" disabled={!hasImage}>
          <SettingsSlider value={background.saturation} min={0} max={150} unit="%" disabled={!hasImage} onChange={(v) => updateBackground({ saturation: v })} />
        </SettingsRow>
        <SettingsRow label="Glass panels" description="Make cards translucent and blur what's behind them">
          <SettingsToggle checked={glass} onChange={setGlass} />
        </SettingsRow>
        <SettingsRow label="Ambient glow" description="Soft light in the theme's colors">
          <SettingsToggle checked={background.ambientGlow} onChange={(v) => updateBackground({ ambientGlow: v })} />
        </SettingsRow>
        {hasImage && (
          <div className="flex justify-end pt-2">
            <SettingsButton variant="outline" onClick={resetAdjustments}>
              Reset adjustments
            </SettingsButton>
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Display" description="Text size, spacing and motion">
        <SettingsRow label="Font size" description="Text size throughout the app">
          <SettingsSelect
            value={settings.fontSize}
            options={[
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
              { value: 'xl', label: 'Extra large' }
            ]}
            onChange={(v) => updateSetting('fontSize', v as Settings['fontSize'])}
          />
        </SettingsRow>
        <SettingsRow label="Animations" description="UI animation level">
          <SettingsSelect
            value={settings.animations}
            options={[
              { value: 'none', label: 'None' },
              { value: 'reduced', label: 'Reduced' },
              { value: 'full', label: 'Full' }
            ]}
            onChange={(v) => updateSetting('animations', v as Settings['animations'])}
          />
        </SettingsRow>
        <SettingsRow label="Compact mode" description="Reduce padding around page content">
          <SettingsToggle checked={settings.compactMode} onChange={(v) => updateSetting('compactMode', v)} />
        </SettingsRow>
        <SettingsRow label="Reduced motion" description="Minimize motion for accessibility">
          <SettingsToggle checked={settings.reducedMotion} onChange={(v) => updateSetting('reducedMotion', v)} />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}
