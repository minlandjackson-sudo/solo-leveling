/**
 * SOLO LEVELING - Config Manager (Renderer Central Service)
 *
 * The central configuration service in the renderer process.
 *
 * Responsibilities:
 * - Provide a typed, validated read/write API over every config key
 * - Merge configuration from multiple sources:
 *     defaults -> environment (import.meta.env) -> persisted file (via IPC) -> runtime
 * - Sync with the main-process config store (electron/main/config)
 * - Dispatch runtime updates to the reactive config store and feature flag registry
 * - Emit change events for components and services
 *
 * The manager is source-agnostic: when running inside Electron it delegates
 * persistence + authoritative resolution to the main process over IPC. In a
 * pure web/SSR context it falls back to an in-memory store so the app still
 * works (e.g. during unit tests or Vite preview without the main process).
 */

import type {
  ConfigChangeEvent,
  ConfigEntry,
  ConfigEnvironment,
  ConfigKey,
  ConfigManagerStatus,
  ConfigSnapshot,
  ConfigSource,
  ConfigUpdateResult,
  ConfigValidationResult
} from '@shared/config'
import type { ConfigValue } from '@/types/config'
import { CONFIG_KEY_METADATA } from '@/types/config'
import {
  patchConfigSnapshot,
  setConfigSnapshot,
  subscribeConfig,
  subscribeConfigKey,
  getConfigSnapshot
} from './config-store'
import { validateAgainstEntry } from './validation'
import { DEFAULT_SETTINGS } from '@/types/settings'
import {
  APP_CONFIG,
  WINDOW_CONFIG,
  DATABASE_CONFIG,
  AI_CONFIG,
  XP_CONFIG,
  FEATURE_FLAGS,
  STORAGE_PATHS
} from './app.config'
import { dbConfig } from './env'

/** Optional config bridge a future main-process config store can expose */
interface ConfigBridge {
  get(): Promise<ConfigSnapshot>
  getEntries(): Promise<ConfigEntry[]>
  set(key: ConfigKey, value: unknown): Promise<ConfigUpdateResult>
  resetAll(): Promise<ConfigUpdateResult>
  onChange(
    callback: (event: { keys: string[]; values: Record<string, unknown>; source: string }) => void
  ): () => void
}

// -----------------------------------------------------------------------------
// Fallback defaults (used when IPC is unavailable)
// -----------------------------------------------------------------------------

/** Builds the default config snapshot from the static config modules */
export function buildDefaultSnapshot(): ConfigSnapshot {
  return {
    // App
    'app.name': APP_CONFIG.name,
    'app.version': APP_CONFIG.version,
    'app.description': APP_CONFIG.description,
    'app.author': APP_CONFIG.author,
    // Window
    'window.defaultWidth': WINDOW_CONFIG.defaultWidth,
    'window.defaultHeight': WINDOW_CONFIG.defaultHeight,
    'window.minWidth': WINDOW_CONFIG.minWidth,
    'window.minHeight': WINDOW_CONFIG.minHeight,
    'window.backgroundColor': WINDOW_CONFIG.backgroundColor,
    // Database
    'database.provider': DATABASE_CONFIG.provider,
    'database.filename': DATABASE_CONFIG.filename,
    'database.url': dbConfig.url,
    // AI
    'ai.host': AI_CONFIG.defaultHost,
    'ai.defaultModel': AI_CONFIG.defaultModel,
    'ai.requestTimeout': AI_CONFIG.requestTimeout,
    'ai.maxRetries': AI_CONFIG.maxRetries,
    // XP
    'xp.baseXP': XP_CONFIG.baseXP,
    'xp.multiplier': XP_CONFIG.multiplier,
    'xp.levelCap': XP_CONFIG.levelCap,
    'xp.curve': XP_CONFIG.xpCurve,
    // Features
    'features.aiMentor': FEATURE_FLAGS.aiMentor,
    'features.cloudSync': FEATURE_FLAGS.cloudSync,
    'features.plugins': FEATURE_FLAGS.plugins,
    'features.analytics': FEATURE_FLAGS.analytics,
    'features.achievements': FEATURE_FLAGS.achievements,
    'features.inventory': FEATURE_FLAGS.inventory,
    // Storage
    'storage.database': STORAGE_PATHS.database,
    'storage.userData': STORAGE_PATHS.userData,
    'storage.cache': STORAGE_PATHS.cache,
    'storage.exports': STORAGE_PATHS.exports,
    'storage.temp': STORAGE_PATHS.temp,
    'storage.backups': STORAGE_PATHS.backups,
    'storage.attachments': STORAGE_PATHS.attachments,
    'storage.logs': STORAGE_PATHS.logs,
    // Settings
    ...(Object.fromEntries(
      (Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[]).map((k) => [
        `settings.${String(k)}`,
        DEFAULT_SETTINGS[k]
      ])
    ) as unknown as Record<`settings.${string}`, unknown>),
    // Backup (mirrors settings.backup*)
    'backup.autoBackup': DEFAULT_SETTINGS.autoBackup,
    'backup.frequency': DEFAULT_SETTINGS.backupFrequency,
    'backup.keepLastBackups': DEFAULT_SETTINGS.keepLastBackups,
    'backup.includeAttachments': DEFAULT_SETTINGS.includeAttachments,
    'backup.location': DEFAULT_SETTINGS.backupLocation || null
  } as unknown as ConfigSnapshot
}

// -----------------------------------------------------------------------------
// Change listeners
// -----------------------------------------------------------------------------

type ChangeListener = (event: ConfigChangeEvent) => void
const changeListeners = new Set<ChangeListener>()

function emitChange(event: ConfigChangeEvent): void {
  changeListeners.forEach((l) => l(event))
}

// -----------------------------------------------------------------------------
// Config Manager
// -----------------------------------------------------------------------------

class ConfigManager {
  private initialized = false
  private environment: ConfigEnvironment = 'development'
  private entries = new Map<ConfigKey, ConfigEntry>()
  private usingIPC = false

  /**
   * Initializes the config manager.
   * Loads the authoritative snapshot (from main process via IPC if available,
   * otherwise from defaults) and registers the change subscription.
   */
  async initialize(): Promise<void> {
    if (this.initialized) return

    // Detect environment
    this.environment = this.detectEnvironment()

    const ipc = this.getIPC()
    if (ipc) {
      this.usingIPC = true
      try {
        const snapshot = await ipc.get()
        const entries = await ipc.getEntries()
        this.entries = new Map(entries.map((e) => [e.key, e]))
        setConfigSnapshot(snapshot as ConfigSnapshot)
        this.registerIPCEventListener()
      } catch (error) {
        console.warn('[Config] IPC load failed, falling back to defaults:', error)
        this.usingIPC = false
        this.loadDefaults()
      }
    } else {
      this.loadDefaults()
    }

    // Keep the reactive store in sync whenever the main process pushes changes
    subscribeConfig(() => {
      // no-op: the reactive store drives React; the manager uses its own listeners
    })

    this.initialized = true
    console.info(
      `[Config] Initialized (env: ${this.environment}, source: ${this.usingIPC ? 'IPC' : 'defaults'})`
    )
  }

  /** Returns whether the manager is initialized */
  isInitialized(): boolean {
    return this.initialized
  }

  /** Returns the current environment */
  getEnvironment(): ConfigEnvironment {
    return this.environment
  }

  /**
   * Gets a typed configuration value.
   * Throws if the key is not tracked.
   */
  getConfig<K extends ConfigKey>(key: K): ConfigValue<K> {
    this.assertInitialized()
    if (this.usingIPC) {
      // The reactive snapshot is the source of truth for the renderer
      return this.getFromSnapshot(key)
    }
    return this.entries.get(key)?.value as ConfigValue<K>
  }

  /** Alias of getConfig for ergonomic reads */
  get<K extends ConfigKey>(key: K): ConfigValue<K> {
    return this.getConfig(key)
  }

  /** Gets the default value for a key */
  getDefault<K extends ConfigKey>(key: K): ConfigValue<K> {
    const entry = this.entries.get(key)
    if (entry) return entry.default as ConfigValue<K>
    // Fallback: rebuild from defaults
    const snapshot = buildDefaultSnapshot()
    return snapshot[key] as ConfigValue<K>
  }

  /** Returns the source (provenance) of a key */
  getSource(key: ConfigKey): ConfigSource {
    return this.entries.get(key)?.source ?? 'default'
  }

  /** Returns the typed entry metadata for a key */
  getEntry<K extends ConfigKey>(key: K): ConfigEntry<ConfigValue<K>> | null {
    const entry = this.entries.get(key)
    return entry ? (entry as ConfigEntry<ConfigValue<K>>) : null
  }

  /** Returns all typed entries */
  getEntries(): ConfigEntry[] {
    return Array.from(this.entries.values())
  }

  /** Validates a prospective value without applying it */
  validate(key: ConfigKey, value: unknown): ConfigValidationResult {
    const entry = this.entries.get(key)
    if (!entry) {
      return {
        valid: false,
        issues: [{ code: 'UNKNOWN_KEY', message: `Unknown key: ${key}`, severity: 'error' }],
        errors: [{ code: 'UNKNOWN_KEY', message: `Unknown key: ${key}`, severity: 'error' }],
        warnings: []
      }
    }
    return validateAgainstEntry(entry, value)
  }

  /**
   * Sets a configuration value at runtime.
   * Validates first; rejects invalid values with a typed result.
   */
  async setConfig<K extends ConfigKey>(key: K, value: ConfigValue<K>): Promise<ConfigUpdateResult> {
    this.assertInitialized()
    const entry = this.entries.get(key)
    if (!entry) {
      return this.reject([key], [{ code: 'UNKNOWN_KEY', message: `Unknown key: ${key}`, severity: 'error' }])
    }
    if (!entry.mutable) {
      return this.reject([key], [{ code: 'IMMUTABLE', message: `Key '${key}' is not mutable at runtime`, severity: 'error' }])
    }

    // Validate
    const result = this.validate(key, value)
    if (!result.valid) {
      return this.reject([key], result.errors)
    }

    const coerced = result.value !== undefined ? result.value : value

    // Persist through IPC when available
    if (this.usingIPC && this.getIPC()) {
      try {
        const outcome = await this.getIPC()!.set(key, coerced)
        // The main process will push a change event that updates the snapshot
        this.applyLocalOptimistic(key, coerced as ConfigValue<K>)
        return outcome
      } catch (error) {
        console.error('[Config] IPC set failed:', error)
        return this.reject([key], [
          { code: 'IPC_FAILED', message: 'Failed to persist config change', severity: 'error' }
        ])
      }
    }

    // In-memory fallback
    const previous = this.entries.get(key)!.value
    this.entries.set(key, { ...entry, value: coerced, source: 'runtime' })
    patchConfigSnapshot({ [key]: coerced }, { [key]: 'runtime' })

    const event: ConfigChangeEvent = {
      keys: [key],
      values: { [key]: coerced },
      previous: { [key]: previous },
      source: 'runtime',
      timestamp: new Date().toISOString()
    }
    emitChange(event)

    return {
      applied: true,
      updated: [key],
      rejected: {},
      warnings: {}
    }
  }

  /** Sets multiple config values at once */
  async setMany(values: Partial<Record<ConfigKey, unknown>>): Promise<ConfigUpdateResult> {
    let combined: ConfigUpdateResult = { applied: true, updated: [], rejected: {}, warnings: {} }
    for (const [key, value] of Object.entries(values) as [ConfigKey, unknown][]) {
      const r = await this.setConfig(key, value as ConfigValue<ConfigKey>)
      combined = {
        applied: combined.applied && r.applied,
        updated: [...combined.updated, ...r.updated],
        rejected: { ...combined.rejected, ...r.rejected },
        warnings: { ...combined.warnings, ...r.warnings }
      }
    }
    return combined
  }

  /** Resets a single key to its default value */
  async resetConfig(key: ConfigKey): Promise<ConfigUpdateResult> {
    const defaultValue = this.getDefault(key)
    return this.setConfig(key, defaultValue)
  }

  /** Resets all keys to their defaults */
  async resetAll(): Promise<ConfigUpdateResult> {
    if (this.usingIPC && this.getIPC()) {
      try {
        const outcome = await this.getIPC()!.resetAll()
        const defaults = buildDefaultSnapshot()
        setConfigSnapshot(defaults)
        return outcome
      } catch (error) {
        console.error('[Config] IPC resetAll failed:', error)
        return { applied: false, updated: [], rejected: {}, warnings: {} }
      }
    }
    const defaults = buildDefaultSnapshot()
    this.entries = this.rebuildEntriesFromSnapshot(defaults)
    setConfigSnapshot(defaults)
    const event: ConfigChangeEvent = {
      keys: Object.keys(defaults) as ConfigKey[],
      values: defaults,
      previous: {},
      source: 'default',
      timestamp: new Date().toISOString()
    }
    emitChange(event)
    return { applied: true, updated: Object.keys(defaults) as ConfigKey[], rejected: {}, warnings: {} }
  }

  /** Returns the full snapshot */
  snapshot(): ConfigSnapshot {
    this.assertInitialized()
    if (this.usingIPC) return getConfigSnapshot()
    return Object.fromEntries(
      Array.from(this.entries.entries()).map(([k, e]) => [k, e.value])
    ) as ConfigSnapshot
  }

  /** Returns the manager status */
  status(): ConfigManagerStatus {
    return {
      initialized: this.initialized,
      environment: this.environment,
      keyCount: this.entries.size,
      overrideCount: Array.from(this.entries.values()).filter((e) => e.source === 'runtime').length,
      overrides: Array.from(this.entries.values())
        .filter((e) => e.source === 'runtime')
        .map((e) => e.key),
      configFilePath: this.usingIPC ? '' : '(in-memory)'
    }
  }

  /**
   * Subscribes to config change events.
   * Returns an unsubscribe function.
   */
  subscribe(listener: ChangeListener): () => void {
    changeListeners.add(listener)
    return () => changeListeners.delete(listener)
  }

  /** Subscribes to changes for a single key (via the reactive store) */
  subscribeKey<K extends ConfigKey>(key: K, listener: (value: ConfigValue<K>) => void): () => void {
    return subscribeConfigKey(key, () => listener(this.getConfig(key)))
  }

// ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private getIPC(): ConfigBridge | null {
    if (typeof window === 'undefined') return null
    const bridge = window.soloLeveling as unknown as { config?: ConfigBridge } | undefined
    return bridge?.config ?? null
  }

  private assertInitialized(): void {
    if (!this.initialized) {
      throw new Error('ConfigManager is not initialized. Call configManager.initialize() first.')
    }
  }

  private detectEnvironment(): ConfigEnvironment {
    if (typeof import.meta !== 'undefined') {
      if (import.meta.env?.PROD) return 'production'
      if (import.meta.env?.DEV) return 'development'
    }
    if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') {
      return 'production'
    }
    return 'development'
  }

  private getFromSnapshot<K extends ConfigKey>(key: K): ConfigValue<K> {
    return getConfigSnapshot()[key] as ConfigValue<K>
  }

  private loadDefaults(): void {
    const defaults = buildDefaultSnapshot()
    this.entries = this.rebuildEntriesFromSnapshot(defaults)
    setConfigSnapshot(defaults)
  }

  private rebuildEntriesFromSnapshot(snapshot: ConfigSnapshot): Map<ConfigKey, ConfigEntry> {
    const entries = new Map<ConfigKey, ConfigEntry>()
    for (const key of Object.keys(snapshot) as ConfigKey[]) {
      const meta = CONFIG_KEY_METADATA[key]
      entries.set(key, {
        key,
        label: meta?.label ?? key,
        description: meta?.description ?? '',
        group: meta?.group ?? key.split('.')[0],
        value: snapshot[key],
        default: snapshot[key],
        source: 'default',
        rule: inferRule(key, snapshot[key]),
        mutable: true,
        envVar: undefined
      })
    }
    return entries
  }

  private registerIPCEventListener(): void {
    const ipc = this.getIPC()
    if (!ipc) return
    ipc.onChange((event: { keys: string[]; values: Record<string, unknown>; source: string }) => {
      // Update reactive snapshot
      patchConfigSnapshot(event.values as Record<ConfigKey, unknown>)
      // Update entry sources
      for (const key of event.keys as ConfigKey[]) {
        const entry = this.entries.get(key)
        if (entry) {
          this.entries.set(key, {
            ...entry,
            value: event.values[key] as ConfigValue<ConfigKey>,
            source: event.source as ConfigSource
          })
        }
      }
      emitChange({
        keys: event.keys as ConfigKey[],
        values: event.values as Record<ConfigKey, unknown>,
        previous: {},
        source: event.source as ConfigSource,
        timestamp: new Date().toISOString()
      })
    })
  }

  private reject(
    keys: ConfigKey[],
    errors: { code: string; message: string; severity: 'error' | 'warning' }[]
  ): ConfigUpdateResult {
    const rejected: ConfigUpdateResult['rejected'] = {}
    for (const key of keys) {
      rejected[key] = {
        valid: false,
        issues: errors,
        errors,
        warnings: []
      }
    }
    return { applied: false, updated: [], rejected, warnings: {} }
  }

  private applyLocalOptimistic<K extends ConfigKey>(key: K, value: ConfigValue<K>): void {
    const entry = this.entries.get(key)
    if (entry) {
      this.entries.set(key, { ...entry, value, source: 'runtime' })
    }
    patchConfigSnapshot({ [key]: value }, { [key]: 'runtime' })
  }
}

/** Infers a validation rule from a key + default value */
function inferRule(key: ConfigKey, defaultValue: unknown): ConfigEntry['rule'] {
  const kind = inferKind(defaultValue)
  const rule: ConfigEntry['rule'] = { kind }
  if (kind === 'enum') {
    rule.values = inferEnumValues(key)
  }
  return rule
}

/** Infers the ConfigValueKind from a default value's runtime type */
function inferKind(value: unknown): ConfigEntry['rule']['kind'] {
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number'
  if (typeof value === 'string') {
    if (isKeybindKey(value)) return 'keybind'
    if (isURLKey(value)) return 'url'
    return 'string'
  }
  return 'any'
}

/** Heuristic: does the key look like a keybind? */
function isKeybindKey(value: string): boolean {
  return value.includes('+') && /CmdOrCtrl|Shift|Alt|Ctrl|Meta/.test(value)
}

/** Heuristic: does the key look like a URL? */
function isURLKey(value: string): boolean {
  return value.startsWith('http') || value.startsWith('https')
}

/** Enum values for enum-typed keys */
function inferEnumValues(key: ConfigKey): unknown[] {
  switch (key) {
    case 'settings.language':
      return ['en', 'es', 'fr', 'de', 'ja', 'ko', 'zh']
    case 'settings.fontSize':
      return ['sm', 'md', 'lg', 'xl']
    case 'settings.animations':
      return ['none', 'reduced', 'full']
    case 'settings.profileVisibility':
      return ['public', 'friends', 'private']
    case 'settings.backupFrequency':
    case 'backup.frequency':
      return ['never', 'daily', 'weekly', 'monthly']
    case 'settings.logLevel':
      return ['error', 'warn', 'info', 'debug', 'trace']
    case 'settings.theme':
      return ['dark', 'light', 'shadow-monarch', 'cyber', 'emerald', 'royal-gold', 'crimson', 'forest', 'ocean', 'galaxy', 'ice', 'sunset', 'midnight']
    default:
      return []
  }
}

/**
 * Singleton config manager instance.
 */
export const configManager = new ConfigManager()

