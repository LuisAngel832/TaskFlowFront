import {
  defaultDropAnimation,
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { Skeleton } from './States'

export interface BoardColumn<C extends string> {
  id: C
  /** Título de la columna, por ejemplo un `Badge` con su color. */
  heading: ReactNode
}

interface BoardProps<T extends { id: number }, C extends string> {
  /** Ya filtrados y en el orden en que se muestran. Sin datos todavía, muestra el esqueleto. */
  items: T[] | undefined
  loadingLabel: string
  columns: readonly BoardColumn<C>[]
  columnOf: (item: T) => C
  /** Columna visible cuando no caben todas. */
  activeColumn: C
  emptyLabel: string
  /** Tarjeta que se acaba de guardar o mover: se resalta y se lleva a la vista. */
  highlightedId?: number
  onMove: (item: T, column: C) => void
  /** Contenido de cada tarjeta: un `BoardCard`. */
  children: (item: T) => ReactNode
}

const DROP_MS = 160
const LAYOUT = 'px-4 md:px-0 @2xl:grid @2xl:grid-cols-3 @2xl:gap-3 @4xl:gap-4'
const COLUMN = 'flex-col gap-2 rounded-panel border p-2 transition-colors'
const CARD = 'rounded-card border border-line bg-surface shadow-card'

/** En pantallas estrechas solo se ve la columna activa. */
const visibility = (active: boolean) => (active ? 'flex' : 'hidden @2xl:flex')

const NO_ANNOUNCEMENTS = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
}

/**
 * Tablero de columnas con tarjetas que se arrastran con ratón o pulsación larga.
 * Va directamente sobre la página, fuera de un `Panel`.
 * Arrastrar es un atajo: cada tarjeta debe ofrecer un control que haga lo mismo con teclado.
 */
export function Board<T extends { id: number }, C extends string>({
  items,
  loadingLabel,
  columns,
  columnOf,
  activeColumn,
  emptyLabel,
  highlightedId,
  onMove,
  children,
}: Readonly<BoardProps<T, C>>) {
  const boardRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<ReturnFocus | null>(null)
  const lastFocusedRef = useRef<number | null>(null)
  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [dropped, setDropped] = useState<{ id: number; column: C } | null>(null)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  )

  // La tarjeta soltada cambia de columna en el acto; en cuanto se asienta, mandan los datos.
  useEffect(() => {
    if (!dropped) return
    const timer = setTimeout(() => setDropped(null), DROP_MS)
    return () => clearTimeout(timer)
  }, [dropped])

  if (!items) {
    return (
      <div className="@container">
        <output aria-label={loadingLabel} className={`block ${LAYOUT}`}>
          {columns.map(({ id }) => (
            <span
              key={id}
              className={`border-line bg-sunken ${COLUMN} ${visibility(id === activeColumn)}`}
            >
              <Skeleton className="mx-1 my-2 h-4 w-24" />
              <CardSkeleton />
              <CardSkeleton />
            </span>
          ))}
        </output>
      </div>
    )
  }

  const currentColumn = (item: T) => (dropped?.id === item.id ? dropped.column : columnOf(item))
  const dragged = items.find(({ id }) => id === draggedId)

  const drop = ({ over }: DragEndEvent) => {
    setDraggedId(null)
    const target = columns.find(({ id }) => id === over?.id)
    if (!dragged || !target || target.id === currentColumn(dragged)) return
    setDropped({ id: dragged.id, column: target.id })
    onMove(dragged, target.id)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      // El resultado lo anuncia la pantalla, igual que cuando se usa el control de la tarjeta.
      accessibility={{
        announcements: NO_ANNOUNCEMENTS,
        screenReaderInstructions: { draggable: '' },
      }}
      onDragStart={({ active }) => setDraggedId(Number(active.id))}
      onDragCancel={() => setDraggedId(null)}
      onDragEnd={drop}
    >
      <div className="@container">
        <div ref={boardRef} data-board tabIndex={-1} className={`outline-none ${LAYOUT}`}>
          {columns.map(({ id, heading }) => (
            <Column
              key={id}
              id={id}
              heading={heading}
              active={id === activeColumn}
              origin={dragged && currentColumn(dragged) === id}
              emptyLabel={emptyLabel}
            >
              {items
                .filter((item) => currentColumn(item) === id)
                .map((item) => (
                  <DraggableItem
                    key={item.id}
                    id={item.id}
                    highlighted={item.id === highlightedId}
                    boardRef={boardRef}
                    returnFocusRef={returnFocusRef}
                    lastFocusedRef={lastFocusedRef}
                  >
                    {children(item)}
                  </DraggableItem>
                ))}
            </Column>
          ))}
        </div>
      </div>
      {createPortal(
        <DragOverlay dropAnimation={dropAnimation()}>
          {dragged && (
            <div inert className="rounded-card shadow-drag outline-2 outline-accent">
              {children(dragged)}
            </div>
          )}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  )
}

function CardSkeleton() {
  return (
    <span className={`flex flex-col gap-3 p-3 ${CARD}`}>
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-7 w-32" />
    </span>
  )
}

/** La animación es de JavaScript: la regla de `prefers-reduced-motion` del CSS no la alcanza. */
function dropAnimation() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  return { ...defaultDropAnimation, duration: DROP_MS, easing: 'ease-out' }
}

interface ColumnProps {
  id: string
  heading: ReactNode
  active: boolean
  /** La tarjeta que se arrastra salió de aquí. Sin arrastre, no está definido. */
  origin: boolean | undefined
  emptyLabel: string
  children: ReactNode[]
}

function Column({ id, heading, active, origin, emptyLabel, children }: Readonly<ColumnProps>) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const isTarget = origin === false
  const surface = () => {
    if (isTarget && isOver) return 'border-accent bg-accent-soft'
    return isTarget ? 'border-dashed border-field bg-sunken' : 'border-line bg-sunken'
  }

  return (
    <section ref={setNodeRef} className={`${COLUMN} ${visibility(active)} ${surface()}`}>
      {/* En pantallas estrechas ya lo dicen las pestañas. */}
      <h2 className="flex min-h-8 items-center justify-between gap-2 px-1 @max-2xl:sr-only">
        {heading}
        <span className="px-1 font-mono text-sm text-muted">{children.length}</span>
      </h2>
      {isTarget && isOver && (
        <p className="rounded-card border border-dashed border-accent bg-surface py-2 text-center text-sm font-medium text-accent">
          Soltar aquí
        </p>
      )}
      {children.length > 0 ? (
        <ul className="flex flex-col gap-2">{children}</ul>
      ) : (
        !isOver && (
          <p className="rounded-card border border-dashed border-field/50 py-6 text-center text-muted">
            {emptyLabel}
          </p>
        )
      )}
    </section>
  )
}

/** Tarjeta que tenía el foco al salir de su columna, y si estaba en su control. */
interface ReturnFocus {
  id: number
  onControl: boolean
}

interface DraggableItemProps {
  id: number
  highlighted: boolean
  boardRef: RefObject<HTMLDivElement | null>
  returnFocusRef: RefObject<ReturnFocus | null>
  /** Última tarjeta que tuvo el foco: la que abrió el panel, si hay uno. */
  lastFocusedRef: RefObject<number | null>
  children: ReactNode
}

/** Ni el control de la tarjeta ni una columna suelta, sin destino a la vista, inician el arrastre. */
function canDrag({ target, currentTarget }: SyntheticEvent) {
  const board = currentTarget.closest('[data-board]')
  return (
    !(target instanceof HTMLSelectElement) &&
    board !== null &&
    getComputedStyle(board).display === 'grid'
  )
}

function DraggableItem({
  id,
  highlighted,
  boardRef,
  returnFocusRef,
  lastFocusedRef,
  children,
}: Readonly<DraggableItemProps>) {
  const { setNodeRef, listeners = {}, isDragging } = useDraggable({ id })
  const ref = useRef<HTMLLIElement>(null)

  // Al cambiar de columna la tarjeta se monta de nuevo: recupera el foco que tenía.
  useLayoutEffect(() => {
    const card = ref.current
    if (returnFocusRef.current?.id === id) {
      const { onControl } = returnFocusRef.current
      returnFocusRef.current = null
      card?.querySelector<HTMLElement>(onControl ? 'select' : 'button')?.focus()
      // En pantallas estrechas su columna nueva está oculta.
      if (!card?.contains(document.activeElement)) boardRef.current?.focus()
    }
    return () => {
      const focused = document.activeElement
      if (card?.contains(focused)) {
        returnFocusRef.current = { id, onControl: focused instanceof HTMLSelectElement }
      }
    }
  }, [id, boardRef, returnFocusRef])

  // Si cambia de columna desde el panel, el diálogo ya no encuentra a quién devolver el foco.
  useEffect(() => {
    const dialog = document.querySelector('dialog[open]')
    if (!dialog || lastFocusedRef.current !== id) return
    const restore = () => {
      if (document.activeElement === document.body) ref.current?.querySelector('button')?.focus()
    }
    dialog.addEventListener('close', restore)
    return () => dialog.removeEventListener('close', restore)
  }, [id, lastFocusedRef])

  useEffect(() => {
    if (!highlighted) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [highlighted])

  const dragListeners = Object.fromEntries(
    Object.entries(listeners).map(([name, start]) => [
      name,
      (event: SyntheticEvent) => {
        if (canDrag(event)) start(event)
      },
    ]),
  )

  return (
    <li
      ref={(node) => {
        ref.current = node
        setNodeRef(node)
      }}
      data-highlighted={highlighted || undefined}
      className={`group scroll-my-4 ${isDragging ? 'opacity-40' : ''}`}
      onFocus={() => {
        lastFocusedRef.current = id
      }}
      {...dragListeners}
    >
      {children}
    </li>
  )
}

interface BoardCardProps {
  title: string
  /** Identificador, por ejemplo `#12`. */
  reference: string
  /** Atenúa las tarjetas que ya no requieren atención. */
  muted?: boolean
  onOpen: () => void
  /** Control que mueve la tarjeta sin arrastrarla: un `ActionSelect`. */
  control: ReactNode
  /** Datos breves bajo el título. */
  children: ReactNode
}

/** Tarjeta compacta. Se abre pulsando en cualquier punto, salvo en su control. */
export function BoardCard({
  title,
  reference,
  muted,
  onOpen,
  control,
  children,
}: Readonly<BoardCardProps>) {
  return (
    <article
      className={`relative flex flex-col gap-1 p-3 pb-2 transition-colors select-none group-data-highlighted:border-accent group-data-highlighted:bg-accent-soft hover:border-field ${CARD}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="flex min-w-0">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className={`text-left font-medium wrap-anywhere underline-offset-4 after:absolute after:-inset-px after:rounded-card hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent @2xl:after:cursor-grab ${
              muted ? 'text-muted' : ''
            }`}
          >
            <span className="line-clamp-3">{title}</span>
          </button>
        </h3>
        {/* Señal de que se arrastra; agarra toda la tarjeta. Sin columnas a la vista no hay destino. */}
        <span className="-mr-1 hidden h-5 items-center text-field @2xl:flex">
          <Icon icon={GripVertical} />
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 text-sm">
        <span className="font-mono text-muted">{reference}</span>
        {children}
        <div className="relative -mr-2 ml-auto">{control}</div>
      </div>
    </article>
  )
}
