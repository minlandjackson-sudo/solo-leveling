/**
 * Ascendant - Fallback for unknown routes.
 */

import { Compass } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Compass className="mb-4 h-10 w-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">This page doesn&rsquo;t exist.</p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Back to dashboard
      </button>
    </div>
  )
}
