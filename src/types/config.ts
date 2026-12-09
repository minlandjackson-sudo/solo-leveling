/**
 * SOLO LEVELING - Configuration Manager Types (Renderer)
 *
 * Re-exports the shared configuration domain types from `shared/config.ts`
 * and extends them with renderer-specific ergonomics:
 * - `ConfigValueMap` — strongly typed map of key -> value type
 * - `TypedConfigKey` helpers for type-safe `get`/`set` operations
 * - React-store compatible types consumed by `useConfigStore`
 */

import type { Theme } from '@/types'
import type { Settings } from './settings'
import type {
  ConfigChangeEvent,
  ConfigEntry,
  ConfigEnvironment,
  ConfigEntryRule,
  ConfigKey,
  ConfigManagerStatus,
  ConfigSnapshot,
  ConfigSource,
  ConfigUpdate,
  ConfigUpdateResult,
  ConfigValidationIssue,
  ConfigValidationResult,
  ConfigValueKind
} from '@shared/config'

// -----------------------------------------------------------------------------
// Re-export shared config types
// -----------------------------------------------------------------------------

export type {
  ConfigChangeEvent,
  ConfigEntry,
  ConfigEnvironment,
  ConfigEntryRule,
  ConfigKey,
  ConfigManagerStatus,
  ConfigSnapshot,
  ConfigSource,
  ConfigUpdate,
  ConfigUpdateResult,
  ConfigValidationIssue,
  ConfigValidationResult,
  ConfigValueKind
}

// -----------------------------------------------------------------------------
// Value type map
// -----------------------------------------------------------------------------

/**
 * Maps every configuration key to its TypeScript value type.
 * Used for type-safe get/set via the Config Manager.
 */
export interface ConfigValueMap {
  // App
  'app.name': string
  'app.version': string
  'app.description': string
  'app.author': string
  // Window
  'window.defaultWidth': number
  'window.defaultHeight': number
  'window.minWidth': number
  'window.minHeight': number
  'window.backgroundColor': string
  // Database
  'database.provider': string
  'database.filename': string
  'database.url': string
  // AI
  'ai.host': string
  'ai.defaultModel': string
  'ai.requestTimeout': number
  'ai.maxRetries': number
  // XP
  'xp.baseXP': number
  'xp.multiplier': number
  'xp.levelCap': number
  'xp.curve': number
  // Features (static flags)
  'features.aiMentor': boolean
  'features.cloudSync': boolean
  'features.plugins': boolean
  'features.analytics': boolean
  'features.achievements': boolean
  'features.inventory': boolean
  // Storage
  'storage.database': string
  'storage.userData': string
  'storage.cache': string
  'storage.exports': string
  'storage.temp': string
  'storage.backups': string
  'storage.attachments': string
  'storage.logs': string
  // Settings
  'settings.language': Settings['language']
  'settings.userName': string
  'settings.startMinimized': boolean
  'settings.minimizeToTray': boolean
  'settings.launchOnStartup': boolean
  'settings.defaultXP': number
  'settings.xpMultiplier': number
  'settings.theme': Theme
  'settings.fontSize': Settings['fontSize']
  'settings.animations': Settings['animations']
  'settings.sidebarCollapsed': boolean
  'settings.showAvatars': boolean
  'settings.reducedMotion': boolean
  'settings.compactMode': boolean
  'settings.aiEnabled': boolean
  'settings.aiHost': string
  'settings.aiModel': string
  'settings.aiTemperature': number
  'settings.aiMaxTokens': number
  'settings.aiContextSize': number
  'settings.aiAutoSuggest': boolean
  'settings.aiMentorEnabled': boolean
  'settings.notificationsEnabled': boolean
  'settings.soundEnabled': boolean
  'settings.desktopNotifications': boolean
  'settings.questReminders': boolean
  'settings.achievementAlerts': boolean
  'settings.dailyDigest': boolean
  'settings.weeklyReport': boolean
  'settings.notificationSound': string
  'settings.toggleSidebar': string
  'settings.openCommandPalette': string
  'settings.openSettings': string
  'settings.newQuest': string
  'settings.quickSearch': string
  'settings.toggleFocus': string
  'settings.newJournalEntry': string
  'settings.analyticsEnabled': boolean
  'settings.crashReporting': boolean
  'settings.shareUsageData': boolean
  'settings.showOnlineStatus': boolean
  'settings.profileVisibility': 'public' | 'friends' | 'private'
  'settings.autoBackup': boolean
  'settings.backupFrequency': 'never' | 'daily' | 'weekly' | 'monthly'
  'settings.backupLocation': string
  'settings.keepLastBackups': number
  'settings.includeAttachments': boolean
  'settings.hardwareAcceleration': boolean
  'settings.maxFPS': number
  'settings.cacheSize': number
  'settings.lazyLoading': boolean
  'settings.virtualScrolling': boolean
  'settings.concurrentQuests': number
  'settings.developerMode': boolean
  'settings.logLevel': 'error' | 'warn' | 'info' | 'debug' | 'trace'
  'settings.enableExperimental': boolean
  'settings.resetOnCrash': boolean
  'settings.customCSS': string
  'settings.apiEndpoint': string
  'settings.showFPS': boolean
  'settings.showReduxLogs': boolean
  'settings.inspectElements': boolean
  'settings.debugMode': boolean
  'settings.mockData': boolean
  'settings.hotReload': boolean
  // Backup
  'backup.autoBackup': boolean
  'backup.frequency': 'never' | 'daily' | 'weekly' | 'monthly'
  'backup.keepLastBackups': number
  'backup.includeAttachments': boolean
  'backup.location': string | null
}

/** Type-safe lookup of the value type for a given config key */
export type ConfigValue<K extends ConfigKey> = ConfigValueMap[K]

/** Type-safe lookup of the typed entry for a given config key */
export type TypedConfigEntry<K extends ConfigKey> = ConfigEntry<ConfigValue<K>>

// -----------------------------------------------------------------------------
// Typed entry metadata (renderer mirror of main-process registry)
// -----------------------------------------------------------------------------

/** Description of a config key for UI (labels, grouping, order) */
export interface ConfigKeyMetadata {
  /** Config key */
  key: ConfigKey
  /** Human-readable label */
  label: string
  /** Short description */
  description: string
  /** Logical group */
  group: 'app' | 'window' | 'database' | 'ai' | 'xp' | 'features' | 'storage' | 'settings' | 'backup'
  /** UI ordering within its group */
  order: number
}

/** All config key metadata, keyed by ConfigKey */
export const CONFIG_KEY_METADATA: Record<ConfigKey, ConfigKeyMetadata> = {
  // App
  'app.name': { key: 'app.name', label: 'App Name', description: 'Application display name', group: 'app', order: 1 },
  'app.version': { key: 'app.version', label: 'App Version', description: 'Application version string', group: 'app', order: 2 },
  'app.description': { key: 'app.description', label: 'Description', description: 'Application tagline', group: 'app', order: 3 },
  'app.author': { key: 'app.author', label: 'Author', description: 'Application author', group: 'app', order: 4 },

  // Window
  'window.defaultWidth': { key: 'window.defaultWidth', label: 'Default Width', description: 'Initial window width', group: 'window', order: 1 },
  'window.defaultHeight': { key: 'window.defaultHeight', label: 'Default Height', description: 'Initial window height', group: 'window', order: 2 },
  'window.minWidth': { key: 'window.minWidth', label: 'Min Width', description: 'Minimum window width', group: 'window', order: 3 },
  'window.minHeight': { key: 'window.minHeight', label: 'Min Height', description: 'Minimum window height', group: 'window', order: 4 },
  'window.backgroundColor': { key: 'window.backgroundColor', label: 'Background Color', description: 'Window background color', group: 'window', order: 5 },

  // Database
  'database.provider': { key: 'database.provider', label: 'Provider', description: 'Database provider', group: 'database', order: 1 },
  'database.filename': { key: 'database.filename', label: 'Filename', description: 'Database file name', group: 'database', order: 2 },
  'database.url': { key: 'database.url', label: 'URL', description: 'Database connection URL', group: 'database', order: 3 },

  // AI
  'ai.host': { key: 'ai.host', label: 'AI Host', description: 'Ollama server URL', group: 'ai', order: 1 },
  'ai.defaultModel': { key: 'ai.defaultModel', label: 'Default Model', description: 'Default Ollama model', group: 'ai', order: 2 },
  'ai.requestTimeout': { key: 'ai.requestTimeout', label: 'Request Timeout', description: 'AI request timeout in ms', group: 'ai', order: 3 },
  'ai.maxRetries': { key: 'ai.maxRetries', label: 'Max Retries', description: 'AI request retry count', group: 'ai', order: 4 },

  // XP
  'xp.baseXP': { key: 'xp.baseXP', label: 'Base XP', description: 'Base XP per quest', group: 'xp', order: 1 },
  'xp.multiplier': { key: 'xp.multiplier', label: 'XP Multiplier', description: 'Global XP multiplier', group: 'xp', order: 2 },
  'xp.levelCap': { key: 'xp.levelCap', label: 'Level Cap', description: 'Maximum player level', group: 'xp', order: 3 },
  'xp.curve': { key: 'xp.curve', label: 'XP Curve', description: 'Exponential growth factor', group: 'xp', order: 4 },

  // Features
  'features.aiMentor': { key: 'features.aiMentor', label: 'AI Mentor', description: 'Enable AI mentor features', group: 'features', order: 1 },
  'features.cloudSync': { key: 'features.cloudSync', label: 'Cloud Sync', description: 'Enable cloud sync (future)', group: 'features', order: 2 },
  'features.plugins': { key: 'features.plugins', label: 'Plugins', description: 'Enable plugins (future)', group: 'features', order: 3 },
  'features.analytics': { key: 'features.analytics', label: 'Analytics', description: 'Enable analytics', group: 'features', order: 4 },
  'features.achievements': { key: 'features.achievements', label: 'Achievements', description: 'Enable achievements', group: 'features', order: 5 },
  'features.inventory': { key: 'features.inventory', label: 'Inventory', description: 'Enable inventory', group: 'features', order: 6 },

  // Storage
  'storage.database': { key: 'storage.database', label: 'Database File', description: 'Database file name', group: 'storage', order: 1 },
  'storage.userData': { key: 'storage.userData', label: 'User Data', description: 'User data folder', group: 'storage', order: 2 },
  'storage.cache': { key: 'storage.cache', label: 'Cache', description: 'Cache folder', group: 'storage', order: 3 },
  'storage.exports': { key: 'storage.exports', label: 'Exports', description: 'Exports folder', group: 'storage', order: 4 },
  'storage.temp': { key: 'storage.temp', label: 'Temp', description: 'Temp folder', group: 'storage', order: 5 },
  'storage.backups': { key: 'storage.backups', label: 'Backups', description: 'Backups folder', group: 'storage', order: 6 },
  'storage.attachments': { key: 'storage.attachments', label: 'Attachments', description: 'Attachments folder', group: 'storage', order: 7 },
  'storage.logs': { key: 'storage.logs', label: 'Logs', description: 'Logs folder', group: 'storage', order: 8 },

  // Settings
  'settings.language': { key: 'settings.language', label: 'Language', description: 'App display language', group: 'settings', order: 1 },
  'settings.userName': { key: 'settings.userName', label: 'Display Name', description: 'Player display name', group: 'settings', order: 2 },
  'settings.startMinimized': { key: 'settings.startMinimized', label: 'Start Minimized', description: 'Open minimized to tray', group: 'settings', order: 3 },
  'settings.minimizeToTray': { key: 'settings.minimizeToTray', label: 'Minimize to Tray', description: 'Keep running in system tray', group: 'settings', order: 4 },
  'settings.launchOnStartup': { key: 'settings.launchOnStartup', label: 'Launch on Startup', description: 'Start app when system boots', group: 'settings', order: 5 },
  'settings.defaultXP': { key: 'settings.defaultXP', label: 'Default XP', description: 'Base XP per quest completion', group: 'settings', order: 6 },
  'settings.xpMultiplier': { key: 'settings.xpMultiplier', label: 'XP Multiplier', description: 'Global XP gain multiplier', group: 'settings', order: 7 },
  'settings.theme': { key: 'settings.theme', label: 'Theme', description: 'Visual theme', group: 'settings', order: 8 },
  'settings.fontSize': { key: 'settings.fontSize', label: 'Font Size', description: 'Text size throughout the app', group: 'settings', order: 9 },
  'settings.animations': { key: 'settings.animations', label: 'Animations', description: 'UI animation level', group: 'settings', order: 10 },
  'settings.sidebarCollapsed': { key: 'settings.sidebarCollapsed', label: 'Sidebar Collapsed', description: 'Start with sidebar collapsed', group: 'settings', order: 11 },
  'settings.showAvatars': { key: 'settings.showAvatars', label: 'Show Avatars', description: 'Display user avatars', group: 'settings', order: 12 },
  'settings.reducedMotion': { key: 'settings.reducedMotion', label: 'Reduced Motion', description: 'Minimize motion for accessibility', group: 'settings', order: 13 },
  'settings.compactMode': { key: 'settings.compactMode', label: 'Compact Mode', description: 'Reduce padding and spacing', group: 'settings', order: 14 },
  'settings.aiEnabled': { key: 'settings.aiEnabled', label: 'Enable AI', description: 'Turn on AI mentor features', group: 'settings', order: 15 },
  'settings.aiHost': { key: 'settings.aiHost', label: 'AI Host', description: 'Ollama server URL', group: 'settings', order: 16 },
  'settings.aiModel': { key: 'settings.aiModel', label: 'AI Model', description: 'Model used for generation', group: 'settings', order: 17 },
  'settings.aiTemperature': { key: 'settings.aiTemperature', label: 'Temperature', description: 'Creativity (0=focused, 2=creative)', group: 'settings', order: 18 },
  'settings.aiMaxTokens': { key: 'settings.aiMaxTokens', label: 'Max Tokens', description: 'Maximum response length', group: 'settings', order: 19 },
  'settings.aiContextSize': { key: 'settings.aiContextSize', label: 'Context Size', description: 'Memory window size', group: 'settings', order: 20 },
  'settings.aiAutoSuggest': { key: 'settings.aiAutoSuggest', label: 'Auto-Suggest', description: 'Suggest quests and actions', group: 'settings', order: 21 },
  'settings.aiMentorEnabled': { key: 'settings.aiMentorEnabled', label: 'AI Mentor', description: 'Personal AI guidance system', group: 'settings', order: 22 },
  'settings.notificationsEnabled': { key: 'settings.notificationsEnabled', label: 'Enable Notifications', description: 'Show in-app notifications', group: 'settings', order: 23 },
  'settings.soundEnabled': { key: 'settings.soundEnabled', label: 'Sound', description: 'Play notification sounds', group: 'settings', order: 24 },
  'settings.desktopNotifications': { key: 'settings.desktopNotifications', label: 'Desktop Notifications', description: 'Show OS-level notifications', group: 'settings', order: 25 },
  'settings.questReminders': { key: 'settings.questReminders', label: 'Quest Reminders', description: 'Remind about pending quests', group: 'settings', order: 26 },
  'settings.achievementAlerts': { key: 'settings.achievementAlerts', label: 'Achievement Alerts', description: 'Notify on new achievements', group: 'settings', order: 27 },
  'settings.dailyDigest': { key: 'settings.dailyDigest', label: 'Daily Digest', description: 'Daily summary notification', group: 'settings', order: 28 },
  'settings.weeklyReport': { key: 'settings.weeklyReport', label: 'Weekly Report', description: 'Weekly progress report', group: 'settings', order: 29 },
  'settings.notificationSound': { key: 'settings.notificationSound', label: 'Notification Sound', description: 'Sound for notifications', group: 'settings', order: 30 },
  'settings.toggleSidebar': { key: 'settings.toggleSidebar', label: 'Toggle Sidebar', description: 'Show/hide sidebar shortcut', group: 'settings', order: 31 },
  'settings.openCommandPalette': { key: 'settings.openCommandPalette', label: 'Command Palette', description: 'Open command palette shortcut', group: 'settings', order: 32 },
  'settings.openSettings': { key: 'settings.openSettings', label: 'Open Settings', description: 'Open settings shortcut', group: 'settings', order: 33 },
  'settings.newQuest': { key: 'settings.newQuest', label: 'New Quest', description: 'Create quest shortcut', group: 'settings', order: 34 },
  'settings.quickSearch': { key: 'settings.quickSearch', label: 'Quick Search', description: 'Global search shortcut', group: 'settings', order: 35 },
  'settings.toggleFocus': { key: 'settings.toggleFocus', label: 'Toggle Focus', description: 'Focus mode shortcut', group: 'settings', order: 36 },
  'settings.newJournalEntry': { key: 'settings.newJournalEntry', label: 'New Journal Entry', description: 'Journal entry shortcut', group: 'settings', order: 37 },
  'settings.analyticsEnabled': { key: 'settings.analyticsEnabled', label: 'Analytics', description: 'Help improve the app with analytics', group: 'settings', order: 38 },
  'settings.crashReporting': { key: 'settings.crashReporting', label: 'Crash Reporting', description: 'Automatically report crashes', group: 'settings', order: 39 },
  'settings.shareUsageData': { key: 'settings.shareUsageData', label: 'Share Usage Data', description: 'Share detailed usage patterns', group: 'settings', order: 40 },
  'settings.showOnlineStatus': { key: 'settings.showOnlineStatus', label: 'Show Online Status', description: 'Let others see when you are active', group: 'settings', order: 41 },
  'settings.profileVisibility': { key: 'settings.profileVisibility', label: 'Profile Visibility', description: 'Who can see your profile', group: 'settings', order: 42 },
  'settings.autoBackup': { key: 'settings.autoBackup', label: 'Auto Backup', description: 'Automatically backup data', group: 'settings', order: 43 },
  'settings.backupFrequency': { key: 'settings.backupFrequency', label: 'Backup Frequency', description: 'How often to backup', group: 'settings', order: 44 },
  'settings.backupLocation': { key: 'settings.backupLocation', label: 'Backup Location', description: 'Where to store backups', group: 'settings', order: 45 },
  'settings.keepLastBackups': { key: 'settings.keepLastBackups', label: 'Keep Last Backups', description: 'Number of backups to retain', group: 'settings', order: 46 },
  'settings.includeAttachments': { key: 'settings.includeAttachments', label: 'Include Attachments', description: 'Backup file attachments', group: 'settings', order: 47 },
  'settings.hardwareAcceleration': { key: 'settings.hardwareAcceleration', label: 'Hardware Acceleration', description: 'Use GPU for rendering', group: 'settings', order: 48 },
  'settings.maxFPS': { key: 'settings.maxFPS', label: 'Max FPS', description: 'Frame rate cap', group: 'settings', order: 49 },
  'settings.cacheSize': { key: 'settings.cacheSize', label: 'Cache Size', description: 'Maximum cache size in MB', group: 'settings', order: 50 },
  'settings.lazyLoading': { key: 'settings.lazyLoading', label: 'Lazy Loading', description: 'Load content on demand', group: 'settings', order: 51 },
  'settings.virtualScrolling': { key: 'settings.virtualScrolling', label: 'Virtual Scrolling', description: 'Render only visible items', group: 'settings', order: 52 },
  'settings.concurrentQuests': { key: 'settings.concurrentQuests', label: 'Concurrent Quests', description: 'Max simultaneous active quests', group: 'settings', order: 53 },
  'settings.developerMode': { key: 'settings.developerMode', label: 'Developer Mode', description: 'Enable developer features', group: 'settings', order: 54 },
  'settings.logLevel': { key: 'settings.logLevel', label: 'Log Level', description: 'Console log verbosity', group: 'settings', order: 55 },
  'settings.enableExperimental': { key: 'settings.enableExperimental', label: 'Experimental Features', description: 'Enable beta features', group: 'settings', order: 56 },
  'settings.resetOnCrash': { key: 'settings.resetOnCrash', label: 'Reset on Crash', description: 'Reset state after crash', group: 'settings', order: 57 },
  'settings.customCSS': { key: 'settings.customCSS', label: 'Custom CSS', description: 'Inject custom CSS styles', group: 'settings', order: 58 },
  'settings.apiEndpoint': { key: 'settings.apiEndpoint', label: 'API Endpoint', description: 'Custom API server URL', group: 'settings', order: 59 },
  'settings.showFPS': { key: 'settings.showFPS', label: 'Show FPS', description: 'Display frame rate overlay', group: 'settings', order: 60 },
  'settings.showReduxLogs': { key: 'settings.showReduxLogs', label: 'Redux Logs', description: 'Log state changes to console', group: 'settings', order: 61 },
  'settings.inspectElements': { key: 'settings.inspectElements', label: 'Inspect Elements', description: 'Enable element inspector', group: 'settings', order: 62 },
  'settings.debugMode': { key: 'settings.debugMode', label: 'Debug Mode', description: 'Verbose debug output', group: 'settings', order: 63 },
  'settings.mockData': { key: 'settings.mockData', label: 'Mock Data', description: 'Use mock data instead of database', group: 'settings', order: 64 },
  'settings.hotReload': { key: 'settings.hotReload', label: 'Hot Reload', description: 'Enable hot module replacement', group: 'settings', order: 65 },

  // Backup
  'backup.autoBackup': { key: 'backup.autoBackup', label: 'Auto Backup', description: 'Enable automatic backups', group: 'backup', order: 1 },
  'backup.frequency': { key: 'backup.frequency', label: 'Frequency', description: 'Automatic backup frequency', group: 'backup', order: 2 },
  'backup.keepLastBackups': { key: 'backup.keepLastBackups', label: 'Keep Last Backups', description: 'Backups to retain', group: 'backup', order: 3 },
  'backup.includeAttachments': { key: 'backup.includeAttachments', label: 'Include Attachments', description: 'Backup attachments folder', group: 'backup', order: 4 },
  'backup.location': { key: 'backup.location', label: 'Location', description: 'External backup directory', group: 'backup', order: 5 }
}

/** Typed entry metadata for a specific key */
export type TypedConfigKeyMetadata<K extends ConfigKey> = ConfigKeyMetadata & { key: K }

/** Get typed metadata for a config key */
export function getConfigKeyMetadata<K extends ConfigKey>(key: K): TypedConfigKeyMetadata<K> {
  return CONFIG_KEY_METADATA[key] as TypedConfigKeyMetadata<K>
}

// -----------------------------------------------------------------------------
// Feature Flag Registry
// -----------------------------------------------------------------------------

/**
 * Feature flag descriptors. Each flag combines a static definition
 * (from app.config.ts FEATURE_FLAGS) with a runtime override capability.
 */
export interface FeatureFlagDefinition {
  /** Feature flag id */
  id: string
  /** Human-readable label */
  label: string
  /** Short description */
  description: string
  /** Default (static) value from app.config.ts */
  defaultValue: boolean
  /** Whether the flag can be toggled at runtime */
  mutable: boolean
}

/** Feature flag IDs tracked by the Configuration Manager */
export const FEATURE_FLAG_IDS = [
  'aiMentor',
  'cloudSync',
  'plugins',
  'analytics',
  'achievements',
  'inventory'
] as const

/** Union of all feature flag IDs */
export type FeatureFlagId = (typeof FEATURE_FLAG_IDS)[number]

