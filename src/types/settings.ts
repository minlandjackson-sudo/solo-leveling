/**
 * Ascendant - Settings Types
 *
 * Type definitions for the settings system.
 * Supports all 10 settings categories with typed values.
 */

import { Theme } from '@/types'

/** Theme mode for appearance */
export type ThemeMode = 'dark' | 'light' | 'system'

/** Language options */
export type Language = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'ko' | 'zh'

/** XP multiplier options */
export type XPMultiplier = 0.5 | 1.0 | 1.5 | 2.0 | 3.0

/** Font size options */
export type FontSize = 'sm' | 'md' | 'lg' | 'xl'

/** Animation level */
export type AnimationLevel = 'none' | 'reduced' | 'full'

/** Backup frequency */
export type BackupFrequency = 'never' | 'daily' | 'weekly' | 'monthly'

/** Log level */
export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'trace'

/** Complete settings structure */
export interface Settings {
  // General
  language: Language
  userName: string
  startMinimized: boolean
  minimizeToTray: boolean
  launchOnStartup: boolean
  defaultXP: number
  xpMultiplier: XPMultiplier

  // Appearance
  theme: Theme
  fontSize: FontSize
  animations: AnimationLevel
  sidebarCollapsed: boolean
  showAvatars: boolean
  reducedMotion: boolean
  compactMode: boolean

  // AI
  aiEnabled: boolean
  aiHost: string
  aiModel: string
  aiTemperature: number
  aiMaxTokens: number
  aiContextSize: number
  aiAutoSuggest: boolean
  aiMentorEnabled: boolean

  // Notifications
  notificationsEnabled: boolean
  soundEnabled: boolean
  desktopNotifications: boolean
  questReminders: boolean
  achievementAlerts: boolean
  dailyDigest: boolean
  weeklyReport: boolean
  notificationSound: string

  // Shortcuts
  toggleSidebar: string
  openCommandPalette: string
  openSettings: string
  newQuest: string
  quickSearch: string
  toggleFocus: string
  newJournalEntry: string

  // Privacy
  analyticsEnabled: boolean
  crashReporting: boolean
  shareUsageData: boolean
  showOnlineStatus: boolean
  profileVisibility: 'public' | 'friends' | 'private'

  // Backup
  autoBackup: boolean
  backupFrequency: BackupFrequency
  backupLocation: string
  keepLastBackups: number
  includeAttachments: boolean

  // Performance
  hardwareAcceleration: boolean
  maxFPS: number
  cacheSize: number
  lazyLoading: boolean
  virtualScrolling: boolean
  concurrentQuests: number

  // Advanced
  developerMode: boolean
  logLevel: LogLevel
  enableExperimental: boolean
  resetOnCrash: boolean
  customCSS: string
  apiEndpoint: string

  // Developer
  showFPS: boolean
  showReduxLogs: boolean
  inspectElements: boolean
  debugMode: boolean
  mockData: boolean
  hotReload: boolean
}

/** Default settings values */
export const DEFAULT_SETTINGS: Settings = {
  // General
  language: 'en',
  userName: 'Player',
  startMinimized: false,
  minimizeToTray: true,
  launchOnStartup: false,
  defaultXP: 100,
  xpMultiplier: 1.0,

  // Appearance
  theme: Theme.Obsidian,
  fontSize: 'md',
  animations: 'full',
  sidebarCollapsed: false,
  showAvatars: true,
  reducedMotion: false,
  compactMode: false,

  // AI
  aiEnabled: true,
  aiHost: 'http://localhost:11434',
  aiModel: 'llama3.1',
  aiTemperature: 0.7,
  aiMaxTokens: 2048,
  aiContextSize: 4096,
  aiAutoSuggest: true,
  aiMentorEnabled: true,

  // Notifications
  notificationsEnabled: true,
  soundEnabled: true,
  desktopNotifications: true,
  questReminders: true,
  achievementAlerts: true,
  dailyDigest: false,
  weeklyReport: true,
  notificationSound: 'default',

  // Shortcuts
  toggleSidebar: 'CmdOrCtrl+B',
  openCommandPalette: 'CmdOrCtrl+K',
  openSettings: 'CmdOrCtrl+,',
  newQuest: 'CmdOrCtrl+N',
  quickSearch: 'CmdOrCtrl+Shift+F',
  toggleFocus: 'CmdOrCtrl+Shift+Z',
  newJournalEntry: 'CmdOrCtrl+Shift+J',

  // Privacy
  analyticsEnabled: true,
  crashReporting: true,
  shareUsageData: false,
  showOnlineStatus: true,
  profileVisibility: 'friends',

  // Backup
  autoBackup: false,
  backupFrequency: 'weekly',
  backupLocation: '',
  keepLastBackups: 5,
  includeAttachments: true,

  // Performance
  hardwareAcceleration: true,
  maxFPS: 60,
  cacheSize: 512,
  lazyLoading: true,
  virtualScrolling: true,
  concurrentQuests: 3,

  // Advanced
  developerMode: false,
  logLevel: 'info',
  enableExperimental: false,
  resetOnCrash: true,
  customCSS: '',
  apiEndpoint: '',

  // Developer
  showFPS: false,
  showReduxLogs: false,
  inspectElements: false,
  debugMode: false,
  mockData: false,
  hotReload: false
}