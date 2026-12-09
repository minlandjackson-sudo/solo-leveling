import type { SoloLevelingAPI } from './index'

/**
 * SOLO LEVELING - Preload Type Declarations
 *
 * This file declares the global window.soloLeveling type so the
 * renderer process can use the IPC API with full type safety.
 *
 * The actual implementation is in electron/preload/index.ts and is
 * exposed to the renderer via contextBridge.exposeInMainWorld().
 */

declare global {
  interface Window {
    soloLeveling: SoloLevelingAPI
  }
}

export {}