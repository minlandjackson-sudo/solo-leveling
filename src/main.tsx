import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ThemeProvider } from './providers/ThemeProvider'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './styles/globals.css'

/**
 * Ascendant - React Entry Point
 *
 * This is the entry point for the React renderer process.
 * It mounts the root App component into the #root div in index.html.
 *
 * StrictMode is enabled in development to help identify potential
 * problems in the application (side effects, deprecated APIs, etc).
 *
 * The ThemeProvider wraps the entire app to provide:
 * - Live theme switching with CSS variable injection
 * - Theme persistence via Zustand
 * - Smooth animated transitions between themes
 */

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
)
