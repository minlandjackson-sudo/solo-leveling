/**
 * SOLO LEVELING - Application Configuration
 *
 * This module defines static application-level configuration that
 * does not change at runtime. Environment-specific values are in env.ts.
 *
 * These constants are the single source of truth for app-wide settings
 * like window dimensions, storage paths, and feature flags.
 */

/**
 * Application metadata
 */
export const APP_CONFIG = {
  name: 'SOLO LEVELING',
  version: '1.0.0',
  description: 'Transform your life into an RPG game where every action earns XP, unlocks skills, and levels up the player.',
  author: 'SOLO LEVELING',
  license: 'MIT'
} as const

/**
 * Window configuration defaults
 */
export const WINDOW_CONFIG = {
  defaultWidth: 1440,
  defaultHeight: 900,
  minWidth: 1024,
  minHeight: 700,
  backgroundColor: '#0a0a0f'
} as const

/**
 * Database configuration
 */
export const DATABASE_CONFIG = {
  provider: 'sqlite',
  filename: 'solo-leveling.db'
} as const

/**
 * AI (Ollama) configuration defaults
 */
export const AI_CONFIG = {
  defaultHost: 'http://localhost:11434',
  defaultModel: 'llama3.1',
  requestTimeout: 30000, // 30 seconds
  maxRetries: 3
} as const

/**
 * XP and leveling system configuration
 */
export const XP_CONFIG = {
  baseXP: 100,
  multiplier: 1.0,
  levelCap: 100,
  xpCurve: 1.5, // exponential growth factor
  xpFormula: 'exponential', // exponential | linear | quadratic | cubic
  prestige: {
    enabled: true,
    maxPrestige: 50,
    xpResetOnPrestige: true,
    bonusPerPrestige: 0.05, // 5% bonus per prestige level
    minLevelToPrestige: 100
  },
  milestones: {
    enabled: true,
    checkOnLevelUp: true,
    autoClaim: false
  },
  rewards: {
    enabled: true,
    claimOnLevelUp: true
  }
} as const

/**
 * Feature flags for progressive rollout
 */
export const FEATURE_FLAGS = {
  aiMentor: true,
  cloudSync: false, // Future feature
  plugins: false, // Future feature
  analytics: true,
  achievements: true,
  inventory: true
} as const

/**
 * Storage paths (relative to app userData directory)
 */
export const STORAGE_PATHS = {
  database: 'solo-leveling.db',
  userData: 'userData',
  cache: 'cache',
  exports: 'exports',
  temp: 'temp',
  backups: 'backups',
  attachments: 'attachments',
  logs: 'logs'
} as const

export type AppConfig = typeof APP_CONFIG
export type WindowConfig = typeof WINDOW_CONFIG
export type DatabaseConfig = typeof DATABASE_CONFIG
export type AIConfig = typeof AI_CONFIG
export type XPConfig = typeof XP_CONFIG
export type FeatureFlags = typeof FEATURE_FLAGS
export type StoragePaths = typeof STORAGE_PATHS