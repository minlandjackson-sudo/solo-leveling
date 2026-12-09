/**
 * Ascendant - Brand mark.
 *
 * The in-app version of resources/logo.svg. It follows the active theme's
 * primary color so the logo always matches the current palette.
 */

import { useId } from 'react'
import { cn } from '@/utils/cn'

export interface AscendantLogoProps {
  /** Pixel size of the square mark */
  size?: number
  /** Draw the dark rounded tile behind the mark */
  tile?: boolean
  className?: string
}

export function AscendantLogo({ size = 32, tile = true, className }: AscendantLogoProps) {
  const gradientId = useId()

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('flex-shrink-0', className)}
      role="img"
      aria-label="Ascendant"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0.85" />
          <stop offset="1" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
      {tile && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="15" className="fill-card" />
          <rect
            x="2.5"
            y="2.5"
            width="59"
            height="59"
            rx="14.5"
            fill="none"
            className="stroke-border"
          />
        </>
      )}
      <path
        d="M14 48 L32 18 L50 48"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 48 L32 34.5 L40 48"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path d="M32 6.5 L35.5 10 L32 13.5 L28.5 10 Z" fill="hsl(var(--primary))" />
    </svg>
  )
}
