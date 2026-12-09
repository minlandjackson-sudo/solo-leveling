/**
 * SOLO LEVELING - Identity Section Definitions
 *
 * Static metadata for the 11 identity sections: id, title, description,
 * and Lucide icon name. Also exports an ordered list and a lookup map.
 */

import type { ComponentType } from 'react'
import {
  Gem,
  Scale,
  Flame,
  CloudRain,
  Swords,
  Heart,
  Target,
  BookMarked,
  Sparkles,
  ShieldX,
  Quote
} from 'lucide-react'
import type { IdentitySectionId } from '../types'

// -----------------------------------------------------------------------------
// Section Metadata
// -----------------------------------------------------------------------------

/** Metadata for a single identity section */
export interface IdentitySectionMeta {
  /** Section identifier */
  id: IdentitySectionId
  /** Display title */
  title: string
  /** Short description shown in the section header */
  description: string
  /** Lucide icon component */
  icon: ComponentType<{ className?: string }>
  /** Accent color for the section */
  color: string
}

/** Ordered list of all identity sections */
export const IDENTITY_SECTIONS: IdentitySectionMeta[] = [
  {
    id: 'core-values',
    title: 'Core Values',
    description: 'The principles that anchor your decisions and behavior.',
    icon: Gem,
    color: '#a78bfa'
  },
  {
    id: 'principles',
    title: 'Principles',
    description: 'Standards and rules you hold yourself to.',
    icon: Scale,
    color: '#f472b6'
  },
  {
    id: 'strengths',
    title: 'Strengths',
    description: 'Your natural talents and reliable capabilities.',
    icon: Flame,
    color: '#fb923c'
  },
  {
    id: 'weaknesses',
    title: 'Weaknesses',
    description: 'Awareness of your edges and areas for growth.',
    icon: CloudRain,
    color: '#60a5fa'
  },
  {
    id: 'skills',
    title: 'Skills',
    description: 'Abilities you have developed through practice.',
    icon: Swords,
    color: '#f59e0b'
  },
  {
    id: 'passions',
    title: 'Passions',
    description: 'What energizes you and brings genuine excitement.',
    icon: Heart,
    color: '#ef4444'
  },
  {
    id: 'purpose',
    title: 'Purpose',
    description: 'The deeper reason behind what you do.',
    icon: Target,
    color: '#10b981'
  },
  {
    id: 'personal-rules',
    title: 'Personal Rules',
    description: 'Non-negotiables that shape how you live each day.',
    icon: BookMarked,
    color: '#6366f1'
  },
  {
    id: 'ideal-future-self',
    title: 'Ideal Future Self',
    description: 'The person you are becoming — your north star.',
    icon: Sparkles,
    color: '#eab308'
  },
  {
    id: 'anti-identity',
    title: 'Anti Identity',
    description: 'Who you refuse to become — the boundaries of self.',
    icon: ShieldX,
    color: '#8b5cf6'
  },
  {
    id: 'identity-statements',
    title: 'Identity Statements',
    description: 'Declarations of who you are, in your own words.',
    icon: Quote,
    color: '#06b6d4'
  }
]

// -----------------------------------------------------------------------------
// Lookup Map
// -----------------------------------------------------------------------------

/** Maps a section id to its metadata */
export const IDENTITY_SECTION_MAP: Record<
  IdentitySectionId,
  IdentitySectionMeta
> = Object.fromEntries(
  IDENTITY_SECTIONS.map((s) => [s.id, s])
) as Record<IdentitySectionId, IdentitySectionMeta>

/** Returns the display title for a section id */
export function getIdentitySectionTitle(id: IdentitySectionId): string {
  return IDENTITY_SECTION_MAP[id]?.title ?? id
}

/** Returns the Lucide icon component for a section id */
export function getIdentitySectionIcon(id: IdentitySectionId) {
  return IDENTITY_SECTION_MAP[id]?.icon
}

