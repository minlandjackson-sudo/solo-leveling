import { contextBridge, ipcRenderer } from 'electron'

/**
 * Ascendant - Electron Preload Script
 *
 * This script runs in an isolated context between the main process
 * and the renderer. It exposes a controlled, typed API to the renderer
 * via contextBridge.
 *
 * Security model:
 * - The renderer NEVER has direct access to Node.js or Electron APIs
 * - All communication is via typed IPC channels
 * - The exposed API surface is minimal and explicit
 *
 * The API is split into domains (app, system, ai, database, window) to keep
 * the surface area organized and auditable.
 */

// -----------------------------------------------------------------------------
// Type Definitions
// -----------------------------------------------------------------------------

export interface AppInfo {
  name: string
  version: string
  platform: string
  isDev: boolean
}

export interface SystemInfo {
  platform: string
  arch: string
  hostname: string
}

export interface WindowState {
  isMaximized: boolean
  isFullscreen: boolean
  isMinimized: boolean
  isNormal: boolean
  size: [number, number]
  position: [number, number]
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface DisplayInfo {
  id: number
  bounds: { x: number; y: number; width: number; height: number }
  workArea: { x: number; y: number; width: number; height: number }
  size: { width: number; height: number }
  isPrimary: boolean
  scaleFactor: number
}

export interface WindowStateChangeEvent {
  isMaximized: boolean
  isFullscreen: boolean
  isMinimized: boolean
}

// -----------------------------------------------------------------------------
// File Storage Type Definitions
// -----------------------------------------------------------------------------

/** Storage namespaces available to the renderer */
export type StorageNamespace =
  | 'userData'
  | 'cache'
  | 'exports'
  | 'temp'
  | 'backups'
  | 'attachments'
  | 'logs'

/** Storage path information returned to the renderer */
export interface StoragePaths {
  root: string
  namespaces: Record<StorageNamespace, string>
}

/** Metadata about an entry in a directory listing */
export interface StorageEntryInfo {
  name: string
  path: string
  type: 'file' | 'directory' | 'other'
  size: number
  modifiedAt: string | null
  createdAt: string | null
}

/** File statistics for a storage path */
export interface StorageStats {
  size: number
  isFile: boolean
  isDirectory: boolean
  createdAt: string
  modifiedAt: string
  accessedAt: string
}

// -----------------------------------------------------------------------------
// IPC API exposed to the renderer
// -----------------------------------------------------------------------------

const api = {
  /**
   * Application-level operations
   */
  app: {
    getInfo: (): Promise<AppInfo> => ipcRenderer.invoke('app:get-info'),
    getVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
    relaunch: (): Promise<void> => ipcRenderer.invoke('app:relaunch'),
    toggleDevTools: (): Promise<void> => ipcRenderer.invoke('app:toggle-devtools')
  },

  /**
   * System-level operations
   */
  system: {
    getInfo: (): Promise<SystemInfo> => ipcRenderer.invoke('system:get-info'),
    openExternal: (url: string): Promise<void> => ipcRenderer.invoke('system:open-external', url),
    showItemInFolder: (path: string): Promise<void> =>
      ipcRenderer.invoke('system:show-item-in-folder', path)
  },

  /**
   * AI (Ollama) operations
   * All AI inference runs locally via Ollama
   */
  ai: {
    listModels: (): Promise<string[]> => ipcRenderer.invoke('ai:list-models'),
    generate: (prompt: string, model?: string): Promise<string> =>
      ipcRenderer.invoke('ai:generate', prompt, model),
    chat: (messages: Array<{ role: string; content: string }>, model?: string): Promise<string> =>
      ipcRenderer.invoke('ai:chat', messages, model)
  },

  /**
   * Database operations (SQLite in the main process, whitelisted operations only)
   */
  database: {
    query: <T>(operation: string, args?: unknown): Promise<T> =>
      ipcRenderer.invoke('database:query', operation, args)
  },

  /**
   * Appearance: custom background image
   */
  appearance: {
    /** Open a file dialog, copy the chosen image into app data; null if cancelled */
    pickBackground: (): Promise<{ url: string; name: string } | null> =>
      ipcRenderer.invoke('appearance:pick-background'),
    /** Delete the stored background image */
    clearBackground: (): Promise<void> => ipcRenderer.invoke('appearance:clear-background')
  },

  /**
   * File Storage operations
   * Namespaced, safe file system access managed by the main process.
   * All paths are resolved against namespace roots and protected
   * against path traversal.
   */
  storage: {
    /** Initialize the storage system (creates all namespace folders) */
    initialize: (): Promise<Record<StorageNamespace, string>> =>
      ipcRenderer.invoke('storage:initialize'),

    /** Get the root path and all namespace paths */
    getPaths: (): Promise<StoragePaths> => ipcRenderer.invoke('storage:get-paths'),

    /** Resolve a relative path within a namespace to an absolute path */
    resolve: (namespace: StorageNamespace, ...segments: string[]): Promise<string> =>
      ipcRenderer.invoke('storage:resolve', { namespace, segments }),

    /** Ensure all namespace directories exist */
    ensureDirs: (): Promise<boolean> => ipcRenderer.invoke('storage:ensure-dirs'),

    /** Ensure a specific subdirectory exists within a namespace */
    ensureDir: (namespace: StorageNamespace, ...segments: string[]): Promise<string> =>
      ipcRenderer.invoke('storage:ensure-dir', { namespace, segments }),

    /** Check whether a file/directory exists within a namespace */
    exists: (namespace: StorageNamespace, ...segments: string[]): Promise<boolean> =>
      ipcRenderer.invoke('storage:exists', { namespace, segments }),

    /** Read a file as UTF-8 text. Returns null if the file doesn't exist. */
    readFile: (namespace: StorageNamespace, ...segments: string[]): Promise<string | null> =>
      ipcRenderer.invoke('storage:read-file', { namespace, segments }),

    /** Read a file as binary. Returns null if the file doesn't exist. */
    readBinary: (namespace: StorageNamespace, ...segments: string[]): Promise<Uint8Array | null> =>
      ipcRenderer.invoke('storage:read-binary', { namespace, segments }),

    /** Read and parse a JSON file. Returns null if the file doesn't exist. */
    readJson: <T>(namespace: StorageNamespace, ...segments: string[]): Promise<T | null> =>
      ipcRenderer.invoke('storage:read-json', { namespace, segments }),

    /** Atomically write text/binary data to a file. Returns the absolute path. */
    writeFile: (
      namespace: StorageNamespace,
      data: string | Uint8Array,
      ...segments: string[]
    ): Promise<string> =>
      ipcRenderer.invoke('storage:write-file', { namespace, segments, data }),

    /** Atomically write a JSON-serializable value. Returns the absolute path. */
    writeJson: (
      namespace: StorageNamespace,
      value: unknown,
      ...segments: string[]
    ): Promise<string> =>
      ipcRenderer.invoke('storage:write-json', { namespace, segments, value }),

    /** Delete a file within a namespace. Returns true if it existed. */
    delete: (namespace: StorageNamespace, ...segments: string[]): Promise<boolean> =>
      ipcRenderer.invoke('storage:delete', { namespace, segments }),

    /** List directory contents with metadata */
    list: (
      namespace: StorageNamespace,
      ...segments: string[]
    ): Promise<StorageEntryInfo[]> =>
      ipcRenderer.invoke('storage:list', { namespace, segments }),

    /** Clear all contents of a directory within a namespace */
    clear: (namespace: StorageNamespace, ...segments: string[]): Promise<number> =>
      ipcRenderer.invoke('storage:clear', { namespace, segments }),

    /** Copy a file between locations within the storage system */
    copy: (
      sourceNamespace: StorageNamespace,
      sourceSegments: string[],
      destinationNamespace: StorageNamespace,
      destinationSegments: string[]
    ): Promise<string> =>
      ipcRenderer.invoke('storage:copy', {
        source: { namespace: sourceNamespace, segments: sourceSegments },
        destination: { namespace: destinationNamespace, segments: destinationSegments }
      }),

    /** Get statistics for a path within a namespace */
    stats: (namespace: StorageNamespace, ...segments: string[]): Promise<StorageStats | null> =>
      ipcRenderer.invoke('storage:stats', { namespace, segments }),

    /** Clear the temp namespace */
    clearTemp: (): Promise<number> => ipcRenderer.invoke('storage:clear-temp'),

    /** Clear the cache namespace */
    clearCache: (): Promise<number> => ipcRenderer.invoke('storage:clear-cache'),

    /** Get the total size of a namespace in bytes */
    namespaceSize: (namespace: StorageNamespace): Promise<number> =>
      ipcRenderer.invoke('storage:namespace-size', { namespace, segments: [] })
  },

  /**
   * Window operations
   * Full control over window state, resizing, positioning, and display info.
   */
  window: {
    /** Minimize the window */
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),

    /** Toggle maximize/unmaximize */
    maximize: (): Promise<void> => ipcRenderer.invoke('window:maximize'),

    /** Close the window */
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),

    /** Check if the window is maximized */
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke('window:is-maximized'),

    /** Check if the window is fullscreen */
    isFullscreen: (): Promise<boolean> => ipcRenderer.invoke('window:is-fullscreen'),

    /** Toggle fullscreen mode */
    toggleFullscreen: (): Promise<void> => ipcRenderer.invoke('window:toggle-fullscreen'),

    /** Get the current window state (size, position, maximized, fullscreen) */
    getState: (): Promise<WindowState | null> => ipcRenderer.invoke('window:get-state'),

    /** Get information about all connected displays */
    getDisplays: (): Promise<DisplayInfo[]> => ipcRenderer.invoke('window:get-displays'),

    /**
     * Listen for window state changes (maximize, fullscreen, minimize, restore).
     * Returns an unsubscribe function.
     */
    onStateChange: (callback: (state: WindowStateChangeEvent) => void): (() => void) => {
      const handler = (_event: Electron.IpcRendererEvent, state: WindowStateChangeEvent): void => {
        callback(state)
      }
      ipcRenderer.on('window:state-changed', handler)
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeListener('window:state-changed', handler)
      }
    }
  }
} as const

// -----------------------------------------------------------------------------
// Expose the API to the renderer via contextBridge
// -----------------------------------------------------------------------------

contextBridge.exposeInMainWorld('ascendant', api)

// -----------------------------------------------------------------------------
// Type export for the renderer (consumed via typeof)
// -----------------------------------------------------------------------------

export type AscendantAPI = typeof api