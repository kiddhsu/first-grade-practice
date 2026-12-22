/**
 * 拖拉的小積木（@dnd-kit/core）：東西可以拖進區域，也還是可以用點的
 * 手指移動超過 6px 才算拖曳，所以單純點一下仍然是點擊
 */
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import type { ReactNode } from 'react'

export function DragArea({
  onDrop,
  children,
}: {
  /** 拖到某個區域放開：dragId 是拖的東西，overId 是放下的區域 */
  onDrop: (dragId: string, overId: string) => void
  children: ReactNode
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )
  const onDragEnd = (e: DragEndEvent) => {
    if (e.over) onDrop(String(e.active.id), String(e.over.id))
  }
  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      {children}
    </DndContext>
  )
}

/** 可以拖、也可以點的東西 */
export function DragButton({
  id,
  disabled,
  className,
  label,
  onClick,
  children,
}: {
  id: string
  disabled?: boolean
  className: string
  label?: string
  onClick?: () => void
  children: ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled })
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px) scale(1.12)`, zIndex: 20, position: 'relative' as const }
    : undefined
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      className={`${className} drag-item${isDragging ? ' drag-item--dragging' : ''}`}
      style={style}
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

/** 可以放東西的區域（本身也可以是按鈕，點了一樣有用） */
export function DropZone({
  id,
  className,
  onClick,
  disabled,
  children,
}: {
  id: string
  className: string
  onClick?: () => void
  disabled?: boolean
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled })
  const cls = `${className}${isOver ? ' drop-zone--over' : ''}`
  if (onClick) {
    return (
      <button ref={setNodeRef} type="button" className={cls} disabled={disabled} onClick={onClick}>
        {children}
      </button>
    )
  }
  return (
    <div ref={setNodeRef} className={cls}>
      {children}
    </div>
  )
}
