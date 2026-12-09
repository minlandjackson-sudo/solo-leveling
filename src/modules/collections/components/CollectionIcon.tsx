/**
 * SOLO LEVELING - Collection Icon Map
 *
 * Maps catalog icon names to lucide-react components.
 * Extend this map when adding new icons to the catalog.
 */

import {
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  Compass,
  Cpu,
  Crown,
  Dog,
  DoorOpen,
  Droplets,
  Eye,
  Flame,
  Gem,
  Globe,
  Heart,
  Image,
  Landmark,
  Leaf,
  Moon,
  Music,
  Music2,
  Music3,
  Music4,
  Palette,
  ShieldCheck,
  Skull,
  Sparkle,
  Sparkles,
  Square,
  Star,
  Stars,
  Sword,
  Swords,
  User,
  VolumeX,
  Wand,
  Waves,
  Zap,
  type LucideIcon
} from 'lucide-react'

/** Map of icon names used in the collection catalog */
export const COLLECTION_ICONS: Record<string, LucideIcon> = {
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  Compass,
  Cpu,
  Crown,
  Dog,
  DoorOpen,
  Dragon: Flame,
  Droplets,
  Eye,
  Flame,
  Gem,
  Globe,
  Heart,
  Image,
  Landmark,
  Leaf,
  Moon,
  Music,
  Music2,
  Music3,
  Music4,
  Palette,
  ShieldCheck,
  Skull,
  Sparkle,
  Sparkles,
  Square,
  Star,
  Stars,
  Sword,
  Swords,
  User,
  VolumeX,
  Wand,
  Waves,
  Wolf: Dog,
  Zap
}

/** Fallback icon used when an icon name is unknown */
export const FALLBACK_ICON: LucideIcon = Gem

/** Returns the Lucide icon for a given name (or the fallback) */
export function getCollectionIcon(name?: string): LucideIcon {
  if (!name) return FALLBACK_ICON
  return COLLECTION_ICONS[name] ?? FALLBACK_ICON
}

