/**
 * Top nav layout: navigation runs across the top, content uses the full width.
 */

import { motion } from 'framer-motion'
import { APP_ROUTES } from '@/app/navigation'
import { AscendantLogo } from '@/components/brand/AscendantLogo'
import { cn } from '@/utils/cn'
import { RouteContent, ShellActions, type ShellContext } from './shell'

export function TopNavLayout({ shell }: { shell: ShellContext }) {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="chrome-surface z-40 flex h-14 shrink-0 items-center gap-4 border-b border-border/50 px-4">
        <button onClick={() => shell.go('/')} className="flex shrink-0 items-center gap-2.5" aria-label="Dashboard">
          <AscendantLogo size={30} />
          <span className="font-display text-[15px] font-semibold tracking-tight text-foreground">Ascendant</span>
        </button>

        <nav aria-label="Main navigation" className="no-scrollbar flex h-full min-w-0 flex-1 items-center gap-0.5 overflow-x-auto overflow-y-hidden">
          {APP_ROUTES.map((route) => {
            const Icon = route.icon
            const active = shell.currentRoute?.id === route.id
            return (
              <button
                key={route.id}
                onClick={() => shell.go(route.path)}
                aria-current={active ? 'page' : undefined}
                title={route.label}
                className={cn(
                  'relative flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                )}
              >
                <Icon className={cn('h-4 w-4', active && 'text-primary')} />
                {/* Icons for all pages; the label shows for the current page (and all pages on wide screens) */}
                <span className={cn(active ? 'inline' : 'hidden 2xl:inline')}>{route.label}</span>
                {active && (
                  <motion.span
                    layoutId="topnav-indicator"
                    className="absolute inset-x-2 -bottom-[10px] h-[2px] rounded-full bg-primary"
                  />
                )}
              </button>
            )
          })}
        </nav>

        <ShellActions shell={shell} />
      </header>

      <RouteContent wide />
    </div>
  )
}
