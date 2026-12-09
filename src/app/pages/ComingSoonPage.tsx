/**
 * Ascendant - Placeholder for features that are planned but not built yet.
 */

import type { ComponentType } from 'react'
import { Sparkles } from 'lucide-react'

export interface ComingSoonPageProps {
  title: string
  description: string
  icon?: ComponentType<{ className?: string }>
}

export function ComingSoonPage({ title, description, icon: Icon = Sparkles }: ComingSoonPageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 shadow-[0_0_40px_-10px_hsl(var(--primary))]">
        <Icon className="h-8 w-8 text-primary" />
      </div>
      <span className="mb-3 rounded-full border border-border bg-secondary/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Coming soon
      </span>
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}
