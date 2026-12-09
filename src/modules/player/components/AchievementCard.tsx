/**
 * SOLO LEVELING - AchievementCard Component
 *
 * Displays a single achievement: title, description, category chip,
 * rarity-colored accent, difficulty, XP + coin rewards, progress bar,
 * requirement list, and unlock date.
 *
 * @example
 * ```tsx
 * <AchievementCard achievement={achievement} progress={progressEntry} />
 * ```
 */

import type { FC } from 'react'
import {
  Zap,
  Coins,
  Lock,
  CheckCircle2,
  Clock,
  Award,
  Flame,
  BookOpen,
  Timer,
  CalendarCheck,
  Briefcase,
  Wallet,
  Heart,
  Sparkles,
  Trophy,
  EyeOff,
  Gift,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/utils/cn'
import type { Achievement, AchievementProgress } from '../types'
import {
  ACHIEVEMENT_CATEGORY_MAP,
  ACHIEVEMENT_RARITY_MAP,
  ACHIEVEMENT_DIFFICULTY_MAP
} from '../constants'

export interface AchievementCardProps {
  /** The achievement to display */
  achievement: Achievement
  /** Progress for this achievement (from the store) */
  progress?: AchievementProgress
  /** Optional class name override */
  className?: string
}

const FALLBACK_ICON = Trophy

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Zap,
  BookOpen,
  Heart,
  Wallet,
  Briefcase,
  Sparkles,
  Trophy,
  EyeOff
}

const DIFFICULTY_ICONS: Record<string, LucideIcon> = {
  easy: CheckCircle2,
  normal: Timer,
  hard: Flame,
  extreme: Award
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

/**
 * Card presenting a single achievement and its progress.
 */
export const AchievementCard: FC<AchievementCardProps> = ({
  achievement,
  progress,
  className
}) => {
  const rarity = ACHIEVEMENT_RARITY_MAP[achievement.rarity]
  const difficulty = ACHIEVEMENT_DIFFICULTY_MAP[achievement.difficulty]
  const category = ACHIEVEMENT_CATEGORY_MAP[achievement.category]

  const unlocked = Boolean(progress?.unlocked)
  const percent = progress?.percent ?? 0
  const current = progress?.current ?? 0
  const target = progress?.target ?? 1

  const ColorIcon = achievement.icon
    ? CATEGORY_ICONS[achievement.icon] ?? FALLBACK_ICON
    : FALLBACK_ICON

  const DifficultyIcon = DIFFICULTY_ICONS[achievement.difficulty] ?? Timer

  const accent = unlocked ? rarity?.color ?? '45 93% 47%' : '240 5% 40%'
  const isHidden = achievement.isHidden && !unlocked

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-3 rounded-lg border bg-card p-4 transition-colors',
        unlocked ? 'border-border' : 'border-border/60 opacity-80',
        className
      )}
      style={{
        boxShadow: unlocked ? `0 0 18px hsl(${accent} / 0.15)` : undefined,
        borderColor: unlocked ? `hsl(${accent} / 0.45)` : undefined
      }}
    >
      {/* Header row: icon + title + status */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md"
          style={{
            backgroundColor: `hsl(${accent} / 0.12)`,
            color: `hsl(${accent})`
          }}
        >
          {isHidden ? <EyeOff className="h-5 w-5" /> : <ColorIcon className="h-5 w-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className={cn('truncate text-sm font-semibold', unlocked ? 'text-foreground' : 'text-foreground/80')}>
              {achievement.title}
            </h3>
            {unlocked && (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                style={{ backgroundColor: `hsl(${accent} / 0.12)`, color: `hsl(${accent})` }}
              >
                <CheckCircle2 className="h-3 w-3" />
                Unlocked
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {isHidden ? '???' : achievement.description}
          </p>
        </div>
      </div>

      {/* Category + rarity + difficulty chips */}
      {!isHidden && (
        <div className="flex flex-wrap items-center gap-1.5">
          {category && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {category.name}
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{ backgroundColor: `hsl(${accent} / 0.1)`, color: `hsl(${accent})` }}
          >
            {rarity?.name ?? achievement.rarity}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{ backgroundColor: `hsl(${difficulty?.color ?? '0 0% 60%'} / 0.1)`, color: `hsl(${difficulty?.color ?? '0 0% 60%'})` }}
          >
            <DifficultyIcon className="h-3 w-3" />
            {difficulty?.name ?? achievement.difficulty}
          </span>
        </div>
      )}

      {/* Rewards */}
      {!isHidden && (
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-primary" />
            +{achievement.xpReward} XP
          </span>
          <span className="inline-flex items-center gap-1">
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            +{achievement.coinReward} Coins
          </span>
        </div>
      )}

      {/* Progress */}
      {!isHidden && !unlocked && (
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                backgroundColor: `hsl(${accent})`,
                boxShadow: `0 0 6px hsl(${accent} / 0.5)`
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="tabular-nums">
              {current} / {target}
            </span>
            <span className="tabular-nums">{percent}%</span>
          </div>
        </div>
      )}

      {/* Requirements */}
      {!isHidden && !unlocked && progress && (
        <ul className="space-y-1 border-t border-border/50 pt-2">
          {progress.requirements.map((requirement, index) => {
            const reqCurrent = requirement.current ?? 0
            const met = reqCurrent >= requirement.target
            return (
              <li
                key={index}
                className="flex items-center justify-between text-[10px] text-muted-foreground"
              >
                <span className="inline-flex items-center gap-1">
                  {met ? (
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                  {requirement.label ?? requirement.type}
                </span>
                <span className="tabular-nums">
                  {Math.min(reqCurrent, requirement.target)} / {requirement.target}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      {/* Unlock date */}
      {unlocked && progress?.unlockedAt && (
        <div className="flex items-center gap-1 border-t border-border/50 pt-2 text-[10px] text-muted-foreground">
          <Clock className="h-3 w-3" />
          Unlocked {formatDate(progress.unlockedAt)}
        </div>
      )}

      {/* Hidden hint */}
      {isHidden && (
        <div className="flex items-center gap-1 border-t border-border/50 pt-2 text-[10px] text-muted-foreground">
          <Gift className="h-3 w-3" />
          Hidden achievement — unlock it to reveal
        </div>
      )}
    </div>
  )
}

