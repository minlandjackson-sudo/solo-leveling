/**
 * Ascendant - Dashboard widgets.
 *
 * Every widget reads live data from the existing stores. Their size and
 * order are declared in widget-registry.ts.
 */

import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Coins, Sparkles, Swords, Trophy, Zap } from 'lucide-react'
import { APP_ROUTES } from '@/app/navigation'
import { useAchievements, useLeveling, usePlayer, useXP } from '@/modules/player'
import { useCampaigns } from '@/modules/campaigns'
import { cn } from '@/utils/cn'

// -----------------------------------------------------------------------------
// Building blocks
// -----------------------------------------------------------------------------

export function WidgetHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h3 className="panel-title">{title}</h3>
      {action}
    </div>
  )
}

export function OpenLink({ to, label = 'Open' }: { to: string; label?: string }) {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate(to)}
      className="widget-action flex items-center gap-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      {label}
      <ArrowUpRight className="h-3 w-3" />
    </button>
  )
}

function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-secondary', className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-700"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  )
}

function Ring({ value, size = 76, children }: { value: number; size?: number; children?: ReactNode }) {
  const stroke = 7
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-secondary" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="hsl(var(--primary))"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.max(0, Math.min(1, value)))}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

function relativeTime(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

// -----------------------------------------------------------------------------
// Widgets
// -----------------------------------------------------------------------------

export function LevelWidget() {
  const { levelInfo, playerClass, nextClass } = useLeveling()
  const percent = Math.round(levelInfo.progress * 100)

  return (
    <>
      <WidgetHeader title="Level" action={<OpenLink to="/player/leveling" label="Leveling" />} />
      <div className="flex items-end gap-5">
        <div className="font-display text-6xl font-bold leading-none tracking-tight text-gradient-primary">
          {levelInfo.level}
        </div>
        <div className="mb-1 min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">{playerClass.name}</div>
          <div className="text-xs text-muted-foreground">
            {levelInfo.isMaxLevel
              ? 'Maximum level reached'
              : nextClass
                ? `${nextClass.name} at level ${nextClass.minLevel}`
                : 'Top class reached'}
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-xs">
          <span className="font-mono text-muted-foreground">
            {levelInfo.currentLevelXP.toLocaleString()} / {levelInfo.xpToNextLevel.toLocaleString()} XP
          </span>
          <span className="font-mono font-semibold text-foreground">{percent}%</span>
        </div>
        <ProgressBar value={percent} />
        <div className="mt-2 text-xs text-muted-foreground">
          {(levelInfo.xpToNextLevel - levelInfo.currentLevelXP).toLocaleString()} XP to level {levelInfo.level + 1}
          <span className="mx-1.5 text-border">•</span>
          {levelInfo.totalXP.toLocaleString()} XP total
        </div>
      </div>
    </>
  )
}

export function RankWidget() {
  const { rankInfo } = useLeveling()
  const { current, next, progress } = rankInfo

  return (
    <>
      <WidgetHeader title="Rank" />
      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 font-display text-xl font-bold"
          style={{
            borderColor: `hsl(${current.rankColor} / 0.6)`,
            color: `hsl(${current.rankColor})`,
            background: `hsl(${current.rankColor} / 0.1)`,
            boxShadow: `0 0 28px -8px hsl(${current.rankColor} / 0.6)`
          }}
        >
          {current.badge.label}
        </div>
        <div className="min-w-0">
          <div className="truncate font-semibold text-foreground">{current.name}</div>
          <div className="line-clamp-2 text-xs text-muted-foreground">{current.description}</div>
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span>{next ? `Next: ${next.name}` : 'Highest rank'}</span>
          {next && <span className="font-mono">Lv {next.minLevel}</span>}
        </div>
        <ProgressBar value={next ? progress * 100 : 100} />
      </div>
    </>
  )
}

export function XPWidget() {
  const { dailyXP, weeklyXP, monthlyXP, lifetimeXP } = useXP()
  const tiles = [
    { label: 'Today', value: dailyXP, highlight: true },
    { label: 'This week', value: weeklyXP },
    { label: 'This month', value: monthlyXP },
    { label: 'Lifetime', value: lifetimeXP }
  ]

  return (
    <>
      <WidgetHeader title="XP earned" />
      <div className="grid grid-cols-2 gap-2">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-lg border border-border/50 bg-secondary/40 px-3 py-2.5">
            <div className="text-[11px] text-muted-foreground">{tile.label}</div>
            <div
              className={cn(
                'mt-0.5 font-display text-xl font-bold tabular-nums',
                tile.highlight ? 'text-primary' : 'text-foreground'
              )}
            >
              {tile.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function ActivityWidget() {
  const { history } = useXP()
  const recent = history.slice(0, 5)

  return (
    <>
      <WidgetHeader title="Recent activity" action={<OpenLink to="/timeline" label="Timeline" />} />
      {recent.length === 0 ? (
        <div className="flex h-[148px] flex-col items-center justify-center rounded-lg border border-dashed border-border/60 text-center">
          <Zap className="mb-2 h-5 w-5 text-muted-foreground" />
          <div className="text-sm font-medium text-foreground">No XP earned yet</div>
          <div className="mt-0.5 text-xs text-muted-foreground">Everything you earn will be listed here.</div>
        </div>
      ) : (
        <ul className="divide-y divide-border/40">
          {recent.map(({ transaction }) => (
            <li key={transaction.id} className="flex items-center gap-3 py-2.5 first:pt-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Zap className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-foreground">{transaction.reason || transaction.source.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {transaction.source.name} · {relativeTime(transaction.createdAt)}
                </div>
              </div>
              <div
                className={cn(
                  'font-mono text-sm font-semibold tabular-nums',
                  transaction.amount >= 0 ? 'text-primary' : 'text-destructive'
                )}
              >
                {transaction.amount >= 0 ? '+' : ''}
                {transaction.amount}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function AchievementsWidget() {
  const { unlockedCount, totalCount, completionPercent, coins, initialize } = useAchievements()

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <>
      <WidgetHeader title="Achievements" action={<OpenLink to="/achievements" />} />
      <div className="flex items-center gap-4">
        <Ring value={completionPercent / 100}>
          <span className="font-display text-base font-bold text-foreground">{Math.round(completionPercent)}%</span>
        </Ring>
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Trophy className="h-4 w-4 text-primary" />
            <span className="font-semibold tabular-nums">{unlockedCount}</span>
            <span className="text-muted-foreground">of {totalCount}</span>
          </div>
          <div className="flex items-center gap-2 text-foreground">
            <Coins className="h-4 w-4 text-primary" />
            <span className="font-semibold tabular-nums">{coins.toLocaleString()}</span>
            <span className="text-muted-foreground">coins</span>
          </div>
        </div>
      </div>
    </>
  )
}

export function CampaignsWidget() {
  const { campaigns, progress } = useCampaigns()
  const active = campaigns.filter((c) => c.status === 'active').slice(0, 3)

  return (
    <>
      <WidgetHeader title="Campaigns" action={<OpenLink to="/campaigns" />} />
      <div className="mb-3 flex gap-4 text-xs text-muted-foreground">
        <span>
          <span className="font-display text-lg font-bold text-foreground">{progress.active}</span> active
        </span>
        <span>
          <span className="font-display text-lg font-bold text-foreground">{progress.completed}</span> done
        </span>
      </div>
      {active.length === 0 ? (
        <div className="text-xs text-muted-foreground">No active campaigns. Start one to track a long-term goal.</div>
      ) : (
        <ul className="space-y-1.5">
          {active.map((campaign) => (
            <li key={campaign.id} className="flex items-center gap-2 text-sm text-foreground">
              <Swords className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">{campaign.title}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function ProfileWidget() {
  const { profile } = usePlayer()
  const { playerClass, prestige } = useLeveling()
  const name = profile?.displayName || 'Player'
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
      <WidgetHeader title="Character" action={<OpenLink to="/player" label="Profile" />} />
      <div className="flex items-center gap-4">
        {profile?.avatar ? (
          <img src={profile.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent font-display text-lg font-bold text-primary-foreground">
            {initials}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-lg font-semibold text-foreground">{name}</div>
          <div className="text-xs text-muted-foreground">
            {playerClass.name}
            {prestige.level > 0 && ` · Prestige ${prestige.level}`}
          </div>
          {profile?.bio && <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{profile.bio}</p>}
        </div>
      </div>
      {!profile && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Set up your profile to personalize Ascendant.
        </div>
      )}
    </>
  )
}

export function JumpWidget() {
  const navigate = useNavigate()
  const routes = APP_ROUTES.filter((route) => route.id !== 'dashboard' && route.id !== 'home' && !route.badge)

  return (
    <>
      <WidgetHeader title="Jump to" />
      <div className="grid grid-cols-4 gap-2">
        {routes.map((route) => {
          const Icon = route.icon
          return (
            <button
              key={route.id}
              onClick={() => navigate(route.path)}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-border/40 bg-secondary/30 px-2 py-3 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{route.label}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
