import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

/**
 * SOLO LEVELING - Electron Vite Configuration
 *
 * This unified configuration handles three build targets:
 * 1. Main process  - Node.js environment (Electron main)
 * 2. Preload script - Bridge between main and renderer (sandboxed)
 * 3. Renderer       - React + Vite browser environment
 *
 * Path aliases are configured to match tsconfig.web.json for the renderer
 * and tsconfig.node.json for the main/preload processes.
 */
export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@electron': resolve('electron'),
        '@shared': resolve('shared'),
        '@database': resolve('src/database')
      }
    },
    build: {
      rollupOptions: {
        input: {
          index: resolve('electron/main/index.ts')
        },
        external: [
          '@prisma/client',
          './generated',
          '../generated',
          '../../src/database/generated'
        ]
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@electron': resolve('electron'),
        '@shared': resolve('shared')
      }
    },
    build: {
      rollupOptions: {
        input: {
          index: resolve('electron/preload/index.ts')
        }
      }
    }
  },
  renderer: {
    root: '.',
    resolve: {
      alias: {
        '@': resolve('src'),
        '@components': resolve('src/components'),
        '@ui': resolve('src/components/ui'),
        '@features': resolve('src/features'),
        '@modules': resolve('src/modules'),
        '@pages': resolve('src/pages'),
        '@hooks': resolve('src/hooks'),
        '@contexts': resolve('src/contexts'),
        '@providers': resolve('src/providers'),
        '@services': resolve('src/services'),
        '@database': resolve('src/database'),
        '@types': resolve('src/types'),
        '@utils': resolve('src/utils'),
        '@config': resolve('src/config'),
        '@constants': resolve('src/constants'),
        '@store': resolve('src/store'),
        '@styles': resolve('src/styles'),
        '@assets': resolve('src/assets'),
        '@shared': resolve('shared')
      }
    },
    plugins: [react()],
    build: {
      rollupOptions: {
        input: {
          index: resolve('index.html')
        }
      }
    }
  }
})