/**
 * Ascendant - Shown when the local database could not be opened, so the app
 * never looks frozen: it says what went wrong and offers a retry.
 */

import { useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { useCoreStore } from '@/store/core-store'
import { Button } from '@/components/ui/Button'

export function DatabaseErrorBanner() {
  const error = useCoreStore((s) => s.error)
  const retry = useCoreStore((s) => s.retry)
  const [retrying, setRetrying] = useState(false)

  if (!error) return null

  return (
    <div role="alert" className="fixed inset-x-0 top-3 z-[90] flex justify-center px-4">
      <div className="flex max-w-2xl items-start gap-3 rounded-xl border border-destructive/50 bg-popover px-4 py-3 shadow-2xl">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Ascendant couldn&rsquo;t open its data</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Your quests, habits and XP can&rsquo;t load right now. Try again, or restart the app. Details: {error}
          </p>
        </div>
        <Button
          size="sm"
          variant="primary"
          disabled={retrying}
          onClick={async () => {
            setRetrying(true)
            await retry()
            setRetrying(false)
          }}
        >
          <RefreshCw className={retrying ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} /> Try again
        </Button>
      </div>
    </div>
  )
}
