/**
 * SOLO LEVELING - Config Store (Reactive)
 *
 * A lightweight reactive store for configuration values.
 * Unlike the persisted Zustand stores (settings, theme), this store
 * is intentionally NOT persisted — it mirrors the resolved configuration
 * produced by the central Config Manager and the main-process store.
 *
 * It provides:
 * - A snapshot of all config values
 * - Per-key subscription for focused reactive components
 * - A `useConfigValue` hook for reading a single value reactively
 */

import { useSyncExternalStore } from 'react'
import type { ConfigKey, ConfigSnapshot, ConfigSource } from '@shared/config'
import type { ConfigValue, ConfigValueMap } from '@/types/config'

// -----------------------------------------------------------------------------
// Store state
// -----------------------------------------------------------------------------

/** Mutable store of resolved config values */
let snapshot: ConfigSnapshot = {} as ConfigSnapshot

/** Tracks the provenance of each value */
let sources: Partial<Record<ConfigKey, ConfigSource>> = {}

/** Listeners keyed by config key (global listeners use '*') */
type Listener = () => void
const listeners = new Set<Listener>()
const keyListeners = new Map<ConfigKey, Set<Listener>>()

// -----------------------------------------------------------------------------
// Internal helpers
// -----------------------------------------------------------------------------

function notifyAll(): void {
  listeners.forEach((l) => l())
}

function notifyKey(key: ConfigKey): void {
  keyListeners.get(key)?.forEach((l) => l())
}

function notify(key: ConfigKey): void {
  notifyAll()
  notifyKey(key)
}

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

/** Replaces the entire config snapshot (called by the Config Manager) */
export function setConfigSnapshot(next: ConfigSnapshot, nextSources?: Partial<Record<ConfigKey, ConfigSource>>): void {
  snapshot = { ...next }
  if (nextSources) sources = { ...nextSources }
  // Notify all listeners (any key could have changed)
  notifyAll()
  for (const key of Object.keys(next) as ConfigKey[]) {
    keyListeners.get(key)?.forEach((l) => l())
  }
}

/** Updates a subset of the snapshot and notifies subscribers */
export function patchConfigSnapshot(
  values: Partial<Record<ConfigKey, unknown>>,
  nextSources?: Partial<Record<ConfigKey, ConfigSource>>
): void {
  let changed = false
  for (const [key, value] of Object.entries(values) as [ConfigKey, unknown][]) {
    if (snapshot[key] !== value) {
      snapshot[key] = value
      changed = true
    }
  }
  if (nextSources) sources = { ...sources, ...nextSources }
  if (changed) {
    for (const key of Object.keys(values) as ConfigKey[]) notify(key)
  }
}

/** Returns the current snapshot */
export function getConfigSnapshot(): ConfigSnapshot {
  return { ...snapshot }
}

/** Returns the value for a key */
export function getConfigValue<K extends ConfigKey>(key: K): ConfigValue<K> {
  return snapshot[key] as ConfigValue<K>
}

/** Returns the current source for a key */
export function getConfigSource(key: ConfigKey): ConfigSource | undefined {
  return sources[key]
}

/** Subscribes to all config changes */
export function subscribeConfig(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Subscribes to changes for a specific key */
export function subscribeConfigKey(key: ConfigKey, listener: Listener): () => void {
  let set = keyListeners.get(key)
  if (!set) {
    set = new Set()
    keyListeners.set(key, set)
  }
  set.add(listener)
  return () => {
    set?.delete(listener)
  }
}

// -----------------------------------------------------------------------------
// React Hooks
// -----------------------------------------------------------------------------

/** Reads a single config value reactively */
export function useConfigValue<K extends ConfigKey>(key: K): ConfigValue<K> {
  const subscribe = (cb: () => void): (() => void) => subscribeConfigKey(key, cb)
  const getSnapshot = (): ConfigValue<K> => getConfigValue(key)
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/** Reads the whole config snapshot reactively */
export function useConfigSnapshot(): ConfigSnapshot {
  const subscribe = (cb: () => void): (() => void) => subscribeConfig(cb)
  const getSnapshot = (): ConfigSnapshot => getConfigSnapshot()
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/** Type helper for consumers */
export type { ConfigValueMap }

