/**
 * SOLO LEVELING - AchievementCategorySection Component
 *
 * Renders a category header (icon, name, progress count) plus a grid
 * of achievement cards for that category.
 *
 * @example
 * ```tsx
 * <AchievementCategorySection category={category} achievements={items} progress={progress} />
 * ```
 */

import type { FC } from 'react'
import { Zap, BookOpen, Heart, Wallet, Briefcase, Sparkles, Trophy, EyeOff, type LucideIcon } from 'lucide-react'
import type { Achievement, AchievementCategory, AchievementProgress } from '../types'
import { AchievementCard } from './AchievementCard'

export interface AchievementCategorySectionProps {
  /** Category metadata */
  category: AchievementCategory
  /** Achievements in this category */
  achievements: Achievement[]
  /** Progress for each achievement */
  progress: Record<string, AchievementProgress>
  /** Optional class name override */
  className?: string
}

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

/**
 * A grouped section of achievements for a single category.
 */
export const AchievementCategorySection: FC<AchievementCategorySectionProps> = ({
  category,
  achievements,
  progress,
  className
}) => {
  if (achievements.length === 0) return null

  const unlocked = achievements.filter((a) => progress[a.id]?.unlocked).length
  const Icon = CATEGORY_ICONS[category.icon] ?? Trophy

  return (
    <section className={className}>
      {/* Category header */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border/60 bg-secondary/40">
          <Icon className="h-4.5 w-4.5 text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-semibold text-foreground">{category.name}</h2>
          <p className="text-xs text-muted-foreground">{category.description}</p>
        </div>
        <div className="text-right">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {unlocked}
            <span className="text-muted-foreground">/{achievements.length}</span>
          </span>
          <div className="h-1 w-16 overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${achievements.length > 0 ? (unlocked / achievements.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((achievement) => (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
            progress={progress[achievement.id]}
          />
        ))}
      </div>
    </section>
  )
}

