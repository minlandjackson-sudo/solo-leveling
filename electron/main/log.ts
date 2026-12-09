/**
 * Ascendant - Main-process error log.
 *
 * The installed app has no visible console, so startup problems are also
 * written to <userData>/logs/main.log, kept under about 1 MB.
 */

import { app } from 'electron'
import { appendFileSync, mkdirSync, statSync, writeFileSync } from 'fs'
import { join } from 'path'

const MAX_BYTES = 1024 * 1024

export function logError(context: string, error: unknown): void {
  console.error(`[${context}]`, error)
  try {
    const dir = join(app.getPath('userData'), 'logs')
    mkdirSync(dir, { recursive: true })
    const file = join(dir, 'main.log')
    try {
      if (statSync(file).size > MAX_BYTES) writeFileSync(file, '')
    } catch {
      // File does not exist yet
    }
    const detail = error instanceof Error ? error.stack ?? error.message : String(error)
    appendFileSync(file, `${new Date().toISOString()} [${context}] ${detail}\n`)
  } catch {
    // Logging must never crash the app
  }
}
