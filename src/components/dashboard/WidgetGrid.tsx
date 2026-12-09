/**
 * Ascendant - Rearrangeable widget grid.
 *
 * In edit mode each widget can be dragged onto another to take its place
 * and hidden with the eye button. Hidden widgets wait in a tray below
 * the grid. Order and visibility are saved in the appearance store.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, GripVertical, Plus } from 'lucide-react'
import { useAppearanceStore, type WidgetId } from '@/store/appearance-store'
import { cn } from '@/utils/cn'
import { WIDGETS } from './widget-registry'

export function WidgetGrid({ editing }: { editing: boolean }) {
  const widgetOrder = useAppearanceStore((s) => s.widgetOrder)
  const hiddenWidgets = useAppearanceStore((s) => s.hiddenWidgets)
  const moveWidget = useAppearanceStore((s) => s.moveWidget)
  const toggleWidget = useAppearanceStore((s) => s.toggleWidget)
  const [dragging, setDragging] = useState<WidgetId | null>(null)
  const [over, setOver] = useState<WidgetId | null>(null)

  const visible = widgetOrder.filter((id) => !hiddenWidgets.includes(id))
  const hidden = widgetOrder.filter((id) => hiddenWidgets.includes(id))

  return (
    <div className="space-y-4">
      <div className="grid grid-flow-row-dense grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {visible.map((id) => {
          const { component: Widget, span } = WIDGETS[id]
          return (
            <motion.div
              key={id}
              layout
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className={span === 2 ? 'md:col-span-2' : 'col-span-1'}
            >
              {/* Native drag and drop lives on a plain element: framer-motion reserves onDrag* on its own components */}
              <section
                draggable={editing}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move'
                  setDragging(id)
                }}
                onDragOver={(event) => {
                  if (!editing || !dragging) return
                  event.preventDefault()
                  setOver(id)
                }}
                onDragLeave={() => setOver((current) => (current === id ? null : current))}
                onDrop={(event) => {
                  event.preventDefault()
                  if (dragging) moveWidget(dragging, id)
                  setDragging(null)
                  setOver(null)
                }}
                onDragEnd={() => {
                  setDragging(null)
                  setOver(null)
                }}
                aria-label={WIDGETS[id].title}
                data-editing={editing || undefined}
                className={cn(
                  'panel panel-accent h-full p-5',
                  editing && 'cursor-grab select-none active:cursor-grabbing',
                  dragging === id && 'opacity-40',
                  over === id && dragging !== id && 'ring-2 ring-primary/70'
                )}
              >
                {editing && (
                  <div className="absolute right-3 top-3 z-10 flex items-center gap-1">
                    <button
                      onClick={() => toggleWidget(id)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-popover text-muted-foreground hover:text-foreground"
                      aria-label={`Hide ${WIDGETS[id].title}`}
                      title="Hide widget"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-popover text-muted-foreground"
                      title="Drag to move"
                    >
                      <GripVertical className="h-3.5 w-3.5" />
                    </div>
                  </div>
                )}
                <div className={cn(editing && 'pointer-events-none')}>
                  <Widget />
                </div>
              </section>
            </motion.div>
          )
        })}
      </div>

      {editing && (
        <div className="panel flex flex-wrap items-center gap-2 border-dashed p-3">
          <span className="mr-1 text-xs text-muted-foreground">
            {hidden.length === 0 ? 'All widgets are visible. Drag widgets to rearrange them.' : 'Hidden widgets:'}
          </span>
          {hidden.map((id) => (
            <button
              key={id}
              onClick={() => toggleWidget(id)}
              className="flex items-center gap-1.5 rounded-md border border-border/60 bg-secondary/50 px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary/50"
            >
              <Plus className="h-3 w-3" />
              {WIDGETS[id].title}
            </button>
          ))}
          {hidden.length > 0 && <Eye className="ml-auto h-3.5 w-3.5 text-muted-foreground" />}
        </div>
      )}
    </div>
  )
}
