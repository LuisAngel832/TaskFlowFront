import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { Skeleton } from './States'

export interface DataListColumn<T> {
  header: string
  /** Ancho en la vista de columnas, por ejemplo `6rem`. */
  width: string
  cell: (item: T) => ReactNode
  /** La celda es un control: se pulsa aparte de la fila y, apilada, se alinea a la derecha. */
  control?: boolean
}

/** El título abre un panel (`onOpen`) o lleva a otra página (`href`). */
type TitleAction<T> =
  | { onOpen: (item: T) => void; href?: never }
  | { href: (item: T) => string; onOpen?: never }

interface DataListProps<T extends { id: number }> {
  /** Sin datos todavía, muestra el esqueleto. */
  items: T[] | undefined
  loadingLabel: string
  title: {
    header: string
    text: (item: T) => string
    /** Atenúa los elementos que ya no requieren atención. */
    muted?: (item: T) => boolean
  } & TitleAction<T>
  columns: DataListColumn<T>[]
}

const GRID = '@4xl:grid-cols-(--columns) @4xl:gap-x-4'
/** El título cubre toda la fila: se abre pulsando en cualquier punto y el foco la rodea entera. */
const ROW_TARGET =
  'after:absolute after:inset-0 after:border-l-2 after:border-transparent after:transition-colors hover:after:border-accent focus-visible:outline-none focus-visible:after:rounded-control focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent'
/** En filas apiladas, el aire va encima del título para que quede cerca de sus datos. */
const TITLE_PADDING = 'pt-3 pb-1 pointer-coarse:pt-4 @4xl:py-2 @4xl:pointer-coarse:py-3'
const SKELETON_TITLES = ['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3']
const SKELETON_CELLS = ['w-14', 'w-16', 'w-24']

/**
 * Tabla adaptable: columnas cuando caben en su `Panel` (56rem) y filas apiladas cuando no.
 * El ID y el título son fijos; el resto se define con `columns`.
 */
export function DataList<T extends { id: number }>({
  items,
  loadingLabel,
  title,
  columns,
}: Readonly<DataListProps<T>>) {
  const style = {
    '--columns': ['3.5rem', 'minmax(0,1fr)', ...columns.map(({ width }) => width)].join(' '),
  } as CSSProperties

  const titleClass = (item: T) =>
    `order-1 text-left text-lg font-medium wrap-anywhere underline-offset-4 hover:underline @4xl:order-none @4xl:text-base ${ROW_TARGET} ${TITLE_PADDING} ${
      title.muted?.(item) ? 'text-muted' : ''
    }`

  if (!items) {
    return (
      <output aria-label={loadingLabel} style={style} className="block divide-y divide-line">
        {SKELETON_TITLES.map((titleWidth) => (
          <span
            key={titleWidth}
            className={`grid items-center gap-3 px-4 py-4 @4xl:h-12 @4xl:px-5 @4xl:py-0 ${GRID}`}
          >
            <Skeleton className="hidden h-4 w-8 @4xl:block" />
            <Skeleton className={`h-4 ${titleWidth}`} />
            {columns.map(({ header }, index) => (
              <Skeleton
                key={header}
                className={`h-4 ${SKELETON_CELLS[index % SKELETON_CELLS.length]} ${
                  index > 0 ? 'hidden @4xl:block' : ''
                }`}
              />
            ))}
          </span>
        ))}
      </output>
    )
  }

  return (
    <div style={style}>
      <div
        aria-hidden
        className={`hidden border-b border-line px-5 py-2 text-sm text-muted @4xl:grid ${GRID}`}
      >
        <span>ID</span>
        <span>{title.header}</span>
        {columns.map(({ header, control }) => (
          <span key={header} className={control ? 'pl-2' : ''}>
            {header}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li
            key={item.id}
            className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-1 transition-colors hover:bg-canvas @4xl:px-5 ${GRID}`}
          >
            <span
              className={`order-2 self-start font-mono text-sm leading-6 text-muted @4xl:order-none @4xl:self-center @4xl:leading-5 ${TITLE_PADDING}`}
            >
              #{item.id}
            </span>
            {title.href ? (
              <Link to={title.href(item)} className={titleClass(item)}>
                {title.text(item)}
              </Link>
            ) : (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => title.onOpen(item)}
                className={titleClass(item)}
              >
                {title.text(item)}
              </button>
            )}
            <div className="order-3 col-span-2 flex flex-wrap items-center gap-x-3 text-sm @4xl:contents @4xl:text-base">
              {columns.map(({ header, control, cell }) => (
                <div key={header} className={control ? 'relative ml-auto @4xl:ml-0' : 'flex'}>
                  {cell(item)}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
