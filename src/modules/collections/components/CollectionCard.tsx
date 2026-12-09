/**
 * SOLO LEVELING - CollectionCard Component
 *
 * Displays a single collection item: icon, name, description, rarity
 * glow, unlock status, favorite toggle, unlock hint, and future-unlock
 * badge.
 *
 * @example
 * ```tsx
 * <CollectionCard
 *   item={item}
 *   unlocked={isUnlocked(item.id)}
 *   favorite={isFavorite(item.id)}
 *   canUnlock={canUnlock(item.id)}
 *   onToggleFavorite={toggleFavorite}
 *   onUnlock={unlockItem}
 * />
 * ```
 */

import type { FC } from 'react'
import { CheckCircle2, Clock, Gift, Lock, Star } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { CollectionItem } from '../types'
import { COLLECTION_RARITY_MAP, getCollectionCategoryName } from '../constants'
import { getCollectionIcon } from './CollectionIcon'

export interface CollectionCardProps {
  /** The collection item to display */
  item: CollectionItem
  /** Whether the item is unlocked */
  unlocked: boolean
  /** Whether the item is favorited */
  favorite: boolean
  /** Whether the item can be unlocked right now */
  canUnlock: boolean
  /** Called when the favorite star is toggled */
  onToggleFavorite?: (id: string) => void
  /** Called when the item is unlocked */
  onUnlock?: (id: string) => void
  /** Optional class name override */
  className?: string
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  } catch {
    return iso
  }
}

/**
 * Card presenting a single collection item.
 */
export const CollectionCard: FC<CollectionCardProps> = ({
  item,
  unlocked,
  favorite,
  canUnlock,
  onToggleFavorite,
  onUnlock,
  className
}) => {
  const rarity = COLLECTION_RARITY_MAP[item.rarity]
  const accent = item.accent ?? rarity?.color ?? '0 0% 60%'
  const Icon = getCollectionIcon(item.icon)

  const isFutureDated = Boolean(item.unlockDate && new Date() < new Date(item.unlockDate))

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-3 rounded-lg border bg-card p-4 transition-colors',
        unlocked ? 'border-border' : 'border-border/60',
        className
      )}
      style={{
        boxShadow: unlocked ? `0 0 18px hsl(${accent} / 0.15)` : undefined,
        borderColor: unlocked ? `hsl(${accent} / 0.45)` : undefined
      }}
    >
      {/* Header row: icon + title + favorite */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md"
          style={{
            backgroundColor: `hsl(${accent} / 0.12)`,
            color: unlocked ? `hsl(${accent})` : 'hsl(240 5% 40%)'
          }}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className={cn('truncate text-sm font-semibold', unlocked ? 'text-foreground' : 'text-foreground/80')}>
              {item.name}
            </h3>
            {unlocked && (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                style={{ backgroundColor: `hsl(${accent} / 0.12)`, color: `hsl(${accent})` }}
              >
                <CheckCircle2 className="h-3 w-3" />
                Owned
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        </div>

        {/* Favorite toggle */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors',
              favorite
                ? 'text-amber-400 hover:text-amber-500'
                : 'text-muted-foreground/30 opacity-0 group-hover:opacity-100 hover:text-amber-400 hover:opacity-100'
            )}
          >
            <Star className={cn('h-4 w-4', favorite && 'fill-current')} />
          </button>
        )}
      </div>

      {/* Category + rarity chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {getCollectionCategoryName(item.category)}
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
          style={{ backgroundColor: `hsl(${accent} / 0.1)`, color: `hsl(${accent})` }}
        >
          {rarity?.name ?? item.rarity}
        </span>
      </div>

      {/* Locked state: hint or unlock action */}
      {!unlocked && (
        <div className="space-y-2 border-t border-border/50 pt-2">
          {isFutureDated ? (
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Clock className="h-3 w-3" />
              {item.unlockDate ? `Available ${formatDate(item.unlockDate)}` : 'Coming soon'}
            </div>
          ) : (
            <>
              {item.unlockHint && (
                <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-muted-foreground">
                  <Gift className="mt-0.5 h-3 w-3 shrink-0" />
                  {item.unlockHint}
                </p>
              )}
              {onUnlock && (
                <button
                  type="button"
                  onClick={() => onUnlock(item.id)}
                  disabled={!canUnlock}
                  className={cn(
                    'flex w-full items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-medium transition-colors',
                    canUnlock
                      ? 'bg-primary/10 text-primary hover:bg-primary/20'
                      : 'cursor-not-allowed text-muted-foreground/40'
                  )}
                >
                  <Lock className="h-3 w-3" />
                  {canUnlock ? 'Unlock' : 'Locked'}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

