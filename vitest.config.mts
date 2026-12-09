import { defineConfig } from 'vitest/config'

// Unit tests for pure logic (game rules). Code that needs Electron or the
// native SQLite module is exercised in the running app instead.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node'
  }
})
