/**
 * Ascendant - Settings Pages
 *
 * All 10 settings category pages using reusable components.
 * Each page reads from and writes to the settings store automatically.
 */

import {
  Code2,
  Download,
  Upload,
  Trash2,
  RotateCcw
} from 'lucide-react'
import { useSettingsStore } from '@/store/settings-store'
import { toast } from '@/components/toast'
import { useThemeStore } from '@/store/theme-store'
import { SettingsSection } from './SettingsSection'
import { SettingsRow } from './SettingsRow'
import {
  SettingsToggle,
  SettingsSelect,
  SettingsInput,
  SettingsSlider,
  SettingsKeybind,
  SettingsButton
} from './SettingsControls'
import { THEME_DEFINITIONS } from '@/config/themes'
import type { Settings } from '@/types/settings'

// ===========================================================================
// General Settings
// ===========================================================================
export function GeneralSettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Profile" description="Your player profile information">
        <SettingsRow label="Display Name" description="Name shown throughout the app">
          <SettingsInput
            value={settings.userName}
            onChange={(v) => updateSetting('userName', v)}
            placeholder="Player"
            maxLength={30}
          />
        </SettingsRow>
        <SettingsRow label="Language" description="App display language">
          <SettingsSelect
            value={settings.language}
            options={[
              { value: 'en', label: 'English' },
              { value: 'es', label: 'Español' },
              { value: 'fr', label: 'Français' },
              { value: 'de', label: 'Deutsch' },
              { value: 'ja', label: '日本語' },
              { value: 'ko', label: '한국어' },
              { value: 'zh', label: '中文' }
            ]}
            onChange={(v) => updateSetting('language', v as Settings['language'])}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Startup" description="App launch behavior">
        <SettingsRow label="Launch on Startup" description="Start app when system boots">
          <SettingsToggle
            checked={settings.launchOnStartup}
            onChange={(v) => updateSetting('launchOnStartup', v)}
          />
        </SettingsRow>
        <SettingsRow label="Start Minimized" description="Open minimized to system tray">
          <SettingsToggle
            checked={settings.startMinimized}
            onChange={(v) => updateSetting('startMinimized', v)}
          />
        </SettingsRow>
        <SettingsRow label="Minimize to Tray" description="Keep running in system tray">
          <SettingsToggle
            checked={settings.minimizeToTray}
            onChange={(v) => updateSetting('minimizeToTray', v)}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Gameplay" description="RPG system configuration">
        <SettingsRow label="Default XP" description="Base XP per quest completion">
          <SettingsSlider
            value={settings.defaultXP}
            onChange={(v) => updateSetting('defaultXP', v)}
            min={50}
            max={500}
            step={10}
            unit=" XP"
          />
        </SettingsRow>
        <SettingsRow label="XP Multiplier" description="Global XP gain multiplier">
          <SettingsSelect
            value={settings.xpMultiplier}
            options={[
              { value: 0.5, label: '0.5x (Relaxed)' },
              { value: 1.0, label: '1.0x (Normal)' },
              { value: 1.5, label: '1.5x (Hard)' },
              { value: 2.0, label: '2.0x (Extreme)' },
              { value: 3.0, label: '3.0x (Insane)' }
            ]}
            onChange={(v) => updateSetting('xpMultiplier', v as Settings['xpMultiplier'])}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Appearance Settings
// ===========================================================================
export function AppearanceSettings() {
  const { settings, updateSetting } = useSettingsStore()
  const { setTheme } = useThemeStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Theme" description="Choose your visual theme">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Object.values(THEME_DEFINITIONS).map((def) => (
            <button
              key={def.id}
              onClick={() => {
                setTheme(def.id)
                updateSetting('theme', def.id)
              }}
              className={`flex flex-col items-center gap-2 rounded-lg border p-3 transition-all duration-200 ${
                settings.theme === def.id
                  ? 'border-primary bg-primary/10'
                  : 'border-border/30 hover:border-border/60 hover:bg-secondary/50'
              }`}
            >
              <div
                className="h-12 w-full rounded-md"
                style={{
                  background: `hsl(${def.tokens.background})`,
                  border: `1px solid hsl(${def.tokens.border})`
                }}
              >
                <div
                  className="m-1 h-3 rounded"
                  style={{ background: `hsl(${def.tokens.primary})` }}
                />
              </div>
              <span className="text-xs font-medium text-foreground">{def.name}</span>
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title="Display" description="Layout and display preferences">
        <SettingsRow label="Font Size" description="Text size throughout the app">
          <SettingsSelect
            value={settings.fontSize}
            options={[
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
              { value: 'xl', label: 'Extra Large' }
            ]}
            onChange={(v) => updateSetting('fontSize', v as Settings['fontSize'])}
          />
        </SettingsRow>
        <SettingsRow label="Animations" description="UI animation level">
          <SettingsSelect
            value={settings.animations}
            options={[
              { value: 'none', label: 'None' },
              { value: 'reduced', label: 'Reduced' },
              { value: 'full', label: 'Full' }
            ]}
            onChange={(v) => updateSetting('animations', v as Settings['animations'])}
          />
        </SettingsRow>
        <SettingsRow label="Compact Mode" description="Reduce padding and spacing">
          <SettingsToggle
            checked={settings.compactMode}
            onChange={(v) => updateSetting('compactMode', v)}
          />
        </SettingsRow>
        <SettingsRow label="Show Avatars" description="Display user avatars">
          <SettingsToggle
            checked={settings.showAvatars}
            onChange={(v) => updateSetting('showAvatars', v)}
          />
        </SettingsRow>
        <SettingsRow label="Reduced Motion" description="Minimize motion for accessibility">
          <SettingsToggle
            checked={settings.reducedMotion}
            onChange={(v) => updateSetting('reducedMotion', v)}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// AI Settings
// ===========================================================================
export function AISettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="AI Configuration" description="Ollama local AI settings">
        <SettingsRow label="Enable AI" description="Turn on AI mentor features">
          <SettingsToggle
            checked={settings.aiEnabled}
            onChange={(v) => updateSetting('aiEnabled', v)}
          />
        </SettingsRow>
        <SettingsRow label="AI Host" description="Ollama server URL" disabled={!settings.aiEnabled}>
          <SettingsInput
            value={settings.aiHost}
            onChange={(v) => updateSetting('aiHost', v)}
            placeholder="http://localhost:11434"
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
        <SettingsRow label="AI Model" description="Model to use for generation" disabled={!settings.aiEnabled}>
          <SettingsSelect
            value={settings.aiModel}
            options={[
              { value: 'llama3.1', label: 'Llama 3.1' },
              { value: 'llama3', label: 'Llama 3' },
              { value: 'mistral', label: 'Mistral' },
              { value: 'phi3', label: 'Phi-3' },
              { value: 'gemma2', label: 'Gemma 2' }
            ]}
            onChange={(v) => updateSetting('aiModel', String(v))}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Generation" description="AI response parameters">
        <SettingsRow label="Temperature" description="Creativity (0=focused, 2=creative)" disabled={!settings.aiEnabled}>
          <SettingsSlider
            value={settings.aiTemperature}
            onChange={(v) => updateSetting('aiTemperature', v)}
            min={0}
            max={2}
            step={0.1}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Max Tokens" description="Maximum response length" disabled={!settings.aiEnabled}>
          <SettingsSlider
            value={settings.aiMaxTokens}
            onChange={(v) => updateSetting('aiMaxTokens', v)}
            min={256}
            max={8192}
            step={256}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Context Size" description="Memory window size" disabled={!settings.aiEnabled}>
          <SettingsSlider
            value={settings.aiContextSize}
            onChange={(v) => updateSetting('aiContextSize', v)}
            min={1024}
            max={32768}
            step={1024}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Features" description="AI-powered features">
        <SettingsRow label="Auto-Suggest" description="Suggest quests and actions" disabled={!settings.aiEnabled}>
          <SettingsToggle
            checked={settings.aiAutoSuggest}
            onChange={(v) => updateSetting('aiAutoSuggest', v)}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
        <SettingsRow label="AI Mentor" description="Personal AI guidance system" disabled={!settings.aiEnabled}>
          <SettingsToggle
            checked={settings.aiMentorEnabled}
            onChange={(v) => updateSetting('aiMentorEnabled', v)}
            disabled={!settings.aiEnabled}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Notifications Settings
// ===========================================================================
export function NotificationsSettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="General" description="Notification preferences">
        <SettingsRow label="Enable Notifications" description="Show in-app notifications">
          <SettingsToggle
            checked={settings.notificationsEnabled}
            onChange={(v) => updateSetting('notificationsEnabled', v)}
          />
        </SettingsRow>
        <SettingsRow label="Sound" description="Play notification sounds" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.soundEnabled}
            onChange={(v) => updateSetting('soundEnabled', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Desktop Notifications" description="Show OS-level notifications" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.desktopNotifications}
            onChange={(v) => updateSetting('desktopNotifications', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Alerts" description="What to notify about">
        <SettingsRow label="Quest Reminders" description="Remind about pending quests" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.questReminders}
            onChange={(v) => updateSetting('questReminders', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Achievement Alerts" description="Notify on new achievements" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.achievementAlerts}
            onChange={(v) => updateSetting('achievementAlerts', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Daily Digest" description="Daily summary notification" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.dailyDigest}
            onChange={(v) => updateSetting('dailyDigest', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
        <SettingsRow label="Weekly Report" description="Weekly progress report" disabled={!settings.notificationsEnabled}>
          <SettingsToggle
            checked={settings.weeklyReport}
            onChange={(v) => updateSetting('weeklyReport', v)}
            disabled={!settings.notificationsEnabled}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Shortcuts Settings
// ===========================================================================
export function ShortcutsSettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Navigation" description="App navigation shortcuts">
        <SettingsRow label="Toggle Sidebar" description="Show/hide sidebar">
          <SettingsKeybind
            value={settings.toggleSidebar}
            onChange={(v) => updateSetting('toggleSidebar', v)}
          />
        </SettingsRow>
        <SettingsRow label="Command Palette" description="Open command palette">
          <SettingsKeybind
            value={settings.openCommandPalette}
            onChange={(v) => updateSetting('openCommandPalette', v)}
          />
        </SettingsRow>
        <SettingsRow label="Open Settings" description="Open settings dialog">
          <SettingsKeybind
            value={settings.openSettings}
            onChange={(v) => updateSetting('openSettings', v)}
          />
        </SettingsRow>
        <SettingsRow label="Quick Search" description="Open global search">
          <SettingsKeybind
            value={settings.quickSearch}
            onChange={(v) => updateSetting('quickSearch', v)}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Actions" description="Quick action shortcuts">
        <SettingsRow label="New Quest" description="Create a new quest">
          <SettingsKeybind
            value={settings.newQuest}
            onChange={(v) => updateSetting('newQuest', v)}
          />
        </SettingsRow>
        <SettingsRow label="Toggle Focus" description="Start/stop focus mode">
          <SettingsKeybind
            value={settings.toggleFocus}
            onChange={(v) => updateSetting('toggleFocus', v)}
          />
        </SettingsRow>
        <SettingsRow label="New Journal Entry" description="Create journal entry">
          <SettingsKeybind
            value={settings.newJournalEntry}
            onChange={(v) => updateSetting('newJournalEntry', v)}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Privacy Settings
// ===========================================================================
export function PrivacySettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Data Collection" description="Control what data is collected">
        <SettingsRow label="Analytics" description="Help improve the app with usage analytics">
          <SettingsToggle
            checked={settings.analyticsEnabled}
            onChange={(v) => updateSetting('analyticsEnabled', v)}
          />
        </SettingsRow>
        <SettingsRow label="Crash Reporting" description="Automatically report crashes">
          <SettingsToggle
            checked={settings.crashReporting}
            onChange={(v) => updateSetting('crashReporting', v)}
          />
        </SettingsRow>
        <SettingsRow label="Share Usage Data" description="Share detailed usage patterns">
          <SettingsToggle
            checked={settings.shareUsageData}
            onChange={(v) => updateSetting('shareUsageData', v)}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Profile" description="Profile visibility settings">
        <SettingsRow label="Show Online Status" description="Let others see when you're active">
          <SettingsToggle
            checked={settings.showOnlineStatus}
            onChange={(v) => updateSetting('showOnlineStatus', v)}
          />
        </SettingsRow>
        <SettingsRow label="Profile Visibility" description="Who can see your profile">
          <SettingsSelect
            value={settings.profileVisibility}
            options={[
              { value: 'public', label: 'Public' },
              { value: 'friends', label: 'Friends Only' },
              { value: 'private', label: 'Private' }
            ]}
            onChange={(v) => updateSetting('profileVisibility', v as Settings['profileVisibility'])}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Backup Settings
// ===========================================================================
export function BackupSettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Automatic Backup" description="Data backup configuration">
        <SettingsRow label="Auto Backup" description="Automatically backup your data">
          <SettingsToggle
            checked={settings.autoBackup}
            onChange={(v) => updateSetting('autoBackup', v)}
          />
        </SettingsRow>
        <SettingsRow label="Backup Frequency" description="How often to backup" disabled={!settings.autoBackup}>
          <SettingsSelect
            value={settings.backupFrequency}
            options={[
              { value: 'never', label: 'Never' },
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' }
            ]}
            onChange={(v) => updateSetting('backupFrequency', v as Settings['backupFrequency'])}
            disabled={!settings.autoBackup}
          />
        </SettingsRow>
        <SettingsRow label="Backup Location" description="Where to store backups" disabled={!settings.autoBackup}>
          <SettingsInput
            value={settings.backupLocation}
            onChange={(v) => updateSetting('backupLocation', v)}
            placeholder="Default location"
            disabled={!settings.autoBackup}
          />
        </SettingsRow>
        <SettingsRow label="Keep Last Backups" description="Number of backups to retain" disabled={!settings.autoBackup}>
          <SettingsSlider
            value={settings.keepLastBackups}
            onChange={(v) => updateSetting('keepLastBackups', v)}
            min={1}
            max={20}
            disabled={!settings.autoBackup}
          />
        </SettingsRow>
        <SettingsRow label="Include Attachments" description="Backup file attachments" disabled={!settings.autoBackup}>
          <SettingsToggle
            checked={settings.includeAttachments}
            onChange={(v) => updateSetting('includeAttachments', v)}
            disabled={!settings.autoBackup}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="Manual"
        description="One-click backup and restore arrive in a later update"
      >
        <div className="flex gap-2">
          <SettingsButton disabled>
            <Download className="h-3.5 w-3.5" /> Backup Now
          </SettingsButton>
          <SettingsButton variant="outline" disabled>
            <Upload className="h-3.5 w-3.5" /> Restore
          </SettingsButton>
        </div>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Performance Settings
// ===========================================================================
export function PerformanceSettings() {
  const { settings, updateSetting } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="Rendering" description="Graphics and rendering options">
        <SettingsRow label="Hardware Acceleration" description="Use GPU for rendering">
          <SettingsToggle
            checked={settings.hardwareAcceleration}
            onChange={(v) => updateSetting('hardwareAcceleration', v)}
          />
        </SettingsRow>
        <SettingsRow label="Max FPS" description="Frame rate cap">
          <SettingsSelect
            value={settings.maxFPS}
            options={[
              { value: 30, label: '30 FPS' },
              { value: 60, label: '60 FPS' },
              { value: 120, label: '120 FPS' },
              { value: 144, label: '144 FPS' }
            ]}
            onChange={(v) => updateSetting('maxFPS', v as number)}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Optimization" description="Memory and loading optimizations">
        <SettingsRow label="Cache Size" description="Maximum cache size in MB">
          <SettingsSlider
            value={settings.cacheSize}
            onChange={(v) => updateSetting('cacheSize', v)}
            min={128}
            max={2048}
            step={128}
            unit=" MB"
          />
        </SettingsRow>
        <SettingsRow label="Lazy Loading" description="Load content on demand">
          <SettingsToggle
            checked={settings.lazyLoading}
            onChange={(v) => updateSetting('lazyLoading', v)}
          />
        </SettingsRow>
        <SettingsRow label="Virtual Scrolling" description="Render only visible items">
          <SettingsToggle
            checked={settings.virtualScrolling}
            onChange={(v) => updateSetting('virtualScrolling', v)}
          />
        </SettingsRow>
        <SettingsRow label="Concurrent Quests" description="Max simultaneous active quests">
          <SettingsSlider
            value={settings.concurrentQuests}
            onChange={(v) => updateSetting('concurrentQuests', v)}
            min={1}
            max={10}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Advanced Settings
// ===========================================================================
export function AdvancedSettings() {
  const { settings, updateSetting, resetSettings } = useSettingsStore()

  return (
    <div className="space-y-6">
      <SettingsSection title="System" description="Advanced system configuration">
        <SettingsRow label="Developer Mode" description="Enable developer features">
          <SettingsToggle
            checked={settings.developerMode}
            onChange={(v) => updateSetting('developerMode', v)}
          />
        </SettingsRow>
        <SettingsRow label="Log Level" description="Console log verbosity">
          <SettingsSelect
            value={settings.logLevel}
            options={[
              { value: 'error', label: 'Error' },
              { value: 'warn', label: 'Warning' },
              { value: 'info', label: 'Info' },
              { value: 'debug', label: 'Debug' },
              { value: 'trace', label: 'Trace' }
            ]}
            onChange={(v) => updateSetting('logLevel', v as Settings['logLevel'])}
          />
        </SettingsRow>
        <SettingsRow label="Experimental Features" description="Enable beta features">
          <SettingsToggle
            checked={settings.enableExperimental}
            onChange={(v) => updateSetting('enableExperimental', v)}
          />
        </SettingsRow>
        <SettingsRow label="Reset on Crash" description="Reset state after crash">
          <SettingsToggle
            checked={settings.resetOnCrash}
            onChange={(v) => updateSetting('resetOnCrash', v)}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Customization" description="Advanced customization">
        <SettingsRow label="Custom CSS" description="Inject custom CSS styles">
          <SettingsInput
            value={settings.customCSS}
            onChange={(v) => updateSetting('customCSS', v)}
            placeholder="/* Custom styles */"
          />
        </SettingsRow>
        <SettingsRow label="API Endpoint" description="Custom API server URL">
          <SettingsInput
            value={settings.apiEndpoint}
            onChange={(v) => updateSetting('apiEndpoint', v)}
            placeholder="https://api.example.com"
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Reset" description="Reset all settings to defaults">
        <SettingsButton variant="destructive" onClick={() => resetSettings()}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset All Settings
        </SettingsButton>
      </SettingsSection>
    </div>
  )
}

// ===========================================================================
// Developer Mode Settings
// ===========================================================================
export function DeveloperSettings() {
  const { settings, updateSetting } = useSettingsStore()
  const disabled = !settings.developerMode

  return (
    <div className="space-y-6">
      <SettingsSection
        title="Developer Tools"
        description="Tools for development and debugging"
      >
        <SettingsRow label="Show FPS" description="Display frame rate overlay" disabled={disabled}>
          <SettingsToggle
            checked={settings.showFPS}
            onChange={(v) => updateSetting('showFPS', v)}
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow label="Redux Logs" description="Log state changes to console" disabled={disabled}>
          <SettingsToggle
            checked={settings.showReduxLogs}
            onChange={(v) => updateSetting('showReduxLogs', v)}
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow label="Inspect Elements" description="Enable element inspector" disabled={disabled}>
          <SettingsToggle
            checked={settings.inspectElements}
            onChange={(v) => updateSetting('inspectElements', v)}
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow label="Debug Mode" description="Verbose debug output" disabled={disabled}>
          <SettingsToggle
            checked={settings.debugMode}
            onChange={(v) => updateSetting('debugMode', v)}
            disabled={disabled}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Testing" description="Development testing tools">
        <SettingsRow label="Mock Data" description="Use mock data instead of database" disabled={disabled}>
          <SettingsToggle
            checked={settings.mockData}
            onChange={(v) => updateSetting('mockData', v)}
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow label="Hot Reload" description="Enable hot module replacement" disabled={disabled}>
          <SettingsToggle
            checked={settings.hotReload}
            onChange={(v) => updateSetting('hotReload', v)}
            disabled={disabled}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Actions" description="Developer quick actions">
        <div className="flex flex-wrap gap-2">
          <SettingsButton
            variant="outline"
            onClick={async () => {
              const removed = await window.ascendant?.storage.clearCache()
              toast.success(`Cache cleared (${removed ?? 0} file(s) removed)`)
            }}
            disabled={disabled}
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Cache
          </SettingsButton>
          <SettingsButton
            variant="outline"
            onClick={() => window.ascendant?.app.toggleDevTools()}
            disabled={disabled}
          >
            <Code2 className="h-3.5 w-3.5" /> Open DevTools
          </SettingsButton>
        </div>
      </SettingsSection>
    </div>
  )
}