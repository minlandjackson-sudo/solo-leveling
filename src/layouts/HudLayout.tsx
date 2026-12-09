/**
 * HUD layout: a command-center frame. A status strip with live level,
 * rank and XP on top, a floating dock for navigation at the bottom, and
 * corner-bracketed panels (see `html[data-layout='hud']` in globals.css).
 */

import { useEffect, useState } from 'react'
import { Settings } from 'lucide-react'
import { APP_ROUTES } from '@/app/navigation'
import { AscendantLogo } from '@/components/brand/AscendantLogo'
import { useLevelingStore, useXPStore } from '@/modules/player'
import { IconNavButton, RouteContent, ShellActions, type ShellContext } from './shell'

function useClock(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

function StatusStrip() {
  const levelInfo = useLevelingStore((s) => s.levelInfo)
  const rank = useLevelingStore((s) => s.rankInfo.current)
  const dailyXP = useXPStore((s) => s.dailyXP)
  const now = useClock()
  const percent = Math.round(levelInfo.progress * 100)

  return (
    <div className="hidden items-center gap-5 lg:flex">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">LVL</span>
        <span className="font-display text-lg font-bold leading-none text-foreground">{levelInfo.level}</span>
      </div>

      <div className="w-44">
        <div className="mb-1 flex justify-between font-mono text-[10px] text-muted-foreground">
          <span>
            {levelInfo.currentLevelXP.toLocaleString()} / {levelInfo.xpToNextLevel.toLocaleString()} XP
          </span>
          <span>{percent}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div
        className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold"
        style={{ borderColor: `hsl(${rank.rankColor} / 0.5)`, color: `hsl(${rank.rankColor})` }}
        title={rank.name}
      >
        {rank.badge.label}
      </div>

      <div className="font-mono text-[11px] text-muted-foreground">
        <span className="text-primary">+{dailyXP}</span> XP today
      </div>

      <div className="h-5 w-px bg-border/60" />

      <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
        {now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
        <span className="ml-2 text-foreground">
          {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  )
}

export function HudLayout({ shell }: { shell: ShellContext }) {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="chrome-surface z-40 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border/50 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={() => shell.go('/')} aria-label="Dashboard">
            <AscendantLogo size={30} />
          </button>
          <div className="min-w-0">
            <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-primary">Command center</div>
            <div className="truncate font-display text-sm font-semibold text-foreground">{shell.pageTitle}</div>
          </div>
        </div>

        <StatusStrip />

        <ShellActions shell={shell} compactSearch />
      </header>

      {/* Bottom padding leaves room for the dock */}
      <div className="flex min-h-0 flex-1 flex-col pb-20">
        <RouteContent wide />
      </div>

      <nav
        aria-label="Main navigation"
        className="chrome-surface panel fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-2xl px-3 py-2"
        style={{ backgroundColor: 'hsl(var(--card) / 0.85)', backdropFilter: 'blur(18px) saturate(140%)' }}
      >
        {APP_ROUTES.map((route, index) => (
          <div key={route.id} className="flex items-center">
            {index > 0 && APP_ROUTES[index - 1].section !== route.section && (
              <div className="mx-1.5 h-6 w-px bg-border/60" />
            )}
            <IconNavButton
              route={route}
              active={shell.currentRoute?.id === route.id}
              onClick={() => shell.go(route.path)}
              labelSide="top"
            />
          </div>
        ))}
        <div className="mx-1.5 h-6 w-px bg-border/60" />
        <button
          onClick={shell.openSettings}
          aria-label="Settings"
          title="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Settings className="h-[18px] w-[18px]" />
        </button>
      </nav>
    </div>
  )
}
