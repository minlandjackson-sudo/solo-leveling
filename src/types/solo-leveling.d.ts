/**
 * SOLO LEVELING - Preload API Type Declarations (Renderer)
 *
 * Wires the preload script's typed API into the renderer's global scope.
 * The preload script (electron/preload/index.ts) exposes the API via
 * contextBridge.exposeInMainWorld('soloLeveling', api).
 *
 * This declaration makes `window.soloLeveling` fully typed in the
 * renderer process (tsconfig.web.json includes src/**\/*.d.ts).
 */

import type { SoloLevelingAPI } from '../../electron/preload'

declare global {
  interface Window {
    /** The typed API exposed by the preload script */
    soloLeveling: SoloLevelingAPI
  }
}

export {}

