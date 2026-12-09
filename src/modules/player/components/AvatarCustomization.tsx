/**
 * SOLO LEVELING - AvatarCustomization Component
 *
 * Full avatar customization panel with slot selection, asset browser,
 * and preview. Supports future unlockable cosmetics.
 */

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Lock, RotateCcw, Sparkles } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useCosmetics } from '../hooks'
import { AvatarPreview } from './AvatarPreview'
import { cosmeticAssetRegistry } from '../constants/cosmetics'
import type { CosmeticAsset, CosmeticRarity } from '../types'

const RARITY_COLORS: Record<CosmeticRarity, string> = {
  common: 'border-gray-500 bg-gray-500/10',
  uncommon: 'border-green-500 bg-green-500/10',
  rare: 'border-blue-500 bg-blue-500/10',
  epic: 'border-purple-500 bg-purple-500/10',
  legendary: 'border-amber-500 bg-amber-500/10'
}

const RARITY_LABELS: Record<CosmeticRarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary'
}

export interface AvatarCustomizationProps {
  /** Whether the panel is open */
  isOpen: boolean
  /** Called when the panel closes */
  onClose: () => void
  /** Additional CSS classes */
  className?: string
}

export function AvatarCustomization({ isOpen, onClose, className }: AvatarCustomizationProps) {
  const {
    loadout,
    unlocks,
    selectedSlot,
    setSlotItem,
    resetSlot,
    resetAll,
    unlockAsset,
    selectSlot,
    toggleUnlockPanel,
    isUnlocked
  } = useCosmetics()

  const [searchQuery, setSearchQuery] = useState('')
  const [rarityFilter, setRarityFilter] = useState<CosmeticRarity | 'all'>('all')

  const slots = useMemo(() => cosmeticAssetRegistry.getSlots(), [])
  const selectedAssets = useMemo(() => {
    if (!selectedSlot) return []
    return cosmeticAssetRegistry.getBySlot(selectedSlot)
  }, [selectedSlot])

  const filteredAssets = useMemo(() => {
    let results = selectedAssets
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      results = results.filter(
        (a: CosmeticAsset) =>
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.tags.some((t: string) => t.includes(q))
      )
    }
    if (rarityFilter !== 'all') {
      results = results.filter((a: CosmeticAsset) => a.rarity === rarityFilter)
    }
    return results
  }, [selectedAssets, searchQuery, rarityFilter])

  const handleSelectAsset = (asset: CosmeticAsset) => {
    if (!isUnlocked(asset.id)) {
      unlockAsset(asset.id)
    }
    setSlotItem(asset.slot, asset.id)
  }

  const handleResetSlot = () => {
    if (selectedSlot) resetSlot(selectedSlot)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'flex h-[80vh] w-[900px] max-w-[95vw] flex-col overflow-hidden rounded-xl border border-border/50 bg-background shadow-2xl',
              className
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/30 px-5 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">Avatar Customization</h2>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex flex-1 overflow-hidden">
              {/* Slot selector sidebar */}
              <div className="flex w-40 flex-col border-r border-border/30 bg-card/30 p-2">
                <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Slots
                </p>
                <div className="flex flex-col gap-1">
                  {slots.map((slot: string) => {
                    const meta = cosmeticAssetRegistry.getSlotMeta(slot as any)
                    const equipped = loadout[slot as keyof typeof loadout]
                    return (
                      <button
                        key={slot}
                        onClick={() => selectSlot(slot as any)}
                        className={cn(
                          'flex items-center gap-2 rounded-lg px-2 py-2 text-left text-xs transition-colors',
                          selectedSlot === slot
                            ? 'bg-primary/15 text-primary'
                            : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                        )}
                      >
                        <span className="text-sm">{meta.icon}</span>
                        <span className="truncate">{meta.label}</span>
                        {equipped && (
                          <span className="ml-auto h-2 w-2 rounded-full bg-primary" />
                        )}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-auto flex flex-col gap-1">
                  <button
                    onClick={handleResetSlot}
                    disabled={!selectedSlot}
                    className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary/80 hover:text-foreground disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Slot
                  </button>
                  <button
                    onClick={resetAll}
                    className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                    Reset All
                  </button>
                </div>
              </div>

              {/* Main content */}
              <div className="flex flex-1 flex-col overflow-hidden">
                {selectedSlot ? (
                  <>
                    {/* Asset browser header */}
                    <div className="border-b border-border/30 px-5 py-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-foreground">
                          {cosmeticAssetRegistry.getSlotMeta(selectedSlot).label}
                        </h3>
                        <button
                          onClick={toggleUnlockPanel}
                          className="flex items-center gap-1 rounded-md border border-border/40 bg-secondary/50 px-2 py-1 text-[10px] font-medium text-foreground hover:bg-secondary"
                        >
                          <Sparkles className="h-3 w-3" />
                          {unlocks.unlockedIds.length} Unlocked
                        </button>
                      </div>
                      {/* Search */}
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search assets..."
                        className="mt-2 h-8 w-full rounded-md border border-border/40 bg-secondary/50 px-3 text-xs text-foreground placeholder:text-muted-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                      {/* Rarity filter */}
                      <div className="mt-2 flex gap-1">
                        {(['all', 'common', 'uncommon', 'rare', 'epic', 'legendary'] as const).map((r) => (
                          <button
                            key={r}
                            onClick={() => setRarityFilter(r)}
                            className={cn(
                              'rounded-md px-2 py-1 text-[10px] font-medium transition-colors',
                              rarityFilter === r
                                ? 'bg-primary/15 text-primary'
                                : 'text-muted-foreground hover:bg-secondary/80'
                            )}
                          >
                            {r === 'all' ? 'All' : RARITY_LABELS[r]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Asset grid */}
                    <div className="flex-1 overflow-y-auto p-4">
                      <div className="grid grid-cols-3 gap-3">
                        {filteredAssets.map((asset: CosmeticAsset) => {
                          const unlocked = isUnlocked(asset.id)
                          const equipped = loadout[selectedSlot as keyof typeof loadout] === asset.id
                          return (
                            <button
                              key={asset.id}
                              onClick={() => handleSelectAsset(asset)}
                              className={cn(
                                'flex flex-col items-center gap-2 rounded-lg border p-3 text-center transition-all',
                                equipped
                                  ? 'border-primary bg-primary/10'
                                  : unlocked
                                    ? RARITY_COLORS[asset.rarity]
                                    : 'border-border/30 bg-card/50 opacity-60',
                                !unlocked && 'cursor-not-allowed'
                              )}
                            >
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/50 text-lg">
                                {unlocked ? (
                                  asset.value ?? '📦'
                                ) : (
                                  <Lock className="h-4 w-4 text-muted-foreground/50" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="text-xs font-medium text-foreground">{asset.name}</p>
                                <p className="text-[10px] text-muted-foreground/60">{RARITY_LABELS[asset.rarity]}</p>
                              </div>
                              {equipped && (
                                <span className="text-[10px] font-medium text-primary">Equipped</span>
                              )}
                              {!unlocked && !equipped && (
                                <span className="text-[10px] font-medium text-muted-foreground/60">Locked</span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-muted-foreground">
                    <p className="text-sm">Select a slot to customize</p>
                  </div>
                )}
              </div>

              {/* Preview sidebar */}
              <div className="flex w-48 flex-col border-l border-border/30 bg-card/30 p-4">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Preview
                </p>
                <div className="flex justify-center">
                  <AvatarPreview size={120} showTitle={false} />
                </div>
                {selectedSlot && (
                  <div className="mt-3">
                    <p className="text-[10px] font-medium text-foreground">
                      {cosmeticAssetRegistry.getSlotMeta(selectedSlot).label}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60">
                      {loadout[selectedSlot] ?? 'None equipped'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
