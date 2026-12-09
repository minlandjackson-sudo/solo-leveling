/**
 * SOLO LEVELING - Feature Flags
 *
 * Central feature flag registry built from the static FEATURE_FLAGS in
 * app.config.ts, extended with runtime override capability.
 *
 * Design:
 * - Static defaults come from `FEATURE_FLAGS` (app.config.ts)
 * - Runtime overrides live in a `Record<FeatureFlagId, boolean>` map
 * - `isFeatureEnabled()` resolves static + override
 * - `setFeatureFlag()` enables runtime toggling (e.g. dev console)
 * - React hooks (`useFeatureFlag`, `useFeatureFlags`) provide reactivity
 *   via a lightweight subscriber pattern
 */

import { useSyncExternalStore } from 'react'
import { FEATURE_FLAGS } from './app.config'
import type { FeatureFlagDefinition, FeatureFlagId } from '@/types/config'
import { FEATURE_FLAG_IDS } from '@/types/config'

// -----------------------------------------------------------------------------
// Registry
// -----------------------------------------------------------------------------

/** Descriptors for every tracked feature flag */
export const FEATURE_FLAG_DEFINITIONS: Record<FeatureFlagId, FeatureFlagDefinition> = {
  aiMentor: {
    id: 'aiMentor',
    label: 'AI Mentor',
    description: 'Personal AI guidance system',
    defaultValue: FEATURE_FLAGS.aiMentor,
    mutable: true
  },
  cloudSync: {
    id: 'cloudSync',
    label: 'Cloud Sync',
    description: 'Cloud synchronization (future feature)',
    defaultValue: FEATURE_FLAGS.cloudSync,
    mutable: true
  },
  plugins: {
    id: 'plugins',
    label: 'Plugins',
    description: 'Plugin ecosystem (future feature)',
    defaultValue: FEATURE_FLAGS.plugins,
    mutable: true
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics',
    description: 'Usage analytics collection',
    defaultValue: FEATURE_FLAGS.analytics,
    mutable: true
  },
  achievements: {
    id: 'achievements',
    label: 'Achievements',
    description: 'Achievement system',
    defaultValue: FEATURE_FLAGS.achievements,
    mutable: true
  },
  inventory: {
    id: 'inventory',
    label: 'Inventory',
    description: 'Player inventory system',
    defaultValue: FEATURE_FLAGS.inventory,
    mutable: true
  }
}

// -----------------------------------------------------------------------------
// Runtime Overrides + Subscribers
// -----------------------------------------------------------------------------

/** Runtime overrides. Keys not present fall back to static defaults. */
let runtimeOverrides: Partial<Record<FeatureFlagId, boolean>> = {}

/** Subscribers for flag changes */
type FlagListener = () => void
const listeners = new Set<FlagListener>()

/** Notify all subscribers that flags changed */
function notifyFlagChange(): void {
  listeners.forEach((l) => l())
}

// -----------------------------------------------------------------------------
// API
// -----------------------------------------------------------------------------

/**
 * Returns the effective value of a feature flag.
 * Runtime overrides take precedence over static defaults.
 */
export function isFeatureEnabled(flag: FeatureFlagId): boolean {
  const override = runtimeOverrides[flag]
  if (override !== undefined) return override
  return FEATURE_FLAG_DEFINITIONS[flag]?.defaultValue ?? false
}

/**
 * Toggles a feature flag at runtime.
 * Pass `undefined` to clear the override and fall back to the default.
 */
export function setFeatureFlag(flag: FeatureFlagId, value: boolean): void {
  runtimeOverrides = { ...runtimeOverrides, [flag]: value }
  notifyFlagChange()
}

/** Sets multiple feature flags at once */
export function setFeatureFlags(values: Partial<Record<FeatureFlagId, boolean>>): void {
  runtimeOverrides = { ...runtimeOverrides, ...values }
  notifyFlagChange()
}

/** Clears a single runtime override (falls back to default) */
export function clearFeatureFlag(flag: FeatureFlagId): void {
  const { [flag]: _removed, ...rest } = runtimeOverrides
  runtimeOverrides = rest
  notifyFlagChange()
}

/** Clears all runtime overrides */
export function resetFeatureFlags(): void {
  runtimeOverrides = {}
  notifyFlagChange()
}

/** Returns all effective feature flag values */
export function getAllFeatureFlags(): Record<FeatureFlagId, boolean> {
  const result = {} as Record<FeatureFlagId, boolean>
  for (const id of FEATURE_FLAG_IDS) {
    result[id] = isFeatureEnabled(id)
  }
  return result
}

/** Returns which flags are currently overridden at runtime */
export function getFlagOverrides(): Partial<Record<FeatureFlagId, boolean>> {
  return { ...runtimeOverrides }
}

/**
 * Subscribes to feature flag changes.
 * Returns an unsubscribe function.
 */
export function subscribeFeatureFlags(listener: FlagListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// -----------------------------------------------------------------------------
// React Hooks
// -----------------------------------------------------------------------------

/**
 * React hook that returns the effective value of a single feature flag
 * and re-renders when the flag changes at runtime.
 */
export function useFeatureFlag(flag: FeatureFlagId): boolean {
  const subscribe = (cb: () => void): (() => void) => subscribeFeatureFlags(cb)
  const getSnapshot = (): boolean => isFeatureEnabled(flag)

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/**
 * React hook that returns all effective feature flags.
 * Re-renders when any flag changes.
 */
export function useFeatureFlags(): Record<FeatureFlagId, boolean> {
  const subscribe = (cb: () => void): (() => void) => subscribeFeatureFlags(cb)
  const getSnapshot = (): Record<FeatureFlagId, boolean> => getAllFeatureFlags()

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

