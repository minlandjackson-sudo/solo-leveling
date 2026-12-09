/**
 * Ascendant - Dashboard: a grid of live widgets
 * that can be rearranged, hidden and restored.
 */

import { useState } from 'react'
import { Check, LayoutGrid, RotateCcw } from 'lucide-react'
import { WidgetGrid } from '@/components/dashboard/WidgetGrid'
import { useXPStore } from '@/modules/player'
import { useAppearanceStore } from '@/store/appearance-store'
import { cn } from '@/utils/cn'

export function DashboardPage() {
  const dailyXP = useXPStore((s) => s.dailyXP)
  const resetWidgets = useAppearanceStore((s) => s.resetWidgets)
  const [editing, setEditing] = useState(false)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">Overview</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {dailyXP > 0
              ? `${dailyXP.toLocaleString()} XP earned today. Arrange these widgets with Customize.`
              : 'Your stats at a glance. Arrange these widgets with Customize.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {editing && (
            <button
              onClick={resetWidgets}
              className="flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-card px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          )}
          <button
            onClick={() => setEditing((value) => !value)}
            aria-pressed={editing}
            className={cn(
              'flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
              editing
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'border border-border/60 bg-card text-foreground hover:bg-secondary'
            )}
          >
            {editing ? <Check className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {editing ? 'Done' : 'Customize'}
          </button>
        </div>
      </header>

      <WidgetGrid editing={editing} />
    </div>
  )
}
