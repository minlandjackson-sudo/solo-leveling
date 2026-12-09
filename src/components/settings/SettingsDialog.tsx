/**
 * Ascendant - Settings Dialog Component
 *
 * Main settings dialog with sidebar navigation and all 10 settings pages.
 * Opens as a modal overlay with smooth animations.
 */

import { AppearanceSettings } from './AppearanceSettings'
import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Settings as SettingsIcon,
  Palette,
  Brain,
  Bell,
  Keyboard,
  Shield,
  Database,
  Zap,
  Wrench,
  Code2
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSettingsStore } from '@/store/settings-store'
import {
  GeneralSettings,
  AISettings,
  NotificationsSettings,
  ShortcutsSettings,
  PrivacySettings,
  BackupSettings,
  PerformanceSettings,
  AdvancedSettings,
  DeveloperSettings
} from './SettingsPages'

interface SettingsPage {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  component: React.ComponentType
}

const SETTINGS_PAGES: SettingsPage[] = [
  { id: 'general', label: 'General', icon: SettingsIcon, component: GeneralSettings },
  { id: 'appearance', label: 'Appearance', icon: Palette, component: AppearanceSettings },
  { id: 'ai', label: 'AI', icon: Brain, component: AISettings },
  { id: 'notifications', label: 'Notifications', icon: Bell, component: NotificationsSettings },
  { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard, component: ShortcutsSettings },
  { id: 'privacy', label: 'Privacy', icon: Shield, component: PrivacySettings },
  { id: 'backup', label: 'Backup', icon: Database, component: BackupSettings },
  { id: 'performance', label: 'Performance', icon: Zap, component: PerformanceSettings },
  { id: 'advanced', label: 'Advanced', icon: Wrench, component: AdvancedSettings },
  { id: 'developer', label: 'Developer Mode', icon: Code2, component: DeveloperSettings }
]

export function SettingsDialog() {
  const { isOpen, activePage, close, setActivePage } = useSettingsStore()

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, close])

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const currentPage = SETTINGS_PAGES.find((p) => p.id === activePage) ?? SETTINGS_PAGES[0]
  const CurrentComponent = currentPage.component

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[600px] max-h-[90vh] w-[900px] max-w-[95vw] overflow-hidden rounded-xl border border-border/50 bg-background shadow-2xl"
          >
            {/* Settings Sidebar */}
            <div className="flex w-56 flex-col border-r border-border/30 bg-card/30">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border/30 px-4 py-4">
                <h2 className="text-sm font-semibold text-foreground">Settings</h2>
              </div>

              {/* Navigation */}
              <nav className="flex-1 overflow-y-auto p-2">
                {SETTINGS_PAGES.map((page) => {
                  const Icon = page.icon
                  const isActive = activePage === page.id
                  return (
                    <button
                      key={page.id}
                      onClick={() => setActivePage(page.id)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium',
                        'transition-colors duration-200',
                        isActive
                          ? 'bg-primary/15 text-primary'
                          : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span>{page.label}</span>
                    </button>
                  )
                })}
              </nav>

              {/* Footer */}
              <div className="border-t border-border/30 p-3">
                <p className="text-[10px] text-muted-foreground/50">
                  Settings auto-save
                </p>
              </div>
            </div>

            {/* Settings Content */}
            <div className="flex flex-1 flex-col">
              {/* Content Header */}
              <div className="flex items-center justify-between border-b border-border/30 px-6 py-4">
                <div>
                  <h3 className="text-base font-semibold text-foreground">{currentPage.label}</h3>
                </div>
                <button
                  onClick={close}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors duration-200"
                  aria-label="Close settings"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Content Body */}
              <div className="flex-1 overflow-y-auto p-6">
                <CurrentComponent />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}