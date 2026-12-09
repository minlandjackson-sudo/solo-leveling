/**
 * SOLO LEVELING - Window State Manager
 *
 * Manages window state persistence including size, position, and maximized state.
 * Handles multi-monitor scenarios by validating saved positions against current
 * display configuration.
 *
 * The state is persisted to a JSON file in the app's userData directory.
 */

import type { BrowserWindow} from 'electron';
import { app, screen } from 'electron'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export interface WindowState {
  x: number | undefined
  y: number | undefined
  width: number
  height: number
  isMaximized: boolean
  isFullscreen: boolean
}

interface PersistedState {
  x: number | null
  y: number | null
  width: number
  height: number
  isMaximized: boolean
  isFullscreen: boolean
}

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

const DEFAULT_WIDTH = 1440
const DEFAULT_HEIGHT = 900
const MIN_WIDTH = 1024
const MIN_HEIGHT = 700
const MAX_WIDTH = 0 // 0 means no maximum
const MAX_HEIGHT = 0 // 0 means no maximum

const STATE_FILE = 'window-state.json'

// -----------------------------------------------------------------------------
// Window State Manager
// -----------------------------------------------------------------------------

class WindowStateManager {
  private state: WindowState | null = null
  private stateFilePath: string = ''
  private saveTimer: ReturnType<typeof setTimeout> | null = null

  /**
   * Initializes the manager. Must be called after app 'ready' event.
   * The 'screen' module and app.getPath() can only be used after ready.
   */
  initialize(): void {
    this.stateFilePath = join(app.getPath('userData'), STATE_FILE)
    this.state = this.loadState()
  }

  /**
   * Loads persisted window state, validating it against current display setup.
   */
  private loadState(): WindowState {
    try {
      if (existsSync(this.stateFilePath)) {
        const raw = readFileSync(this.stateFilePath, 'utf-8')
        const parsed: PersistedState = JSON.parse(raw)

        // Validate against current display configuration
        const state = this.validateState(parsed)

        return state
      }
    } catch (error) {
      console.error('Failed to load window state:', error)
    }

    return this.getDefaultState()
  }

  /**
   * Returns the default window state.
   */
  private getDefaultState(): WindowState {
    const { width, height } = this.getCenteredBounds(DEFAULT_WIDTH, DEFAULT_HEIGHT)

    return {
      x: undefined,
      y: undefined,
      width,
      height,
      isMaximized: false,
      isFullscreen: false
    }
  }

  /**
   * Validates the persisted state against current display configuration.
   * Ensures the window is visible on at least one available display.
   */
  private validateState(persisted: PersistedState): WindowState {
    const displays = screen.getAllDisplays()

    // If no displays, return defaults
    if (displays.length === 0) {
      return this.getDefaultState()
    }

    // Clamp dimensions to valid ranges
    const width = Math.max(MIN_WIDTH, persisted.width)
    const height = Math.max(MIN_HEIGHT, persisted.height)

    // If max dimensions are set, clamp to them
    const clampedWidth = MAX_WIDTH > 0 ? Math.min(width, MAX_WIDTH) : width
    const clampedHeight = MAX_HEIGHT > 0 ? Math.min(height, MAX_HEIGHT) : height

    // Check if the saved position is valid on any display
    if (persisted.x !== null && persisted.y !== null) {
      const isOnDisplay = displays.some((display) => {
        const { x, y, width: dWidth, height: dHeight } = display.workArea
        // Check if window center would be on this display
        const windowCenterX = persisted.x! + clampedWidth / 2
        const windowCenterY = persisted.y! + clampedHeight / 2
        return (
          windowCenterX >= x &&
          windowCenterX <= x + dWidth &&
          windowCenterY >= y &&
          windowCenterY <= y + dHeight
        )
      })

      if (isOnDisplay) {
        return {
          x: persisted.x,
          y: persisted.y,
          width: clampedWidth,
          height: clampedHeight,
          isMaximized: persisted.isMaximized,
          isFullscreen: persisted.isFullscreen
        }
      }
    }

    // Position is invalid or missing, center on the primary display
    const centered = this.getCenteredBounds(clampedWidth, clampedHeight)

    return {
      x: centered.x,
      y: centered.y,
      width: clampedWidth,
      height: clampedHeight,
      isMaximized: persisted.isMaximized,
      isFullscreen: persisted.isFullscreen
    }
  }

  /**
   * Calculates centered bounds for the primary display.
   */
  private getCenteredBounds(
    width: number,
    height: number
  ): { x: number; y: number; width: number; height: number } {
    const primaryDisplay = screen.getPrimaryDisplay()
    const { x, y, width: screenWidth, height: screenHeight } = primaryDisplay.workArea

    return {
      x: Math.round(x + (screenWidth - width) / 2),
      y: Math.round(y + (screenHeight - height) / 2),
      width,
      height
    }
  }

  /**
   * Persists the current window state to disk.
   * Debounced to avoid excessive writes during resize.
   */
  saveState(window: BrowserWindow): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }

    this.saveTimer = setTimeout(() => {
      try {
        const isMaximized = window.isMaximized()
        const isFullscreen = window.isFullScreen()
        const windowBounds = window.getBounds()
        const bounds = !isMaximized && !isFullscreen ? windowBounds : this.state ?? windowBounds

        const stateToPersist: PersistedState = {
          x: bounds.x ?? null,
          y: bounds.y ?? null,
          width: bounds.width,
          height: bounds.height,
          isMaximized,
          isFullscreen
        }

        writeFileSync(this.stateFilePath, JSON.stringify(stateToPersist, null, 2), 'utf-8')

        this.state = {
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          isMaximized,
          isFullscreen
        }
      } catch (error) {
        console.error('Failed to save window state:', error)
      }
    }, 300) // 300ms debounce
  }

  /**
   * Returns the current window state for creating a new BrowserWindow.
   */
  getState(): WindowState {
    if (!this.state) {
      // Fallback if initialize() wasn't called (shouldn't happen in normal flow)
      return {
        x: undefined,
        y: undefined,
        width: DEFAULT_WIDTH,
        height: DEFAULT_HEIGHT,
        isMaximized: false,
        isFullscreen: false
      }
    }
    return { ...this.state }
  }

  /**
   * Returns the minimum window dimensions.
   */
  getMinSize(): { width: number; height: number } {
    return { width: MIN_WIDTH, height: MIN_HEIGHT }
  }

  /**
   * Returns the maximum window dimensions (0 = no limit).
   */
  getMaxSize(): { width: number; height: number } {
    return { width: MAX_WIDTH, height: MAX_HEIGHT }
  }
}

// -----------------------------------------------------------------------------
// Singleton Export
// -----------------------------------------------------------------------------

export const windowStateManager = new WindowStateManager()