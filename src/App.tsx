/**
 * Ascendant - Root component.
 *
 * Background, the chosen layout (see src/layouts) and the global dialogs.
 * Pages and navigation are declared in `src/app/navigation.tsx`.
 */

import { HashRouter } from 'react-router-dom'
import { AppBackground } from '@/components/appearance/AppBackground'
import { AppearanceEffects } from '@/components/appearance/AppearanceEffects'
import { SettingsDialog } from '@/components/settings'
import { ToastViewport } from '@/components/toast'
import { SearchDialog } from '@/components/search'
import { AppLayout } from '@/layouts/AppLayout'
import { CoreRuntime } from '@/components/core/CoreRuntime'
import { DatabaseErrorBanner } from '@/components/core/DatabaseErrorBanner'

function App(): JSX.Element {
  return (
    <HashRouter>
      <AppearanceEffects>
        <CoreRuntime />
        <AppBackground />
        <AppLayout />
        <SettingsDialog />
        <SearchDialog />
        <DatabaseErrorBanner />
        <ToastViewport />
      </AppearanceEffects>
    </HashRouter>
  )
}

export default App
