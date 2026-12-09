/**
 * SOLO LEVELING - PlayerProfileView Component
 *
 * Read-only display of the player profile. Shows all fields
 * in a clean, organized layout with avatar, banner, and
 * grouped information sections.
 */

import { Calendar, Globe, Clock, Briefcase, GraduationCap, Quote, Target, Eye, MapPin, Award } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { usePlayer } from '../hooks'
import { COUNTRY_MAP, TIMEZONE_MAP, GENDER_LABEL_MAP } from '../constants'
import { PlayerLevelBar } from './PlayerLevelBar'
import { PlayerRankBadge } from './PlayerRankBadge'

export interface PlayerProfileViewProps {
  /** Whether to show the level bar */
  showLevel?: boolean
  /** Whether to show the rank badge */
  showRank?: boolean
  /** Additional CSS classes */
  className?: string
}

/** Formats a birthday string into a display age */
function formatAge(birthday: string): string | null {
  if (!birthday) return null
  const birth = new Date(birthday)
  if (isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return `${age} years old`
}

/** Info row component for profile details */
function InfoRow({
  icon: Icon,
  label,
  value,
  className
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null | undefined
  className?: string
}) {
  if (!value) return null
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground/60" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground/60">{label}</p>
        <p className="text-sm text-foreground">{value}</p>
      </div>
    </div>
  )
}

/** Text block component for long-form content */
function TextBlock({
  icon: Icon,
  label,
  value,
  className
}: {
  icon?: React.ComponentType<{ className?: string }>
  label: string
  value: string | null | undefined
  className?: string
}) {
  if (!value) return null
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      {Icon && <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground/60" />}
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60">
          {label}
        </p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {value}
        </p>
      </div>
    </div>
  )
}

export function PlayerProfileView({
  showLevel = true,
  showRank = true,
  className
}: PlayerProfileViewProps) {
  const { profile, isLoading, error } = usePlayer()

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        {/* Banner skeleton */}
        <div className="h-24 animate-pulse rounded-lg bg-secondary/50" />
        {/* Avatar + name skeleton */}
        <div className="flex items-center gap-4 px-1">
          <div className="h-16 w-16 animate-pulse rounded-full bg-secondary/50" />
          <div className="space-y-2">
            <div className="h-5 w-40 animate-pulse rounded bg-secondary/50" />
            <div className="h-3 w-24 animate-pulse rounded bg-secondary/30" />
          </div>
        </div>
        {/* Info skeleton */}
        <div className="space-y-2 px-1">
          <div className="h-3 w-full animate-pulse rounded bg-secondary/30" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-secondary/30" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-secondary/30" />
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className={cn('rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-center', className)}>
        <p className="text-sm font-medium text-destructive">Failed to load profile</p>
        <p className="mt-1 text-xs text-muted-foreground">{error}</p>
      </div>
    )
  }

  // Empty state
  if (!profile) {
    return (
      <div className={cn('rounded-lg border border-border/40 bg-card/50 p-8 text-center', className)}>
        <Award className="mx-auto h-10 w-10 text-muted-foreground/40" />
        <p className="mt-3 text-sm font-medium text-foreground">No Profile Yet</p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Create your hunter profile to start tracking your journey.
        </p>
      </div>
    )
  }

  const age = formatAge(profile.birthday ?? '')
  const countryLabel = profile.country
    ? COUNTRY_MAP[profile.country] ?? profile.country
    : null
  const timezoneLabel = profile.timezone
    ? TIMEZONE_MAP[profile.timezone] ?? profile.timezone
    : null
  const genderLabel = profile.gender
    ? GENDER_LABEL_MAP[profile.gender] ?? profile.gender
    : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('space-y-5', className)}
    >
      {/* Banner */}
      {profile.banner ? (
        <div className="h-24 overflow-hidden rounded-lg">
          <img
            src={profile.banner}
            alt="Profile banner"
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="h-24 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/50" />
      )}

      {/* Avatar + Name + Level */}
      <div className="flex flex-wrap items-start gap-4 px-1">
        {/* Avatar */}
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-full border-2 border-border/40 bg-secondary/50">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={profile.displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-primary/10 text-lg font-bold text-primary">
              {profile.displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Name + Rank */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-xl font-bold text-foreground">
              {profile.displayName}
            </h2>
            {showRank && profile.rank && (
              <PlayerRankBadge rankId={profile.rank.id} size="sm" />
            )}
          </div>
          {profile.username && (
            <p className="text-sm text-muted-foreground/60">@{profile.username}</p>
          )}
          {showLevel && (
            <div className="mt-2 max-w-xs">
              <PlayerLevelBar />
            </div>
          )}
        </div>
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="border-b border-border/20 pb-3 text-sm leading-relaxed text-foreground/80">
          {profile.bio}
        </p>
      )}

      {/* Details Grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        {age && (
          <InfoRow icon={Calendar} label="Age" value={age} />
        )}
        {genderLabel && (
          <InfoRow icon={Award} label="Gender" value={genderLabel} />
        )}
        {countryLabel && (
          <InfoRow icon={Globe} label="Country" value={countryLabel} />
        )}
        {timezoneLabel && (
          <InfoRow icon={Clock} label="Timezone" value={timezoneLabel} />
        )}
        {profile.occupation && (
          <InfoRow icon={Briefcase} label="Occupation" value={profile.occupation} />
        )}
        {profile.education && (
          <InfoRow icon={GraduationCap} label="Education" value={profile.education} />
        )}
      </div>

      {/* Mission & Vision */}
      <div className="space-y-4 border-t border-border/20 pt-4">
        {profile.visionStatement && (
          <TextBlock icon={Eye} label="Vision Statement" value={profile.visionStatement} />
        )}
        {profile.lifeMission && (
          <TextBlock icon={Target} label="Life Mission" value={profile.lifeMission} />
        )}
        {profile.currentFocus && (
          <TextBlock icon={MapPin} label="Current Focus" value={profile.currentFocus} />
        )}
        {profile.favoriteQuote && (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60">
              Favorite Quote
            </p>
            <blockquote className="border-l-2 border-primary/40 pl-3 text-sm italic leading-relaxed text-foreground/80">
              <Quote className="mb-1 h-3.5 w-3.5 text-primary/60" />
              {profile.favoriteQuote}
            </blockquote>
          </div>
        )}
      </div>
    </motion.div>
  )
}
