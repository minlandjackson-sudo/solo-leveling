import { app, BrowserWindow, shell, ipcMain, screen } from 'electron'
import { join } from 'path'
import { arch, hostname } from 'os'
import { Ollama } from 'ollama'
import { windowStateManager } from './windowState'
import { storageManager } from './storage'
import {
  dbInitializer,
  dbConnection,
  campaignRepository,
  xpTransactionRepository,
  xpPeriodSummaryRepository
} from '../../src/database'
import type {
  CampaignCreateInput,
  CampaignQueryOptions,
  CampaignUpdateInput,
  XPTransactionCreateInput,
  XPTransactionQueryOptions,
  XPPeriodSummaryCreateInput,
  XPPeriodSummaryQueryOptions
} from '../../src/database'

/**
 * SOLO LEVELING - Electron Main Process
 *
 * This is the entry point for the Electron main process.
 * It creates the application window and manages the app lifecycle.
 *
 * Security model:
 * - Context isolation: enabled (renderer cannot access Node.js directly)
 * - Node integration: disabled (renderer runs in a sandboxed context)
 * - Preload script: bridges main and renderer via a controlled IPC API
 *
 * The preload script exposes a minimal, typed API to the renderer via
 * contextBridge, ensuring the renderer never has direct access to
 * Node.js APIs or Electron modules.
 */

let mainWindow: BrowserWindow | null = null

/**
 * Application info returned to the renderer via `app:get-info`.
 * Mirrors the AppInfo interface exposed in the preload bridge.
 */
interface AppInfo {
  name: string
  version: string
  platform: string
  isDev: boolean
}

/**
 * System info returned to the renderer via `system:get-info`.
 * Mirrors the SystemInfo interface exposed in the preload bridge.
 */
interface SystemInfo {
  platform: string
  arch: string
  hostname: string
}

/**
 * Creates the main application window with restored state.
 *
 * Features:
 * - Restores previous window size and position
 * - Validates position against current display configuration (multi-monitor)
 * - Restores maximized/fullscreen state if it was previously set
 * - Sets minimum/maximum window size constraints
 * - Smooth appearance with ready-to-show event
 */
function createWindow(): void {
  const savedState = windowStateManager.getState()
  const minSize = windowStateManager.getMinSize()
  const maxSize = windowStateManager.getMaxSize()

  mainWindow = new BrowserWindow({
    title: 'SOLO LEVELING',
    x: savedState.x,
    y: savedState.y,
    width: savedState.width,
    height: savedState.height,
    minWidth: minSize.width,
    minHeight: minSize.height,
    maxWidth: maxSize.width > 0 ? maxSize.width : undefined,
    maxHeight: maxSize.height > 0 ? maxSize.height : undefined,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true
    }
  })

  // Restore maximized state if it was previously set
  if (savedState.isMaximized) {
    mainWindow.maximize()
  }

  // Restore fullscreen state if it was previously set
  if (savedState.isFullscreen) {
    mainWindow.setFullScreen(true)
  }

  // Show window when ready to prevent visual flash
  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  // Save window state on resize, move, maximize, and fullscreen changes
  mainWindow.on('resize', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  mainWindow.on('move', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  mainWindow.on('maximize', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  mainWindow.on('unmaximize', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  mainWindow.on('enter-full-screen', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow) windowStateManager.saveState(mainWindow)
  })

  // Open external links in the default browser, not in-app
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  // Load the appropriate content based on environment
  if (process.env['ELECTRON_RENDERER_URL']) {
    // Development: load from Vite dev server
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    // Production: load built HTML file
    // The built renderer output lives in `out/renderer`, which is one level
    // up from `out/main` (where this main script is bundled by electron-vite).
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// -----------------------------------------------------------------------------
// IPC Handlers
// -----------------------------------------------------------------------------

/**
 * Registers all IPC handlers for window operations.
 */
function registerIpcHandlers(): void {
  // Window control operations
  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize()
  })

  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })

  ipcMain.handle('window:close', () => {
    mainWindow?.close()
  })

  // Extended window operations
  ipcMain.handle('window:is-maximized', (): boolean => {
    return mainWindow?.isMaximized() ?? false
  })

  ipcMain.handle('window:is-fullscreen', (): boolean => {
    return mainWindow?.isFullScreen() ?? false
  })

  ipcMain.handle('window:toggle-fullscreen', () => {
    if (mainWindow) {
      const isFullscreen = mainWindow.isFullScreen()
      mainWindow.setFullScreen(!isFullscreen)
    }
  })

  ipcMain.handle('window:get-state', () => {
    if (!mainWindow) return null
    return {
      isMaximized: mainWindow.isMaximized(),
      isFullscreen: mainWindow.isFullScreen(),
      isMinimized: mainWindow.isMinimized(),
      isNormal: mainWindow.isNormal(),
      size: mainWindow.getSize(),
      position: mainWindow.getPosition(),
      bounds: mainWindow.getBounds()
    }
  })

  // Display/monitor information
  ipcMain.handle('window:get-displays', () => {
    return screen.getAllDisplays().map((display) => ({
      id: display.id,
      bounds: display.bounds,
      workArea: display.workArea,
      size: display.size,
      isPrimary: display.id === screen.getPrimaryDisplay().id,
      scaleFactor: display.scaleFactor
    }))
  })

  // Window state change notifications (for renderer to subscribe)
  if (mainWindow) {
    const notifyStateChange = (): void => {
      mainWindow?.webContents.send('window:state-changed', {
        isMaximized: mainWindow?.isMaximized() ?? false,
        isFullscreen: mainWindow?.isFullScreen() ?? false,
        isMinimized: mainWindow?.isMinimized() ?? false
      })
    }

    mainWindow.on('maximize', notifyStateChange)
    mainWindow.on('unmaximize', notifyStateChange)
    mainWindow.on('enter-full-screen', notifyStateChange)
    mainWindow.on('leave-full-screen', notifyStateChange)
    mainWindow.on('minimize', notifyStateChange)
    mainWindow.on('restore', notifyStateChange)
  }

  // ---------------------------------------------------------------------------
  // App-level operations
  // ---------------------------------------------------------------------------

  ipcMain.handle('app:get-info', (): AppInfo => {
    return {
      name: 'SOLO LEVELING',
      version: '1.0.0',
      platform: process.platform,
      isDev: !app.isPackaged
    }
  })

  ipcMain.handle('app:get-version', (): string => '1.0.0')

  ipcMain.handle('app:relaunch', () => {
    app.relaunch()
    app.quit()
  })

  // ---------------------------------------------------------------------------
  // System-level operations
  // ---------------------------------------------------------------------------

  ipcMain.handle('system:get-info', (): SystemInfo => {
    return {
      platform: process.platform,
      arch: arch(),
      hostname: hostname()
    }
  })

  ipcMain.handle('system:open-external', (_event, url: unknown) => {
    if (typeof url !== 'string' || url.length === 0) {
      throw new Error("Missing required argument: 'url'")
    }
    return shell.openExternal(url)
  })

  ipcMain.handle('system:show-item-in-folder', (_event, targetPath: unknown) => {
    if (typeof targetPath !== 'string' || targetPath.length === 0) {
      throw new Error("Missing required argument: 'path'")
    }
    return shell.showItemInFolder(targetPath)
  })

  // ---------------------------------------------------------------------------
  // AI (Ollama) operations
  // ---------------------------------------------------------------------------

  const aiClient = new Ollama({
    host: process.env['OLLAMA_HOST'] ?? 'http://localhost:11434'
  })

  /** Resolves an optional model argument to a concrete Ollama model name. */
  const resolveOllamaModel = (model: unknown): string => {
    if (typeof model === 'string' && model.length > 0) return model
    return process.env['OLLAMA_DEFAULT_MODEL'] ?? 'llama3.1'
  }

  ipcMain.handle('ai:list-models', async (): Promise<string[]> => {
    const response = await aiClient.list()
    const models = response?.models ?? []
    return models
      .map((model) => model?.model ?? model?.name)
      .filter((value): value is string => typeof value === 'string' && value.length > 0)
  })

  ipcMain.handle(
    'ai:generate',
    async (_event, prompt: unknown, model: unknown): Promise<string> => {
      if (typeof prompt !== 'string' || prompt.length === 0) {
        throw new Error("Missing required argument: 'prompt'")
      }
      const response = await aiClient.generate({
        model: resolveOllamaModel(model),
        prompt,
        stream: false
      })
      return response?.response ?? ''
    }
  )

  ipcMain.handle(
    'ai:chat',
    async (_event, messages: unknown, model: unknown): Promise<string> => {
      if (!Array.isArray(messages) || messages.length === 0) {
        throw new Error("Missing required argument: 'messages'")
      }

      const safeMessages = messages
        .filter(
          (message): message is { role: string; content: string } =>
            typeof message === 'object' &&
            message !== null &&
            typeof (message as { role?: unknown }).role === 'string' &&
            typeof (message as { content?: unknown }).content === 'string'
        )
        .map((message) => ({ role: message.role, content: message.content }))

      if (safeMessages.length === 0) {
        throw new Error("Invalid argument: 'messages' must contain { role, content } objects")
      }

      const response = await aiClient.chat({
        model: resolveOllamaModel(model),
        messages: safeMessages,
        stream: false
      })
      return response?.message?.content ?? ''
    }
  )

  // ---------------------------------------------------------------------------
  // Database operations (whitelisted dispatch)
  // ---------------------------------------------------------------------------

  ipcMain.handle('database:query', async (_event, operation: unknown, args: unknown) => {
    if (typeof operation !== 'string' || operation.length === 0) {
      throw new Error("Missing required argument: 'operation'")
    }

    const payload = (args ?? {}) as {
      id?: string
      ids?: string[]
      userId?: string
      limit?: number
      options?: CampaignQueryOptions |
        XPTransactionQueryOptions |
        XPPeriodSummaryQueryOptions
      input?: CampaignCreateInput |
        CampaignUpdateInput |
        XPTransactionCreateInput |
        XPPeriodSummaryCreateInput
    }

    switch (operation) {
      // --- Campaigns ---
      case 'campaign.list':
        return campaignRepository.findCampaigns(payload.options as CampaignQueryOptions ?? {})
      case 'campaign.get':
        if (!payload.id) throw new Error("Missing required argument: 'id'")
        return campaignRepository.findById(payload.id)
      case 'campaign.create':
        return campaignRepository.createCampaign(payload.input as CampaignCreateInput)
      case 'campaign.update':
        if (!payload.id) throw new Error("Missing required argument: 'id'")
        return campaignRepository.updateCampaign(payload.id, payload.input as CampaignUpdateInput)
      case 'campaign.delete':
        if (!payload.id) throw new Error("Missing required argument: 'id'")
        return campaignRepository.deleteCampaign(payload.id)
      case 'campaign.deleteMany':
        if (!Array.isArray(payload.ids) || payload.ids.length === 0) {
          throw new Error("Missing required argument: 'ids'")
        }
        return campaignRepository.deleteManyCampaigns(payload.ids)
      case 'campaign.count':
        return campaignRepository.countCampaigns(payload.options as CampaignQueryOptions ?? {})

      // --- XP Transactions ---
      case 'xp.list':
        return xpTransactionRepository.findTransactions(
          (payload.options as XPTransactionQueryOptions | undefined) ?? {}
        )
      case 'xp.recent':
        if (!payload.userId) throw new Error("Missing required argument: 'userId'")
        return xpTransactionRepository.findRecentTransactions(payload.userId, payload.limit ?? 50)
      case 'xp.create':
        return xpTransactionRepository.createTransaction(payload.input as XPTransactionCreateInput)
      case 'xp.count':
        if (!payload.userId) throw new Error("Missing required argument: 'userId'")
        return xpTransactionRepository.countTransactions(payload.userId)
      case 'xp.deleteAll':
        if (!payload.userId) throw new Error("Missing required argument: 'userId'")
        return xpTransactionRepository.deleteAllForUser(payload.userId)

      // --- XP Period Summaries ---
      case 'xp.summaries':
        return xpPeriodSummaryRepository.findSummaries(
          (payload.options as XPPeriodSummaryQueryOptions | undefined) ?? {}
        )
      case 'xp.summary.upsert':
        return xpPeriodSummaryRepository.upsertSummary(
          payload.input as XPPeriodSummaryCreateInput
        )

      default:
        throw new Error(`Unknown database operation: ${operation}`)
    }
  })

  // ---------------------------------------------------------------------------
  // File Storage operations
  // ---------------------------------------------------------------------------

  /** Normalizes IPC arguments into { namespace, segments } */
  const parsePathArgs = (args: unknown): { namespace: string; segments: string[] } => {
    const { namespace, segments = [] } = (args ?? {}) as {
      namespace?: string
      segments?: string[]
    }
    if (typeof namespace !== 'string' || namespace.length === 0) {
      throw new Error("Missing required argument: 'namespace'")
    }
    if (!Array.isArray(segments) || segments.some((s) => typeof s !== 'string')) {
      throw new Error("'segments' must be an array of strings")
    }
    return { namespace, segments }
  }

  ipcMain.handle('storage:initialize', () => {
    return storageManager.isInitialized()
      ? storageManager.getNamespacePaths()
      : storageManager.initialize()
  })

  ipcMain.handle('storage:get-paths', () => {
    return {
      root: storageManager.getRootPath(),
      namespaces: storageManager.getNamespacePaths()
    }
  })

  ipcMain.handle('storage:resolve', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.resolve(namespace as never, ...segments)
  })

  ipcMain.handle('storage:ensure-dirs', () => {
    return storageManager.ensureDirectories().then(() => true)
  })

  ipcMain.handle('storage:ensure-dir', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.ensureDir(namespace as never, ...segments)
  })

  ipcMain.handle('storage:exists', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.exists(namespace as never, ...segments)
  })

  ipcMain.handle('storage:read-file', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.readFile(namespace as never, ...segments)
  })

  ipcMain.handle('storage:read-binary', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.readBinary(namespace as never, ...segments)
  })

  ipcMain.handle('storage:read-json', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.readJson(namespace as never, ...segments)
  })

  ipcMain.handle('storage:write-file', (_event, args: unknown) => {
    const { namespace, segments, data } = (args ?? {}) as {
      namespace?: string
      segments?: string[]
      data?: string | Uint8Array
    }
    if (typeof data !== 'string' && !(data instanceof Uint8Array)) {
      throw new Error("Missing required argument: 'data'")
    }
    if (typeof namespace !== 'string' || namespace.length === 0) {
      throw new Error("Missing required argument: 'namespace'")
    }
    const safeSegments = Array.isArray(segments)
      ? segments.filter((s): s is string => typeof s === 'string')
      : []
    return storageManager.writeFile(namespace as never, data, ...safeSegments)
  })

  ipcMain.handle('storage:write-json', (_event, args: unknown) => {
    const { namespace, segments, value } = (args ?? {}) as {
      namespace?: string
      segments?: string[]
      value?: unknown
    }
    if (typeof namespace !== 'string' || namespace.length === 0) {
      throw new Error("Missing required argument: 'namespace'")
    }
    const safeSegments = Array.isArray(segments)
      ? segments.filter((s): s is string => typeof s === 'string')
      : []
    return storageManager.writeJson(namespace as never, value, ...safeSegments)
  })

  ipcMain.handle('storage:delete', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.delete(namespace as never, ...segments)
  })

  ipcMain.handle('storage:list', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.list(namespace as never, ...segments)
  })

  ipcMain.handle('storage:clear', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.clear(namespace as never, ...segments)
  })

  ipcMain.handle('storage:copy', (_event, args: unknown) => {
    const { source, destination } = (args ?? {}) as {
      source?: { namespace?: string; segments?: string[] }
      destination?: { namespace?: string; segments?: string[] }
    }
    if (!source?.namespace || !destination?.namespace) {
      throw new Error("Missing required argument: 'source.namespace' or 'destination.namespace'")
    }
    return storageManager.copy(
      source.namespace as never,
      Array.isArray(source.segments) ? source.segments.filter((s): s is string => typeof s === 'string') : [],
      destination.namespace as never,
      Array.isArray(destination.segments)
        ? destination.segments.filter((s): s is string => typeof s === 'string')
        : []
    )
  })

  ipcMain.handle('storage:stats', (_event, args: unknown) => {
    const { namespace, segments } = parsePathArgs(args)
    return storageManager.stats(namespace as never, ...segments)
  })

  ipcMain.handle('storage:clear-temp', () => {
    return storageManager.clearTemp()
  })

  ipcMain.handle('storage:clear-cache', () => {
    return storageManager.clearCache()
  })

  ipcMain.handle('storage:namespace-size', (_event, args: unknown) => {
    const { namespace } = parsePathArgs(args)
    return storageManager.getNamespaceSize(namespace as never)
  })
}

/**
 * App lifecycle: when Electron has finished initialization,
 * create the window. Some APIs can only be used after this event.
 */
app.whenReady().then(async () => {
  // Initialize window state manager after app is ready
  // (screen module and app.getPath require the 'ready' event)
  windowStateManager.initialize()

  // Initialize the file storage system
  // (creates userData/cache/exports/temp/backups/attachments/logs folders)
  try {
    await storageManager.initialize()
  } catch (error) {
    console.error('[Main] Storage initialization failed:', error)
    // Continue starting the app - file storage features will be unavailable
    // but the UI will still load and show an error state
  }

  // Initialize the database (creates file, runs migrations, sets version)
  try {
    await dbInitializer.initialize()
  } catch (error) {
    console.error('[Main] Database initialization failed:', error)
    // Continue starting the app - database features will be unavailable
    // but the UI will still load and show an error state
  }

  createWindow()
  registerIpcHandlers()

  // macOS: re-create window when dock icon is clicked and no windows are open
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

/**
 * Quit when all windows are closed, except on macOS.
 * On macOS, apps typically stay active until the user quits explicitly.
 * Gracefully disconnects the database before quitting.
 */
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Gracefully shutdown the database before quitting
    dbInitializer.shutdown().finally(() => {
      app.quit()
    })
  }
})

/**
 * Clean up resources before the app quits.
 * Ensures the database connection is properly closed.
 */
app.on('before-quit', () => {
  if (dbConnection.isConnected()) {
    dbConnection.disconnect().catch((error) => {
      console.error('[Main] Database disconnect error:', error)
    })
  }
})

// Security: prevent new-window navigation to untrusted origins
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-navigate', (event, url) => {
    const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174']
    const parsedUrl = new URL(url)
    if (!allowedOrigins.includes(parsedUrl.origin)) {
      event.preventDefault()
    }
  })
})