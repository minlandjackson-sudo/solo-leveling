/**
 * SOLO LEVELING - AchievementsPage
 *
 * Main achievements overview page. Initializes the achievement engine
 * on mount and renders the overview stats plus per-category sections.
 *
 * Route: /achievements
 */

import type { FC } from 'react'
import { useEffect, useMemo } from 'react'
import { useAchievements } from '../hooks'
import { ACHIEVEMENT_CATEGORIES } from '../constants'
import { AchievementsOverview } from '../components/AchievementsOverview'
import { AchievementCategorySection } from '../components/AchievementCategorySection'

/**
 * Achievements page: overview stats + category sections.
 */
const AchievementsPage: FC = () => {
  const {
    achievements,
    progress,
    unlockedCount,
    totalCount,
    coins,
    totalXPEarned,
    recentUnlocks,
    initialize
  } = useAchievements()

  useEffect(() => {
    initialize()
  }, [initialize])

  const visibleAchievements = useMemo(
    () => achievements.filter((a) => !a.isHidden || progress[a.id]?.unlocked),
    [achievements, progress]
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Achievements</h1>
        <p className="text-muted-foreground">
          Track your feats, earn XP and coins, and reveal hidden trophies.
        </p>
      </div>

      <AchievementsOverview
        unlockedCount={unlockedCount}
        totalCount={totalCount}
        coins={coins}
        totalXPEarned={totalXPEarned}
        recentUnlocks={recentUnlocks}
      />

      {visibleAchievements.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="text-lg text-muted-foreground">No achievements registered yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Register achievements via <code className="rounded bg-secondary/60 px-1.5 py-0.5 text-xs">achievementEngine.registerAchievement(...)</code>.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {ACHIEVEMENT_CATEGORIES.map((category) => {
            const categoryAchievements = visibleAchievements.filter(
              (a) => a.category === category.id
            )
            if (categoryAchievements.length === 0) return null
            return (
              <AchievementCategorySection
                key={category.id}
                category={category}
                achievements={categoryAchievements}
                progress={progress}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AchievementsPage

