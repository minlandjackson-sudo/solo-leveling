/// <reference types="vite/client" />

/**
 * SOLO LEVELING - Vite Environment Type Declarations
 *
 * This file provides type safety for:
 * 1. Vite's import.meta.env API
 * 2. CSS/SCSS side-effect imports
 * 3. Custom environment variables defined in .env
 */

// -----------------------------------------------------------------------------
// Vite Client Types (built-in)
// -----------------------------------------------------------------------------
// The `/// <reference types="vite/client" />` directive above provides:
// - import.meta.env types
// - import.meta.hot types (HMR)
// - CSS module imports
// - Asset imports (images, fonts, etc.)

// -----------------------------------------------------------------------------
// Custom Environment Variables
// -----------------------------------------------------------------------------
interface ImportMetaEnv {
  /** Application name */
  readonly VITE_APP_NAME: string
  /** Application version */
  readonly VITE_APP_VERSION: string
  /** Enable DevTools in development */
  readonly VITE_DEVTOOLS: string
  /** Log level: debug | info | warn | error */
  readonly VITE_LOG_LEVEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// -----------------------------------------------------------------------------
// CSS Side-Effect Import Declarations
// -----------------------------------------------------------------------------
declare module '*.css'
declare module '*.scss'
declare module '*.sass'

// -----------------------------------------------------------------------------
// Asset Import Declarations
// -----------------------------------------------------------------------------
declare module '*.svg' {
  const src: string
  export default src
}

declare module '*.png' {
  const src: string
  export default src
}

declare module '*.jpg' {
  const src: string
  export default src
}

declare module '*.jpeg' {
  const src: string
  export default src
}

declare module '*.gif' {
  const src: string
  export default src
}

declare module '*.webp' {
  const src: string
  export default src
}

declare module '*.ico' {
  const src: string
  export default src
}

// -----------------------------------------------------------------------------
// Font Import Declarations
// -----------------------------------------------------------------------------
declare module '*.woff'
declare module '*.woff2'
declare module '*.ttf'
declare module '*.otf'
declare module '*.eot'