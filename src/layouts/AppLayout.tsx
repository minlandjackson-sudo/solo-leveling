/**
 * Ascendant - Layout switcher.
 *
 * Picks one of the four layouts from the appearance store. All of them
 * share the same routes, shortcuts and actions through `useShell()`.
 */

import { useAppearanceStore, type LayoutId } from '@/store/appearance-store'
import type { ComponentType } from 'react'
import { ClassicLayout } from './ClassicLayout'
import { HudLayout } from './HudLayout'
import { RailLayout } from './RailLayout'
import { TopNavLayout } from './TopNavLayout'
import { useShell, type ShellContext } from './useShell'

const LAYOUTS: Record<LayoutId, ComponentType<{ shell: ShellContext }>> = {
  classic: ClassicLayout,
  topnav: TopNavLayout,
  rail: RailLayout,
  hud: HudLayout
}

export function AppLayout() {
  const shell = useShell()
  const layout = useAppearanceStore((s) => s.layout)
  const Layout = LAYOUTS[layout] ?? ClassicLayout
  return <Layout shell={shell} />
}
