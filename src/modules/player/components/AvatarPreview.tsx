/**
 * SOLO LEVELING - AvatarPreview Component
 *
 * Renders the player's avatar with equipped cosmetics:
 * portrait, background, frame, accessories, pet, weapon, mount, title.
 * Designed to support future cosmetic unlocks.
 */

import { useMemo } from 'react'
import { cn } from '@/utils/cn'
import { useCosmetics } from '../hooks'
import { cosmeticAssetRegistry } from '../constants/cosmetics'
import type { CosmeticSlot } from '../types'

export interface AvatarPreviewProps {
  /** Size in pixels */
  size?: number
  /** Additional CSS classes */
  className?: string
  /** Whether to show the title below the avatar */
  showTitle?: boolean
  /** Whether to show slot labels */
  showSlotLabels?: boolean
  /** Called when a slot is clicked */
  onSlotClick?: (slot: CosmeticSlot) => void
}

export function AvatarPreview({
  size = 200,
  className,
  showTitle = true,
  showSlotLabels = false,
  onSlotClick
}: AvatarPreviewProps) {
  const { loadout, isUnlocked } = useCosmetics()

  const equippedAssets = useMemo(() => {
    const assets: Record<string, string> = {}
    for (const [slot, assetId] of Object.entries(loadout)) {
      if (assetId && isUnlocked(assetId)) {
        const asset = cosmeticAssetRegistry.getById(assetId)
        if (asset) assets[slot] = asset.value ?? ''
      }
    }
    return assets
  }, [loadout, isUnlocked])

  const titleText = loadout.title
  const frameValue = equippedAssets.frame
  const accessoryValue = equippedAssets.accessory
  const petValue = equippedAssets.pet
  const weaponValue = equippedAssets.weapon
  const mountValue = equippedAssets.mount

  const frameStyle: React.CSSProperties = frameValue
    ? { boxShadow: `0 0 0 4px ${frameValue === 'gold' ? '#fbbf24' : frameValue === 'shadow' ? '#7c3aed' : 'transparent'}, 0 0 20px rgba(0,0,0,0.5)` }
    : {}

  return (
    <div
      className={cn('relative inline-flex flex-col items-center', className)}
      style={{ width: size, height: size + (showTitle && titleText ? 40 : 0) }}
    >
      {/* Avatar container */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          width: size,
          height: size,
          background: equippedAssets.background ?? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          ...frameStyle
        }}
      >
        {/* Portrait */}
        {equippedAssets.portrait ? (
          <img
            src={equippedAssets.portrait}
            alt="Avatar portrait"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-white/30">
            ?
          </div>
        )}

        {/* Accessory overlay */}
        {accessoryValue && (
          <div className="absolute inset-0 flex items-end justify-center pb-2">
            <span className="text-2xl opacity-80">{accessoryValue}</span>
          </div>
        )}

        {/* Pet overlay */}
        {petValue && (
          <div className="absolute bottom-2 right-2 text-2xl opacity-80">
            {petValue}
          </div>
        )}

        {/* Weapon overlay */}
        {weaponValue && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl opacity-70">{weaponValue}</span>
          </div>
        )}

        {/* Mount overlay */}
        {mountValue && (
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-3xl opacity-80">
            {mountValue}
          </div>
        )}

        {/* Slot labels (debug/editor mode) */}
        {showSlotLabels && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/50 text-[10px] text-white/70">
            {Object.entries(loadout).map(([slot, assetId]) => (
              <button
                key={slot}
                onClick={() => onSlotClick?.(slot as CosmeticSlot)}
                className="rounded border border-white/20 px-1.5 py-0.5 hover:bg-white/10"
              >
                {slot}: {assetId ?? 'none'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Title */}
      {showTitle && titleText && (
        <div className="mt-2 rounded-full bg-primary/20 px-3 py-1">
          <span className="text-xs font-semibold text-primary">{titleText}</span>
        </div>
      )}
    </div>
  )
}
