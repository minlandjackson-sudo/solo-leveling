/**
 * SOLO LEVELING - Environment Configuration
 *
 * This module provides typed access to environment variables in the
 * renderer process. Variables are accessed via Vite's import.meta.env
 * and are prefixed with VITE_ (per Vite convention).
 *
 * Main process variables (OLLAMA_HOST, DATABASE_URL) are accessed
 * directly via process.env in the Electron main process.
 */

/**
 * Application environment variables (renderer-accessible)
 */
export const env = {
  /** Application name */
  appName: import.meta.env.VITE_APP_NAME ?? 'SOLO LEVELING',

  /** Application version */
  appVersion: import.meta.env.VITE_APP_VERSION ?? '1.0.0',

  /** Whether DevTools should be enabled */
  devtools: import.meta.env.VITE_DEVTOOLS === 'true',

  /** Log level for the application */
  logLevel: (import.meta.env.VITE_LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error') ?? 'info',

  /** Whether the app is running in development mode */
  isDev: import.meta.env.DEV ?? false,

  /** Whether the app is running in production mode */
  isProd: import.meta.env.PROD ?? false
} as const

/**
 * AI (Ollama) configuration
 * These are used by the main process, exposed here for reference
 */
export const aiConfig = {
  host: process?.env?.OLLAMA_HOST ?? 'http://localhost:11434',
  defaultModel: process?.env?.OLLAMA_DEFAULT_MODEL ?? 'llama3.1',
  availableModels: (process?.env?.OLLAMA_AVAILABLE_MODELS ?? 'llama3.1').split(',')
} as const

/**
 * Database configuration
 */
export const dbConfig = {
  url: process?.env?.DATABASE_URL ?? 'file:./solo-leveling.db'
} as const

export type Env = typeof env
export type AIConfig = typeof aiConfig
export type DBConfig = typeof dbConfig