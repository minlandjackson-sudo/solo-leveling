/**
 * SOLO LEVELING - Shared Configuration Domain Types
 *
 * Pure, dependency-free domain types shared between the main process
 * (electron/main/config), the preload bridge, and the renderer
 * (src/config + src/types).
 *
 * This module defines the contract for the Configuration Manager:
 * - The set of all configuration keys
 * - Config environments & sources (provenance of each value)
 * - Typed entries, snapshots, updates, and change events
 * - Validation results
 * - IPC channel names used by the config system
 */

// -----------------------------------------------------------------------------
// IPC Channels
// -----------------------------------------------------------------------------

/** IPC channel names for the configuration system */
export const CONFIG_IPC_CHANNELS = {
  /** Get the full resolved configuration snapshot */
  get: 'config:get',
  /** Get a single resolved configuration value */
  getValue: 'config:get-value',
  /** Get the typed config entry metadata for a key */
  getEntry: 'config:get-entry',
  /** Get all typed config entry metadata */
  getEntries: 'config:get-entries',
  /** Get the default value for a key */
  getDefault: 'config:get-default',
  /** Get the environment name */
  getEnvironment: 'config:get-environment',
  /** Validate a prospective value without applying it */
  validate: 'config:validate',
  /** Set a runtime configuration value (validated, persisted) */
  set: 'config:set',
  /** Set multiple configuration values at once */
  setMany: 'config:set-many',
  /** Reset a single key back to its default value */
  reset: 'config:reset',
  /** Reset all keys back to their default values */
  resetAll: 'config:reset-all',
  /** Get the provenance/source of a value */
  getSource: 'config:get-source',
  /** Get a list of keys whose source is 'runtime' (overrides) */
  getOverrides: 'config:get-overrides',
  /** Event channel pushed from main to renderer on any config change */
  changed: 'config:changed'
} as const

// -----------------------------------------------------------------------------
// Enums
// -----------------------------------------------------------------------------

/** Application environment. Mirrors Vite/Electron environment modes. */
export type ConfigEnvironment = 'development' | 'production' | 'test'

/**
 * Provenance of a configuration value.
 *
 * Priority (highest wins):
 * 1. `runtime`   - in-memory / persisted overrides (set during app use)
 * 2. `file`      - persisted config file (userData/config.json)
 * 3. `env`       - environment variables (process.env / import.meta.env)
 * 4. `default`   - hard-coded application defaults
 */
export type ConfigSource = 'default' | 'env' | 'file' | 'runtime'

// -----------------------------------------------------------------------------
// Configuration Keys
// -----------------------------------------------------------------------------

/**
 * Every configuration key in the application.
 *
 * Groups:
 * - app      : application metadata
 * - window   : window dimensions & behavior
 * - database : database connection settings
 * - ai       : Ollama AI defaults
 * - xp       : leveling / XP system
 * - features : static feature flags
 * - storage  : storage paths
 * - settings : user settings (all keys from the Settings interface)
 * - backup   : backup service configuration
 */
export type ConfigKey =
  // App
  | 'app.name'
  | 'app.version'
  | 'app.description'
  | 'app.author'
  // Window
  | 'window.defaultWidth'
  | 'window.defaultHeight'
  | 'window.minWidth'
  | 'window.minHeight'
  | 'window.backgroundColor'
  // Database
  | 'database.provider'
  | 'database.filename'
  | 'database.url'
  // AI
  | 'ai.host'
  | 'ai.defaultModel'
  | 'ai.requestTimeout'
  | 'ai.maxRetries'
  // XP
  | 'xp.baseXP'
  | 'xp.multiplier'
  | 'xp.levelCap'
  | 'xp.curve'
  // Features (static flags)
  | 'features.aiMentor'
  | 'features.cloudSync'
  | 'features.plugins'
  | 'features.analytics'
  | 'features.achievements'
  | 'features.inventory'
  // Storage
  | 'storage.database'
  | 'storage.userData'
  | 'storage.cache'
  | 'storage.exports'
  | 'storage.temp'
  | 'storage.backups'
  | 'storage.attachments'
  | 'storage.logs'
  // Settings (user preferences)
  | 'settings.language'
  | 'settings.userName'
  | 'settings.startMinimized'
  | 'settings.minimizeToTray'
  | 'settings.launchOnStartup'
  | 'settings.defaultXP'
  | 'settings.xpMultiplier'
  | 'settings.theme'
  | 'settings.fontSize'
  | 'settings.animations'
  | 'settings.sidebarCollapsed'
  | 'settings.showAvatars'
  | 'settings.reducedMotion'
  | 'settings.compactMode'
  | 'settings.aiEnabled'
  | 'settings.aiHost'
  | 'settings.aiModel'
  | 'settings.aiTemperature'
  | 'settings.aiMaxTokens'
  | 'settings.aiContextSize'
  | 'settings.aiAutoSuggest'
  | 'settings.aiMentorEnabled'
  | 'settings.notificationsEnabled'
  | 'settings.soundEnabled'
  | 'settings.desktopNotifications'
  | 'settings.questReminders'
  | 'settings.achievementAlerts'
  | 'settings.dailyDigest'
  | 'settings.weeklyReport'
  | 'settings.notificationSound'
  | 'settings.toggleSidebar'
  | 'settings.openCommandPalette'
  | 'settings.openSettings'
  | 'settings.newQuest'
  | 'settings.quickSearch'
  | 'settings.toggleFocus'
  | 'settings.newJournalEntry'
  | 'settings.analyticsEnabled'
  | 'settings.crashReporting'
  | 'settings.shareUsageData'
  | 'settings.showOnlineStatus'
  | 'settings.profileVisibility'
  | 'settings.autoBackup'
  | 'settings.backupFrequency'
  | 'settings.backupLocation'
  | 'settings.keepLastBackups'
  | 'settings.includeAttachments'
  | 'settings.hardwareAcceleration'
  | 'settings.maxFPS'
  | 'settings.cacheSize'
  | 'settings.lazyLoading'
  | 'settings.virtualScrolling'
  | 'settings.concurrentQuests'
  | 'settings.developerMode'
  | 'settings.logLevel'
  | 'settings.enableExperimental'
  | 'settings.resetOnCrash'
  | 'settings.customCSS'
  | 'settings.apiEndpoint'
  | 'settings.showFPS'
  | 'settings.showReduxLogs'
  | 'settings.inspectElements'
  | 'settings.debugMode'
  | 'settings.mockData'
  | 'settings.hotReload'
  // Backup
  | 'backup.autoBackup'
  | 'backup.frequency'
  | 'backup.keepLastBackups'
  | 'backup.includeAttachments'
  | 'backup.location'

// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------

/** Kind of validation a config entry applies to its value */
export type ConfigValueKind =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'enum'
  | 'url'
  | 'keybind'
  | 'any'

/** A single validation issue produced while validating a value */
export interface ConfigValidationIssue {
  /** Stable issue code (e.g. 'NUMBER_TOO_SMALL') */
  code: string
  /** Human-readable message */
  message: string
  /** Severity. 'error' blocks the update, 'warning' is informational. */
  severity: 'error' | 'warning'
}

/** Result of validating a prospective configuration value */
export interface ConfigValidationResult {
  /** Whether the value is valid (no errors) */
  valid: boolean
  /** Validation issues (errors + warnings) */
  issues: ConfigValidationIssue[]
  /** Errors only (blockers) */
  errors: ConfigValidationIssue[]
  /** Warnings only (informational) */
  warnings: ConfigValidationIssue[]
  /** Sanitized / coerced value (may differ from input, e.g. string->number) */
  value?: unknown
}

// -----------------------------------------------------------------------------
// Entries & Snapshots
// -----------------------------------------------------------------------------

/** Validation rule descriptors stored on a config entry */
export interface ConfigEntryRule {
  kind: ConfigValueKind
  /** Enum allowed values (when kind === 'enum') */
  values?: unknown[]
  /** Numeric bounds (when kind is 'number' | 'integer') */
  min?: number
  max?: number
  /** String bounds (when kind === 'string') */
  minLength?: number
  maxLength?: number
  /** URL scheme whitelist (when kind === 'url') */
  protocols?: string[]
  /** Pattern for keybind values */
  pattern?: string
  /** Whether the value is required */
  required?: boolean
}

/** A single typed configuration entry with metadata */
export interface ConfigEntry<T = unknown> {
  /** Configuration key (dot path) */
  key: ConfigKey
  /** Human-readable display name */
  label: string
  /** Short description of what the key controls */
  description: string
  /** Logical grouping (app, window, database, ai, xp, features, storage, settings, backup) */
  group: string
  /** Current resolved value */
  value: T
  /** Default value */
  default: T
  /** Where the current value came from */
  source: ConfigSource
  /** Value type/validation rules */
  rule: ConfigEntryRule
  /** Whether the value can be changed at runtime */
  mutable: boolean
  /** Optional environment variable name used to seed this key */
  envVar?: string
}

/** Full resolved configuration snapshot (key -> value) */
export type ConfigSnapshot = Record<ConfigKey, unknown>

/** Payload for updating one or many configuration values */
export interface ConfigUpdate {
  key: ConfigKey
  value: unknown
}

// -----------------------------------------------------------------------------
// Change Events
// -----------------------------------------------------------------------------

/** Event emitted whenever a configuration value changes */
export interface ConfigChangeEvent {
  /** Keys that changed */
  keys: ConfigKey[]
  /** Map of changed key -> new value */
  values: Partial<Record<ConfigKey, unknown>>
  /** Previous values for the changed keys */
  previous: Partial<Record<ConfigKey, unknown>>
  /** The source that caused the change */
  source: ConfigSource
  /** ISO timestamp of the change */
  timestamp: string
}

/** Result of applying a configuration update */
export interface ConfigUpdateResult {
  /** Whether the update was applied */
  applied: boolean
  /** Keys that were successfully updated */
  updated: ConfigKey[]
  /** Validation failures (key -> issues) for rejected values */
  rejected: Partial<Record<ConfigKey, ConfigValidationResult>>
  /** Validation warnings that did not block the update */
  warnings: Partial<Record<ConfigKey, ConfigValidationResult>>
}

// -----------------------------------------------------------------------------
// Config Manager Status
// -----------------------------------------------------------------------------

/** Snapshot of the config manager state */
export interface ConfigManagerStatus {
  /** Whether the config system is initialized */
  initialized: boolean
  /** Current environment */
  environment: ConfigEnvironment
  /** Number of tracked keys */
  keyCount: number
  /** Number of runtime overrides currently applied */
  overrideCount: number
  /** Keys that are currently overridden at runtime */
  overrides: ConfigKey[]
  /** Path to the persisted config file (empty if unavailable) */
  configFilePath: string
}

