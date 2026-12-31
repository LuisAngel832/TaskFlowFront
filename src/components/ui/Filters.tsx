import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button, IconButton } from './Button'
import { targetHeight } from './control'
import { Input } from './Field'
import { Icon } from './Icon'
import { Select } from './Select'

interface FilterBarProps {
  tabs: ReactNode
  /** Con buscador, las pestañas ocupan su propia línea y, si no caben, los selectores se pliegan. */
  search?: ReactNode
  /** Cuántos selectores filtran: se dice en el botón que los despliega. */
  activeCount?: number
  /** Solo cuando hay algo que quitar. */
  onClear?: () => void
  /** Las pestañas eligen la columna de un `Board` y sobran cuando se ven todas. */
  boardTabs?: boolean
  children: ReactNode
}

/** Barra superior de un `Panel`, o su único contenido: pestañas, buscador y selectores. */
export function FilterBar({
  tabs,
  search,
  activeCount = 0,
  onClear,
  boardTabs,
  children,
}: Readonly<FilterBarProps>) {
  const selectsId = useId()
  const [open, setOpen] = useState(false)
  const controlsRef = useRef<HTMLDivElement>(null)
  // El botón desaparece al pulsarlo: el foco se queda en la barra.
  const clear = () => {
    onClear?.()
    controlsRef.current?.focus()
  }

  if (search) {
    return (
      <div className="border-b border-line last:border-b-0">
        <div
          className={`border-b border-line px-4 pt-1 @4xl:px-5 ${boardTabs ? '@2xl:hidden' : ''}`}
        >
          {tabs}
        </div>
        <div
          ref={controlsRef}
          tabIndex={-1}
          className="flex flex-col gap-3 px-4 py-3 outline-none @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:px-5"
        >
          <div className="flex gap-2">
            <div className="min-w-0 flex-1 @4xl:w-72 @4xl:flex-none">{search}</div>
            <Button
              icon={SlidersHorizontal}
              aria-expanded={open}
              aria-controls={selectsId}
              className="@md:hidden"
              onClick={() => setOpen(!open)}
            >
              Filtros
              {activeCount > 0 && (
                <span className="rounded-control bg-accent-soft px-1.5 font-mono text-xs text-accent">
                  {activeCount}
                </span>
              )}
            </Button>
          </div>
          <div
            className={`${open || onClear ? 'flex' : 'hidden @md:flex'} flex-col gap-3 @md:flex-row @4xl:flex-row-reverse`}
          >
            <div
              id={selectsId}
              className={`${open ? 'grid' : 'hidden'} grid-cols-2 gap-3 @md:flex`}
            >
              {children}
            </div>
            {onClear && (
              <Button variant="ghost" icon={X} className="-ml-3 self-start @md:ml-0" onClick={clear}>
                Quitar filtros
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 border-b border-line px-4 pt-1 pb-3 last:border-b-0 @4xl:flex-row @4xl:justify-between @4xl:px-5 @4xl:py-0">
      {tabs}
      <div className="grid grid-cols-2 gap-3 *:only:col-span-2 @md:flex @4xl:py-2.5">{children}</div>
    </div>
  )
}

interface FilterSearchProps {
  /** Nombre accesible y texto de ayuda del campo. */
  label: string
  value: string
  onChange: (value: string) => void
}

/** Búsqueda que filtra mientras se escribe. */
export function FilterSearch({ label, value, onChange }: Readonly<FilterSearchProps>) {
  const ref = useRef<HTMLInputElement>(null)
  const clear = () => {
    onChange('')
    ref.current?.focus()
  }

  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-2.5 text-muted">
        <Icon icon={Search} />
      </span>
      <Input
        ref={ref}
        type="search"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        className="pr-11 pl-8.5 [&::-webkit-search-cancel-button]:hidden"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <span className="absolute right-0">
          <IconButton icon={X} size="sm" label="Borrar búsqueda" onClick={clear} />
        </span>
      )}
    </div>
  )
}

interface FilterTabsProps<T extends string> {
  label: string
  options: readonly T[]
  labels: Record<T, string>
  counts?: Record<T, number>
  value: T
  onChange: (value: T) => void
}

export function FilterTabs<T extends string>({
  label,
  options,
  labels,
  counts,
  value,
  onChange,
}: Readonly<FilterTabsProps<T>>) {
  return (
    <fieldset
      aria-label={label}
      className="-mb-px flex min-w-0 flex-wrap justify-between gap-x-2 @md:justify-start @md:gap-x-4 @4xl:gap-x-5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`group flex ${targetHeight} shrink-0 items-center gap-1.5 border-y-2 border-transparent text-muted -outline-offset-2 hover:text-ink aria-pressed:border-b-accent aria-pressed:font-medium aria-pressed:text-accent`}
        >
          {labels[option]}
          {counts && (
            <span className="font-mono text-sm @md:rounded-control @md:bg-sunken @md:px-1.5 @md:text-xs @md:group-aria-pressed:bg-accent-soft">
              {counts[option]}
            </span>
          )}
        </button>
      ))}
    </fieldset>
  )
}

interface FilterSelectProps<T extends string>
  extends Omit<ComponentProps<typeof Select<T>>, 'icon' | 'tone' | 'compact' | 'aria-label'> {
  label: string
}

export function FilterSelect<T extends string>({
  label,
  ...props
}: Readonly<FilterSelectProps<T>>) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm text-muted @md:flex-row @md:items-center @md:gap-2">
      {label}
      <Select {...props} />
    </label>
  )
}
